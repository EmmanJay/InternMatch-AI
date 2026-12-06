import '@servicenow/sdk/global'
import { ScriptInclude } from '@servicenow/sdk/core'

export const InternMatchAiClient = ScriptInclude({
    $id: Now.ID['im_si_ai_client'],
    name: 'InternMatchAiClient',
    description:
        'Package-private Gemini REST client for InternMatch AI résumé extraction and matching (credentials via scoped system properties).',
    accessibleFrom: 'package_private',
    clientCallable: false,
    active: true,
    script: Now.include('../../server/script-includes/InternMatchAiClient.js'),
})