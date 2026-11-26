import '@servicenow/sdk/global'
import { ScriptInclude } from '@servicenow/sdk/core'

export const InternMatchEligibilityService = ScriptInclude({
    $id: Now.ID['im_si_eligibility_service'],
    name: 'InternMatchEligibilityService',
    description: 'Deterministic server-side internship eligibility filter checking approval, active status, deadline, capacity, program, year level, and mandatory requirements.',
    accessibleFrom: 'package_private',
    clientCallable: false,
    active: true,
    script: Now.include('../../server/script-includes/InternMatchEligibilityService.js'),
})
