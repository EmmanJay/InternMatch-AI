import '@servicenow/sdk/global'
import { BusinessRule } from '@servicenow/sdk/core'
import { TABLES } from '../constants'
import { validateApplicationBeforeSave } from '../../server/business-rules/application-before'

export const brApplicationValidateBefore = BusinessRule({
    $id: Now.ID['im_br_application_before'],
    name: 'IM - Validate Placement Application Before Save',
    table: TABLES.APPLICATION,
    when: 'before',
    action: ['insert', 'update'],
    order: 100,
    active: true,
    description:
        'Enforces placement eligibility, duplicate active application guard (active_pair_key), role-authorized state transitions, distinct request-info vs resubmission, student-only withdrawal, Phase 5 confirmation prerequisites, separate placement_outcome rules, and privileged field protection.',
    script: validateApplicationBeforeSave,
})
