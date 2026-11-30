import { GlideRecord, gs } from '@servicenow/glide'
import { APP_STATE, ROLES } from '../lib/constants.ts'
import { getCurrentUserId, getProfileOwnerUserId, isFieldChanged } from '../lib/auth.ts'

/**
 * M3-04 / M3-AUD-11: Synchronous Before Update Business Rule (Order 50, before Member 1 Order 100).
 * Transitions an application from awaiting_information -> under_adviser_review ONLY when:
 *  1. The current state is awaiting_information,
 *  2. student_resubmission_notes changed and is non-empty, AND
 *  3. The executing session user holds the student role AND is the owning student
 *     (prevents admin edits or non-student profile owners from triggering student resubmission).
 * Member 1's Order 100 validation rule then verifies the transition and stamps resubmitted_at in the same transaction.
 */
export function handleStudentResubmissionBefore(current: GlideRecord, previous: GlideRecord): void {
    if (current.isNewRecord()) return

    const currState = String(current.getValue('state') || '')
    if (currState !== APP_STATE.AWAITING_INFORMATION) return

    if (!isFieldChanged(current, previous, 'student_resubmission_notes')) return

    const notes = String(current.getValue('student_resubmission_notes') || '').trim()
    if (!notes) return

    if (!gs.hasRole(ROLES.STUDENT)) {
        return
    }

    const studentProfileId = String(current.getValue('student') || '')
    const ownerUserId = getProfileOwnerUserId(studentProfileId)
    const currentUserId = getCurrentUserId()

    if (!ownerUserId || ownerUserId !== currentUserId) {
        return
    }

    current.setValue('state', APP_STATE.UNDER_ADVISER_REVIEW)
}
