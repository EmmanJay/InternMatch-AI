export const TABLES = {
    PROFILE: 'x_2320703_internma_profile',
    PLACEMENT: 'x_2320703_internma_placement',
    REQUIREMENT: 'x_2320703_internma_req',
    RECOMMENDATION: 'x_2320703_internma_rec',
    APPLICATION: 'x_2320703_internma_app',
    EVIDENCE: 'x_2320703_internma_evidence',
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
    APP_STATE.SUBMITTED,
    APP_STATE.UNDER_ADVISER_REVIEW,
    APP_STATE.AWAITING_INFORMATION,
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
