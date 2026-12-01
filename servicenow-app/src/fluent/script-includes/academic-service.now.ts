import '@servicenow/sdk/global'
import { ScriptInclude } from '@servicenow/sdk/core'

export const InternMatchAcademicService = ScriptInclude({
    $id: Now.ID['im_si_academic_service'],
    name: 'InternMatchAcademicService',
    description: 'Package-private institutional academic period and section lifecycle service.',
    accessibleFrom: 'package_private',
    clientCallable: false,
    active: true,
    script: Now.include('../../server/script-includes/InternMatchAcademicService.js'),
})
