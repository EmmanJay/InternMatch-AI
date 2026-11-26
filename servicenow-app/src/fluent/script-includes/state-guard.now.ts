import '@servicenow/sdk/global'
import { ScriptInclude } from '@servicenow/sdk/core'

export const InternMatchStateGuard = ScriptInclude({
    $id: Now.ID['im_si_state_guard'],
    name: 'InternMatchStateGuard',
    description: 'Shared application state transition validator, withdrawal state check, and active_pair_key helper.',
    accessibleFrom: 'package_private',
    clientCallable: false,
    active: true,
    script: Now.include('../../server/script-includes/InternMatchStateGuard.js'),
})
