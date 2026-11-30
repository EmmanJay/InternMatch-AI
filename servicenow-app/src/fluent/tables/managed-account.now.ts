import '@servicenow/sdk/global'
import { DateTimeColumn, ReferenceColumn, StringColumn, Table } from '@servicenow/sdk/core'

export const x_2320703_internma_managed_account = Table({
    name: 'x_2320703_internma_managed_account',
    label: 'Managed Account',
    display: 'user',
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
            name: 'idx_im_macc_user_unique',
            unique: true,
            element: 'user',
        },
        {
            name: 'idx_im_macc_type_status',
            unique: false,
            element: ['account_type', 'status'],
        },
    ],
    schema: {
        user: ReferenceColumn({
            label: 'ServiceNow User',
            referenceTable: 'sys_user',
            mandatory: true,
            unique: true,
        }),
        account_type: StringColumn({
            label: 'Account Type',
            maxLength: 20,
            mandatory: true,
            dropdown: 'dropdown_without_none',
            choices: {
                student: { label: 'Student', sequence: 10 },
                adviser: { label: 'Adviser', sequence: 20 },
            },
        }),
        ownership_source: StringColumn({
            label: 'Ownership Source',
            maxLength: 20,
            mandatory: true,
            dropdown: 'dropdown_without_none',
            choices: {
                provisioned: { label: 'Provisioned by InternMatch', sequence: 10 },
                associated: { label: 'Explicitly Associated', sequence: 20 },
            },
        }),
        status: StringColumn({
            label: 'Managed Status',
            maxLength: 20,
            default: 'active',
            dropdown: 'dropdown_without_none',
            choices: {
                active: { label: 'Active', sequence: 10 },
                inactive: { label: 'Inactive', sequence: 20 },
            },
        }),
        managed_by: ReferenceColumn({
            label: 'Managed By',
            referenceTable: 'sys_user',
            mandatory: true,
            readOnly: true,
        }),
        managed_at: DateTimeColumn({
            label: 'Managed At',
            mandatory: true,
            readOnly: true,
        }),
        last_action_reason: StringColumn({
            label: 'Last Action Reason',
            maxLength: 500,
        }),
    },
})

