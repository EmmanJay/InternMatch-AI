import '@servicenow/sdk/global'
import {
    BooleanColumn,
    DateTimeColumn,
    DecimalColumn,
    ReferenceColumn,
    StringColumn,
    Table,
} from '@servicenow/sdk/core'

export const x_2320703_internma_rec = Table({
    name: 'x_2320703_internma_rec',
    label: 'Recommendation',
    display: 'placement',
    audit: false,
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
            name: 'idx_im_rec_student_score',
            unique: false,
            element: ['student', 'score'],
        },
    ],
    schema: {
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
        score: DecimalColumn({
            label: 'Compatibility Score',
            scale: 2,
        }),
        eligible: BooleanColumn({
            label: 'Meets Mandatory Eligibility',
            default: false,
        }),
        reasoning: StringColumn({
            label: 'Match Reasoning',
            maxLength: 4000,
        }),
        matching_skills: StringColumn({
            label: 'Matching Skills',
            maxLength: 2000,
        }),
        missing_requirements: StringColumn({
            label: 'Missing Requirements',
            maxLength: 2000,
        }),
        generated_at: DateTimeColumn({
            label: 'Generated At',
        }),
        status: StringColumn({
            label: 'Recommendation Status',
            maxLength: 40,
            default: 'generated',
            dropdown: 'dropdown_without_none',
            choices: {
                generated: { label: 'Generated', sequence: 10 },
                failed: { label: 'Failed', sequence: 20 },
            },
        }),
        error_message: StringColumn({
            label: 'Error Message',
            maxLength: 2000,
        }),
    },
})
