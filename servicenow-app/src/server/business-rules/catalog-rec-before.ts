import { gs, GlideRecord } from '@servicenow/glide'
import { abortWithError, isInternMatchAdmin, isTruthy, nowUtcString } from '../lib/auth.ts'
import { evaluateEligibility } from '../lib/eligibility.ts'

const TRUSTED_REC_SESSION_KEY = 'im_rec_trusted_write'

export function validatePlacementBeforeSave(current: GlideRecord): void {
    try {
        _validatePlacementBeforeSaveImpl(current)
    } catch (err) {
        abortWithError(current, `Internship Placement validation failed closed: ${err instanceof Error ? err.message : String(err)}`)
    }
}

function _validatePlacementBeforeSaveImpl(current: GlideRecord): void {
    if (!isInternMatchAdmin()) {
        abortWithError(current, 'Only InternMatch administrators may create or modify Internship Placements.')
        return
    }
    const capacity = parseInt(String(current.getValue('capacity') || '0'), 10)
    if (isNaN(capacity) || capacity < 1) {
        abortWithError(current, 'Placement capacity must be at least 1.')
        return
    }
    const minYear = parseInt(String(current.getValue('min_year_level') || '1'), 10)
    if (isNaN(minYear) || minYear < 1 || minYear > 6) {
        abortWithError(current, 'Minimum year level must be between 1 and 6.')
        return
    }
    const workSetup = String(current.getValue('work_setup') || '').trim().toLowerCase()
    if (workSetup && workSetup !== 'onsite' && workSetup !== 'hybrid' && workSetup !== 'remote') {
        abortWithError(current, "Work Setup must be 'onsite', 'hybrid', 'remote', or left unspecified.")
        return
    }
    // Invalidate existing published student recommendations on listing mutation without mass AI fan-out
    try {
        const staleProf = new GlideRecord('x_2320703_internma_profile')
        staleProf.addNotNullQuery('latest_match_batch_id')
        staleProf.addQuery('latest_match_status', '!=', 'stale')
        staleProf.setLimit(200)
        staleProf.query()
        while (staleProf.next()) {
            staleProf.setValue('latest_match_status', 'stale')
            staleProf.update()
        }
    } catch (_e) {}
}

export function validateRequirementBeforeSave(current: GlideRecord): void {
    try {
        if (!isInternMatchAdmin()) {
            abortWithError(current, 'Only InternMatch administrators may create or modify Placement Requirements.')
            return
        }
    } catch (err) {
        abortWithError(current, `Placement Requirement validation failed closed: ${err instanceof Error ? err.message : String(err)}`)
    }
}

export function validateRecommendationBeforeSave(current: GlideRecord): void {
    try {
        _validateRecommendationBeforeSaveImpl(current)
    } catch (err) {
        abortWithError(current, `Recommendation validation failed closed: ${err instanceof Error ? err.message : String(err)}`)
    }
}

function _validateRecommendationBeforeSaveImpl(current: GlideRecord): void {
    const isAdmin = isInternMatchAdmin()
    const studentProfileId = String(current.getValue('student') || '')
    const placementId = String(current.getValue('placement') || '')
    const expectedToken = studentProfileId && placementId ? `authorized:${studentProfileId}:${placementId}` : ''
    const session = gs.getSession()
    const sessionToken = String(session.getClientData(TRUSTED_REC_SESSION_KEY) || '')
    const isTrustedWriter = Boolean(expectedToken && sessionToken === expectedToken)
    if (sessionToken) {
        // Consume immediately so a stale marker can never authorize a subsequent write
        session.putClientData(TRUSTED_REC_SESSION_KEY, '')
    }

    // Enforce server-side authorization even when GlideRecord bypasses ACL evaluation
    if (!isAdmin && !isTrustedWriter) {
        abortWithError(
            current,
            'Direct Recommendation creation or modification is unauthorized. Use InternMatchEligibilityService.saveValidatedRecommendation().'
        )
        return
    }

    if (!studentProfileId || !placementId) {
        abortWithError(current, 'Student Profile and Internship Placement are required for Recommendation records.')
        return
    }

    const status = String(current.getValue('status') || 'generated')
    if (status === 'generated') {
        const scoreRaw = String(current.getValue('score') || '')
        const score = parseFloat(scoreRaw)
        if (scoreRaw === '' || isNaN(score) || score < 0 || score > 100) {
            abortWithError(current, 'Recommendation score must be a valid number between 0 and 100.')
            return
        }
        if (!String(current.getValue('reasoning') || '').trim()) {
            abortWithError(current, 'Match reasoning is required for generated recommendations.')
            return
        }
    } else if (status === 'failed') {
        if (!String(current.getValue('error_message') || '').trim()) {
            abortWithError(current, 'Error message is required for failed recommendation attempts.')
            return
        }
    }

    // Hard eligibility invariant (T07): AI or caller can NEVER mark an ineligible placement eligible
    const eligibility = evaluateEligibility(studentProfileId, placementId)
    if (!eligibility.eligible && isTruthy(current.getValue('eligible'))) {
        abortWithError(
            current,
            `Recommendation cannot be marked eligible when mandatory eligibility checks fail: ${eligibility.missingRequirements.join(' ')}`
        )
        return
    }
    if (!eligibility.eligible) {
        current.setValue('eligible', false)
    }

    if (!String(current.getValue('generated_at') || '')) {
        current.setValue('generated_at', nowUtcString())
    }
}
