import { gs, GlideRecord } from '@servicenow/glide'
import {
    APP_STATE,
    ASSIGNMENT_MODE,
    buildActivePairKey,
    ENROLLMENT_STATUS,
    isActiveApplication,
    PERIOD_STATUS,
    PLACEMENT_OUTCOME,
    ROLES,
    TABLES,
    TERMINAL_OUTCOMES,
    WITHDRAWABLE_STATES,
} from '../lib/constants.ts'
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
import { evaluateEligibility } from '../lib/eligibility.ts'

const SYSTEM_MANAGED_APP_FIELDS = [
    'number',
    'submitted_at',
    'decision_at',
    'resubmitted_at',
    'confirmed_by',
    'confirmed_at',
    'outcome_at',
    'last_reminder_at',
    'reminder_count',
    'active_pair_key',
    'academic_period',
    'section',
    'assignment_mode',
    'assignment_exception_reason',
    'assigned_at',
] as const

const ALL_TRACKED_APP_FIELDS = [
    'number',
    'student',
    'placement',
    'adviser',
    'state',
    'placement_outcome',
    'reason',
    'adviser_request_notes',
    'student_resubmission_notes',
    'withdrawal_reason',
    'submitted_at',
    'decision_at',
    'resubmitted_at',
    'host_accepted',
    'host_acceptance_ref',
    'institutional_verified',
    'confirmed_by',
    'confirmed_at',
    'outcome_at',
    'last_reminder_at',
    'reminder_count',
    'active_pair_key',
    'academic_period',
    'section',
    'assignment_mode',
    'assignment_exception_reason',
    'assigned_at',
] as const

const AUTO_ASSIGN_ALLOWED_CHANGES: ReadonlySet<string> = new Set([
    'adviser',
    'section',
    'academic_period',
    'assignment_mode',
    'assignment_exception_reason',
    'assigned_at',
    'state',
])

const AUTO_FALLBACK_ALLOWED_CHANGES: ReadonlySet<string> = new Set([
    'section',
    'academic_period',
    'assignment_mode',
    'assignment_exception_reason',
])

function onlyAllowedFieldsChanged(
    current: GlideRecord,
    previous: GlideRecord,
    allowed: ReadonlySet<string>
): boolean {
    for (const field of ALL_TRACKED_APP_FIELDS) {
        if (allowed.has(field)) continue
        const changed =
            field === 'host_accepted' || field === 'institutional_verified'
                ? isBoolFieldChanged(current, previous, field)
                : isFieldChanged(current, previous, field)
        if (changed) return false
    }
    return true
}

function consumeVerifiedAutoAssignContext(
    current: GlideRecord,
    previous: GlideRecord,
    currentUser: string,
    studentProfileId: string
): boolean {
    try {
        const session = gs.getSession()
        if (!session) return false
        const raw = String(session.getClientData('im_auto_assign_ctx') || '')
        if (!raw) return false
        // Immediately consume (single-use)
        session.putClientData('im_auto_assign_ctx', '')
        const ctx = JSON.parse(raw)
        if (!ctx || typeof ctx !== 'object') return false
        if (!String(ctx.nonce || '')) return false
        if (String(ctx.appId || '') !== current.getUniqueValue()) return false
        if (String(ctx.studentProfileId || '') !== studentProfileId) return false
        if (String(ctx.actorUserId || '') !== currentUser) return false
        if (String(previous.getValue('state') || '') !== APP_STATE.SUBMITTED) return false
        if (String(current.getValue('state') || '') !== APP_STATE.UNDER_ADVISER_REVIEW) return false
        if (String(current.getValue('adviser') || '') !== String(ctx.adviserId || '')) return false
        if (String(current.getValue('section') || '') !== String(ctx.sectionId || '')) return false
        if (String(current.getValue('academic_period') || '') !== String(ctx.periodId || '')) return false
        if (String(current.getValue('assignment_mode') || '') !== ASSIGNMENT_MODE.AUTOMATIC) return false
        if (!onlyAllowedFieldsChanged(current, previous, AUTO_ASSIGN_ALLOWED_CHANGES)) return false

        // Re-verify live active enrollment and active section primary adviser server-side
        const enrGr = new GlideRecord(TABLES.ENROLLMENT)
        enrGr.addQuery('student', studentProfileId)
        enrGr.addQuery('section', String(ctx.sectionId))
        enrGr.addQuery('academic_period', String(ctx.periodId))
        enrGr.addQuery('status', ENROLLMENT_STATUS.ACTIVE)
        enrGr.addQuery('academic_period.status', PERIOD_STATUS.ACTIVE)
        enrGr.addQuery('academic_period.is_current', true)
        enrGr.setLimit(1)
        enrGr.query()
        if (!enrGr.next()) return false

        const secGr = new GlideRecord(TABLES.SECTION)
        if (!secGr.get(String(ctx.sectionId))) return false
        if (!isTruthy(secGr.getValue('active'))) return false
        if (String(secGr.getValue('primary_adviser') || '') !== String(ctx.adviserId)) return false

        return true
    } catch (_e) {
        try {
            gs.getSession().putClientData('im_auto_assign_ctx', '')
        } catch (_ignored) {
            // ignore
        }
        return false
    }
}

