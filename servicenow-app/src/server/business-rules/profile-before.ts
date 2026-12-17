import { gs, GlideRecord } from '@servicenow/glide'
import { ENROLLMENT_STATUS, EXTRACTION_STATUS, PERIOD_STATUS, PROFILE_STATUS, TABLES } from '../lib/constants.ts'
import {
    abortWithError,
    getCurrentUserId,
    isBoolFieldChanged,
    isFieldChanged,
    isInternMatchAdmin,
    isTruthy,
    nowUtcString,
} from '../lib/auth.ts'

function hasActiveOfficialEnrollment(profileSysId: string): boolean {
    if (!profileSysId) return false
    const enrGr = new GlideRecord(TABLES.ENROLLMENT)
    enrGr.addQuery('student', profileSysId)
    enrGr.addQuery('status', ENROLLMENT_STATUS.ACTIVE)
    enrGr.addQuery('academic_period.status', PERIOD_STATUS.ACTIVE)
    enrGr.setLimit(1)
    enrGr.query()
    return enrGr.hasNext()
}

const PRIVILEGED_PROFILE_FIELDS = [
    'profile_status',
    'consent_timestamp',
    'extraction_status',
    'extraction_error',
    'extracted_data_json',
    'last_extracted_at',
    'active_resume_attachment',
    'extracted_attachment_id',
    'latest_match_batch_id',
    'latest_match_generated_at',
    'latest_match_checked_at',
    'latest_match_input_hash',
    'latest_match_source',
    'latest_match_status',
    'match_lock_token',
    'match_lock_at',
    'semantic_cache_json',
] as const

const TRUSTED_PROFILE_SESSION_KEY = 'im_profile_trusted_write'

export function validateProfileBeforeSave(current: GlideRecord, previous: GlideRecord): void {
    try {
        _validateProfileBeforeSaveImpl(current, previous)
    } catch (err) {
        abortWithError(current, `Student Profile validation failed closed: ${err instanceof Error ? err.message : String(err)}`)
    }
}

