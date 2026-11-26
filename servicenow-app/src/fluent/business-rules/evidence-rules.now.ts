import '@servicenow/sdk/global'
import { BusinessRule } from '@servicenow/sdk/core'
import { TABLES } from '../constants'
import {
    validateEvidenceBeforeDelete,
    validateEvidenceBeforeSave,
} from '../../server/business-rules/evidence-before'

export const brEvidenceValidateBefore = BusinessRule({
    $id: Now.ID['im_br_evidence_before'],
    name: 'IM - Validate Application Evidence Before Save',
    table: TABLES.EVIDENCE,
    when: 'before',
    action: ['insert', 'update'],
    order: 100,
    active: true,
    description:
        'Validates application/requirement alignment, blocks reference reassignment, blocks student edits to verified evidence or reviewer fields, and stamps reviewer/verified_at on verification.',
    script: validateEvidenceBeforeSave,
})

export const brEvidenceValidateDelete = BusinessRule({
    $id: Now.ID['im_br_evidence_before_delete'],
    name: 'IM - Block Unauthorized Evidence Deletion',
    table: TABLES.EVIDENCE,
    when: 'before',
    action: ['delete'],
    order: 100,
    active: true,
    description: 'Blocks deletion of verified Application Evidence records and non-admin evidence deletions.',
    script: validateEvidenceBeforeDelete,
})

export const brEvidenceAttachmentGuard = BusinessRule({
    $id: Now.ID['im_br_evidence_attachment_guard'],
    name: 'IM - Protect Verified Evidence Attachments',
    table: 'sys_attachment',
    when: 'before',
    action: ['insert', 'update', 'delete'],
    order: 100,
    active: false,
    condition: "current.getValue('table_name') == 'x_2320703_internma_evidence'",
    description:
        'DEACTIVATED (DEFECT-05): Scoped BRs cannot call setAbortAction(true) on global sys_attachment. Student attachment protection is natively enforced via aclEvidenceWriteStudent + ServiceNow sys_attachment ACL delegation to parentRecord.canWrite(). Kept inactive in source so normal SDK install guarantees deactivation on the PDI.',
    script: '// Intentionally deactivated (DEFECT-05); enforced via aclEvidenceWriteStudent.',
})
