export const SCOPE = 'x_2320703_internma' as const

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

export const ROLES = {
    STUDENT: 'x_2320703_internma.student',
    ADVISER: 'x_2320703_internma.adviser',
    ADMIN: 'x_2320703_internma.admin',
} as const

export const APPLICATION_STATES = {
    DRAFT: 'draft',
    SUBMITTED: 'submitted',
    UNDER_ADVISER_REVIEW: 'under_adviser_review',
    AWAITING_INFORMATION: 'awaiting_information',
    APPROVED: 'approved',
    REJECTED: 'rejected',
    PLACEMENT_CONFIRMED: 'placement_confirmed',
    WITHDRAWN: 'withdrawn',
} as const

export const PLACEMENT_OUTCOMES = {
    NONE: 'none',
    PLACEMENT_CONFIRMED: 'placement_confirmed',
    NOT_PLACED: 'not_placed',
    COMPLETED: 'completed',
} as const
