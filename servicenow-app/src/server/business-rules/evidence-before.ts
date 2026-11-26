import { GlideRecord } from '@servicenow/glide'
import { APP_STATE, TABLES } from '../lib/constants.ts'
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
        if (isTruthy(current.getValue('verified'))) {
            current.setValue('reviewer', currentUser)
            current.setValue('verified_at', nowUtcString())
        } else {
            current.setValue('reviewer', '')
            current.setValue('verified_at', '')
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

export function validateEvidenceAttachmentBeforeOp(current: GlideRecord): void {
    try {
        _validateEvidenceAttachmentBeforeOpImpl(current)
    } catch (err) {
        abortWithError(current, `Application Evidence attachment validation failed closed: ${err instanceof Error ? err.message : String(err)}`)
    }
}

function _validateEvidenceAttachmentBeforeOpImpl(current: GlideRecord): void {
    const tableName = String(current.getValue('table_name') || '')
    if (tableName !== TABLES.EVIDENCE) return
    if (isInternMatchAdmin()) return

    const evidenceId = String(current.getValue('table_sys_id') || '')
    if (!evidenceId) {
        abortWithError(current, 'Evidence attachment must reference a valid Application Evidence record.')
        return
    }

    const evGr = new GlideRecord(TABLES.EVIDENCE)
    if (!evGr.get(evidenceId)) {
        abortWithError(current, 'Target Application Evidence record not found.')
        return
    }

    const appGr = new GlideRecord(TABLES.APPLICATION)
    if (!appGr.get(String(evGr.getValue('application') || ''))) {
        abortWithError(current, 'Parent Placement Application not found for evidence attachment.')
        return
    }

    const currentUser = getCurrentUserId()
    const ownerUserId = getProfileOwnerUserId(String(appGr.getValue('student') || ''))
    const assignedAdviserId = String(appGr.getValue('adviser') || '')
    const isOwnerStudent = Boolean(ownerUserId && ownerUserId === currentUser)
    const isAssignedAdviser = Boolean(assignedAdviserId && assignedAdviserId === currentUser)

    if (!isOwnerStudent && !isAssignedAdviser) {
        abortWithError(current, 'Access denied: you are not authorized to modify attachments on this Application Evidence.')
        return
    }

    if (isTruthy(evGr.getValue('verified'))) {
        abortWithError(current, 'Attachments on verified Application Evidence cannot be added, replaced, or deleted without adviser re-verification.')
        return
    }

    if (isOwnerStudent && !isAssignedAdviser) {
        const appState = String(appGr.getValue('state') || '')
        if (!STUDENT_EDITABLE_APP_STATES.has(appState)) {
            abortWithError(current, `Evidence attachments cannot be modified by students while application is in '${appState}' state.`)
        }
    }
}
