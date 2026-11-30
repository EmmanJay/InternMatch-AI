import '@servicenow/sdk/global'
import { Acl } from '@servicenow/sdk/core'
import { ROLES, TABLES } from '../constants'

// =============================================================================
// 1. x_2320703_internma_academic_period ACLs (No Delete)
// =============================================================================

export const aclPeriodReadAdmin = Acl({
    $id: Now.ID['im_acl_period_read_admin'],
    type: 'record',
    table: TABLES.ACADEMIC_PERIOD,
    operation: 'read',
    roles: [ROLES.ADMIN],
    adminOverrides: true,
    active: true,
    description: 'InternMatch administrators may read all Academic Periods.',
})

export const aclPeriodReadStudentAdviser = Acl({
    $id: Now.ID['im_acl_period_read_stu_adv'],
    type: 'record',
    table: TABLES.ACADEMIC_PERIOD,
    operation: 'read',
    roles: [ROLES.STUDENT, ROLES.ADVISER],
    adminOverrides: true,
    active: true,
    description: 'Students and advisers may read active or closed Academic Periods (not draft).',
    script: "answer = current.getValue('status') == 'active' || current.getValue('status') == 'closed';",
})

export const aclPeriodCreateAdmin = Acl({
    $id: Now.ID['im_acl_period_create_admin'],
    type: 'record',
    table: TABLES.ACADEMIC_PERIOD,
    operation: 'create',
    roles: [ROLES.ADMIN],
    adminOverrides: true,
    active: true,
    description: 'Only InternMatch administrators may create Academic Periods.',
})

export const aclPeriodWriteAdmin = Acl({
    $id: Now.ID['im_acl_period_write_admin'],
    type: 'record',
    table: TABLES.ACADEMIC_PERIOD,
    operation: 'write',
    roles: [ROLES.ADMIN],
    adminOverrides: true,
    active: true,
    description: 'Only InternMatch administrators may update Academic Periods.',
})

// =============================================================================
// 2. x_2320703_internma_section ACLs (No Delete)
// =============================================================================

export const aclSectionReadAdmin = Acl({
    $id: Now.ID['im_acl_section_read_admin'],
    type: 'record',
    table: TABLES.SECTION,
    operation: 'read',
    roles: [ROLES.ADMIN],
    adminOverrides: true,
    active: true,
    description: 'InternMatch administrators may read all Academic Sections.',
})

export const aclSectionReadAdviser = Acl({
    $id: Now.ID['im_acl_section_read_adviser'],
    type: 'record',
    table: TABLES.SECTION,
    operation: 'read',
    roles: [ROLES.ADVISER],
    adminOverrides: true,
    active: true,
    description: 'Advisers may read only Academic Sections where they are assigned as Primary Adviser.',
    script: "answer = current.getValue('primary_adviser') == gs.getUserID();",
})

export const aclSectionReadStudent = Acl({
    $id: Now.ID['im_acl_section_read_student'],
    type: 'record',
    table: TABLES.SECTION,
    operation: 'read',
    roles: [ROLES.STUDENT],
    adminOverrides: true,
    active: true,
    description: 'Students may read only Academic Sections in which they have an enrollment record.',
    script:
        "var p = new GlideRecord('x_2320703_internma_profile'); p.addQuery('user', gs.getUserID()); p.setLimit(1); p.query(); if (!p.next()) { answer = false; } else { var e = new GlideRecord('x_2320703_internma_enrollment'); e.addQuery('student', p.getUniqueValue()); e.addQuery('section', current.getUniqueValue()); e.setLimit(1); e.query(); answer = e.hasNext(); }",
})

export const aclSectionCreateAdmin = Acl({
    $id: Now.ID['im_acl_section_create_admin'],
    type: 'record',
    table: TABLES.SECTION,
    operation: 'create',
    roles: [ROLES.ADMIN],
    adminOverrides: true,
    active: true,
    description: 'Only InternMatch administrators may create Academic Sections.',
})

