import '@servicenow/sdk/global'
import { default_view, Form } from '@servicenow/sdk/core'
import { TABLES } from '../constants'

export const profileDefaultForm = Form({
    table: TABLES.PROFILE,
    view: default_view,
    sections: [
        {
            caption: 'Student Profile',
            title: true,
            content: [
                {
                    layout: 'two-column',
                    leftElements: [
                        { type: 'table_field', field: 'user' },
                        { type: 'table_field', field: 'program' },
                        { type: 'table_field', field: 'year_level' },
                        { type: 'table_field', field: 'availability' },
                    ],
                    rightElements: [
                        { type: 'table_field', field: 'profile_status' },
                        { type: 'table_field', field: 'preferred_industry' },
                        { type: 'table_field', field: 'preferred_location' },
                    ],
                },
                {
                    layout: 'one-column',
                    elements: [
                        { type: 'table_field', field: 'skills' },
                        { type: 'table_field', field: 'interests' },
                    ],
                },
            ],
        },
        {
            caption: 'Document Extraction and Consent',
            content: [
                {
                    layout: 'two-column',
                    leftElements: [
                        { type: 'table_field', field: 'consent_given' },
                        { type: 'table_field', field: 'consent_timestamp' },
                        { type: 'table_field', field: 'verified_by_student' },
                    ],
                    rightElements: [
                        { type: 'table_field', field: 'extraction_status' },
                        { type: 'table_field', field: 'last_extracted_at' },
                    ],
                },
                {
                    layout: 'one-column',
                    elements: [
                        { type: 'table_field', field: 'extraction_error' },
                        { type: 'table_field', field: 'extracted_data_json' },
                    ],
                },
            ],
        },
    ],
})

export const placementDefaultForm = Form({
    table: TABLES.PLACEMENT,
    view: default_view,
    sections: [
        {
            caption: 'Internship Placement',
            title: true,
            content: [
                {
                    layout: 'two-column',
                    leftElements: [
                        { type: 'table_field', field: 'title' },
                        { type: 'table_field', field: 'organization' },
                        { type: 'table_field', field: 'location' },
                        { type: 'table_field', field: 'deadline' },
                    ],
                    rightElements: [
                        { type: 'table_field', field: 'approval_status' },
                        { type: 'table_field', field: 'active' },
                        { type: 'table_field', field: 'capacity' },
                        { type: 'table_field', field: 'program_required' },
                        { type: 'table_field', field: 'min_year_level' },
                    ],
                },
                {
                    layout: 'one-column',
                    elements: [
                        { type: 'table_field', field: 'skills_required' },
                        { type: 'table_field', field: 'description' },
                    ],
                },
            ],
        },
    ],
})

export const requirementDefaultForm = Form({
    table: TABLES.REQUIREMENT,
    view: default_view,
    sections: [
        {
            caption: 'Placement Requirement',
            title: true,
            content: [
                {
                    layout: 'two-column',
                    leftElements: [
                        { type: 'table_field', field: 'placement' },
                        { type: 'table_field', field: 'name' },
                        { type: 'table_field', field: 'mandatory' },
                    ],
                    rightElements: [
                        { type: 'table_field', field: 'requirement_type' },
                        { type: 'table_field', field: 'min_value' },
                    ],
                },
                {
                    layout: 'one-column',
                    elements: [{ type: 'table_field', field: 'description' }],
                },
            ],
        },
    ],
})

export const recommendationDefaultForm = Form({
    table: TABLES.RECOMMENDATION,
    view: default_view,
    sections: [
        {
            caption: 'AI Recommendation',
            title: true,
            content: [
                {
                    layout: 'two-column',
                    leftElements: [
                        { type: 'table_field', field: 'student' },
                        { type: 'table_field', field: 'placement' },
                        { type: 'table_field', field: 'score' },
                    ],
                    rightElements: [
                        { type: 'table_field', field: 'eligible' },
                        { type: 'table_field', field: 'status' },
                        { type: 'table_field', field: 'generated_at' },
                    ],
                },
                {
                    layout: 'one-column',
                    elements: [
                        { type: 'table_field', field: 'matching_skills' },
                        { type: 'table_field', field: 'missing_requirements' },
                        { type: 'table_field', field: 'reasoning' },
                        { type: 'table_field', field: 'error_message' },
                    ],
                },
            ],
        },
    ],
})

export const applicationDefaultForm = Form({
    table: TABLES.APPLICATION,
    view: default_view,
    sections: [
        {
            caption: 'Placement Application',
            title: true,
            content: [
                {
                    layout: 'two-column',
                    leftElements: [
                        { type: 'table_field', field: 'number' },
                        { type: 'table_field', field: 'student' },
                        { type: 'table_field', field: 'placement' },
                        { type: 'table_field', field: 'adviser' },
                    ],
                    rightElements: [
                        { type: 'table_field', field: 'state' },
                        { type: 'table_field', field: 'placement_outcome' },
                        { type: 'table_field', field: 'submitted_at' },
                        { type: 'table_field', field: 'decision_at' },
                    ],
                },
                {
                    layout: 'one-column',
                    elements: [
                        { type: 'table_field', field: 'reason' },
                        { type: 'table_field', field: 'adviser_request_notes' },
                        { type: 'table_field', field: 'student_resubmission_notes' },
                        { type: 'table_field', field: 'resubmitted_at' },
                        { type: 'table_field', field: 'withdrawal_reason' },
                    ],
                },
            ],
        },
        {
            caption: 'Confirmation and Reminders',
            content: [
                {
                    layout: 'two-column',
                    leftElements: [
                        { type: 'table_field', field: 'host_accepted' },
                        { type: 'table_field', field: 'host_acceptance_ref' },
                        { type: 'table_field', field: 'institutional_verified' },
                        { type: 'table_field', field: 'confirmed_by' },
                        { type: 'table_field', field: 'confirmed_at' },
                    ],
                    rightElements: [
                        { type: 'table_field', field: 'outcome_at' },
                        { type: 'table_field', field: 'last_reminder_at' },
                        { type: 'table_field', field: 'reminder_count' },
                        { type: 'table_field', field: 'active_pair_key' },
                    ],
                },
            ],
        },
    ],
})

export const evidenceDefaultForm = Form({
    table: TABLES.EVIDENCE,
    view: default_view,
    sections: [
        {
            caption: 'Application Evidence',
            title: true,
            content: [
                {
                    layout: 'two-column',
                    leftElements: [
                        { type: 'table_field', field: 'application' },
                        { type: 'table_field', field: 'requirement' },
                    ],
                    rightElements: [
                        { type: 'table_field', field: 'verified' },
                        { type: 'table_field', field: 'reviewer' },
                        { type: 'table_field', field: 'verified_at' },
                    ],
                },
                {
                    layout: 'one-column',
                    elements: [
                        { type: 'table_field', field: 'submitted_notes' },
                        { type: 'table_field', field: 'notes' },
                    ],
                },
            ],
        },
    ],
})
