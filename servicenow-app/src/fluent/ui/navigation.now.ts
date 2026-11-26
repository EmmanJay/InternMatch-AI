import '@servicenow/sdk/global'
import { ApplicationMenu, Record } from '@servicenow/sdk/core'
import { ROLES, TABLES } from '../constants'

export const internMatchAppMenu = ApplicationMenu({
    $id: Now.ID['im_app_menu'],
    title: 'InternMatch AI',
    hint: 'InternMatch AI Internship Placement Management',
    description: 'Core tables and operational views for InternMatch AI.',
    roles: [ROLES.STUDENT, ROLES.ADVISER, ROLES.ADMIN],
    active: true,
    order: 100,
})

export const modProfiles = Record({
    $id: Now.ID['im_mod_profiles'],
    table: 'sys_app_module',
    data: {
        title: 'Student Profiles',
        application: internMatchAppMenu,
        link_type: 'LIST',
        name: TABLES.PROFILE,
        roles: [ROLES.STUDENT, ROLES.ADVISER, ROLES.ADMIN],
        active: true,
        order: 100,
    },
})

export const modPlacements = Record({
    $id: Now.ID['im_mod_placements'],
    table: 'sys_app_module',
    data: {
        title: 'Internship Placements',
        application: internMatchAppMenu,
        link_type: 'LIST',
        name: TABLES.PLACEMENT,
        roles: [ROLES.STUDENT, ROLES.ADVISER, ROLES.ADMIN],
        active: true,
        order: 200,
    },
})

export const modRequirements = Record({
    $id: Now.ID['im_mod_requirements'],
    table: 'sys_app_module',
    data: {
        title: 'Placement Requirements',
        application: internMatchAppMenu,
        link_type: 'LIST',
        name: TABLES.REQUIREMENT,
        roles: [ROLES.STUDENT, ROLES.ADVISER, ROLES.ADMIN],
        active: true,
        order: 300,
    },
})

export const modRecommendations = Record({
    $id: Now.ID['im_mod_recommendations'],
    table: 'sys_app_module',
    data: {
        title: 'AI Recommendations',
        application: internMatchAppMenu,
        link_type: 'LIST',
        name: TABLES.RECOMMENDATION,
        roles: [ROLES.STUDENT, ROLES.ADVISER, ROLES.ADMIN],
        active: true,
        order: 400,
    },
})

export const modApplications = Record({
    $id: Now.ID['im_mod_applications'],
    table: 'sys_app_module',
    data: {
        title: 'Placement Applications',
        application: internMatchAppMenu,
        link_type: 'LIST',
        name: TABLES.APPLICATION,
        roles: [ROLES.STUDENT, ROLES.ADVISER, ROLES.ADMIN],
        active: true,
        order: 500,
    },
})

export const modEvidence = Record({
    $id: Now.ID['im_mod_evidence'],
    table: 'sys_app_module',
    data: {
        title: 'Application Evidence',
        application: internMatchAppMenu,
        link_type: 'LIST',
        name: TABLES.EVIDENCE,
        roles: [ROLES.STUDENT, ROLES.ADVISER, ROLES.ADMIN],
        active: true,
        order: 600,
    },
})
