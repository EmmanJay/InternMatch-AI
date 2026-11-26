import '@servicenow/sdk/global'
import { Role } from '@servicenow/sdk/core'
import { ROLES } from '../constants'

export const studentRole = Role({
    name: ROLES.STUDENT,
    description: 'InternMatch AI Student role: manage own profile, view approved placements, apply, resubmit, and withdraw eligible applications.',
    grantable: true,
})

export const adviserRole = Role({
    name: ROLES.ADVISER,
    description: 'InternMatch AI Adviser role: review explicitly assigned applications, request missing information, approve/reject, and verify evidence.',
    grantable: true,
})

export const adminRole = Role({
    name: ROLES.ADMIN,
    description: 'InternMatch AI Administrator role: manage approved placements and requirements, assign advisers, confirm placements, and supervise system records.',
    grantable: true,
})