export const aclSectionWriteAdmin = Acl({
    $id: Now.ID['im_acl_section_write_admin'],
    type: 'record',
    table: TABLES.SECTION,
    operation: 'write',
    roles: [ROLES.ADMIN],
    adminOverrides: true,
    active: true,
    description: 'Only InternMatch administrators may update Academic Sections.',
})

// =============================================================================
// 3. x_2320703_internma_enrollment ACLs (No Delete)
// =============================================================================

export const aclEnrollmentReadAdmin = Acl({
    $id: Now.ID['im_acl_enr_read_admin'],
    type: 'record',
    table: TABLES.ENROLLMENT,
    operation: 'read',
    roles: [ROLES.ADMIN],
    adminOverrides: true,
    active: true,
    description: 'InternMatch administrators may read all Student Enrollments.',
})

export const aclEnrollmentReadStudent = Acl({
    $id: Now.ID['im_acl_enr_read_student'],
    type: 'record',
    table: TABLES.ENROLLMENT,
    operation: 'read',
    roles: [ROLES.STUDENT],
    adminOverrides: true,
    active: true,
    description: 'Students may read only their own Student Enrollment records.',
    script:
        "var p = new GlideRecord('x_2320703_internma_profile'); answer = p.get(current.getValue('student')) && p.getValue('user') == gs.getUserID();",
})

export const aclEnrollmentReadAdviser = Acl({
    $id: Now.ID['im_acl_enr_read_adviser'],
    type: 'record',
    table: TABLES.ENROLLMENT,
    operation: 'read',
    roles: [ROLES.ADVISER],
    adminOverrides: true,
    active: true,
    description: 'Advisers may read Student Enrollments only for sections where they are Primary Adviser.',
    script:
        "var s = new GlideRecord('x_2320703_internma_section'); answer = s.get(current.getValue('section')) && s.getValue('primary_adviser') == gs.getUserID();",
})

export const aclEnrollmentCreateAdmin = Acl({
    $id: Now.ID['im_acl_enr_create_admin'],
    type: 'record',
    table: TABLES.ENROLLMENT,
    operation: 'create',
    roles: [ROLES.ADMIN],
    adminOverrides: true,
    active: true,
    description: 'Only InternMatch administrators may create Student Enrollments.',
})

export const aclEnrollmentWriteAdmin = Acl({
    $id: Now.ID['im_acl_enr_write_admin'],
    type: 'record',
    table: TABLES.ENROLLMENT,
    operation: 'write',
    roles: [ROLES.ADMIN],
    adminOverrides: true,
    active: true,
    description: 'Only InternMatch administrators may update Student Enrollments.',
})

// =============================================================================
// 4. x_2320703_internma_assignment_log ACLs (Append-Only: No Update, No Delete)
// =============================================================================

export const aclAssignLogReadAdmin = Acl({
    $id: Now.ID['im_acl_alog_read_admin'],
    type: 'record',
    table: TABLES.ASSIGNMENT_LOG,
    operation: 'read',
    roles: [ROLES.ADMIN],
    adminOverrides: true,
    active: true,
    description: 'InternMatch administrators may read all Adviser Assignment Logs.',
})

export const aclAssignLogReadAdviser = Acl({
    $id: Now.ID['im_acl_alog_read_adviser'],
    type: 'record',
    table: TABLES.ASSIGNMENT_LOG,
    operation: 'read',
    roles: [ROLES.ADVISER],
    adminOverrides: true,
    active: true,
    description: 'Advisers may read Assignment Logs only for applications currently assigned to them.',
    script:
        "var a = new GlideRecord('x_2320703_internma_app'); answer = a.get(current.getValue('application')) && a.getValue('adviser') == gs.getUserID();",
})

export const aclAssignLogCreateAdmin = Acl({
    $id: Now.ID['im_acl_alog_create_admin'],
    type: 'record',
    table: TABLES.ASSIGNMENT_LOG,
    operation: 'create',
    roles: [ROLES.ADMIN],
    adminOverrides: true,
    active: true,
    description: 'InternMatch administrators (and trusted server-side assignment service) may append Assignment Logs.',
})

// =============================================================================
// 5. x_2320703_internma_managed_account ACLs (Admin-Only, No Delete)
// =============================================================================

