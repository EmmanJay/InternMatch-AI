import '@servicenow/sdk/global'
import { ScriptInclude } from '@servicenow/sdk/core'

export const InternMatchDocumentProcessor = ScriptInclude({
    $id: Now.ID['im_si_document_processor'],
    name: 'InternMatchDocumentProcessor',
    description:
        'Phase 2 document extraction contract targeting x_2320703_internma_profile (package_private; live Gemini résumé extraction).',
    accessibleFrom: 'package_private',
    clientCallable: false,
    active: true,
    script: Now.include('../../server/script-includes/InternMatchDocumentProcessor.js'),
})
