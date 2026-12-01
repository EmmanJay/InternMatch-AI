import { GlideRecord } from '@servicenow/glide'
import { PERIOD_STATUS, ROLES, TABLES } from '../lib/constants.ts'
import {
    abortWithError,
    isFieldChanged,
    isInternMatchAdmin,
    isPlatformAdmin,
    isTruthy,
} from '../lib/auth.ts'

export function validateSectionBeforeSave(current: GlideRecord, previous: GlideRecord): void {
    try {
        _validateSectionBeforeSaveImpl(current, previous)
    } catch (err) {
        abortWithError(
            current,
            `Academic Section validation failed closed: ${err instanceof Error ? err.message : String(err)}`
        )
    }
}

function _validateSectionBeforeSaveImpl(current: GlideRecord, previous: GlideRecord): void {
    const isAdmin = isInternMatchAdmin()
    const isSysAdmin = isPlatformAdmin()
    const isNew = current.isNewRecord()

    if (!isAdmin) {
        abortWithError(current, 'Access denied: only InternMatch administrators may create or modify Academic Sections.')
        return
    }

    const name = String(current.getValue('name') || '').trim()
    const periodId = String(current.getValue('academic_period') || '').trim()
    const program = String(current.getValue('program') || '').trim()
    const yearLevel = parseInt(String(current.getValue('year_level') || '0'), 10)
    const primaryAdviserId = String(current.getValue('primary_adviser') || '').trim()

    if (!name) {
        abortWithError(current, 'Section Name is required.')
        return
    }
    if (!periodId) {
        abortWithError(current, 'Academic Period is required.')
        return
    }
    if (!program) {
        abortWithError(current, 'Official Academic Program is required.')
        return
    }
    if (isNaN(yearLevel) || yearLevel < 1 || yearLevel > 6) {
        abortWithError(current, 'Official Year Level must be an integer between 1 and 6.')
        return
    }

    // Validate academic period exists and is not closed on insert
    const periodGr = new GlideRecord(TABLES.ACADEMIC_PERIOD)
    if (!periodGr.get(periodId)) {
        abortWithError(current, 'Referenced Academic Period does not exist.')
        return
    }
    const periodStatus = String(periodGr.getValue('status') || '')
    if (isNew && periodStatus === PERIOD_STATUS.CLOSED && !isSysAdmin) {
        abortWithError(current, 'Cannot create a new Academic Section inside a Closed Academic Period.')
        return
    }

    // Prevent changing academic_period after creation when enrollments exist
    if (!isNew && isFieldChanged(current, previous, 'academic_period') && !isSysAdmin) {
        const enrGr = new GlideRecord(TABLES.ENROLLMENT)
        enrGr.addQuery('section', current.getUniqueValue())
        enrGr.setLimit(1)
        enrGr.query()
        if (enrGr.hasNext()) {
            abortWithError(current, 'Cannot change Academic Period for a section that already has enrollments.')
            return
        }
    }

    // Validate primary_adviser if set: active user with active InternMatch adviser role
    if (primaryAdviserId && (isNew || isFieldChanged(current, previous, 'primary_adviser'))) {
        const advGr = new GlideRecord('sys_user')
        const advActive = advGr.get(primaryAdviserId) && isTruthy(advGr.getValue('active'))
        let hasAdvRole = false
        if (advActive) {
            const roleGr = new GlideRecord('sys_user_has_role')
            roleGr.addQuery('user', primaryAdviserId)
            roleGr.addQuery('role.name', ROLES.ADVISER)
            roleGr.addQuery('state', 'active')
            roleGr.setLimit(1)
            roleGr.query()
            hasAdvRole = roleGr.next()
        }
        if (!advActive || !hasAdvRole) {
            abortWithError(
                current,
                'Primary Adviser must be an active user holding the InternMatch Adviser role (x_2320703_internma.adviser).'
            )
            return
        }
    }

    // Compute normalized unique section_key
    const sectionKey = `${periodId}::${name.toLowerCase()}`
    current.setValue('section_key', sectionKey)

    const dupGr = new GlideRecord(TABLES.SECTION)
    dupGr.addQuery('section_key', sectionKey)
    if (!isNew) {
        dupGr.addQuery('sys_id', '!=', current.getUniqueValue())
    }
    dupGr.setLimit(1)
    dupGr.query()
    if (dupGr.next()) {
        abortWithError(current, `A section named '${name}' already exists in this Academic Period.`)
        return
    }
}
