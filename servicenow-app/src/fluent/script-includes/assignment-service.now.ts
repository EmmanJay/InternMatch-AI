import '@servicenow/sdk/global'
import { ScriptInclude } from '@servicenow/sdk/core'

export const InternMatchAssignmentService = ScriptInclude({
    $id: Now.ID['im_si_assignment_service'],
    name: 'InternMatchAssignmentService',
    description: 'Package-private hybrid section-based automatic adviser assignment, manual fallback queue, and audited exceptional reassignment service.',
    accessibleFrom: 'package_private',
    clientCallable: false,
    active: true,
    script: Now.include('../../server/script-includes/InternMatchAssignmentService.js'),
})
