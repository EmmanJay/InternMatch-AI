import '@servicenow/sdk/global'
import {
    BooleanColumn,
    DateTimeColumn,
    MultiLineTextColumn,
    ReferenceColumn,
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
        submitted_notes: MultiLineTextColumn({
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
        notes: MultiLineTextColumn({
            label: 'Reviewer Notes',
            maxLength: 2000,
        }),
    },
})
