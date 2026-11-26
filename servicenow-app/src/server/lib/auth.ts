import { gs, GlideDateTime, GlideRecord } from '@servicenow/glide'
import { ROLES, TABLES } from './constants.ts'

export function getCurrentUserId(): string {
    return String(gs.getUserID() || '')
}

export function isPlatformAdmin(): boolean {
    return gs.hasRole('admin')
}

export function isInternMatchAdmin(): boolean {
    return gs.hasRole(ROLES.ADMIN) || isPlatformAdmin()
}

export function isAdviser(): boolean {
    return gs.hasRole(ROLES.ADVISER)
}

export function isStudentOnly(): boolean {
    return gs.hasRole(ROLES.STUDENT) && !isInternMatchAdmin() && !isAdviser()
}

export function nowUtcString(): string {
    return new GlideDateTime().getValue()
}

export function todayUtcDateString(): string {
    return new GlideDateTime().getValue().substring(0, 10)
}

export function getProfileOwnerUserId(profileSysId: string): string {
    if (!profileSysId) return ''
    const gr = new GlideRecord(TABLES.PROFILE)
    if (gr.get(profileSysId)) {
        return String(gr.getValue('user') || '')
    }
    return ''
}

export function getProfileSysIdForUser(userId: string): string {
    if (!userId) return ''
    const gr = new GlideRecord(TABLES.PROFILE)
    gr.addQuery('user', userId)
    gr.setLimit(1)
    gr.query()
    if (gr.next()) {
        return gr.getUniqueValue()
    }
    return ''
}

export function isFieldChanged(current: GlideRecord, previous: GlideRecord | null, field: string): boolean {
    if (current.isNewRecord() || !previous) {
        return String(current.getValue(field) || '') !== ''
    }
    return String(current.getValue(field) || '') !== String(previous.getValue(field) || '')
}

export function isBoolFieldChanged(current: GlideRecord, previous: GlideRecord | null, field: string): boolean {
    const curr = String(current.getValue(field) || '0')
    const prev = previous && !current.isNewRecord() ? String(previous.getValue(field) || '0') : '0'
    return curr !== prev
}

export function isTruthy(val: unknown): boolean {
    return val === true || val === 'true' || val === '1' || val === 1
}

export function abortWithError(current: GlideRecord, message: string): void {
    gs.addErrorMessage(message)
    current.setAbortAction(true)
}