export const aclManagedAccountReadAdmin = Acl({
    $id: Now.ID['im_acl_macc_read_admin'],
    type: 'record',
    table: TABLES.MANAGED_ACCOUNT,
    operation: 'read',
    roles: [ROLES.ADMIN],
    adminOverrides: true,
    active: true,
    description: 'Only InternMatch administrators may read Managed Account ownership records.',
})

export const aclManagedAccountCreateAdmin = Acl({
    $id: Now.ID['im_acl_macc_create_admin'],
    type: 'record',
    table: TABLES.MANAGED_ACCOUNT,
    operation: 'create',
    roles: [ROLES.ADMIN],
    adminOverrides: true,
    active: true,
    description: 'Only InternMatch administrators via InternMatchAccountService may create Managed Account records.',
})

export const aclManagedAccountWriteAdmin = Acl({
    $id: Now.ID['im_acl_macc_write_admin'],
    type: 'record',
    table: TABLES.MANAGED_ACCOUNT,
    operation: 'write',
    roles: [ROLES.ADMIN],
    adminOverrides: true,
    active: true,
    description: 'Only InternMatch administrators via InternMatchAccountService may update Managed Account records.',
})

// =============================================================================
// 6. Field-Level Write Protection for Additive x_2320703_internma_app Columns
// =============================================================================

export const aclAppWriteAcademicPeriodAdmin = Acl({
    $id: Now.ID['im_acl_app_w_acad_period'],
    type: 'record',
    table: TABLES.APPLICATION,
    field: 'academic_period',
    operation: 'write',
    roles: [ROLES.ADMIN],
    adminOverrides: true,
    active: true,
    description: 'academic_period snapshot on Placement Application is system-managed.',
})

export const aclAppWriteSectionAdmin = Acl({
    $id: Now.ID['im_acl_app_w_section'],
    type: 'record',
    table: TABLES.APPLICATION,
    field: 'section',
    operation: 'write',
    roles: [ROLES.ADMIN],
    adminOverrides: true,
    active: true,
    description: 'section snapshot on Placement Application is system-managed.',
})

export const aclAppWriteAssignModeAdmin = Acl({
    $id: Now.ID['im_acl_app_w_assign_mode'],
    type: 'record',
    table: TABLES.APPLICATION,
    field: 'assignment_mode',
    operation: 'write',
    roles: [ROLES.ADMIN],
    adminOverrides: true,
    active: true,
    description: 'assignment_mode on Placement Application is system-managed.',
})

export const aclAppWriteAssignExReasonAdmin = Acl({
    $id: Now.ID['im_acl_app_w_assign_ex'],
    type: 'record',
    table: TABLES.APPLICATION,
    field: 'assignment_exception_reason',
    operation: 'write',
    roles: [ROLES.ADMIN],
    adminOverrides: true,
    active: true,
    description: 'assignment_exception_reason on Placement Application is system-managed.',
})

export const aclAppWriteAssignedAtAdmin = Acl({
    $id: Now.ID['im_acl_app_w_assigned_at'],
    type: 'record',
    table: TABLES.APPLICATION,
    field: 'assigned_at',
    operation: 'write',
    roles: [ROLES.ADMIN],
    adminOverrides: true,
    active: true,
    description: 'assigned_at timestamp on Placement Application is system-managed.',
})

// =============================================================================
// 7. Additive Profile Read ACL for Assigned Section Advisers
// =============================================================================

export const aclProfileReadAdviserSection = Acl({
    $id: Now.ID['im_acl_profile_read_adv_sec'],
    type: 'record',
    table: TABLES.PROFILE,
    operation: 'read',
    roles: [ROLES.ADVISER],
    adminOverrides: true,
    active: true,
    description: 'Advisers may read Student Profiles for students actively enrolled in sections where they are Primary Adviser.',
    script:
        "var e = new GlideRecord('x_2320703_internma_enrollment'); e.addQuery('student', current.getUniqueValue()); e.addQuery('status', 'active'); e.addQuery('section.primary_adviser', gs.getUserID()); e.setLimit(1); e.query(); answer = e.hasNext();",
})

