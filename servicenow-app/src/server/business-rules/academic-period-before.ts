import { GlideRecord } from '@servicenow/glide'
import { PERIOD_STATUS, SEMESTER, TABLES } from '../lib/constants.ts'
import {
    abortWithError,
    isBoolFieldChanged,
    isFieldChanged,
    isInternMatchAdmin,
    isPlatformAdmin,
    isTruthy,
} from '../lib/auth.ts'

const VALID_SEMESTERS: ReadonlySet<string> = new Set([
    SEMESTER.FIRST,
    SEMESTER.SECOND,
    SEMESTER.SUMMER,
])

const VALID_STATUSES: ReadonlySet<string> = new Set([
    PERIOD_STATUS.DRAFT,
    PERIOD_STATUS.ACTIVE,
    PERIOD_STATUS.CLOSED,
])

export function validateAcademicPeriodBeforeSave(current: GlideRecord, previous: GlideRecord): void {
    try {
        _validateAcademicPeriodBeforeSaveImpl(current, previous)
    } catch (err) {
        abortWithError(
            current,
            `Academic Period validation failed closed: ${err instanceof Error ? err.message : String(err)}`
        )
    }
}

function _validateAcademicPeriodBeforeSaveImpl(current: GlideRecord, previous: GlideRecord): void {
    const isAdmin = isInternMatchAdmin()
    const isSysAdmin = isPlatformAdmin()
    const isNew = current.isNewRecord()

    if (!isAdmin) {
        abortWithError(current, 'Access denied: only InternMatch administrators may create or modify Academic Periods.')
        return
    }

    const acadYear = String(current.getValue('academic_year') || '').trim()
    const semester = String(current.getValue('semester') || '').trim()
    const startDate = String(current.getValue('start_date') || '').trim()
    const endDate = String(current.getValue('end_date') || '').trim()
    const status = String(current.getValue('status') || PERIOD_STATUS.DRAFT).trim()
    const prevStatus = !isNew ? String(previous.getValue('status') || PERIOD_STATUS.DRAFT).trim() : PERIOD_STATUS.DRAFT
    let isCurrent = isTruthy(current.getValue('is_current'))

    // 1. Validate academic_year format YYYY-YYYY where second year = first year + 1
    const yearMatch = /^(\d{4})-(\d{4})$/.exec(acadYear)
    if (!yearMatch) {
        abortWithError(current, 'Academic Year must follow YYYY-YYYY format (e.g., 2026-2027).')
        return
    }
    const y1 = parseInt(yearMatch[1], 10)
    const y2 = parseInt(yearMatch[2], 10)
    if (y2 !== y1 + 1) {
        abortWithError(current, `Academic Year end year (${y2}) must equal start year + 1 (${y1 + 1}).`)
        return
    }

    // 2. Validate semester & status
    if (!VALID_SEMESTERS.has(semester)) {
        abortWithError(current, `Invalid semester '${semester}'. Must be 1st_semester, 2nd_semester, or summer.`)
        return
    }
    if (!VALID_STATUSES.has(status)) {
        abortWithError(current, `Invalid status '${status}'. Must be draft, active, or closed.`)
        return
    }

    // 3. Validate dates (end_date > start_date)
    if (!startDate || !endDate) {
        abortWithError(current, 'Both Start Date and End Date are required.')
        return
    }
    if (endDate <= startDate) {
        abortWithError(current, 'End Date must be strictly later than Start Date.')
        return
    }

    // 4. Lifecycle transitions: draft -> active -> closed (no reopening closed except platform admin)
    if (!isNew && prevStatus !== status) {
        if (prevStatus === PERIOD_STATUS.CLOSED && !isSysAdmin) {
            abortWithError(current, 'Closed Academic Periods are historically preserved and cannot be reopened.')
            return
        }
        if (prevStatus === PERIOD_STATUS.ACTIVE && status === PERIOD_STATUS.DRAFT && !isSysAdmin) {
            abortWithError(current, 'Active Academic Periods cannot be reverted to Draft.')
            return
        }
    }

    // Prevent changing academic_year or semester once closed
    if (!isNew && prevStatus === PERIOD_STATUS.CLOSED && !isSysAdmin) {
        if (
            isFieldChanged(current, previous, 'academic_year') ||
            isFieldChanged(current, previous, 'semester') ||
            isFieldChanged(current, previous, 'start_date') ||
            isFieldChanged(current, previous, 'end_date') ||
            isBoolFieldChanged(current, previous, 'is_current')
        ) {
            abortWithError(current, 'Closed Academic Periods are read-only and cannot be modified.')
            return
        }
    }

    // 5. Auto-compute name if empty & deterministic period_key
    if (!String(current.getValue('name') || '').trim()) {
        const semLabel =
            semester === SEMESTER.FIRST
                ? '1st Semester'
                : semester === SEMESTER.SECOND
                  ? '2nd Semester'
                  : 'Summer'
        current.setValue('name', `AY ${acadYear} - ${semLabel}`)
    }
    const periodKey = `${acadYear}::${semester}`
    current.setValue('period_key', periodKey)

    // Check duplicate period_key for clear error message (paired with DB unique index)
    const dupGr = new GlideRecord(TABLES.ACADEMIC_PERIOD)
    dupGr.addQuery('period_key', periodKey)
    if (!isNew) {
        dupGr.addQuery('sys_id', '!=', current.getUniqueValue())
    }
    dupGr.setLimit(1)
    dupGr.query()
    if (dupGr.next()) {
        abortWithError(current, `An Academic Period already exists for ${acadYear} (${semester}).`)
        return
    }

    // 6. Single-current-period invariant & DB lock key
    if (status === PERIOD_STATUS.CLOSED && isCurrent) {
        current.setValue('is_current', false)
        isCurrent = false
    }
    if (isCurrent && status !== PERIOD_STATUS.ACTIVE) {
        abortWithError(current, 'Only an Active Academic Period may be marked as Current.')
        return
    }

    if (isCurrent) {
        const currGr = new GlideRecord(TABLES.ACADEMIC_PERIOD)
        currGr.addQuery('current_period_lock', 'CURRENT')
        if (!isNew) {
            currGr.addQuery('sys_id', '!=', current.getUniqueValue())
        }
        currGr.setLimit(1)
        currGr.query()
        if (currGr.next()) {
            abortWithError(
                current,
                `Another Academic Period (${String(currGr.getValue('name') || currGr.getUniqueValue())}) is already marked as Current. Clear it first or use InternMatchAcademicService.setPeriodStatus().`
            )
            return
        }
        current.setValue('current_period_lock', 'CURRENT')
    } else {
        current.setValue('current_period_lock', '')
    }
}
