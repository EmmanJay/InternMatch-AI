import '@servicenow/sdk/global'
import {
    BooleanColumn,
    DateTimeColumn,
    IntegerColumn,
    ReferenceColumn,
    StringColumn,
    Table,
} from '@servicenow/sdk/core'

export const x_2320703_internma_app = Table({
    name: 'x_2320703_internma_app',
    label: 'Placement Application',
    display: 'number',
    audit: true,
    allowWebServiceAccess: false,
    accessibleFrom: 'package_private',
    autoNumber: {
        prefix: 'IMA',
        number: 1000,
        numberOfDigits: 5,
    },
    actions: {
        read: true,
        create: true,
        update: true,
        delete: false,
    },
    index: [
        {
            name: 'idx_im_app_active_pair_unique',
            unique: true,
            element: 'active_pair_key',
        },
        {
            name: 'idx_im_app_student_created',
            unique: false,
            element: ['student', 'sys_created_on'],
        },
        {
            name: 'idx_im_app_adviser_updated',
            unique: false,
            element: ['adviser', 'sys_updated_on'],
        },
        {
            name: 'idx_im_app_placement_state',
            unique: false,
            element: ['placement', 'state'],
        },
        {
            name: 'idx_im_app_state_updated',
            unique: false,
            element: ['state', 'sys_updated_on'],
        },
        {
            name: 'idx_im_app_assign_mode',
            unique: false,
            element: ['assignment_mode', 'state'],
        },
    ],
    schema: {
        number: StringColumn({
            label: 'Number',
            maxLength: 40,
            readOnly: true,
            default: 'javascript:global.getNextObjNumberPadded();',
        }),
        student: ReferenceColumn({
            label: 'Student Profile',
            referenceTable: 'x_2320703_internma_profile',
            mandatory: true,
        }),
        placement: ReferenceColumn({
            label: 'Internship Placement',
            referenceTable: 'x_2320703_internma_placement',
            mandatory: true,
        }),
        adviser: ReferenceColumn({
            label: 'Assigned Adviser',
            referenceTable: 'sys_user',
        }),
        state: StringColumn({
            label: 'Application State',
            maxLength: 40,
            default: 'draft',
            dropdown: 'dropdown_without_none',
            choices: {
                draft: { label: 'Draft', sequence: 10 },
                submitted: { label: 'Submitted', sequence: 20 },
                under_adviser_review: { label: 'Under Adviser Review', sequence: 30 },
                awaiting_information: { label: 'Awaiting Information', sequence: 40 },
                approved: { label: 'Approved', sequence: 50 },
                rejected: { label: 'Rejected', sequence: 60 },
                placement_confirmed: { label: 'Placement Confirmed', sequence: 70 },
                withdrawn: { label: 'Withdrawn', sequence: 80 },
            },
        }),
        placement_outcome: StringColumn({
            label: 'Placement Outcome',
            maxLength: 40,
            default: 'none',
            dropdown: 'dropdown_without_none',
            choices: {
                none: { label: 'None', sequence: 10 },
                placement_confirmed: { label: 'Placement Confirmed', sequence: 20 },
                not_placed: { label: 'Not Placed', sequence: 30 },
                completed: { label: 'Completed', sequence: 40 },
            },
        }),
        reason: StringColumn({
            label: 'Decision / Status Reason',
            maxLength: 2000,
        }),
        adviser_request_notes: StringColumn({
            label: 'Adviser Information Request',
            maxLength: 2000,
        }),
        student_resubmission_notes: StringColumn({
            label: 'Student Resubmission Response',
            maxLength: 2000,
        }),
        withdrawal_reason: StringColumn({
            label: 'Withdrawal Reason',
            maxLength: 2000,
        }),
        submitted_at: DateTimeColumn({
            label: 'Submitted At',
        }),
        decision_at: DateTimeColumn({
            label: 'Decision At',
        }),
        resubmitted_at: DateTimeColumn({
            label: 'Resubmitted At',
        }),
        host_accepted: BooleanColumn({
            label: 'Host Accepted',
            default: false,
        }),
        host_acceptance_ref: StringColumn({
            label: 'Host Acceptance Reference',
            maxLength: 200,
        }),
        institutional_verified: BooleanColumn({
            label: 'Institutional Requirements Verified',
            default: false,
        }),
        confirmed_by: ReferenceColumn({
            label: 'Confirmed By',
            referenceTable: 'sys_user',
        }),
        confirmed_at: DateTimeColumn({
            label: 'Confirmed At',
        }),
        outcome_at: DateTimeColumn({
            label: 'Outcome Recorded At',
        }),
        last_reminder_at: DateTimeColumn({
            label: 'Last Reminder Sent At',
        }),
        reminder_count: IntegerColumn({
            label: 'Reminder Count',
            default: 0,
            min: 0,
        }),
        active_pair_key: StringColumn({
            label: 'Active Pair Lock Key',
            maxLength: 80,
            unique: true,
            readOnly: true,
        }),
        academic_period: ReferenceColumn({
            label: 'Academic Period Snapshot',
            referenceTable: 'x_2320703_internma_academic_period',
        }),
        section: ReferenceColumn({
            label: 'Academic Section Snapshot',
            referenceTable: 'x_2320703_internma_section',
        }),
        assignment_mode: StringColumn({
            label: 'Assignment Mode',
            maxLength: 30,
            default: 'none',
            dropdown: 'dropdown_without_none',
            choices: {
                none: { label: 'None', sequence: 10 },
                automatic: { label: 'Automatic (Section Adviser)', sequence: 20 },
                manual: { label: 'Manual Assignment', sequence: 30 },
                manual_fallback: { label: 'Manual Fallback Required', sequence: 40 },
                reassigned: { label: 'Exceptional Reassignment', sequence: 50 },
            },
        }),
        assignment_exception_reason: StringColumn({
            label: 'Assignment Exception Reason',
            maxLength: 500,
        }),
        assigned_at: DateTimeColumn({
            label: 'Assigned At',
        }),
    },
})
