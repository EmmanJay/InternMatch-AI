import '@servicenow/sdk/global'
import {
    BooleanColumn,
    ReferenceColumn,
    StringColumn,
    Table,
} from '@servicenow/sdk/core'

export const x_2320703_internma_req = Table({
    name: 'x_2320703_internma_req',
    label: 'Requirement',
    display: 'name',
    audit: true,
    allowWebServiceAccess: false,
    accessibleFrom: 'package_private',
    actions: {
        read: true,
        create: true,
        update: true,
        delete: true,
    },
    index: [
        {
            name: 'idx_im_req_plc_mandatory',
            unique: false,
            element: ['placement', 'mandatory'],
        },
    ],
    schema: {
        placement: ReferenceColumn({
            label: 'Internship Placement',
            referenceTable: 'x_2320703_internma_placement',
            mandatory: true,
        }),
        name: StringColumn({
            label: 'Requirement Name',
            maxLength: 160,
            mandatory: true,
        }),
        mandatory: BooleanColumn({
            label: 'Mandatory',
            default: true,
        }),
        description: StringColumn({
            label: 'Description',
            maxLength: 2000,
        }),
        requirement_type: StringColumn({
            label: 'Requirement Type',
            maxLength: 40,
            default: 'other',
            dropdown: 'dropdown_without_none',
            choices: {
                skill: { label: 'Required Skill', sequence: 10 },
                program: { label: 'Academic Program', sequence: 20 },
                year_level: { label: 'Minimum Year Level', sequence: 30 },
                document: { label: 'Supporting Document', sequence: 40 },
                other: { label: 'Other', sequence: 50 },
            },
        }),
        min_value: StringColumn({
            label: 'Required Value / Threshold',
            maxLength: 200,
        }),
    },
})
