import '@servicenow/sdk/global'
import {
    BooleanColumn,
    DateTimeColumn,
    IntegerColumn,
    ReferenceColumn,
    StringColumn,
    Table,
} from '@servicenow/sdk/core'

export const x_2320703_internma_profile = Table({
    name: 'x_2320703_internma_profile',
    label: 'Student Profile',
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
            name: 'idx_im_profile_user_unique',
            unique: true,
            element: 'user',
        },
    ],
    schema: {
        user: ReferenceColumn({
            label: 'Student User',
            referenceTable: 'sys_user',
            mandatory: true,
            unique: true,
            default: 'javascript:gs.getUserID();',
        }),
        program: StringColumn({
            label: 'Academic Program',
            maxLength: 120,
            mandatory: true,
        }),
        year_level: IntegerColumn({
            label: 'Year Level',
            min: 1,
            max: 6,
            mandatory: true,
        }),
        skills: StringColumn({
            label: 'Technical Skills',
            maxLength: 4000,
            mandatory: true,
        }),
        interests: StringColumn({
            label: 'Interests',
            maxLength: 2000,
            mandatory: true,
        }),
        preferred_industry: StringColumn({
            label: 'Preferred Industry',
            maxLength: 120,
        }),
        preferred_location: StringColumn({
            label: 'Preferred Location',
            maxLength: 120,
        }),
        availability: StringColumn({
            label: 'Availability',
            maxLength: 200,
            mandatory: true,
        }),
        profile_status: StringColumn({
            label: 'Profile Status',
            maxLength: 40,
            default: 'draft',
            dropdown: 'dropdown_without_none',
            choices: {
                draft: { label: 'Draft', sequence: 10 },
                ready_for_review: { label: 'Ready for Review', sequence: 20 },
            },
        }),
        consent_given: BooleanColumn({
            label: 'Extraction Consent Given',
            default: false,
        }),
        consent_timestamp: DateTimeColumn({
            label: 'Consent Timestamp',
        }),
        extraction_status: StringColumn({
            label: 'Extraction Status',
            maxLength: 40,
            default: 'not_started',
            dropdown: 'dropdown_without_none',
            choices: {
                not_started: { label: 'Not Started', sequence: 10 },
                processing: { label: 'Processing', sequence: 20 },
                completed: { label: 'Completed', sequence: 30 },
                verified: { label: 'Verified', sequence: 40 },
                failed: { label: 'Failed', sequence: 50 },
            },
        }),
        extraction_error: StringColumn({
            label: 'Extraction Error',
            maxLength: 2000,
        }),
        extracted_data_json: StringColumn({
            label: 'Extracted Data (JSON)',
            maxLength: 16000,
        }),
        last_extracted_at: DateTimeColumn({
            label: 'Last Extracted At',
        }),
        verified_by_student: BooleanColumn({
            label: 'Extracted Profile Verified',
            default: false,
        }),
        active_resume_attachment: StringColumn({
            label: 'Active Resume Attachment ID',
            maxLength: 32,
        }),
        extracted_attachment_id: StringColumn({
            label: 'Extracted Resume Attachment ID',
            maxLength: 32,
        }),
        extracted_overrides_json: StringColumn({
            label: 'Student Extraction Corrections (JSON)',
            maxLength: 4000,
        }),
        extracted_overrides_version: IntegerColumn({
            label: 'Extraction Overrides Version',
            default: 0,
        }),
        latest_match_batch_id: StringColumn({
            label: 'Latest Match Batch ID',
            maxLength: 64,
        }),
        latest_match_generated_at: DateTimeColumn({
            label: 'Latest Match Generated At',
        }),
        latest_match_checked_at: DateTimeColumn({
            label: 'Latest Match Checked At',
        }),
        latest_match_input_hash: StringColumn({
            label: 'Latest Match Input Fingerprint',
            maxLength: 64,
        }),
        latest_match_source: StringColumn({
            label: 'Latest Match Source',
            maxLength: 40,
        }),
        latest_match_status: StringColumn({
            label: 'Latest Match Status',
            maxLength: 40,
        }),
        match_lock_token: StringColumn({
            label: 'Match Concurrency Lock Token',
            maxLength: 64,
        }),
        match_lock_at: DateTimeColumn({
            label: 'Match Lock Acquired At',
        }),
        semantic_cache_json: StringColumn({
            label: 'Validated Semantic Cache (JSON)',
            maxLength: 16000,
        }),
    },
})
