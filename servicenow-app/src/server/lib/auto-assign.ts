import { gs, GlideRecord } from '@servicenow/glide'
import {
    APP_STATE,
    ASSIGNMENT_LOG_ACTION,
    ASSIGNMENT_MODE,
    ENROLLMENT_STATUS,
    PERIOD_STATUS,
    ROLES,
    TABLES,
} from './constants.ts'
import { getCurrentUserId, isTruthy, nowUtcString } from './auth.ts'

function isActiveAdviserUser(userId: string): boolean {
    if (!userId) return false
    const u = new GlideRecord('sys_user')
    if (!u.get(userId) || !isTruthy(u.getValue('active'))) {
        return false
    }
    const r = new GlideRecord('sys_user_has_role')
    r.addQuery('user', userId)
    r.addQuery('role.name', ROLES.ADVISER)
    r.addQuery('state', 'active')
    r.setLimit(1)
    r.query()
    return r.next()
}

function writeAuditLog(entry: {
    application: string
    action_type: string
    previous_adviser?: string
    new_adviser?: string
    section?: string
    academic_period?: string
    acted_at?: string
    reason: string
}): string {
    const session = gs.getSession()
    if (session) {
        session.putClientData(
            'im_assign_log_ctx',
            JSON.stringify({ appId: entry.application, actionType: entry.action_type })
        )
    }
    try {
        const logGr = new GlideRecord(TABLES.ASSIGNMENT_LOG)
        logGr.initialize()
        logGr.setValue('application', entry.application)
        logGr.setValue('action_type', entry.action_type)
        if (entry.previous_adviser) logGr.setValue('previous_adviser', entry.previous_adviser)
        if (entry.new_adviser) logGr.setValue('new_adviser', entry.new_adviser)
        if (entry.section) logGr.setValue('section', entry.section)
        if (entry.academic_period) logGr.setValue('academic_period', entry.academic_period)
        logGr.setValue('acted_by', getCurrentUserId())
        logGr.setValue('acted_at', entry.acted_at || nowUtcString())
        logGr.setValue('reason', String(entry.reason || '').substring(0, 1000))
        return String(logGr.insert() || '')
    } finally {
        if (session) session.putClientData('im_assign_log_ctx', '')
    }
}

function routeToManualFallback(
    appGr: GlideRecord,
    appId: string,
    studentProfileId: string,
    reason: string,
    sectionId: string,
    periodId: string
): void {
    const session = gs.getSession()
    const nonce = String(gs.generateGUID() || '')
    if (session) {
        session.putClientData(
            'im_auto_fallback_ctx',
            JSON.stringify({
                appId: appId,
                studentProfileId: studentProfileId,
                actorUserId: getCurrentUserId(),
                expectedPrevState: APP_STATE.SUBMITTED,
                nonce: nonce,
            })
        )
    }
    let updated = false
    try {
        appGr.setValue('assignment_mode', ASSIGNMENT_MODE.MANUAL_FALLBACK)
        appGr.setValue('assignment_exception_reason', String(reason).substring(0, 500))
        if (periodId) appGr.setValue('academic_period', periodId)
        if (sectionId) appGr.setValue('section', sectionId)
        updated = Boolean(appGr.update())
    } finally {
        if (session) session.putClientData('im_auto_fallback_ctx', '')
    }

    if (updated) {
        writeAuditLog({
            application: appId,
            action_type: ASSIGNMENT_LOG_ACTION.MANUAL_FALLBACK,
            section: sectionId,
            academic_period: periodId,
            reason: reason,
        })
    }
}

