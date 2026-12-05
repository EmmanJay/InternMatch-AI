import '@servicenow/sdk/global'
import {
    BooleanColumn,
    DateColumn,
    IntegerColumn,
    StringColumn,
    Table,
} from '@servicenow/sdk/core'

export const x_2320703_internma_placement = Table({
    name: 'x_2320703_internma_placement',
    label: 'Internship Placement',
    display: 'title',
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
            name: 'idx_im_plc_status_active_dl',
            unique: false,
            element: ['approval_status', 'active', 'deadline'],
        },
    ],
    schema: {
        organization: StringColumn({
            label: 'Host Organization',
            maxLength: 160,
            mandatory: true,
        }),
        title: StringColumn({
            label: 'Position Title',
            maxLength: 160,
            mandatory: true,
        }),
        description: StringColumn({
            label: 'Description',
            maxLength: 4000,
        }),
        skills_required: StringColumn({
            label: 'Required Skills',
            maxLength: 4000,
            mandatory: true,
        }),
        program_required: StringColumn({
            label: 'Required Academic Program',
            maxLength: 120,
        }),
        min_year_level: IntegerColumn({
            label: 'Minimum Year Level',
            min: 1,
            max: 6,
            default: 1,
        }),
        location: StringColumn({
            label: 'Location',
            maxLength: 120,
        }),
        work_setup: StringColumn({
            label: 'Work Setup',
            maxLength: 40,
            dropdown: 'dropdown_with_none',
            choices: {
                onsite: { label: 'Onsite', sequence: 10 },
                hybrid: { label: 'Hybrid', sequence: 20 },
                remote: { label: 'Remote', sequence: 30 },
            },
        }),
        deadline: DateColumn({
            label: 'Application Deadline',
            mandatory: true,
        }),
        capacity: IntegerColumn({
            label: 'Capacity',
            min: 1,
            default: 1,
        }),
        approval_status: StringColumn({
            label: 'Approval Status',
            maxLength: 40,
            default: 'draft',
            dropdown: 'dropdown_without_none',
            choices: {
                draft: { label: 'Draft', sequence: 10 },
                approved: { label: 'Approved', sequence: 20 },
                closed: { label: 'Closed', sequence: 30 },
            },
        }),
        active: BooleanColumn({
            label: 'Active',
            default: true,
        }),
    },
})
