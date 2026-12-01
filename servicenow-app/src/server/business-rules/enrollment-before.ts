import { GlideRecord } from '@servicenow/glide'
import { ENROLLMENT_STATUS, PERIOD_STATUS, TABLES } from '../lib/constants.ts'
import {
    abortWithError,
    getCurrentUserId,
    isFieldChanged,
    isInternMatchAdmin,
    isPlatformAdmin,
    isTruthy,
    nowUtcString,
} from '../lib/auth.ts'

const VALID_ENROLLMENT_STATUSES: ReadonlySet<string> = new Set([
    ENROLLMENT_STATUS.ACTIVE,
    ENROLLMENT_STATUS.TRANSFERRED,
    ENROLLMENT_STATUS.DROPPED,
    ENROLLMENT_STATUS.COMPLETED,
])

export function validateEnrollmentBeforeSave(current: GlideRecord, previous: GlideRecord): void {
    try {
        _validateEnrollmentBeforeSaveImpl(current, previous)
    } catch (err) {
        abortWithError(
            current,
            `Student Enrollment validation failed closed: ${err instanceof Error ? err.message : String(err)}`
        )
    }
}

function _validateEnrollmentBeforeSaveImpl(current: GlideRecord, previous: GlideRecord): void {
    const isAdmin = isInternMatchAdmin()
    const isSysAdmin = isPlatformAdmin()
    const isNew = current.isNewRecord()

    // 1. Admin-only mutation (students and advisers cannot self-enroll or alter enrollments)
    if (!isAdmin) {
        abortWithError(current, 'Access denied: only InternMatch administrators may create or modify Student Enrollments.')
        return
    }

    const studentProfileId = String(current.getValue('student') || '').trim()
    const sectionId = String(current.getValue('section') || '').trim()
    const status = String(current.getValue('status') || ENROLLMENT_STATUS.ACTIVE).trim()

    if (!studentProfileId) {
        abortWithError(current, 'A valid Student Profile is required for enrollment.')
        return
    }
    if (!sectionId) {
        abortWithError(current, 'A valid Academic Section is required for enrollment.')
        return
    }
    if (!VALID_ENROLLMENT_STATUSES.has(status)) {
        abortWithError(current, `Invalid enrollment status '${status}'.`)
        return
    }

    // 2. Preserve historical integrity: student and section references cannot be rewritten after insert
    if (!isNew && !isSysAdmin) {
        if (isFieldChanged(current, previous, 'student') || isFieldChanged(current, previous, 'section')) {
            abortWithError(
                current,
                'Enrollment student and section cannot be modified directly. Use InternMatchEnrollmentService.transferStudent() to preserve enrollment history.'
            )
            return
        }
    }

    // 3. Validate Student Profile exists
    const profGr = new GlideRecord(TABLES.PROFILE)
    if (!profGr.get(studentProfileId)) {
        abortWithError(current, 'Referenced Student Profile does not exist.')
        return
    }

    // 4. Validate Section exists and sync academic_period from Section
    const secGr = new GlideRecord(TABLES.SECTION)
    if (!secGr.get(sectionId)) {
        abortWithError(current, 'Referenced Academic Section does not exist.')
        return
    }
    const periodId = String(secGr.getValue('academic_period') || '').trim()
    if (!periodId) {
        abortWithError(current, 'Academic Section is missing its Academic Period reference.')
        return
    }
    current.setValue('academic_period', periodId)

    // 5. On insert or activation, section must be active and period must be active
    const prevStatus = !isNew ? String(previous.getValue('status') || '') : ''
    if (status === ENROLLMENT_STATUS.ACTIVE && (isNew || prevStatus !== ENROLLMENT_STATUS.ACTIVE)) {
        if (!isTruthy(secGr.getValue('active'))) {
            abortWithError(current, 'Cannot enroll a student into an inactive Academic Section.')
            return
        }
        const periodGr = new GlideRecord(TABLES.ACADEMIC_PERIOD)
        if (!periodGr.get(periodId) || String(periodGr.getValue('status') || '') !== PERIOD_STATUS.ACTIVE) {
            abortWithError(current, 'Cannot create an active enrollment in a Draft or Closed Academic Period.')
            return
        }
    }

    // 6. Stamp system-managed metadata on insert
    if (isNew) {
        if (!String(current.getValue('enrolled_at') || '')) {
            current.setValue('enrolled_at', nowUtcString())
        }
        if (!String(current.getValue('enrolled_by') || '')) {
            current.setValue('enrolled_by', getCurrentUserId())
        }
    }

    // 7. Compute active_enrollment_key (paired with DB unique index idx_im_enr_active_unique)
    if (status === ENROLLMENT_STATUS.ACTIVE) {
        const activeKey = `${studentProfileId}::${periodId}`
        current.setValue('active_enrollment_key', activeKey)

        const dupGr = new GlideRecord(TABLES.ENROLLMENT)
        dupGr.addQuery('active_enrollment_key', activeKey)
        if (!isNew) {
            dupGr.addQuery('sys_id', '!=', current.getUniqueValue())
        }
        dupGr.setLimit(1)
        dupGr.query()
        if (dupGr.next()) {
            abortWithError(
                current,
                'This student already has an active official enrollment in this Academic Period. Transfer or deactivate the existing enrollment first.'
            )
            return
        }
    } else {
        current.setValue('active_enrollment_key', '')
    }
}
