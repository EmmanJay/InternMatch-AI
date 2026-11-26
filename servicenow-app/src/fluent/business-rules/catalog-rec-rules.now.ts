import '@servicenow/sdk/global'
import { BusinessRule } from '@servicenow/sdk/core'
import { TABLES } from '../constants'
import {
    validatePlacementBeforeSave,
    validateRecommendationBeforeSave,
    validateRequirementBeforeSave,
} from '../../server/business-rules/catalog-rec-before'

export const brPlacementValidateBefore = BusinessRule({
    $id: Now.ID['im_br_placement_before'],
    name: 'IM - Validate Internship Placement Before Save',
    table: TABLES.PLACEMENT,
    when: 'before',
    action: ['insert', 'update'],
    order: 100,
    active: true,
    description: 'Restricts Internship Placement writes to InternMatch administrators and validates capacity and minimum year level.',
    script: validatePlacementBeforeSave,
})

export const brRequirementValidateBefore = BusinessRule({
    $id: Now.ID['im_br_requirement_before'],
    name: 'IM - Validate Placement Requirement Before Save',
    table: TABLES.REQUIREMENT,
    when: 'before',
    action: ['insert', 'update'],
    order: 100,
    active: true,
    description: 'Restricts Placement Requirement writes to InternMatch administrators.',
    script: validateRequirementBeforeSave,
})

export const brRecommendationValidateBefore = BusinessRule({
    $id: Now.ID['im_br_recommendation_before'],
    name: 'IM - Validate Recommendation Before Save',
    table: TABLES.RECOMMENDATION,
    when: 'before',
    action: ['insert', 'update'],
    order: 100,
    active: true,
    description: 'Enforces 0-100 compatibility score bounds and stamps generated_at when omitted.',
    script: validateRecommendationBeforeSave,
})
