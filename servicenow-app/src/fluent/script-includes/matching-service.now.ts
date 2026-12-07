import '@servicenow/sdk/global'
import { ScriptInclude } from '@servicenow/sdk/core'

export const InternMatchMatchingService = ScriptInclude({
    $id: Now.ID['im_si_matching_service'],
    name: 'InternMatchMatchingService',
    description:
        'Live AI-assisted internship matching for student profiles; persists validated recommendations via InternMatchEligibilityService.',
    accessibleFrom: 'package_private',
    clientCallable: false,
    active: true,
    script: Now.include('../../server/script-includes/InternMatchMatchingService.js'),
})