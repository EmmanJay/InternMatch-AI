export const TABLES = {
    PROFILE: 'x_2320703_internma_profile',
    PLACEMENT: 'x_2320703_internma_placement',
    REQUIREMENT: 'x_2320703_internma_req',
    RECOMMENDATION: 'x_2320703_internma_rec',
    APPLICATION: 'x_2320703_internma_app',
    EVIDENCE: 'x_2320703_internma_evidence',
    ACADEMIC_PERIOD: 'x_2320703_internma_academic_period',
    SECTION: 'x_2320703_internma_section',
    ENROLLMENT: 'x_2320703_internma_enrollment',
    ASSIGNMENT_LOG: 'x_2320703_internma_assignment_log',
    MANAGED_ACCOUNT: 'x_2320703_internma_managed_account',
} as const

export const PERIOD_STATUS = {
    DRAFT: 'draft',
    ACTIVE: 'active',
    CLOSED: 'closed',
} as const

export const SEMESTER = {
    FIRST: '1st_semester',
    SECOND: '2nd_semester',
    SUMMER: 'summer',
} as const

export const ENROLLMENT_STATUS = {
    ACTIVE: 'active',
    TRANSFERRED: 'transferred',
    DROPPED: 'dropped',
    COMPLETED: 'completed',
} as const

export const ASSIGNMENT_MODE = {
    NONE: 'none',
    AUTOMATIC: 'automatic',
    MANUAL: 'manual',
    MANUAL_FALLBACK: 'manual_fallback',
    REASSIGNED: 'reassigned',
} as const

export const ASSIGNMENT_LOG_ACTION = {
    AUTO_ASSIGNED: 'auto_assigned',
    MANUAL_FALLBACK: 'manual_fallback',
    MANUAL_ASSIGNED: 'manual_assigned',
    REASSIGNED: 'reassigned',
} as const

export const MANAGED_ACCOUNT_TYPE = {
    STUDENT: 'student',
    ADVISER: 'adviser',
} as const

export const MANAGED_OWNERSHIP_SOURCE = {
    PROVISIONED: 'provisioned',
    ASSOCIATED: 'associated',
} as const

export const MANAGED_ACCOUNT_STATUS = {
    ACTIVE: 'active',
    INACTIVE: 'inactive',
} as const

export const ROLES = {
    STUDENT: 'x_2320703_internma.student',
    ADVISER: 'x_2320703_internma.adviser',
    ADMIN: 'x_2320703_internma.admin',
} as const

export const PROFILE_STATUS = {
    DRAFT: 'draft',
    READY_FOR_REVIEW: 'ready_for_review',
} as const

export const EXTRACTION_STATUS = {
    NOT_STARTED: 'not_started',
    PROCESSING: 'processing',
    COMPLETED: 'completed',
    VERIFIED: 'verified',
    FAILED: 'failed',
} as const

export const PLACEMENT_APPROVAL = {
    DRAFT: 'draft',
    APPROVED: 'approved',
    CLOSED: 'closed',
} as const

export const APP_STATE = {
    DRAFT: 'draft',
    SUBMITTED: 'submitted',
    UNDER_ADVISER_REVIEW: 'under_adviser_review',
    AWAITING_INFORMATION: 'awaiting_information',
    APPROVED: 'approved',
    REJECTED: 'rejected',
    PLACEMENT_CONFIRMED: 'placement_confirmed',
    WITHDRAWN: 'withdrawn',
} as const

export const PLACEMENT_OUTCOME = {
    NONE: 'none',
    PLACEMENT_CONFIRMED: 'placement_confirmed',
    NOT_PLACED: 'not_placed',
    COMPLETED: 'completed',
} as const

export const WITHDRAWABLE_STATES: ReadonlySet<string> = new Set([
    APP_STATE.DRAFT,
    APP_STATE.SUBMITTED,
    APP_STATE.UNDER_ADVISER_REVIEW,
    APP_STATE.AWAITING_INFORMATION,
    APP_STATE.APPROVED,
])

export const TERMINAL_STATES: ReadonlySet<string> = new Set([
    APP_STATE.REJECTED,
    APP_STATE.WITHDRAWN,
])

export const TERMINAL_OUTCOMES: ReadonlySet<string> = new Set([
    PLACEMENT_OUTCOME.NOT_PLACED,
    PLACEMENT_OUTCOME.COMPLETED,
])

export function isActiveApplication(state: string, outcome: string): boolean {
    if (TERMINAL_STATES.has(state)) return false
    if (TERMINAL_OUTCOMES.has(outcome)) return false
    return true
}

export function buildActivePairKey(studentProfileId: string, placementId: string, state: string, outcome: string): string {
    if (!studentProfileId || !placementId) return ''
    if (!isActiveApplication(state, outcome)) return ''
    return `${studentProfileId}:${placementId}`
}