export function autoAssignApplicationOnSubmit(appId: string): void {
    if (!appId) return
    const appGr = new GlideRecord(TABLES.APPLICATION)
    if (!appGr.get(appId)) return

    const state = String(appGr.getValue('state') || '')
    const existingAdviser = String(appGr.getValue('adviser') || '')
    const existingMode = String(appGr.getValue('assignment_mode') || ASSIGNMENT_MODE.NONE)
    if (state !== APP_STATE.SUBMITTED || existingAdviser || existingMode !== ASSIGNMENT_MODE.NONE) {
        return
    }

    const studentProfileId = String(appGr.getValue('student') || '')

    // 1. Resolve single current active academic period
    const periodGr = new GlideRecord(TABLES.ACADEMIC_PERIOD)
    periodGr.addQuery('status', PERIOD_STATUS.ACTIVE)
    periodGr.addQuery('is_current', true)
    periodGr.setLimit(2)
    periodGr.query()

    const periods: string[] = []
    while (periodGr.next()) {
        periods.push(String(periodGr.getUniqueValue()))
    }
    if (periods.length === 0) {
        routeToManualFallback(
            appGr,
            appId,
            studentProfileId,
            'No current active academic period is configured.',
            '',
            ''
        )
        return
    }
    if (periods.length > 1) {
        routeToManualFallback(
            appGr,
            appId,
            studentProfileId,
            'Multiple current active academic periods detected; manual administrative assignment required.',
            '',
            ''
        )
        return
    }
    const currentPeriodId = periods[0]

    // 2. Resolve single active official enrollment for student in current active period
    const enrGr = new GlideRecord(TABLES.ENROLLMENT)
    enrGr.addQuery('student', studentProfileId)
    enrGr.addQuery('academic_period', currentPeriodId)
    enrGr.addQuery('status', ENROLLMENT_STATUS.ACTIVE)
    enrGr.setLimit(2)
    enrGr.query()

    const sections: string[] = []
    while (enrGr.next()) {
        sections.push(String(enrGr.getValue('section') || ''))
    }
    if (sections.length === 0) {
        routeToManualFallback(
            appGr,
            appId,
            studentProfileId,
            'No active official section enrollment found for the current academic period.',
            '',
            currentPeriodId
        )
        return
    }
    if (sections.length > 1) {
        routeToManualFallback(
            appGr,
            appId,
            studentProfileId,
            'Multiple conflicting active enrollments found for the current academic period.',
            '',
            currentPeriodId
        )
        return
    }
    const sectionId = sections[0]

    // 3. Resolve active section and valid active primary adviser
    const secGr = new GlideRecord(TABLES.SECTION)
    if (!secGr.get(sectionId) || !isTruthy(secGr.getValue('active'))) {
        routeToManualFallback(
            appGr,
            appId,
            studentProfileId,
            'Enrolled academic section is missing or inactive.',
            sectionId,
            currentPeriodId
        )
        return
    }

    const primaryAdviserId = String(secGr.getValue('primary_adviser') || '')
    if (!primaryAdviserId) {
        routeToManualFallback(
            appGr,
            appId,
            studentProfileId,
            'Assigned academic section has no Primary Adviser configured.',
            sectionId,
            currentPeriodId
        )
        return
    }
    if (!isActiveAdviserUser(primaryAdviserId)) {
        routeToManualFallback(
            appGr,
            appId,
            studentProfileId,
            'Section Primary Adviser is inactive or lacks the active InternMatch Adviser role.',
            sectionId,
            currentPeriodId
        )
        return
    }

    // 4. Controlled trusted update: submitted -> under_adviser_review
    const session = gs.getSession()
    const nonce = String(gs.generateGUID() || '')
    const nowTs = nowUtcString()
    if (session) {
        session.putClientData(
            'im_auto_assign_ctx',
            JSON.stringify({
                appId: appId,
                studentProfileId: studentProfileId,
                sectionId: sectionId,
                periodId: currentPeriodId,
                adviserId: primaryAdviserId,
                actorUserId: getCurrentUserId(),
                expectedPrevState: APP_STATE.SUBMITTED,
                targetState: APP_STATE.UNDER_ADVISER_REVIEW,
                nonce: nonce,
            })
        )
        session.putClientData('im_assign_logged_app', appId)
    }

    let updated = false
    try {
        appGr.setValue('adviser', primaryAdviserId)
        appGr.setValue('section', sectionId)
        appGr.setValue('academic_period', currentPeriodId)
        appGr.setValue('assignment_mode', ASSIGNMENT_MODE.AUTOMATIC)
        appGr.setValue('assignment_exception_reason', '')
        appGr.setValue('assigned_at', nowTs)
        appGr.setValue('state', APP_STATE.UNDER_ADVISER_REVIEW)
        updated = Boolean(appGr.update())
    } finally {
        if (session) {
            session.putClientData('im_auto_assign_ctx', '')
            session.putClientData('im_assign_logged_app', '')
        }
    }

    if (!updated) {
        routeToManualFallback(
            appGr,
            appId,
            studentProfileId,
            'Controlled automatic assignment transition was rejected; routed to manual fallback.',
            sectionId,
            currentPeriodId
        )
        return
    }

    writeAuditLog({
        application: appId,
        action_type: ASSIGNMENT_LOG_ACTION.AUTO_ASSIGNED,
        new_adviser: primaryAdviserId,
        section: sectionId,
        academic_period: currentPeriodId,
        acted_at: nowTs,
        reason: 'Automatically routed to official section primary adviser.',
    })
}
