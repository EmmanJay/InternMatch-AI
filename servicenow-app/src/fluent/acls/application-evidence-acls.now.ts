import '@servicenow/sdk/global'
import { Acl } from '@servicenow/sdk/core'
import { ROLES, TABLES } from '../constants'

// --- Placement Application Table-level ACLs ---

export const aclAppReadStudent = Acl({
    $id: Now.ID['im_acl_app_read_student'],
    type: 'record',
    table: TABLES.APPLICATION,
    operation: 'read',
    roles: [ROLES.STUDENT],
    adminOverrides: true,
    active: true,
    description: 'Students may read only their own Placement Applications (or an unowned new-record buffer).',
    script: "answer = current.student.user == gs.getUserID() || (current.isNewRecord() && !current.getValue('student'));",
})

export const aclAppReadAdviser = Acl({
    $id: Now.ID['im_acl_app_read_adviser'],
    type: 'record',
    table: TABLES.APPLICATION,
    operation: 'read',
    roles: [ROLES.ADVISER],
    adminOverrides: true,
    active: true,
    description: 'Advisers may read only Placement Applications explicitly assigned to them.',
    script: "answer = current.getValue('adviser') == gs.getUserID();",
})

export const aclAppReadAdmin = Acl({
    $id: Now.ID['im_acl_app_read_admin'],
    type: 'record',
    table: TABLES.APPLICATION,
    operation: 'read',
    roles: [ROLES.ADMIN],
    adminOverrides: true,
    active: true,
    description: 'InternMatch administrators may read all Placement Applications.',
})

export const aclAppCreateStudent = Acl({
    $id: Now.ID['im_acl_app_create_student'],
    type: 'record',
    table: TABLES.APPLICATION,
    operation: 'create',
    roles: [ROLES.STUDENT],
    adminOverrides: true,
    active: true,
    description: 'Students may create Placement Applications for their own profile (enforced server-side).',
})

export const aclAppWriteStudent = Acl({
    $id: Now.ID['im_acl_app_write_student'],
    type: 'record',
    table: TABLES.APPLICATION,
    operation: 'write',
    roles: [ROLES.STUDENT],
    adminOverrides: true,
    active: true,
    description: 'Students may update permitted fields on their own Placement Applications (or an unowned new-record buffer).',
    script: "answer = current.student.user == gs.getUserID() || (current.isNewRecord() && !current.getValue('student'));",
})

export const aclAppWriteAdviser = Acl({
    $id: Now.ID['im_acl_app_write_adviser'],
    type: 'record',
    table: TABLES.APPLICATION,
    operation: 'write',
    roles: [ROLES.ADVISER],
    adminOverrides: true,
    active: true,
    description: 'Advisers may update only Placement Applications explicitly assigned to them.',
    script: "answer = current.getValue('adviser') == gs.getUserID();",
})

export const aclAppWriteAdmin = Acl({
    $id: Now.ID['im_acl_app_write_admin'],
    type: 'record',
    table: TABLES.APPLICATION,
    operation: 'write',
    roles: [ROLES.ADMIN],
    adminOverrides: true,
    active: true,
    description: 'InternMatch administrators may update Placement Applications.',
})

// --- Placement Application Field-level Write ACLs ---

export const aclAppWriteStudentRefNew = Acl({
    $id: Now.ID['im_acl_app_w_student_new'],
    type: 'record',
    table: TABLES.APPLICATION,
    field: 'student',
    operation: 'write',
    roles: [ROLES.STUDENT],
    adminOverrides: true,
    active: true,
    description: 'Students may set their own profile reference on insert only.',
    script: "answer = current.isNewRecord() && (!current.getValue('student') || current.student.user == gs.getUserID());",
})

export const aclAppWriteStudentRefAdmin = Acl({
    $id: Now.ID['im_acl_app_w_student_admin'],
    type: 'record',
    table: TABLES.APPLICATION,
    field: 'student',
    operation: 'write',
    roles: [ROLES.ADMIN],
    adminOverrides: true,
    active: true,
    description: 'Administrators may set student reference.',
})

export const aclAppWritePlacementRefNew = Acl({
    $id: Now.ID['im_acl_app_w_placement_new'],
    type: 'record',
    table: TABLES.APPLICATION,
    field: 'placement',
    operation: 'write',
    roles: [ROLES.STUDENT],
    adminOverrides: true,
    active: true,
    description: 'Students may select placement on insert only.',
    script: 'answer = current.isNewRecord();',
})

