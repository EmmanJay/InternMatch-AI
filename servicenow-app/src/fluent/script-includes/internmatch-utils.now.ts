import '@servicenow/sdk/global'
import { ScriptInclude } from '@servicenow/sdk/core'

export const InternMatchUtils = ScriptInclude({
    $id: Now.ID['im_si_utils'],
    name: 'InternMatchUtils',
    description: 'Shared InternMatch AI schema constants and current-user profile lookup facade for Members 2, 3, and 4.',
    accessibleFrom: 'package_private',
    clientCallable: false,
    active: true,
    script: Now.include('../../server/script-includes/InternMatchUtils.js'),
})
