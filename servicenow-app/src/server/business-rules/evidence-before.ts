import { gs, GlideRecord } from '@servicenow/glide'
import { APP_STATE, PLACEMENT_OUTCOME, TABLES, TERMINAL_OUTCOMES } from '../lib/constants.ts'
import {
    abortWithError,
    getCurrentUserId,
    getProfileOwnerUserId,
    isBoolFieldChanged,
    isFieldChanged,
    isInternMatchAdmin,
    isPlatformAdmin,
    isTruthy,
    nowUtcString,
} from '../lib/auth.ts'

const STUDENT_EDITABLE_APP_STATES: ReadonlySet<string> = new Set([
    APP_STATE.DRAFT,
    APP_STATE.SUBMITTED,
    APP_STATE.AWAITING_INFORMATION,
])

const VERIFICATION_ALLOWED_APP_STATES: ReadonlySet<string> = new Set([
    APP_STATE.SUBMITTED,
    APP_STATE.UNDER_ADVISER_REVIEW,
    APP_STATE.AWAITING_INFORMATION,
    APP_STATE.APPROVED,
])

function hasEvidenceAttachment(evidenceSysId: string): boolean {
    if (!evidenceSysId) return false
    const attGr = new GlideRecord('sys_attachment')
    attGr.addQuery('table_name', TABLES.EVIDENCE)
    attGr.addQuery('table_sys_id', evidenceSysId)
    attGr.setLimit(1)
    attGr.query()
    return attGr.hasNext()
}

export function validateEvidenceBeforeSave(current: GlideRecord, previous: GlideRecord): void {
    try {
        _validateEvidenceBeforeSaveImpl(current, previous)
    } catch (err) {
        abortWithError(current, `Application Evidence validation failed closed: ${err instanceof Error ? err.message : String(err)}`)
    }
}