export const aclAppWritePlacementRefAdmin = Acl({
    $id: Now.ID['im_acl_app_w_placement_admin'],
    type: 'record',
    table: TABLES.APPLICATION,
    field: 'placement',
    operation: 'write',
    roles: [ROLES.ADMIN],
    adminOverrides: true,
    active: true,
    description: 'Administrators may set placement reference.',
})

export const aclAppWriteAdviserAdmin = Acl({
    $id: Now.ID['im_acl_app_w_adviser'],
    type: 'record',
    table: TABLES.APPLICATION,
    field: 'adviser',
    operation: 'write',
    roles: [ROLES.ADMIN],
    adminOverrides: true,
    active: true,
    description: 'Explicit adviser assignment is restricted to InternMatch administrators.',
})

export const aclAppWriteNumberAdmin = Acl({
    $id: Now.ID['im_acl_app_w_number'],
    type: 'record',
    table: TABLES.APPLICATION,
    field: 'number',
    operation: 'write',
    roles: [ROLES.ADMIN],
    adminOverrides: true,
    active: true,
    description: 'Application number is system-generated.',
})

export const aclAppWriteOutcomeAdviser = Acl({
    $id: Now.ID['im_acl_app_w_outcome_adv'],
    type: 'record',
    table: TABLES.APPLICATION,
    field: 'placement_outcome',
    operation: 'write',
    roles: [ROLES.ADVISER],
    adminOverrides: true,
    active: true,
    description: 'Assigned advisers may record placement outcome.',
    script: "answer = current.getValue('adviser') == gs.getUserID();",
})

export const aclAppWriteOutcomeAdmin = Acl({
    $id: Now.ID['im_acl_app_w_outcome_adm'],
    type: 'record',
    table: TABLES.APPLICATION,
    field: 'placement_outcome',
    operation: 'write',
    roles: [ROLES.ADMIN],
    adminOverrides: true,
    active: true,
    description: 'Administrators may record placement outcome.',
})

export const aclAppWriteAdviserNotesAdv = Acl({
    $id: Now.ID['im_acl_app_w_adv_notes_adv'],
    type: 'record',
    table: TABLES.APPLICATION,
    field: 'adviser_request_notes',
    operation: 'write',
    roles: [ROLES.ADVISER],
    adminOverrides: true,
    active: true,
    description: 'Only assigned adviser may write adviser_request_notes.',
    script: "answer = current.getValue('adviser') == gs.getUserID();",
})

export const aclAppWriteAdviserNotesAdm = Acl({
    $id: Now.ID['im_acl_app_w_adv_notes_adm'],
    type: 'record',
    table: TABLES.APPLICATION,
    field: 'adviser_request_notes',
    operation: 'write',
    roles: [ROLES.ADMIN],
    adminOverrides: true,
    active: true,
    description: 'Administrators may write adviser_request_notes.',
})

export const aclAppWriteReasonAdv = Acl({
    $id: Now.ID['im_acl_app_w_reason_adv'],
    type: 'record',
    table: TABLES.APPLICATION,
    field: 'reason',
    operation: 'write',
    roles: [ROLES.ADVISER],
    adminOverrides: true,
    active: true,
    description: 'Assigned advisers may write decision/rejection reason.',
    script: "answer = current.getValue('adviser') == gs.getUserID();",
})

export const aclAppWriteReasonAdm = Acl({
    $id: Now.ID['im_acl_app_w_reason_adm'],
    type: 'record',
    table: TABLES.APPLICATION,
    field: 'reason',
    operation: 'write',
    roles: [ROLES.ADMIN],
    adminOverrides: true,
    active: true,
    description: 'Administrators may write application decision reason.',
})

export const aclAppWriteResubNotesStudent = Acl({
    $id: Now.ID['im_acl_app_w_resub_notes_stu'],
    type: 'record',
    table: TABLES.APPLICATION,
    field: 'student_resubmission_notes',
    operation: 'write',
    roles: [ROLES.STUDENT],
    adminOverrides: true,
    active: true,
    description: 'Only the owning student may write student_resubmission_notes.',
    script: 'answer = current.student.user == gs.getUserID();',
})

export const aclAppWriteWithdrawReasonStudent = Acl({
    $id: Now.ID['im_acl_app_w_withdraw_stu'],
    type: 'record',
    table: TABLES.APPLICATION,
    field: 'withdrawal_reason',
    operation: 'write',
    roles: [ROLES.STUDENT],
    adminOverrides: true,
    active: true,
    description: 'Only the owning student may write withdrawal_reason.',
    script: 'answer = current.student.user == gs.getUserID();',
})

