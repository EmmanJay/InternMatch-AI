import { gs, GlideRecord } from '@servicenow/glide'
import { APP_STATE, ASSIGNMENT_LOG_ACTION, ASSIGNMENT_MODE, TABLES } from '../lib/constants.ts'
import { getCurrentUserId, nowUtcString } from '../lib/auth.ts'

declare class InternMatchAssignmentService {
    autoAssignOnSubmit(appId: string): { ok: boolean; skipped?: boolean; error?: string }
}

/**
 * After-insert / after-update Business Rule on x_2320703_internma_app.
 *
 * 1. Automatic section-based adviser routing:
 *    Runs ONLY on a new application inserted in 'submitted' state, OR an update
 *    transitioning INTO 'submitted' from a non-'submitted' state (e.g., draft -> submitted),
 *    when adviser is empty and assignment_mode == 'none'.
 *    Unrelated updates to historical 'submitted' applications NEVER trigger routing.
 *
 * 2. Audit integrity fallback for direct native UI Action adviser assignment/reassignment:
 *    If an admin assigns or changes an adviser directly (e.g., via native UI Action) without
 *    going through InternMatchAssignmentService, append an audit log entry so assignment
 *    history cannot be silently bypassed.
 */
export function handleApplicationAssignmentAfterSave(current: GlideRecord, previous: GlideRecord): void {
    try {
        const appId = String(current.getUniqueValue() || '')
        if (!appId) return

        const currState = String(current.getValue('state') || '')
        const currAdviser = String(current.getValue('adviser') || '')
        const currMode = String(current.getValue('assignment_mode') || ASSIGNMENT_MODE.NONE)
        const isInsert = !previous || !String(previous.getUniqueValue() || '')
        const prevState = isInsert ? '' : String(previous.getValue('state') || '')
        const prevAdviser = isInsert ? '' : String(previous.getValue('adviser') || '')

        // Case 1: Genuine submission with no adviser and assignment_mode == 'none'
        const isGenuineSubmission =
            currState === APP_STATE.SUBMITTED &&
            !currAdviser &&
            currMode === ASSIGNMENT_MODE.NONE &&
            (isInsert || prevState !== APP_STATE.SUBMITTED)

        if (isGenuineSubmission) {
            const svc = new InternMatchAssignmentService()
            svc.autoAssignOnSubmit(appId)
            return
        }

        // Case 2: Direct admin assignment/reassignment (e.g., native UI Action) that did not already log via service
        const adviserChanged = !isInsert && currAdviser !== prevAdviser && Boolean(currAdviser)
        if (adviserChanged) {
            const session = gs.getSession()
            const loggedByService = session ? String(session.getClientData('im_assign_logged_app') || '') : ''
            if (loggedByService === appId) {
                if (session) session.clearClientData('im_assign_logged_app')
                return
            }

            const actionType = prevAdviser
                ? ASSIGNMENT_LOG_ACTION.REASSIGNED
                : ASSIGNMENT_LOG_ACTION.MANUAL_ASSIGNED

            if (session) {
                session.putClientData(
                    'im_assign_log_ctx',
                    JSON.stringify({ appId: appId, actionType: actionType })
                )
            }
            try {
                const logGr = new GlideRecord(TABLES.ASSIGNMENT_LOG)
                logGr.initialize()
                logGr.setValue('application', appId)
                logGr.setValue('action_type', actionType)
                if (prevAdviser) logGr.setValue('previous_adviser', prevAdviser)
                logGr.setValue('new_adviser', currAdviser)
                if (current.getValue('section')) logGr.setValue('section', String(current.getValue('section')))
                if (current.getValue('academic_period')) {
                    logGr.setValue('academic_period', String(current.getValue('academic_period')))
                }
                logGr.setValue('acted_by', getCurrentUserId())
                logGr.setValue('acted_at', nowUtcString())
                logGr.setValue(
                    'reason',
                    prevAdviser
                        ? 'Direct administrative adviser reassignment.'
                        : 'Direct administrative adviser assignment.'
                )
                logGr.insert()
            } finally {
                if (session) session.clearClientData('im_assign_log_ctx')
            }
        }
    } catch (err) {
        gs.error('InternMatch application-auto-assign-after error: ' + (err instanceof Error ? err.message : String(err)))
    }
}
