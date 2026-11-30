import '@servicenow/sdk/global'
import { ScriptInclude } from '@servicenow/sdk/core'

export const InternMatchAccountService = ScriptInclude({
    $id: Now.ID['im_si_account_service'],
    name: 'InternMatchAccountService',
    description: 'Package-private institutional account provisioning, explicit ownership association, allowlisted role assignment, and activation service.',
    accessibleFrom: 'package_private',
    clientCallable: false,
    active: true,
    script: Now.include('../../server/script-includes/InternMatchAccountService.js'),
})