export const aclAppWriteHostAcceptedAdv = Acl({
    $id: Now.ID['im_acl_app_w_host_acc_adv'],
    type: 'record',
    table: TABLES.APPLICATION,
    field: 'host_accepted',
    operation: 'write',
    roles: [ROLES.ADVISER],
    adminOverrides: true,
    active: true,
    description: 'Assigned advisers may record host acceptance.',
    script: "answer = current.getValue('adviser') == gs.getUserID();",
})

export const aclAppWriteHostAcceptedAdm = Acl({
    $id: Now.ID['im_acl_app_w_host_acc_adm'],
    type: 'record',
    table: TABLES.APPLICATION,
    field: 'host_accepted',
    operation: 'write',
    roles: [ROLES.ADMIN],
    adminOverrides: true,
    active: true,
    description: 'Administrators may record host acceptance.',
})

export const aclAppWriteHostRefAdv = Acl({
    $id: Now.ID['im_acl_app_w_host_ref_adv'],
    type: 'record',
    table: TABLES.APPLICATION,
    field: 'host_acceptance_ref',
    operation: 'write',
    roles: [ROLES.ADVISER],
    adminOverrides: true,
    active: true,
    description: 'Assigned advisers may record host acceptance reference.',
    script: "answer = current.getValue('adviser') == gs.getUserID();",
})

export const aclAppWriteHostRefAdm = Acl({
    $id: Now.ID['im_acl_app_w_host_ref_adm'],
    type: 'record',
    table: TABLES.APPLICATION,
    field: 'host_acceptance_ref',
    operation: 'write',
    roles: [ROLES.ADMIN],
    adminOverrides: true,
    active: true,
    description: 'Administrators may record host acceptance reference.',
})

export const aclAppWriteInstVerAdv = Acl({
    $id: Now.ID['im_acl_app_w_inst_ver_adv'],
    type: 'record',
    table: TABLES.APPLICATION,
    field: 'institutional_verified',
    operation: 'write',
    roles: [ROLES.ADVISER],
    adminOverrides: true,
    active: true,
    description: 'Assigned advisers may record institutional verification.',
    script: "answer = current.getValue('adviser') == gs.getUserID();",
})

export const aclAppWriteInstVerAdm = Acl({
    $id: Now.ID['im_acl_app_w_inst_ver_adm'],
    type: 'record',
    table: TABLES.APPLICATION,
    field: 'institutional_verified',
    operation: 'write',
    roles: [ROLES.ADMIN],
    adminOverrides: true,
    active: true,
    description: 'Administrators may record institutional verification.',
})

// System-managed timestamps, confirmation, reminders, and active_pair_key
export const aclAppWriteSubmittedAt = Acl({
    $id: Now.ID['im_acl_app_w_submitted_at'],
    type: 'record',
    table: TABLES.APPLICATION,
    field: 'submitted_at',
    operation: 'write',
    roles: [ROLES.ADMIN],
    adminOverrides: true,
    active: true,
    description: 'submitted_at is system-managed.',
})

export const aclAppWriteDecisionAt = Acl({
    $id: Now.ID['im_acl_app_w_decision_at'],
    type: 'record',
    table: TABLES.APPLICATION,
    field: 'decision_at',
    operation: 'write',
    roles: [ROLES.ADMIN],
    adminOverrides: true,
    active: true,
    description: 'decision_at is system-managed.',
})

export const aclAppWriteResubmittedAt = Acl({
    $id: Now.ID['im_acl_app_w_resubmitted_at'],
    type: 'record',
    table: TABLES.APPLICATION,
    field: 'resubmitted_at',
    operation: 'write',
    roles: [ROLES.ADMIN],
    adminOverrides: true,
    active: true,
    description: 'resubmitted_at is system-managed.',
})

export const aclAppWriteConfirmedBy = Acl({
    $id: Now.ID['im_acl_app_w_confirmed_by'],
    type: 'record',
    table: TABLES.APPLICATION,
    field: 'confirmed_by',
    operation: 'write',
    roles: [ROLES.ADMIN],
    adminOverrides: true,
    active: true,
    description: 'confirmed_by is system-managed.',
})

export const aclAppWriteConfirmedAt = Acl({
    $id: Now.ID['im_acl_app_w_confirmed_at'],
    type: 'record',
    table: TABLES.APPLICATION,
    field: 'confirmed_at',
    operation: 'write',
    roles: [ROLES.ADMIN],
    adminOverrides: true,
    active: true,
    description: 'confirmed_at is system-managed.',
})

