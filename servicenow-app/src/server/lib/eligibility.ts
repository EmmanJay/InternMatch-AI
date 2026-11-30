import { GlideAggregate, GlideRecord } from '@servicenow/glide'
import { APP_STATE, PLACEMENT_APPROVAL, PLACEMENT_OUTCOME, TABLES } from './constants.ts'
import { isTruthy, todayUtcDateString } from './auth.ts'

export interface EligibilityResult {
    eligible: boolean
    missingRequirements: string[]
    placementId: string
    profileId: string
    remainingCapacity: number
}

function normalizeTokens(raw: string): string[] {
    return raw
        .toLowerCase()
        .split(/[,;\n]+/)
        .map((s) => s.trim())
        .filter((s) => s.length > 0)
}

export function getConfirmedCountForPlacement(placementId: string, excludeAppId?: string): number {
    if (!placementId) return 0
    const ga = new GlideAggregate(TABLES.APPLICATION)
    ga.addQuery('placement', '=', placementId)
    ga.addQuery('state', '=', APP_STATE.PLACEMENT_CONFIRMED)
    ga.addQuery('placement_outcome', '!=', PLACEMENT_OUTCOME.NOT_PLACED)
    ga.addQuery('placement_outcome', '!=', PLACEMENT_OUTCOME.COMPLETED)
    if (excludeAppId) {
        ga.addQuery('sys_id', '!=', excludeAppId)
    }
    ga.addAggregate('COUNT', 'sys_id')
    ga.query()
    return ga.next() ? parseInt(String(ga.getAggregate('COUNT', 'sys_id') || '0'), 10) || 0 : 0
}

export function evaluateEligibility(
    profileSysId: string,
    placementSysId: string,
    excludeAppId?: string
): EligibilityResult {
    const missing: string[] = []
    const profileGr = new GlideRecord(TABLES.PROFILE)
    const placementGr = new GlideRecord(TABLES.PLACEMENT)

    if (!profileSysId || !profileGr.get(profileSysId)) {
        return {
            eligible: false,
            missingRequirements: ['Student profile record not found.'],
            placementId: placementSysId,
            profileId: profileSysId,
            remainingCapacity: 0,
        }
    }

    if (!placementSysId || !placementGr.get(placementSysId)) {
        return {
            eligible: false,
            missingRequirements: ['Internship placement record not found.'],
            placementId: placementSysId,
            profileId: profileSysId,
            remainingCapacity: 0,
        }
    }

    const approvalStatus = String(placementGr.getValue('approval_status') || '')
    const isActive = isTruthy(placementGr.getValue('active'))
    if (approvalStatus !== PLACEMENT_APPROVAL.APPROVED || !isActive) {
        missing.push('Internship placement is not approved and active.')
    }

    const deadline = String(placementGr.getValue('deadline') || '')
    const today = todayUtcDateString()
    if (!deadline || deadline < today) {
        missing.push('Application deadline has passed.')
    }

    const capacity = parseInt(String(placementGr.getValue('capacity') || '0'), 10)
    const confirmedCount = getConfirmedCountForPlacement(placementSysId, excludeAppId)
    const remainingCapacity = Math.max(0, capacity - confirmedCount)
    if (capacity > 0 && remainingCapacity <= 0) {
        missing.push('Placement capacity has been reached.')
    }

    const studentProgram = String(profileGr.getValue('program') || '').trim().toLowerCase()
    const requiredProgram = String(placementGr.getValue('program_required') || '').trim().toLowerCase()
    if (requiredProgram && studentProgram.indexOf(requiredProgram) === -1) {
        missing.push(`Required academic program not met: ${placementGr.getValue('program_required')}`)
    }

    const studentYear = parseInt(String(profileGr.getValue('year_level') || '0'), 10)
    const minYear = parseInt(String(placementGr.getValue('min_year_level') || '1'), 10)
    if (minYear > 0 && studentYear < minYear) {
        missing.push(`Minimum year level not met (required: ${minYear}, student: ${studentYear || 'unset'}).`)
    }

    const studentSkills = normalizeTokens(String(profileGr.getValue('skills') || ''))
    const studentSkillsBlob = String(profileGr.getValue('skills') || '').toLowerCase()

    const reqGr = new GlideRecord(TABLES.REQUIREMENT)
    reqGr.addQuery('placement', placementSysId)
    reqGr.addQuery('mandatory', true)
    reqGr.query()

    while (reqGr.next()) {
        const reqName = String(reqGr.getValue('name') || 'Unnamed mandatory requirement')
        const reqType = String(reqGr.getValue('requirement_type') || 'other')
        const minVal = String(reqGr.getValue('min_value') || '').trim()

        if (reqType === 'year_level' && minVal) {
            const reqMinYear = parseInt(minVal, 10)
            if (!isNaN(reqMinYear) && studentYear < reqMinYear) {
                missing.push(`Mandatory requirement unmet: ${reqName} (minimum year ${reqMinYear}).`)
            }
        } else if (reqType === 'program' && minVal) {
            if (studentProgram.indexOf(minVal.toLowerCase()) === -1) {
                missing.push(`Mandatory requirement unmet: ${reqName} (program ${minVal}).`)
            }
        } else if (reqType === 'skill' && minVal) {
            const requiredTokens = normalizeTokens(minVal)
            for (const token of requiredTokens) {
                const matched =
                    studentSkills.indexOf(token) !== -1 || studentSkillsBlob.indexOf(token) !== -1
                if (!matched) {
                    missing.push(`Mandatory skill unmet: ${reqName} (${token}).`)
                }
            }
        }
    }

    return {
        eligible: missing.length === 0,
        missingRequirements: missing,
        placementId: placementSysId,
        profileId: profileSysId,
        remainingCapacity,
    }
}

export function getEligiblePlacementIdsForStudent(profileSysId: string): EligibilityResult[] {
    const results: EligibilityResult[] = []
    const placementGr = new GlideRecord(TABLES.PLACEMENT)
    placementGr.addQuery('approval_status', PLACEMENT_APPROVAL.APPROVED)
    placementGr.addQuery('active', true)
    placementGr.query()

    while (placementGr.next()) {
        const placementId = placementGr.getUniqueValue()
        results.push(evaluateEligibility(profileSysId, placementId))
    }

    return results
}
