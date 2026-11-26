import '@servicenow/sdk/global'
import { BusinessRule } from '@servicenow/sdk/core'
import { TABLES } from '../constants'
import { validateProfileBeforeSave } from '../../server/business-rules/profile-before'

export const brProfileValidateBefore = BusinessRule({
    $id: Now.ID['im_br_profile_before'],
    name: 'IM - Validate Student Profile Before Save',
    table: TABLES.PROFILE,
    when: 'before',
    action: ['insert', 'update'],
    order: 100,
    active: true,
    description:
        'Enforces mandatory Student Profile fields, user ownership, single-profile uniqueness, privileged field protection, consent timestamping, and Ready for Review status.',
    script: validateProfileBeforeSave,
})
