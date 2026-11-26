import '@servicenow/sdk/global'
import { ScriptInclude } from '@servicenow/sdk/core'

export const InternMatchPendingService = ScriptInclude({
    $id: Now.ID['im_si_pending_service'],
    name: 'InternMatchPendingService',
    description: 'Safe pending-state query and reminder audit helper for scheduled follow-up flows (Phase 6).',
    accessibleFrom: 'package_private',
    clientCallable: false,
    active: true,
    script: Now.include('../../server/script-includes/InternMatchPendingService.js'),
})
