import '@servicenow/sdk/global'
import { CrossScopePrivilege, Record } from '@servicenow/sdk/core'
import { TABLES } from '../constants'

export const evtAdviserReviewAssign = Record({
    $id: Now.ID['im_evt_adviser_review_assign'],
    table: 'sysevent_register',
    data: {
        event_name: 'x_2320703_internma.adviser_review_assign',
        table: TABLES.APPLICATION,
        suffix: 'adviser_review_assign',
        description: 'Fired when an admin assigns an adviser and routes a submitted application to Under Adviser Review.',
    },
})

export const evtStudentResubmitted = Record({
    $id: Now.ID['im_evt_student_resubmitted'],
    table: 'sysevent_register',
    data: {
        event_name: 'x_2320703_internma.student_resubmitted',
        table: TABLES.APPLICATION,
        suffix: 'student_resubmitted',
        description: 'Fired when an owning student resubmits missing information and returns the application to Under Adviser Review.',
    },
})

export const evtReviewReminder = Record({
    $id: Now.ID['im_evt_review_reminder'],
    table: 'sysevent_register',
    data: {
        event_name: 'x_2320703_internma.review_reminder',
        table: TABLES.APPLICATION,
        suffix: 'review_reminder',
        description: 'Fired by the scheduled SLA reminder job for stale Under Adviser Review or Awaiting Information applications.',
    },
})

export const privEventManagement = CrossScopePrivilege({
    $id: Now.ID['im_priv_event_mgmt'],
    targetName: 'Glide API: event management',
    targetType: 'scriptable',
    operation: 'execute',
    status: 'allowed',
    targetScope: 'global',
})

export const privSysUserCreate = CrossScopePrivilege({
    $id: Now.ID['im_priv_sys_user_create'],
    targetName: 'sys_user',
    targetType: 'sys_db_object',
    operation: 'create',
    status: 'allowed',
    targetScope: 'global',
})

export const privSysUserUpdate = CrossScopePrivilege({
    $id: Now.ID['im_priv_sys_user_update'],
    targetName: 'sys_user',
    targetType: 'sys_db_object',
    operation: 'write',
    status: 'allowed',
    targetScope: 'global',
})

export const privSysUserHasRoleCreate = CrossScopePrivilege({
    $id: Now.ID['im_priv_sys_uhr_create'],
    targetName: 'sys_user_has_role',
    targetType: 'sys_db_object',
    operation: 'create',
    status: 'allowed',
    targetScope: 'global',
})

export const privSysUserHasRoleUpdate = CrossScopePrivilege({
    $id: Now.ID['im_priv_sys_uhr_update'],
    targetName: 'sys_user_has_role',
    targetType: 'sys_db_object',
    operation: 'write',
    status: 'allowed',
    targetScope: 'global',
})

export const privSysUserRoleRead = CrossScopePrivilege({
    $id: Now.ID['im_priv_sys_ur_read'],
    targetName: 'sys_user_role',
    targetType: 'sys_db_object',
    operation: 'read',
    status: 'allowed',
    targetScope: 'global',
})
