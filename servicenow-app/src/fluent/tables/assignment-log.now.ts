import '@servicenow/sdk/global'
import { DateTimeColumn, ReferenceColumn, StringColumn, Table } from '@servicenow/sdk/core'

export const x_2320703_internma_assignment_log = Table({
    name: 'x_2320703_internma_assignment_log',
    label: 'Adviser Assignment Log',
    display: 'action_type',
    audit: false,
    allowWebServiceAccess: false,
    accessibleFrom: 'package_private',
    actions: {
        read: true,
        create: true,
        update: false,
        delete: false,
    },
    index: [
        {
            name: 'idx_im_alog_app_acted',
            unique: false,
            element: ['application', 'acted_at'],
        },
    ],
    schema: {
        application: ReferenceColumn({
            label: 'Placement Application',
            referenceTable: 'x_2320703_internma_app',
            mandatory: true,
        }),
        action_type: StringColumn({
            label: 'Assignment Action',
            maxLength: 40,
            mandatory: true,
            dropdown: 'dropdown_without_none',
            choices: {
                auto_assigned: { label: 'Automatically Assigned', sequence: 10 },
                manual_fallback: { label: 'Manual Fallback Queued', sequence: 20 },
                manual_assigned: { label: 'Manually Assigned', sequence: 30 },
                reassigned: { label: 'Exceptional Reassignment', sequence: 40 },
            },
        }),
        previous_adviser: ReferenceColumn({
            label: 'Previous Adviser',
            referenceTable: 'sys_user',
        }),
        new_adviser: ReferenceColumn({
            label: 'New Adviser',
            referenceTable: 'sys_user',
        }),
        section: ReferenceColumn({
            label: 'Academic Section Snapshot',
            referenceTable: 'x_2320703_internma_section',
        }),
        academic_period: ReferenceColumn({
            label: 'Academic Period Snapshot',
            referenceTable: 'x_2320703_internma_academic_period',
        }),
        acted_by: ReferenceColumn({
            label: 'Acted By',
            referenceTable: 'sys_user',
            mandatory: true,
        }),
        acted_at: DateTimeColumn({
            label: 'Acted At',
            mandatory: true,
        }),
        reason: StringColumn({
            label: 'Assignment Reason / Diagnostic',
            maxLength: 1000,
        }),
    },
})

