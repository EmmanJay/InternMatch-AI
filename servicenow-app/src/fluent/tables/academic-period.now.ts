import '@servicenow/sdk/global'
import { BooleanColumn, DateColumn, StringColumn, Table } from '@servicenow/sdk/core'

export const x_2320703_internma_academic_period = Table({
    name: 'x_2320703_internma_academic_period',
    label: 'Academic Period',
    display: 'name',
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
            name: 'idx_im_period_key_unique',
            unique: true,
            element: 'period_key',
        },
        {
            name: 'idx_im_period_current_unique',
            unique: true,
            element: 'current_period_lock',
        },
        {
            name: 'idx_im_period_status_curr',
            unique: false,
            element: ['status', 'is_current'],
        },
    ],
    schema: {
        name: StringColumn({
            label: 'Period Name',
            maxLength: 120,
            mandatory: true,
        }),
        academic_year: StringColumn({
            label: 'Academic Year',
            maxLength: 20,
            mandatory: true,
        }),
        semester: StringColumn({
            label: 'Semester',
            maxLength: 30,
            mandatory: true,
            dropdown: 'dropdown_without_none',
            choices: {
                '1st_semester': { label: '1st Semester', sequence: 10 },
                '2nd_semester': { label: '2nd Semester', sequence: 20 },
                summer: { label: 'Summer', sequence: 30 },
            },
        }),
        period_key: StringColumn({
            label: 'Period Uniqueness Key',
            maxLength: 60,
            unique: true,
            readOnly: true,
        }),
        start_date: DateColumn({
            label: 'Start Date',
            mandatory: true,
        }),
        end_date: DateColumn({
            label: 'End Date',
            mandatory: true,
        }),
        status: StringColumn({
            label: 'Status',
            maxLength: 20,
            default: 'draft',
            dropdown: 'dropdown_without_none',
            choices: {
                draft: { label: 'Draft', sequence: 10 },
                active: { label: 'Active', sequence: 20 },
                closed: { label: 'Closed', sequence: 30 },
            },
        }),
        is_current: BooleanColumn({
            label: 'Current Active Period',
            default: false,
        }),
        current_period_lock: StringColumn({
            label: 'Current Period Lock Key',
            maxLength: 20,
            unique: true,
            readOnly: true,
        }),
    },
})