function _validateEvidenceBeforeSaveImpl(current: GlideRecord, previous: GlideRecord): void {
    const currentUser = getCurrentUserId()
    const isAdmin = isInternMatchAdmin()
    const isNew = current.isNewRecord()

    const appId = String(current.getValue('application') || '')
    const reqId = String(current.getValue('requirement') || '')

    if (!appId || !reqId) {
        abortWithError(current, 'Application and Requirement references are mandatory for Application Evidence.')
        return
    }

    const appGr = new GlideRecord(TABLES.APPLICATION)
    if (!appGr.get(appId)) {
        abortWithError(current, 'Referenced Placement Application does not exist.')
        return
    }

    const appPlacementId = String(appGr.getValue('placement') || '')
    const appState = String(appGr.getValue('state') || '')
    const studentProfileId = String(appGr.getValue('student') || '')
    const ownerUserId = getProfileOwnerUserId(studentProfileId)
    const assignedAdviserId = String(appGr.getValue('adviser') || '')

    // Ensure requirement belongs to the same placement as the application
    const reqGr = new GlideRecord(TABLES.REQUIREMENT)
    if (!reqGr.get(reqId) || String(reqGr.getValue('placement') || '') !== appPlacementId) {
        abortWithError(current, 'Requirement must belong to the same Internship Placement as the application.')
        return
    }

    // Enforce one evidence record per (application, requirement) pair on insert
    if (isNew) {
        const dupEv = new GlideRecord(TABLES.EVIDENCE)
        dupEv.addQuery('application', appId)
        dupEv.addQuery('requirement', reqId)
        dupEv.setLimit(1)
        dupEv.query()
        if (dupEv.hasNext()) {
            abortWithError(
                current,
                'An evidence record for this requirement already exists on this application; update the existing record instead.'
            )
            return
        }
    }

    const isOwnerStudent = Boolean(ownerUserId && ownerUserId === currentUser)
    const isAssignedAdviser = Boolean(assignedAdviserId && assignedAdviserId === currentUser)

    if (!isAdmin) {
        if (!isOwnerStudent && !isAssignedAdviser) {
            abortWithError(current, 'Access denied: only the owning student, assigned adviser, or administrator may modify application evidence.')
            return
        }

        // Prevent reassigning application or requirement after creation
        if (!isNew) {
            if (isFieldChanged(current, previous, 'application') || isFieldChanged(current, previous, 'requirement')) {
                abortWithError(current, 'Application and Requirement references on Application Evidence cannot be reassigned.')
                return
            }
        }

        // Students cannot modify verified evidence or reviewer verification fields
        if (isOwnerStudent && !isAssignedAdviser) {
            if (!isNew && isTruthy(previous.getValue('verified'))) {
                abortWithError(current, 'Verified evidence cannot be modified by students unless un-verified for re-review by an adviser or administrator.')
                return
            }
            if (isNew) {
                if (
                    isTruthy(current.getValue('verified')) ||
                    String(current.getValue('reviewer') || '') ||
                    String(current.getValue('verified_at') || '') ||
                    String(current.getValue('notes') || '')
                ) {
                    abortWithError(current, 'Students cannot set evidence verification or reviewer fields.')
                    return
                }
            } else {
                if (
                    isBoolFieldChanged(current, previous, 'verified') ||
                    isFieldChanged(current, previous, 'reviewer') ||
                    isFieldChanged(current, previous, 'verified_at') ||
                    isFieldChanged(current, previous, 'notes')
                ) {
                    abortWithError(current, 'Students cannot modify evidence verification or reviewer fields.')
                    return
                }
            }

            if (!STUDENT_EDITABLE_APP_STATES.has(appState)) {
                abortWithError(current, `Evidence cannot be modified by students while application is in '${appState}' state.`)
                return
            }
        }
    }

    // Stamp or clear reviewer and verified_at on verification transitions
    if (isBoolFieldChanged(current, previous, 'verified')) {
        if (!isAdmin && !isAssignedAdviser) {
            abortWithError(current, 'Only the assigned adviser or an InternMatch administrator may verify or un-verify evidence.')
            return
        }
        const appOutcome = String(appGr.getValue('placement_outcome') || PLACEMENT_OUTCOME.NONE)
        if (!VERIFICATION_ALLOWED_APP_STATES.has(appState) || TERMINAL_OUTCOMES.has(appOutcome)) {
            abortWithError(
                current,
                `Evidence verification status cannot be changed while the application is in '${appState}' state or has a finalized outcome.`
            )
            return
        }
        if (isTruthy(current.getValue('verified'))) {
            const reqType = String(reqGr.getValue('requirement_type') || '')
            if (reqType === 'document' && !hasEvidenceAttachment(current.getUniqueValue())) {
                abortWithError(
                    current,
                    'Supporting document verification requires at least one uploaded attachment for document-type requirements.'
                )
                return
            }
            current.setValue('reviewer', currentUser)
            current.setValue('verified_at', nowUtcString())
        } else {
            const tsNow = nowUtcString()
            const existingNotes = String(current.getValue('notes') || '').trim()
            const auditLine = `[Unverified by ${currentUser} at ${tsNow}]`
            if (existingNotes.indexOf(auditLine) === -1) {
                current.setValue('notes', existingNotes ? `${existingNotes}\n${auditLine}` : auditLine)
            }
            current.setValue('reviewer', '')
            current.setValue('verified_at', '')
            gs.info(
                `IM_EVIDENCE_AUDIT action=unverify evidenceId=${current.getUniqueValue()} appId=${appId} reqId=${reqId} actor=${currentUser}`
            )
        }
    }
}

export function validateEvidenceBeforeDelete(current: GlideRecord): void {
    try {
        if (isPlatformAdmin()) return
        if (isTruthy(current.getValue('verified'))) {
            abortWithError(current, 'Verified Application Evidence records cannot be deleted.')
            return
        }
        if (!isInternMatchAdmin()) {
            abortWithError(current, 'Students and advisers cannot delete Application Evidence records.')
        }
    } catch (err) {
        abortWithError(current, `Application Evidence delete validation failed closed: ${err instanceof Error ? err.message : String(err)}`)
    }
}