export const aclAppWriteOutcomeAt = Acl({
    $id: Now.ID['im_acl_app_w_outcome_at'],
    type: 'record',
    table: TABLES.APPLICATION,
    field: 'outcome_at',
    operation: 'write',
    roles: [ROLES.ADMIN],
    adminOverrides: true,
    active: true,
    description: 'outcome_at is system-managed.',
})

export const aclAppWriteLastReminder = Acl({
    $id: Now.ID['im_acl_app_w_last_reminder'],
    type: 'record',
    table: TABLES.APPLICATION,
    field: 'last_reminder_at',
    operation: 'write',
    roles: [ROLES.ADMIN],
    adminOverrides: true,
    active: true,
    description: 'last_reminder_at is system-managed.',
})

export const aclAppWriteReminderCount = Acl({
    $id: Now.ID['im_acl_app_w_reminder_cnt'],
    type: 'record',
    table: TABLES.APPLICATION,
    field: 'reminder_count',
    operation: 'write',
    roles: [ROLES.ADMIN],
    adminOverrides: true,
    active: true,
    description: 'reminder_count is system-managed.',
})

export const aclAppWriteActivePairKey = Acl({
    $id: Now.ID['im_acl_app_w_active_key'],
    type: 'record',
    table: TABLES.APPLICATION,
    field: 'active_pair_key',
    operation: 'write',
    roles: [ROLES.ADMIN],
    adminOverrides: true,
    active: true,
    description: 'active_pair_key is system-managed.',
})

// --- Application Evidence Table-level & Field-level ACLs ---

export const aclEvidenceReadStudent = Acl({
    $id: Now.ID['im_acl_ev_read_student'],
    type: 'record',
    table: TABLES.EVIDENCE,
    operation: 'read',
    roles: [ROLES.STUDENT],
    adminOverrides: true,
    active: true,
    description: 'Students may read evidence linked to their own applications only (or an unowned new-record buffer).',
    script: "answer = current.application.student.user == gs.getUserID() || (current.isNewRecord() && !current.getValue('application'));",
})

export const aclEvidenceReadAdviser = Acl({
    $id: Now.ID['im_acl_ev_read_adviser'],
    type: 'record',
    table: TABLES.EVIDENCE,
    operation: 'read',
    roles: [ROLES.ADVISER],
    adminOverrides: true,
    active: true,
    description: 'Advisers may read evidence linked to applications assigned to them.',
    script: 'answer = current.application.adviser == gs.getUserID();',
})

export const aclEvidenceReadAdmin = Acl({
    $id: Now.ID['im_acl_ev_read_admin'],
    type: 'record',
    table: TABLES.EVIDENCE,
    operation: 'read',
    roles: [ROLES.ADMIN],
    adminOverrides: true,
    active: true,
    description: 'InternMatch administrators may read all application evidence.',
})

export const aclEvidenceCreateStudent = Acl({
    $id: Now.ID['im_acl_ev_create_student'],
    type: 'record',
    table: TABLES.EVIDENCE,
    operation: 'create',
    roles: [ROLES.STUDENT],
    adminOverrides: true,
    active: true,
    description: 'Students may submit evidence for their own eligible applications.',
})

export const aclEvidenceWriteStudent = Acl({
    $id: Now.ID['im_acl_ev_write_student'],
    type: 'record',
    table: TABLES.EVIDENCE,
    operation: 'write',
    roles: [ROLES.STUDENT],
    adminOverrides: true,
    active: true,
    description:
        'Students may write evidence only on an unowned new-record buffer, or on their own unverified evidence while the parent application is in draft, submitted, or awaiting_information.',
    script:
        "var appId = String(current.getValue('application') || ''); if (current.isNewRecord() && !appId) { answer = true; } else { var owner = String(current.application.student.user || ''); var state = String(current.application.state || ''); var ver = String(current.getValue('verified') || ''); var isUnverified = (ver === '0' || ver === 'false') || (current.isNewRecord() && ver === ''); var isEditableState = (state === 'draft' || state === 'submitted' || state === 'awaiting_information'); answer = Boolean(owner && owner === String(gs.getUserID()) && isUnverified && isEditableState); }",
})

export const aclEvidenceWriteAdviser = Acl({
    $id: Now.ID['im_acl_ev_write_adviser'],
    type: 'record',
    table: TABLES.EVIDENCE,
    operation: 'write',
    roles: [ROLES.ADVISER],
    adminOverrides: true,
    active: true,
    description: 'Assigned advisers may verify evidence on their assigned applications.',
    script: 'answer = current.application.adviser == gs.getUserID();',
})