function _validateProfileBeforeSaveImpl(current: GlideRecord, previous: GlideRecord): void {
    const currentUser = getCurrentUserId()
    const isAdmin = isInternMatchAdmin()
    const isNew = current.isNewRecord()

    let isTrustedSystemWrite = false
    try {
        const sess = gs.getSession()
        if (sess) {
            const tok = String(sess.getClientData(TRUSTED_PROFILE_SESSION_KEY) || '')
            const expected = !isNew ? `authorized:${current.getUniqueValue()}` : ''
            if (expected && tok === expected) {
                isTrustedSystemWrite = true
            }
            if (tok) sess.putClientData(TRUSTED_PROFILE_SESSION_KEY, '')
        }
    } catch (_e) {}

    // 1. Default user on insert for non-admin students and enforce ownership
    let ownerId = String(current.getValue('user') || '')
    if (isNew && !ownerId && currentUser) {
        current.setValue('user', currentUser)
        ownerId = currentUser
    }

    if (!isAdmin) {
        if (isNew && ownerId !== currentUser) {
            abortWithError(current, 'Students may only create a profile for their own user account.')
            return
        }
        if (!isNew) {
            const prevOwner = String(previous.getValue('user') || '')
            if (prevOwner !== currentUser) {
                abortWithError(current, 'Access denied: you may only update your own Student Profile.')
                return
            }
            if (ownerId !== prevOwner) {
                abortWithError(current, 'Profile ownership cannot be reassigned.')
                return
            }
        }
    }

    // 2. Protect privileged / system-managed fields on create & update for non-admins
    if (!isAdmin && !isTrustedSystemWrite) {
        for (const field of PRIVILEGED_PROFILE_FIELDS) {
            if (isNew) {
                const val = String(current.getValue(field) || '')
                const allowedDefault =
                    (field === 'profile_status' && (!val || val === PROFILE_STATUS.DRAFT)) ||
                    (field === 'extraction_status' && (!val || val === EXTRACTION_STATUS.NOT_STARTED))
                if (val && !allowedDefault) {
                    abortWithError(current, `Field '${field}' is system-managed and cannot be set directly.`)
                    return
                }
            } else if (isFieldChanged(current, previous, field)) {
                abortWithError(current, `Field '${field}' is protected and cannot be modified directly.`)
                return
            }
        }

        // Student may only set verified_by_student to true when extraction_status is completed or verified
        if (isBoolFieldChanged(current, previous, 'verified_by_student') && isTruthy(current.getValue('verified_by_student'))) {
            const extStatus = String(current.getValue('extraction_status') || '')
            if (extStatus !== EXTRACTION_STATUS.COMPLETED && extStatus !== EXTRACTION_STATUS.VERIFIED) {
                abortWithError(current, 'Extracted profile can only be marked verified after extraction has completed.')
                return
            }
        }

        // Decision 2: Lock student self-edits to program and year_level while an active official enrollment exists
        if (!isNew && (isFieldChanged(current, previous, 'program') || isFieldChanged(current, previous, 'year_level'))) {
            if (hasActiveOfficialEnrollment(current.getUniqueValue())) {
                abortWithError(
                    current,
                    'Academic Program and Year Level are synchronized from your official active section enrollment and cannot be edited directly.'
                )
                return
            }
        }
    }

    // 3. Enforce mandatory fields server-side (Phase 1 Step 3 / T03 / B04)
    const missingFields: string[] = []
    if (!ownerId) missingFields.push('Student User')
    if (!String(current.getValue('program') || '').trim()) missingFields.push('Academic Program')
    const yearLevel = parseInt(String(current.getValue('year_level') || '0'), 10)
    if (isNaN(yearLevel) || yearLevel < 1 || yearLevel > 6) missingFields.push('Year Level (1-6)')
    if (!String(current.getValue('skills') || '').trim()) missingFields.push('Technical Skills')
    if (!String(current.getValue('interests') || '').trim()) missingFields.push('Interests')
    if (!String(current.getValue('availability') || '').trim()) missingFields.push('Availability')

    if (missingFields.length > 0) {
        abortWithError(current, `Student Profile is incomplete. Required fields: ${missingFields.join(', ')}.`)
        return
    }

    // 4. Prevent duplicate profile for the same sys_user (paired with DB unique index on user)
    const dupGr = new GlideRecord(TABLES.PROFILE)
    dupGr.addQuery('user', ownerId)
    if (!isNew) {
        dupGr.addQuery('sys_id', '!=', current.getUniqueValue())
    }
    dupGr.setLimit(1)
    dupGr.query()
    if (dupGr.next()) {
        abortWithError(current, 'A Student Profile already exists for this ServiceNow user.')
        return
    }

    // 5. System-managed timestamps and status stamping
    if (isTruthy(current.getValue('consent_given')) && !String(current.getValue('consent_timestamp') || '')) {
        current.setValue('consent_timestamp', nowUtcString())
    }
    if (!isTruthy(current.getValue('consent_given'))) {
        current.setValue('consent_timestamp', '')
        if (!isNew && isBoolFieldChanged(current, previous, 'consent_given')) {
            // Consent revoked: invalidate consent-dependent extraction state & mark recommendations stale
            if (String(current.getValue('latest_match_batch_id') || '')) {
                current.setValue('latest_match_status', 'stale')
            }
            current.setValue('semantic_cache_json', '')
        }
    }
    if (isTruthy(current.getValue('verified_by_student')) && String(current.getValue('extraction_status') || '') === EXTRACTION_STATUS.COMPLETED) {
        current.setValue('extraction_status', EXTRACTION_STATUS.VERIFIED)
    }

    // Valid profile save marks profile Ready for Review (DOCX Phase 1 Step 3)
    current.setValue('profile_status', PROFILE_STATUS.READY_FOR_REVIEW)
}
