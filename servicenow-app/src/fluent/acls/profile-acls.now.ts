import '@servicenow/sdk/global'
import { Acl } from '@servicenow/sdk/core'
import { ROLES, TABLES } from '../constants'

// --- Table-level ACLs: x_2320703_internma_profile ---

export const aclProfileReadStudent = Acl({
    $id: Now.ID['im_acl_profile_read_student'],
    type: 'record',
    table: TABLES.PROFILE,
    operation: 'read',
    roles: [ROLES.STUDENT],
    adminOverrides: true,
    active: true,
    description: 'Students may read only their own Student Profile record (or an unowned new-record buffer).',
    script: "answer = current.getValue('user') == gs.getUserID() || (current.isNewRecord() && !current.getValue('user'));",
})

export const aclProfileReadAdviser = Acl({
    $id: Now.ID['im_acl_profile_read_adviser'],
    type: 'record',
    table: TABLES.PROFILE,
    operation: 'read',
    roles: [ROLES.ADVISER],
    adminOverrides: true,
    active: true,
    description: 'Advisers may read Student Profiles only for students with an application assigned to them.',
    script:
        "var gr = new GlideRecord('x_2320703_internma_app'); gr.addQuery('student', current.getUniqueValue()); gr.addQuery('adviser', gs.getUserID()); gr.setLimit(1); gr.query(); answer = gr.hasNext();",
})

export const aclProfileReadAdmin = Acl({
    $id: Now.ID['im_acl_profile_read_admin'],
    type: 'record',
    table: TABLES.PROFILE,
    operation: 'read',
    roles: [ROLES.ADMIN],
    adminOverrides: true,
    active: true,
    description: 'InternMatch administrators may read Student Profiles.',
})

export const aclProfileCreateStudent = Acl({
    $id: Now.ID['im_acl_profile_create_student'],
    type: 'record',
    table: TABLES.PROFILE,
    operation: 'create',
    roles: [ROLES.STUDENT],
    adminOverrides: true,
    active: true,
    description: 'Students may create their own Student Profile (ownership and uniqueness enforced server-side).',
})

export const aclProfileWriteStudent = Acl({
    $id: Now.ID['im_acl_profile_write_student'],
    type: 'record',
    table: TABLES.PROFILE,
    operation: 'write',
    roles: [ROLES.STUDENT],
    adminOverrides: true,
    active: true,
    description: 'Students may update only their own Student Profile record (or an unowned new-record buffer).',
    script: "answer = current.getValue('user') == gs.getUserID() || (current.isNewRecord() && !current.getValue('user'));",
})

// --- Field-level write ACLs protecting ownership & system-managed profile fields ---

export const aclProfileWriteUserStudentNew = Acl({
    $id: Now.ID['im_acl_profile_w_user_student'],
    type: 'record',
    table: TABLES.PROFILE,
    field: 'user',
    operation: 'write',
    roles: [ROLES.STUDENT],
    adminOverrides: true,
    active: true,
    description: 'Students may only bind user to themselves on initial insert; reassignment is blocked.',
    script: "answer = current.isNewRecord() && (!current.getValue('user') || current.getValue('user') == gs.getUserID());",
})

export const aclProfileWriteUserAdmin = Acl({
    $id: Now.ID['im_acl_profile_w_user_admin'],
    type: 'record',
    table: TABLES.PROFILE,
    field: 'user',
    operation: 'write',
    roles: [ROLES.ADMIN],
    adminOverrides: true,
    active: true,
    description: 'InternMatch administrators may set Student Profile user reference.',
})

export const aclProfileWriteStatusAdmin = Acl({
    $id: Now.ID['im_acl_profile_w_status'],
    type: 'record',
    table: TABLES.PROFILE,
    field: 'profile_status',
    operation: 'write',
    roles: [ROLES.ADMIN],
    adminOverrides: true,
    active: true,
    description: 'profile_status is system-managed and restricted from direct student writes.',
})

export const aclProfileWriteConsentTsAdmin = Acl({
    $id: Now.ID['im_acl_profile_w_consent_ts'],
    type: 'record',
    table: TABLES.PROFILE,
    field: 'consent_timestamp',
    operation: 'write',
    roles: [ROLES.ADMIN],
    adminOverrides: true,
    active: true,
    description: 'consent_timestamp is system-managed.',
})

export const aclProfileWriteExtStatusAdmin = Acl({
    $id: Now.ID['im_acl_profile_w_ext_status'],
    type: 'record',
    table: TABLES.PROFILE,
    field: 'extraction_status',
    operation: 'write',
    roles: [ROLES.ADMIN],
    adminOverrides: true,
    active: true,
    description: 'extraction_status is managed by extraction backend and admin only.',
})

export const aclProfileWriteExtErrorAdmin = Acl({
    $id: Now.ID['im_acl_profile_w_ext_error'],
    type: 'record',
    table: TABLES.PROFILE,
    field: 'extraction_error',
    operation: 'write',
    roles: [ROLES.ADMIN],
    adminOverrides: true,
    active: true,
    description: 'extraction_error is system-managed.',
})

export const aclProfileWriteExtJsonAdmin = Acl({
    $id: Now.ID['im_acl_profile_w_ext_json'],
    type: 'record',
    table: TABLES.PROFILE,
    field: 'extracted_data_json',
    operation: 'write',
    roles: [ROLES.ADMIN],
    adminOverrides: true,
    active: true,
    description: 'extracted_data_json is populated by document extraction only.',
})

export const aclProfileWriteLastExtAdmin = Acl({
    $id: Now.ID['im_acl_profile_w_last_ext'],
    type: 'record',
    table: TABLES.PROFILE,
    field: 'last_extracted_at',
    operation: 'write',
    roles: [ROLES.ADMIN],
    adminOverrides: true,
    active: true,
    description: 'last_extracted_at is system-managed.',
})
