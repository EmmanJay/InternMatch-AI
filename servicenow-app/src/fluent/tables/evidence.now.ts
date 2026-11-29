import '@servicenow/sdk/global'
import {
    BooleanColumn,
    DateTimeColumn,
    ReferenceColumn,
    StringColumn,
    Table,
} from '@servicenow/sdk/core'

export const x_2320703_internma_evidence = Table({
    name: 'x_2320703_internma_evidence',
    label: 'Application Evidence',
    display: 'requirement',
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
            name: 'idx_im_ev_app_req',
            unique: false,
            element: ['application', 'requirement'],
        },
    ],
    schema: {
        application: ReferenceColumn({
            label: 'Placement Application',
            referenceTable: 'x_2320703_internma_app',
            mandatory: true,
        }),
        requirement: ReferenceColumn({
            label: 'Requirement',
            referenceTable: 'x_2320703_internma_req',
            mandatory: true,
        }),
        submitted_notes: StringColumn({
            label: 'Student Evidence Notes',
            maxLength: 2000,
        }),
        verified: BooleanColumn({
            label: 'Verified',
            default: false,
        }),
        reviewer: ReferenceColumn({
            label: 'Verified By',
            referenceTable: 'sys_user',
        }),
        verified_at: DateTimeColumn({
            label: 'Verified At',
        }),
        notes: StringColumn({
            label: 'Reviewer Notes',
            maxLength: 2000,
        }),
    },
})
