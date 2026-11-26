import '@servicenow/sdk/global'
import { BusinessRule } from '@servicenow/sdk/core'
import { TABLES } from '../constants'
import {
    validateEvidenceAttachmentBeforeOp,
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
    active: true,
    condition: "current.getValue('table_name') == 'x_2320703_internma_evidence'",
    description:
        'Prevents students or unauthorized users from adding, replacing, or deleting attachments on verified Application Evidence records.',
    script: validateEvidenceAttachmentBeforeOp,
})
