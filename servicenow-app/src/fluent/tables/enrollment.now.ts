import '@servicenow/sdk/global'
import { DateTimeColumn, ReferenceColumn, StringColumn, Table } from '@servicenow/sdk/core'

export const x_2320703_internma_enrollment = Table({
    name: 'x_2320703_internma_enrollment',
    label: 'Student Enrollment',
    display: 'active_enrollment_key',
    audit: true,
    allowWebServiceAccess: false,
    accessibleFrom: 'package_private',
    actions: {
        read: true,
        create: true,
        update: true,
        delete: false,
    },
    index: [
        {
            name: 'idx_im_enr_active_unique',
            unique: true,
            element: 'active_enrollment_key',
        },
        {
            name: 'idx_im_enr_student_status',
            unique: false,
            element: ['student', 'status', 'academic_period'],
        },
        {
            name: 'idx_im_enr_section_status',
            unique: false,
            element: ['section', 'status'],
        },
    ],
    schema: {
        student: ReferenceColumn({
            label: 'Student Profile',
            referenceTable: 'x_2320703_internma_profile',
            mandatory: true,
        }),
        section: ReferenceColumn({
            label: 'Academic Section',
            referenceTable: 'x_2320703_internma_section',
            mandatory: true,
        }),
        academic_period: ReferenceColumn({
            label: 'Academic Period',
            referenceTable: 'x_2320703_internma_academic_period',
            readOnly: true,
        }),
        status: StringColumn({
            label: 'Enrollment Status',
            maxLength: 30,
            default: 'active',
            dropdown: 'dropdown_without_none',
            choices: {
                active: { label: 'Active', sequence: 10 },
                transferred: { label: 'Transferred', sequence: 20 },
                dropped: { label: 'Dropped', sequence: 30 },
                completed: { label: 'Completed', sequence: 40 },
            },
        }),
        enrolled_at: DateTimeColumn({
            label: 'Enrolled At',
            readOnly: true,
        }),
        enrolled_by: ReferenceColumn({
            label: 'Enrolled By',
            referenceTable: 'sys_user',
            readOnly: true,
        }),
        status_reason: StringColumn({
            label: 'Status / Transfer Reason',
            maxLength: 500,
        }),
        active_enrollment_key: StringColumn({
            label: 'Active Enrollment Lock Key',
            maxLength: 100,
            unique: true,
            readOnly: true,
        }),
    },
})

