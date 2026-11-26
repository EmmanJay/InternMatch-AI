import '@servicenow/sdk/global'
import { Acl } from '@servicenow/sdk/core'
import { ROLES, TABLES } from '../constants'

// --- Internship Placement ACLs ---

export const aclPlacementReadStudent = Acl({
    $id: Now.ID['im_acl_placement_read_student'],
    type: 'record',
    table: TABLES.PLACEMENT,
    operation: 'read',
    roles: [ROLES.STUDENT],
    condition: 'approval_status=approved^active=true',
    adminOverrides: true,
    active: true,
    description: 'Students may read only approved and active Internship Placements.',
})

export const aclPlacementReadStaff = Acl({
    $id: Now.ID['im_acl_placement_read_staff'],
    type: 'record',
    table: TABLES.PLACEMENT,
    operation: 'read',
    roles: [ROLES.ADVISER, ROLES.ADMIN],
    adminOverrides: true,
    active: true,
    description: 'Advisers and InternMatch administrators may read Internship Placements.',
})

export const aclPlacementCreateAdmin = Acl({
    $id: Now.ID['im_acl_placement_create_admin'],
    type: 'record',
    table: TABLES.PLACEMENT,
    operation: 'create',
    roles: [ROLES.ADMIN],
    adminOverrides: true,
    active: true,
    description: 'Only InternMatch administrators may create Internship Placements.',
})

export const aclPlacementWriteAdmin = Acl({
    $id: Now.ID['im_acl_placement_write_admin'],
    type: 'record',
    table: TABLES.PLACEMENT,
    operation: 'write',
    roles: [ROLES.ADMIN],
    adminOverrides: true,
    active: true,
    description: 'Only InternMatch administrators may update Internship Placements.',
})

// --- Requirement ACLs ---

export const aclReqReadStudent = Acl({
    $id: Now.ID['im_acl_req_read_student'],
    type: 'record',
    table: TABLES.REQUIREMENT,
    operation: 'read',
    roles: [ROLES.STUDENT],
    condition: 'placement.approval_status=approved^placement.active=true',
    adminOverrides: true,
    active: true,
    description: 'Students may read requirements for approved and active placements only.',
})

export const aclReqReadStaff = Acl({
    $id: Now.ID['im_acl_req_read_staff'],
    type: 'record',
    table: TABLES.REQUIREMENT,
    operation: 'read',
    roles: [ROLES.ADVISER, ROLES.ADMIN],
    adminOverrides: true,
    active: true,
    description: 'Advisers and InternMatch administrators may read placement requirements.',
})

export const aclReqCreateAdmin = Acl({
    $id: Now.ID['im_acl_req_create_admin'],
    type: 'record',
    table: TABLES.REQUIREMENT,
    operation: 'create',
    roles: [ROLES.ADMIN],
    adminOverrides: true,
    active: true,
    description: 'Only InternMatch administrators may create placement requirements.',
})

export const aclReqWriteAdmin = Acl({
    $id: Now.ID['im_acl_req_write_admin'],
    type: 'record',
    table: TABLES.REQUIREMENT,
    operation: 'write',
    roles: [ROLES.ADMIN],
    adminOverrides: true,
    active: true,
    description: 'Only InternMatch administrators may update placement requirements.',
})

export const aclReqDeleteAdmin = Acl({
    $id: Now.ID['im_acl_req_delete_admin'],
    type: 'record',
    table: TABLES.REQUIREMENT,
    operation: 'delete',
    roles: [ROLES.ADMIN],
    adminOverrides: true,
    active: true,
    description: 'Only InternMatch administrators may delete placement requirements.',
})

// --- Recommendation ACLs ---

export const aclRecReadStudent = Acl({
    $id: Now.ID['im_acl_rec_read_student'],
    type: 'record',
    table: TABLES.RECOMMENDATION,
    operation: 'read',
    roles: [ROLES.STUDENT],
    adminOverrides: true,
    active: true,
    description: 'Students may read only their own AI Recommendations.',
    script: 'answer = current.student.user == gs.getUserID();',
})

export const aclRecReadAdviser = Acl({
    $id: Now.ID['im_acl_rec_read_adviser'],
    type: 'record',
    table: TABLES.RECOMMENDATION,
    operation: 'read',
    roles: [ROLES.ADVISER],
    adminOverrides: true,
    active: true,
    description: 'Advisers may read recommendations for students with applications assigned to them.',
    script:
        "var gr = new GlideRecord('x_2320703_internma_app'); gr.addQuery('student', current.getValue('student')); gr.addQuery('adviser', gs.getUserID()); gr.setLimit(1); gr.query(); answer = gr.hasNext();",
})

export const aclRecReadAdmin = Acl({
    $id: Now.ID['im_acl_rec_read_admin'],
    type: 'record',
    table: TABLES.RECOMMENDATION,
    operation: 'read',
    roles: [ROLES.ADMIN],
    adminOverrides: true,
    active: true,
    description: 'InternMatch administrators may read all recommendations.',
})

export const aclRecCreateAdmin = Acl({
    $id: Now.ID['im_acl_rec_create_admin'],
    type: 'record',
    table: TABLES.RECOMMENDATION,
    operation: 'create',
    roles: [ROLES.ADMIN],
    adminOverrides: true,
    active: true,
    description: 'Direct recommendation creation via UI/API is restricted to administrators (server matching service writes via GlideRecord).',
})

export const aclRecWriteAdmin = Acl({
    $id: Now.ID['im_acl_rec_write_admin'],
    type: 'record',
    table: TABLES.RECOMMENDATION,
    operation: 'write',
    roles: [ROLES.ADMIN],
    adminOverrides: true,
    active: true,
    description: 'Direct recommendation updates are restricted to administrators.',
})

export const aclRecWriteScoreAdmin = Acl({
    $id: Now.ID['im_acl_rec_w_score'],
    type: 'record',
    table: TABLES.RECOMMENDATION,
    field: 'score',
    operation: 'write',
    roles: [ROLES.ADMIN],
    adminOverrides: true,
    active: true,
    description: 'Recommendation score is protected from student manipulation.',
})

export const aclRecWriteEligibleAdmin = Acl({
    $id: Now.ID['im_acl_rec_w_eligible'],
    type: 'record',
    table: TABLES.RECOMMENDATION,
    field: 'eligible',
    operation: 'write',
    roles: [ROLES.ADMIN],
    adminOverrides: true,
    active: true,
    description: 'Recommendation eligible flag is protected from student manipulation.',
})

export const aclRecWriteGeneratedAtAdmin = Acl({
    $id: Now.ID['im_acl_rec_w_generated_at'],
    type: 'record',
    table: TABLES.RECOMMENDATION,
    field: 'generated_at',
    operation: 'write',
    roles: [ROLES.ADMIN],
    adminOverrides: true,
    active: true,
    description: 'Recommendation generated_at timestamp is system-managed.',
})