function consumeVerifiedAutoFallbackContext(
    current: GlideRecord,
    previous: GlideRecord,
    currentUser: string,
    studentProfileId: string
): boolean {
    try {
        const session = gs.getSession()
        if (!session) return false
        const raw = String(session.getClientData('im_auto_fallback_ctx') || '')
        if (!raw) return false
        session.putClientData('im_auto_fallback_ctx', '')
        const ctx = JSON.parse(raw)
        if (!ctx || typeof ctx !== 'object') return false
        if (!String(ctx.nonce || '')) return false
        if (String(ctx.appId || '') !== current.getUniqueValue()) return false
        if (String(ctx.studentProfileId || '') !== studentProfileId) return false
        if (String(ctx.actorUserId || '') !== currentUser) return false
        if (String(previous.getValue('state') || '') !== APP_STATE.SUBMITTED) return false
        if (String(current.getValue('state') || '') !== APP_STATE.SUBMITTED) return false
        if (String(current.getValue('assignment_mode') || '') !== ASSIGNMENT_MODE.MANUAL_FALLBACK) return false
        if (!onlyAllowedFieldsChanged(current, previous, AUTO_FALLBACK_ALLOWED_CHANGES)) return false
        return true
    } catch (_e) {
        try {
            gs.getSession().putClientData('im_auto_fallback_ctx', '')
        } catch (_ignored) {
            // ignore
        }
        return false
    }
}

const STUDENT_FORBIDDEN_FIELDS = [
    'adviser',
    'placement_outcome',
    'reason',
    'adviser_request_notes',
    'host_accepted',
    'host_acceptance_ref',
    'institutional_verified',
] as const

const ALLOWED_TRANSITIONS: Record<string, ReadonlySet<string>> = {
    [APP_STATE.DRAFT]: new Set([APP_STATE.SUBMITTED, APP_STATE.WITHDRAWN]),
    [APP_STATE.SUBMITTED]: new Set([APP_STATE.UNDER_ADVISER_REVIEW, APP_STATE.WITHDRAWN]),
    [APP_STATE.UNDER_ADVISER_REVIEW]: new Set([
        APP_STATE.AWAITING_INFORMATION,
        APP_STATE.APPROVED,
        APP_STATE.REJECTED,
        APP_STATE.WITHDRAWN,
    ]),
    [APP_STATE.AWAITING_INFORMATION]: new Set([
        APP_STATE.UNDER_ADVISER_REVIEW,
        APP_STATE.WITHDRAWN,
    ]),
    [APP_STATE.APPROVED]: new Set([APP_STATE.PLACEMENT_CONFIRMED, APP_STATE.AWAITING_INFORMATION, APP_STATE.WITHDRAWN]),
    [APP_STATE.REJECTED]: new Set([]),
    [APP_STATE.PLACEMENT_CONFIRMED]: new Set([]),
    [APP_STATE.WITHDRAWN]: new Set([]),
}

function hasProfileResumeAttachment(studentProfileId: string): boolean {
    if (!studentProfileId) return false
    const attGr = new GlideRecord('sys_attachment')
    attGr.addQuery('table_name', TABLES.PROFILE)
    attGr.addQuery('table_sys_id', studentProfileId)
    attGr.setLimit(1)
    attGr.query()
    return attGr.hasNext()
}

const NOT_PLACED_ELIGIBLE_STATES: ReadonlySet<string> = new Set([
    APP_STATE.UNDER_ADVISER_REVIEW,
    APP_STATE.APPROVED,
    APP_STATE.REJECTED,
])

