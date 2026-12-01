import '@servicenow/sdk/global'
import {
    BooleanColumn,
    IntegerColumn,
    ReferenceColumn,
    StringColumn,
    Table,
} from '@servicenow/sdk/core'

export const x_2320703_internma_section = Table({
    name: 'x_2320703_internma_section',
    label: 'Academic Section',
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
            name: 'idx_im_section_key_unique',
            unique: true,
            element: 'section_key',
        },
        {
            name: 'idx_im_section_period_adv',
            unique: false,
            element: ['academic_period', 'primary_adviser', 'active'],
        },
    ],
    schema: {
        name: StringColumn({
            label: 'Section Name',
            maxLength: 80,
            mandatory: true,
        }),
        academic_period: ReferenceColumn({
            label: 'Academic Period',
            referenceTable: 'x_2320703_internma_academic_period',
            mandatory: true,
        }),
        program: StringColumn({
            label: 'Official Academic Program',
            maxLength: 120,
            mandatory: true,
        }),
        year_level: IntegerColumn({
            label: 'Official Year Level',
            min: 1,
            max: 6,
            mandatory: true,
        }),
        primary_adviser: ReferenceColumn({
            label: 'Primary Adviser',
            referenceTable: 'sys_user',
        }),
        active: BooleanColumn({
            label: 'Active',
            default: true,
        }),
        section_key: StringColumn({
            label: 'Section Uniqueness Key',
            maxLength: 160,
            unique: true,
            readOnly: true,
        }),
    },
})

