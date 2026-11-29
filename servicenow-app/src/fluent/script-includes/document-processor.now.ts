import '@servicenow/sdk/global'
import { ScriptInclude } from '@servicenow/sdk/core'

export const InternMatchDocumentProcessor = ScriptInclude({
    $id: Now.ID['im_si_document_processor'],
    name: 'InternMatchDocumentProcessor',
    description:
        'Phase 2 document extraction contract stub targeting x_2320703_internma_profile (package_private, non-client-callable; live AI extraction integrated by Member 4).',
    accessibleFrom: 'package_private',
    clientCallable: false,
    active: true,
    script: Now.include('../../server/script-includes/InternMatchDocumentProcessor.js'),
})