function hasAllMandatoryDocumentAttachments(appSysId: string, placementSysId: string): { ok: boolean; missing: string[] } {
    const missing: string[] = []
    const reqGr = new GlideRecord(TABLES.REQUIREMENT)
    reqGr.addQuery('placement', placementSysId)
    reqGr.addQuery('mandatory', true)
    reqGr.addQuery('requirement_type', 'document')
    reqGr.query()

    while (reqGr.next()) {
        const reqId = reqGr.getUniqueValue()
        const reqName = String(reqGr.getValue('name') || reqId)
        const evGr = new GlideRecord(TABLES.EVIDENCE)
        evGr.addQuery('application', appSysId)
        evGr.addQuery('requirement', reqId)
        evGr.setLimit(1)
        evGr.query()
        if (!evGr.next()) {
            missing.push(reqName)
            continue
        }
        const attGr = new GlideRecord('sys_attachment')
        attGr.addQuery('table_name', TABLES.EVIDENCE)
        attGr.addQuery('table_sys_id', evGr.getUniqueValue())
        attGr.setLimit(1)
        attGr.query()
        if (!attGr.hasNext()) {
            missing.push(reqName)
        }
    }
    return { ok: missing.length === 0, missing }
}

function hasAllMandatoryEvidenceVerified(appSysId: string, placementSysId: string): { ok: boolean; missing: string[] } {
    const missing: string[] = []
    const reqGr = new GlideRecord(TABLES.REQUIREMENT)
    reqGr.addQuery('placement', placementSysId)
    reqGr.addQuery('mandatory', true)
    reqGr.addQuery('requirement_type', 'IN', 'document,other')
    reqGr.query()

    while (reqGr.next()) {
        const reqId = reqGr.getUniqueValue()
        const reqName = String(reqGr.getValue('name') || reqId)
        const reqType = String(reqGr.getValue('requirement_type') || '')
        const evGr = new GlideRecord(TABLES.EVIDENCE)
        evGr.addQuery('application', appSysId)
        evGr.addQuery('requirement', reqId)
        evGr.addQuery('verified', true)
        evGr.setLimit(1)
        evGr.query()
        if (!evGr.next()) {
            missing.push(reqName)
            continue
        }
        if (reqType === 'document') {
            const attGr = new GlideRecord('sys_attachment')
            attGr.addQuery('table_name', TABLES.EVIDENCE)
            attGr.addQuery('table_sys_id', evGr.getUniqueValue())
            attGr.setLimit(1)
            attGr.query()
            if (!attGr.hasNext()) {
                missing.push(`${reqName} (missing supporting attachment)`)
            }
        }
    }
    return { ok: missing.length === 0, missing }
}

export function validateApplicationBeforeSave(current: GlideRecord, previous: GlideRecord): void {
    try {
        _validateApplicationBeforeSaveImpl(current, previous)
    } catch (err) {
        abortWithError(current, `Placement Application validation failed closed: ${err instanceof Error ? err.message : String(err)}`)
    }
}

