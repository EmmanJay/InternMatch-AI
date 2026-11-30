import '@servicenow/sdk/global'
import { BusinessRule } from '@servicenow/sdk/core'
import { TABLES } from '../constants'
import { validateAcademicPeriodBeforeSave } from '../../server/business-rules/academic-period-before.ts'
import { validateSectionBeforeSave } from '../../server/business-rules/section-before.ts'
import { validateEnrollmentBeforeSave } from '../../server/business-rules/enrollment-before.ts'
import { validateManagedAccountBeforeSave } from '../../server/business-rules/managed-account-before.ts'
import { validateAssignmentLogBeforeSave } from '../../server/business-rules/assignment-log-before.ts'
import { handleApplicationAssignmentAfterSave } from '../../server/business-rules/application-auto-assign-after.ts'

export const brAcademicPeriodBefore = BusinessRule({
    $id: Now.ID['im_br_academic_period_before'],
    name: 'IM - Validate Academic Period Before Save',
    table: TABLES.ACADEMIC_PERIOD,
    when: 'before',
    action: ['insert', 'update'],
    order: 100,
    active: true,
    script: validateAcademicPeriodBeforeSave,
})

export const brSectionBefore = BusinessRule({
    $id: Now.ID['im_br_section_before'],
    name: 'IM - Validate Academic Section Before Save',
    table: TABLES.SECTION,
    when: 'before',
    action: ['insert', 'update'],
    order: 100,
    active: true,
    script: validateSectionBeforeSave,
})

export const brEnrollmentBefore = BusinessRule({
    $id: Now.ID['im_br_enrollment_before'],
    name: 'IM - Validate Student Enrollment Before Save',
    table: TABLES.ENROLLMENT,
    when: 'before',
    action: ['insert', 'update'],
    order: 100,
    active: true,
    script: validateEnrollmentBeforeSave,
})

export const brManagedAccountBefore = BusinessRule({
    $id: Now.ID['im_br_managed_account_before'],
    name: 'IM - Validate Managed Account Before Save',
    table: TABLES.MANAGED_ACCOUNT,
    when: 'before',
    action: ['insert', 'update'],
    order: 100,
    active: true,
    script: validateManagedAccountBeforeSave,
})

export const brAssignmentLogBefore = BusinessRule({
    $id: Now.ID['im_br_assignment_log_before'],
    name: 'IM - Validate Assignment Log Before Save',
    table: TABLES.ASSIGNMENT_LOG,
    when: 'before',
    action: ['insert', 'update'],
    order: 100,
    active: true,
    script: validateAssignmentLogBeforeSave,
})

export const brApplicationAutoAssignAfter = BusinessRule({
    $id: Now.ID['im_br_app_auto_assign_after'],
    name: 'IM - Auto Assign Section Adviser After Submit',
    table: TABLES.APPLICATION,
    when: 'after',
    action: ['insert', 'update'],
    order: 150,
    active: true,
    script: handleApplicationAssignmentAfterSave,
})