export const aclEvidenceWriteAdmin = Acl({
    $id: Now.ID['im_acl_ev_write_admin'],
    type: 'record',
    table: TABLES.EVIDENCE,
    operation: 'write',
    roles: [ROLES.ADMIN],
    adminOverrides: true,
    active: true,
    description: 'InternMatch administrators may update evidence records.',
})

export const aclEvidenceWriteAppStudentNew = Acl({
    $id: Now.ID['im_acl_ev_w_app_student'],
    type: 'record',
    table: TABLES.EVIDENCE,
    field: 'application',
    operation: 'write',
    roles: [ROLES.STUDENT],
    adminOverrides: true,
    active: true,
    description: 'Students may set application reference on insert only for their own application; reassignment is blocked.',
    script:
        "var appId = String(current.getValue('application') || ''); answer = current.isNewRecord() && (!appId || String(current.application.student.user || '') === String(gs.getUserID()));",
})

export const aclEvidenceWriteAppAdmin = Acl({
    $id: Now.ID['im_acl_ev_w_app_admin'],
    type: 'record',
    table: TABLES.EVIDENCE,
    field: 'application',
    operation: 'write',
    roles: [ROLES.ADMIN],
    adminOverrides: true,
    active: true,
    description: 'Administrators may set evidence application reference.',
})

export const aclEvidenceWriteReqStudentNew = Acl({
    $id: Now.ID['im_acl_ev_w_req_student'],
    type: 'record',
    table: TABLES.EVIDENCE,
    field: 'requirement',
    operation: 'write',
    roles: [ROLES.STUDENT],
    adminOverrides: true,
    active: true,
    description: 'Students may select requirement reference on insert only; reassignment is blocked.',
    script: 'answer = current.isNewRecord();',
})

export const aclEvidenceWriteReqAdmin = Acl({
    $id: Now.ID['im_acl_ev_w_req_admin'],
    type: 'record',
    table: TABLES.EVIDENCE,
    field: 'requirement',
    operation: 'write',
    roles: [ROLES.ADMIN],
    adminOverrides: true,
    active: true,
    description: 'Administrators may set evidence requirement reference.',
})

export const aclEvidenceWriteVerifiedAdv = Acl({
    $id: Now.ID['im_acl_ev_w_verified_adv'],
    type: 'record',
    table: TABLES.EVIDENCE,
    field: 'verified',
    operation: 'write',
    roles: [ROLES.ADVISER],
    adminOverrides: true,
    active: true,
    description: 'Assigned advisers may set verified flag on evidence.',
    script: 'answer = current.application.adviser == gs.getUserID();',
})

export const aclEvidenceWriteVerifiedAdm = Acl({
    $id: Now.ID['im_acl_ev_w_verified_adm'],
    type: 'record',
    table: TABLES.EVIDENCE,
    field: 'verified',
    operation: 'write',
    roles: [ROLES.ADMIN],
    adminOverrides: true,
    active: true,
    description: 'Administrators may set verified flag on evidence.',
})

export const aclEvidenceWriteReviewerAdm = Acl({
    $id: Now.ID['im_acl_ev_w_reviewer'],
    type: 'record',
    table: TABLES.EVIDENCE,
    field: 'reviewer',
    operation: 'write',
    roles: [ROLES.ADMIN],
    adminOverrides: true,
    active: true,
    description: 'Evidence reviewer is system-managed.',
})

export const aclEvidenceWriteVerifiedAtAdm = Acl({
    $id: Now.ID['im_acl_ev_w_verified_at'],
    type: 'record',
    table: TABLES.EVIDENCE,
    field: 'verified_at',
    operation: 'write',
    roles: [ROLES.ADMIN],
    adminOverrides: true,
    active: true,
    description: 'Evidence verified_at is system-managed.',
})

export const aclEvidenceWriteNotesAdv = Acl({
    $id: Now.ID['im_acl_ev_w_notes_adv'],
    type: 'record',
    table: TABLES.EVIDENCE,
    field: 'notes',
    operation: 'write',
    roles: [ROLES.ADVISER],
    adminOverrides: true,
    active: true,
    description: 'Assigned advisers may write reviewer notes on evidence.',
    script: 'answer = current.application.adviser == gs.getUserID();',
})

export const aclEvidenceWriteNotesAdm = Acl({
    $id: Now.ID['im_acl_ev_w_notes_adm'],
    type: 'record',
    table: TABLES.EVIDENCE,
    field: 'notes',
    operation: 'write',
    roles: [ROLES.ADMIN],
    adminOverrides: true,
    active: true,
    description: 'Administrators may write reviewer notes on evidence.',
})