function _validateApplicationBeforeSaveImpl(current: GlideRecord, previous: GlideRecord): void {
    const currentUser = getCurrentUserId()
    const isAdmin = isInternMatchAdmin()
    const isSysAdmin = isPlatformAdmin()
    const isNew = current.isNewRecord()

    const studentProfileId = String(current.getValue('student') || '')
    const placementId = String(current.getValue('placement') || '')
    const studentOwnerUserId = getProfileOwnerUserId(studentProfileId)
    const assignedAdviserId = String(current.getValue('adviser') || '')
    const prevAdviserId = !isNew ? String(previous.getValue('adviser') || '') : ''

    const currState = String(current.getValue('state') || APP_STATE.DRAFT)
    const prevState = !isNew ? String(previous.getValue('state') || APP_STATE.DRAFT) : APP_STATE.DRAFT
    const currOutcome = String(current.getValue('placement_outcome') || PLACEMENT_OUTCOME.NONE)
    const prevOutcome = !isNew ? String(previous.getValue('placement_outcome') || PLACEMENT_OUTCOME.NONE) : PLACEMENT_OUTCOME.NONE

    const isOwnerStudent = Boolean(studentOwnerUserId && studentOwnerUserId === currentUser)
    const isAssignedAdviser = Boolean(assignedAdviserId && assignedAdviserId === currentUser)
    const isPrevAssignedAdviser = Boolean(prevAdviserId && prevAdviserId === currentUser)

    // Evaluate single-use trusted automatic assignment / fallback context on update
    const isTrustedAutoAssign =
        !isNew && !isAdmin && consumeVerifiedAutoAssignContext(current, previous, currentUser, studentProfileId)
    const isTrustedAutoFallback =
        !isNew &&
        !isAdmin &&
        !isTrustedAutoAssign &&
        consumeVerifiedAutoFallbackContext(current, previous, currentUser, studentProfileId)

    // 1. Validate core references exist
    if (!studentProfileId || !studentOwnerUserId) {
        abortWithError(current, 'A valid Student Profile is required.')
        return
    }
    if (!placementId) {
        abortWithError(current, 'A valid Internship Placement is required.')
        return
    }
    if (assignedAdviserId && (isNew || isFieldChanged(current, previous, 'adviser'))) {
        const advUser = new GlideRecord('sys_user')
        const advActive = advUser.get(assignedAdviserId) && isTruthy(advUser.getValue('active'))
        let hasAdvRole = false
        if (advActive) {
            const roleGr = new GlideRecord('sys_user_has_role')
            roleGr.addQuery('user', assignedAdviserId)
            roleGr.addQuery('role.name', ROLES.ADVISER)
            roleGr.addQuery('state', 'active')
            roleGr.setLimit(1)
            roleGr.query()
            hasAdvRole = roleGr.next()
        }
        if (!advActive || !hasAdvRole) {
            abortWithError(
                current,
                'Assigned Adviser must be an active user with the InternMatch Adviser role (x_2320703_internma.adviser).'
            )
            return
        }
    }

    // 2. Keep state and placement_outcome strictly separate
    if (currState === PLACEMENT_OUTCOME.NOT_PLACED || currState === PLACEMENT_OUTCOME.COMPLETED) {
        abortWithError(current, 'Not Placed and Completed are placement outcomes and cannot be set as application states.')
        return
    }

    // 3. Enforce actor access on update even when GlideRecord bypasses ACLs
    if (!isNew && !isAdmin && !isOwnerStudent && !isPrevAssignedAdviser) {
        abortWithError(current, 'Access denied: you are not authorized to modify this Placement Application.')
        return
    }

    // 4. Protect system-managed fields on create & update for all non-admin callers (students & advisers)
    if (!isAdmin && !isTrustedAutoAssign && !isTrustedAutoFallback) {
        for (const field of SYSTEM_MANAGED_APP_FIELDS) {
            if (isNew) {
                const val = String(current.getValue(field) || '')
                const allowedDefault =
                    (field === 'number' && (!val || /^IMA\d{5,}$/.test(val))) ||
                    (field === 'reminder_count' && (!val || val === '0')) ||
                    (field === 'assignment_mode' && (!val || val === ASSIGNMENT_MODE.NONE))
                if (val && !allowedDefault) {
                    abortWithError(current, `Field '${field}' is system-managed and cannot be set directly.`)
                    return
                }
            } else if (isFieldChanged(current, previous, field)) {
                abortWithError(current, `Field '${field}' is system-managed and cannot be modified directly.`)
                return
            }
        }

        if (!isNew) {
            if (isFieldChanged(current, previous, 'student') || isFieldChanged(current, previous, 'placement')) {
                abortWithError(current, 'Application student and placement references cannot be changed after creation.')
                return
            }
            if (isFieldChanged(current, previous, 'adviser')) {
                abortWithError(current, 'Only InternMatch administrators may assign or reassign an adviser.')
                return
            }
        }

        if (isOwnerStudent && !isPrevAssignedAdviser) {
            for (const field of STUDENT_FORBIDDEN_FIELDS) {
                if (isNew) {
                    const val = String(current.getValue(field) || '')
                    const isAllowedDefault =
                        (field === 'placement_outcome' && (!val || val === PLACEMENT_OUTCOME.NONE)) ||
                        ((field === 'host_accepted' || field === 'institutional_verified') &&
                            (!val || val === '0' || val === 'false'))
                    if (val && !isAllowedDefault) {
                        abortWithError(current, `Students cannot set privileged field '${field}'.`)
                        return
                    }
                } else {
                    const changed =
                        field === 'host_accepted' || field === 'institutional_verified'
                            ? isBoolFieldChanged(current, previous, field)
                            : isFieldChanged(current, previous, field)
                    if (changed) {
                        abortWithError(current, `Students cannot modify privileged field '${field}'.`)
                        return
                    }
                }
            }
        }
    }

    // 5. Insert rules (student-initiated creation; no unjustified admin shortcut)
    if (isNew) {
        if (!isOwnerStudent && !isSysAdmin) {
            abortWithError(current, 'Access denied: only the owning student may create a Placement Application.')
            return
        }
        if (currState !== APP_STATE.DRAFT && currState !== APP_STATE.SUBMITTED) {
            abortWithError(current, `New applications must start in Draft or Submitted state (attempted: ${currState}).`)
            return
        }
        if (currOutcome !== PLACEMENT_OUTCOME.NONE) {
            abortWithError(current, 'New applications cannot be created with a finalized placement outcome.')
            return
        }

        if (currState === APP_STATE.SUBMITTED && !hasProfileResumeAttachment(studentProfileId)) {
            abortWithError(
                current,
                'A résumé PDF must be attached to your Student Profile before submitting an internship application. Please upload your résumé on the Profile page and try again.'
            )
            return
        }

        const eligibility = evaluateEligibility(studentProfileId, placementId)
        if (!eligibility.eligible) {
            abortWithError(
                current,
                `Application blocked by eligibility rules: ${eligibility.missingRequirements.join(' ')}`
            )
            return
        }
    }

    // 6. Block any state transition once a terminal placement_outcome has been recorded
    if (!isNew && TERMINAL_OUTCOMES.has(prevOutcome) && currState !== prevState) {
        abortWithError(current, `Application state cannot change after terminal outcome '${prevOutcome}' has been recorded.`)
        return
    }

    // 7. State transition & actor authorization matrix (on update)
    if (!isNew && currState !== prevState) {
        const allowedTargets = ALLOWED_TRANSITIONS[prevState]
        if (!allowedTargets || !allowedTargets.has(currState)) {
            abortWithError(current, `Illegal application state transition: ${prevState} -> ${currState}.`)
            return
        }

        // Draft -> Submitted (owning student only per approved Gate 0 matrix)
        if (prevState === APP_STATE.DRAFT && currState === APP_STATE.SUBMITTED) {
            if (!isOwnerStudent) {
                abortWithError(current, 'Only the owning student may submit a Draft application.')
                return
            }
            if (!hasProfileResumeAttachment(studentProfileId)) {
                abortWithError(
                    current,
                    'A résumé PDF must be attached to your Student Profile before submitting an internship application. Please upload your résumé on the Profile page and try again.'
                )
                return
            }
            const eligibility = evaluateEligibility(studentProfileId, placementId, current.getUniqueValue())
            if (!eligibility.eligible) {
                abortWithError(
                    current,
                    `Submission blocked by eligibility rules: ${eligibility.missingRequirements.join(' ')}`
                )
                return
            }
        }

        // Submitted -> Under Adviser Review (explicit adviser assignment by InternMatch Admin or verified Auto-Assign)
        if (prevState === APP_STATE.SUBMITTED && currState === APP_STATE.UNDER_ADVISER_REVIEW) {
            if (!isAdmin && !isTrustedAutoAssign) {
                abortWithError(current, 'Only an InternMatch administrator or verified section auto-assignment may move an application to Under Adviser Review.')
                return
            }
            if (!assignedAdviserId) {
                abortWithError(current, 'An Assigned Adviser must be specified before moving to Under Adviser Review.')
                return
            }
        }

        // Under Adviser Review or Approved -> Awaiting Information (Request Information — assigned adviser or admin)
        if (
            (prevState === APP_STATE.UNDER_ADVISER_REVIEW || prevState === APP_STATE.APPROVED) &&
            currState === APP_STATE.AWAITING_INFORMATION
        ) {
            if (!isPrevAssignedAdviser && !isAdmin) {
                abortWithError(current, 'Only the explicitly assigned adviser or an InternMatch administrator may request additional information.')
                return
            }
            if (!String(current.getValue('adviser_request_notes') || '').trim()) {
                abortWithError(current, 'Adviser Information Request notes are required when requesting missing information.')
                return
            }
            if (prevState === APP_STATE.APPROVED) {
                // Clear stale approval timestamp when returning an Approved application for evidence correction
                current.setValue('decision_at', '')
                gs.info(
                    `IM_APP_AUDIT action=return_approved_for_info appId=${current.getUniqueValue()} actor=${currentUser}`
                )
            }
        }

        // Awaiting Information -> Under Adviser Review (Student Resubmission — owning student only, distinct operation)
        if (prevState === APP_STATE.AWAITING_INFORMATION && currState === APP_STATE.UNDER_ADVISER_REVIEW) {
            if (!isOwnerStudent) {
                abortWithError(current, 'Only the owning student may resubmit missing information to resume adviser review.')
                return
            }
            if (!String(current.getValue('student_resubmission_notes') || '').trim()) {
                abortWithError(current, 'Student Resubmission Response is required when returning from Awaiting Information.')
                return
            }
            const docCheck = hasAllMandatoryDocumentAttachments(current.getUniqueValue(), placementId)
            if (!docCheck.ok) {
                abortWithError(
                    current,
                    `Resubmission blocked: upload supporting document attachment(s) for mandatory requirement(s): ${docCheck.missing.join(', ')}.`
                )
                return
            }
            current.setValue('resubmitted_at', nowUtcString())
        }

        // Under Adviser Review -> Approved or Rejected (assigned adviser only)
        if (
            prevState === APP_STATE.UNDER_ADVISER_REVIEW &&
            (currState === APP_STATE.APPROVED || currState === APP_STATE.REJECTED)
        ) {
            if (!isPrevAssignedAdviser) {
                abortWithError(current, 'Only the explicitly assigned adviser may approve or reject this application.')
                return
            }
            if (currState === APP_STATE.APPROVED) {
                const evCheck = hasAllMandatoryEvidenceVerified(current.getUniqueValue(), placementId)
                if (!evCheck.ok) {
                    abortWithError(
                        current,
                        `Adviser approval blocked: mandatory requirement(s) must be complete and verified before approval: ${evCheck.missing.join(', ')}.`
                    )
                    return
                }
            }
            if (currState === APP_STATE.REJECTED && !String(current.getValue('reason') || '').trim()) {
                abortWithError(current, 'A rejection reason is required when rejecting an application.')
                return
            }
            current.setValue('decision_at', nowUtcString())
        }

        // Approved -> Placement Confirmed (Phase 5 confirmation guard)
        if (prevState === APP_STATE.APPROVED && currState === APP_STATE.PLACEMENT_CONFIRMED) {
            if (!isAdmin && !isPrevAssignedAdviser) {
                abortWithError(current, 'Only authorized placement staff (admin or assigned adviser) may confirm placement.')
                return
            }
            if (!isTruthy(current.getValue('host_accepted'))) {
                abortWithError(current, 'Placement cannot be confirmed without documented host acceptance.')
                return
            }
            if (!isTruthy(current.getValue('institutional_verified'))) {
                abortWithError(current, 'Institutional placement requirements must be verified before confirming placement.')
                return
            }
            const evCheck = hasAllMandatoryEvidenceVerified(current.getUniqueValue(), placementId)
            if (!evCheck.ok) {
                abortWithError(
                    current,
                    `Placement confirmation blocked: unverified mandatory requirement(s): ${evCheck.missing.join(', ')}.`
                )
                return
            }
            // Re-verify deterministic eligibility and best-effort capacity (non-atomic; see report)
            const eligibility = evaluateEligibility(studentProfileId, placementId, current.getUniqueValue())
            if (!eligibility.eligible) {
                abortWithError(
                    current,
                    `Placement confirmation blocked by eligibility/capacity checks: ${eligibility.missingRequirements.join(' ')}`
                )
                return
            }
            current.setValue('confirmed_by', currentUser)
            current.setValue('confirmed_at', nowUtcString())
            current.setValue('placement_outcome', PLACEMENT_OUTCOME.PLACEMENT_CONFIRMED)
            current.setValue('outcome_at', nowUtcString())
        }

        // Student-initiated withdrawal (owning student only, allowed non-terminal pre-confirmation states)
        if (currState === APP_STATE.WITHDRAWN) {
            if (!WITHDRAWABLE_STATES.has(prevState) || prevOutcome !== PLACEMENT_OUTCOME.NONE) {
                abortWithError(current, `Applications in '${prevState}' state with outcome '${prevOutcome}' cannot be withdrawn.`)
                return
            }
            if (!isOwnerStudent) {
                abortWithError(current, 'Withdrawal is a student-initiated action restricted to the owning student.')
                return
            }
            if (!String(current.getValue('withdrawal_reason') || '').trim()) {
                abortWithError(current, 'A withdrawal reason is required when withdrawing an application.')
                return
            }
        }
    }

    // 8. Placement Outcome transition & reversal protection (separate from state; Phase 8 Step 20)
    const effectiveOutcome = String(current.getValue('placement_outcome') || PLACEMENT_OUTCOME.NONE)
    const isConfirmingNow = !isNew && prevState === APP_STATE.APPROVED && currState === APP_STATE.PLACEMENT_CONFIRMED
    if (!isNew && effectiveOutcome !== prevOutcome && !isConfirmingNow) {
        if (!isAdmin && !isPrevAssignedAdviser) {
            abortWithError(current, 'Only authorized advisers or InternMatch administrators may record placement outcomes.')
            return
        }
        if (TERMINAL_OUTCOMES.has(prevOutcome) && !isSysAdmin) {
            abortWithError(current, `Finalized placement outcome '${prevOutcome}' cannot be reversed or modified.`)
            return
        }
        if (effectiveOutcome === PLACEMENT_OUTCOME.NONE && !isSysAdmin) {
            abortWithError(current, 'Placement outcome cannot be cleared back to None once recorded.')
            return
        }
        if (effectiveOutcome === PLACEMENT_OUTCOME.PLACEMENT_CONFIRMED) {
            abortWithError(current, 'Placement Confirmed outcome can only be set through the Approved -> Placement Confirmed transition.')
            return
        }
        if (prevState === APP_STATE.PLACEMENT_CONFIRMED && !isSysAdmin) {
            abortWithError(current, 'Placement Confirmed is the final application state; post-confirmation outcome changes are not permitted.')
            return
        }
        if (effectiveOutcome === PLACEMENT_OUTCOME.COMPLETED && !isSysAdmin) {
            abortWithError(current, 'Post-confirmation completion tracking is retired; Placement Confirmed is the final successful state.')
            return
        }
        if (effectiveOutcome === PLACEMENT_OUTCOME.NOT_PLACED && !NOT_PLACED_ELIGIBLE_STATES.has(currState)) {
            abortWithError(current, `Not Placed outcome cannot be recorded while application is in '${currState}' state.`)
            return
        }
        if (effectiveOutcome === PLACEMENT_OUTCOME.NOT_PLACED && !String(current.getValue('reason') || '').trim()) {
            abortWithError(current, 'A reason is required when marking an application Not Placed.')
            return
        }
        current.setValue('outcome_at', nowUtcString())
    }

    // 9. Duplicate active application check + active_pair_key maintenance
    // Cleared consistently on ALL terminal states and outcomes (Withdrawn, Rejected, Not Placed, Completed)
    const finalOutcome = String(current.getValue('placement_outcome') || PLACEMENT_OUTCOME.NONE)
    const active = isActiveApplication(currState, finalOutcome)
    if (active) {
        const dupGr = new GlideRecord(TABLES.APPLICATION)
        dupGr.addQuery('student', studentProfileId)
        dupGr.addQuery('placement', placementId)
        dupGr.addQuery('state', 'NOT IN', `${APP_STATE.REJECTED},${APP_STATE.WITHDRAWN}`)
        dupGr.addQuery('placement_outcome', 'NOT IN', `${PLACEMENT_OUTCOME.NOT_PLACED},${PLACEMENT_OUTCOME.COMPLETED}`)
        if (!isNew) {
            dupGr.addQuery('sys_id', '!=', current.getUniqueValue())
        }
        dupGr.setLimit(1)
        dupGr.query()
        if (dupGr.next()) {
            abortWithError(current, 'Duplicate active application blocked: an active application already exists for this student and placement.')
            return
        }
        current.setValue('active_pair_key', buildActivePairKey(studentProfileId, placementId, currState, finalOutcome))
    } else {
        current.setValue('active_pair_key', '')
    }

    // 10. Stamp submitted_at on first entry into Submitted
    if (currState === APP_STATE.SUBMITTED && !String(current.getValue('submitted_at') || '')) {
        current.setValue('submitted_at', nowUtcString())
    }
}
