import { gs, GlideRecord } from '@servicenow/glide'
import { ASSIGNMENT_LOG_ACTION, TABLES } from '../lib/constants.ts'
import { abortWithError, getCurrentUserId, isInternMatchAdmin, nowUtcString } from '../lib/auth.ts'

const VALID_ACTIONS: ReadonlySet<string> = new Set([
    ASSIGNMENT_LOG_ACTION.AUTO_ASSIGNED,
    ASSIGNMENT_LOG_ACTION.MANUAL_FALLBACK,
    ASSIGNMENT_LOG_ACTION.MANUAL_ASSIGNED,
    ASSIGNMENT_LOG_ACTION.REASSIGNED,
])

function consumeTrustedAssignLogContext(appId: string, actionType: string): boolean {
    try {
        const session = gs.getSession()
        if (!session) return false
        const raw = String(session.getClientData('im_assign_log_ctx') || '')
        if (!raw) return false
        session.putClientData('im_assign_log_ctx', '')
        const ctx = JSON.parse(raw)
        if (!ctx || typeof ctx !== 'object') return false
        if (String(ctx.appId || '') !== appId) return false
        if (String(ctx.actionType || '') !== actionType) return false
        return true
    } catch (_e) {
        try {
            gs.getSession().putClientData('im_assign_log_ctx', '')
        } catch (_ignored) {
            // ignore
        }
        return false
    }
}

export function validateAssignmentLogBeforeSave(current: GlideRecord, _previous: GlideRecord): void {
    try {
        // Strictly append-only: no updates permitted
        if (!current.isNewRecord()) {
            abortWithError(current, 'Adviser Assignment Log records are immutable and cannot be modified.')
            return
        }

        const appId = String(current.getValue('application') || '').trim()
        const actionType = String(current.getValue('action_type') || '').trim()

        if (!appId) {
            abortWithError(current, 'Assignment Log requires a valid Placement Application reference.')
            return
        }
        if (!VALID_ACTIONS.has(actionType)) {
            abortWithError(current, `Invalid assignment log action_type '${actionType}'.`)
            return
        }

        const trusted = consumeTrustedAssignLogContext(appId, actionType)
        if (!trusted && !isInternMatchAdmin()) {
            abortWithError(current, 'Access denied: only InternMatchAssignmentService or administrators may append Assignment Logs.')
            return
        }

        const appGr = new GlideRecord(TABLES.APPLICATION)
        if (!appGr.get(appId)) {
            abortWithError(current, 'Referenced Placement Application does not exist.')
            return
        }

        if (!String(current.getValue('acted_by') || '')) {
            current.setValue('acted_by', getCurrentUserId())
        }
        if (!String(current.getValue('acted_at') || '')) {
            current.setValue('acted_at', nowUtcString())
        }
    } catch (err) {
        abortWithError(
            current,
            `Assignment Log validation failed closed: ${err instanceof Error ? err.message : String(err)}`
        )
    }
}
