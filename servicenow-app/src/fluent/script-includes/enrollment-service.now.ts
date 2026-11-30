import '@servicenow/sdk/global'
import { ScriptInclude } from '@servicenow/sdk/core'

export const InternMatchEnrollmentService = ScriptInclude({
    $id: Now.ID['im_si_enrollment_service'],
    name: 'InternMatchEnrollmentService',
    description: 'Package-private official student enrollment, compensating transfer, deactivation, and profile synchronization service.',
    accessibleFrom: 'package_private',
    clientCallable: false,
    active: true,
    script: Now.include('../../server/script-includes/InternMatchEnrollmentService.js'),
})
