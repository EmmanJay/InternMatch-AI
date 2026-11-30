import { gs, GlideRecord } from '@servicenow/glide'
import {
    MANAGED_ACCOUNT_STATUS,
    MANAGED_ACCOUNT_TYPE,
    MANAGED_OWNERSHIP_SOURCE,
    ROLES,
    TABLES,
} from '../lib/constants.ts'
import {
    abortWithError,
    getCurrentUserId,
    isFieldChanged,
    isInternMatchAdmin,
    isPlatformAdmin,
    nowUtcString,
} from '../lib/auth.ts'

const PRIVILEGED_ROLE_IDS: Record<string, string> = {
    '2831a114c611228501d4ea6c309d626d': 'admin',
    'b05947ca0a0a0aa700fdef030c6bca07': 'maint',
    'b2d8f7130a0a0baa5bf52498ecaadeb4': 'security_admin',
    '049d55090a0a0a660162aa57a266b241': 'user_admin',
    '36adccf0236d4cbf823acfdbb32f048c': ROLES.ADMIN,
}

const ALLOWED_MANAGED_ROLE_IDS: ReadonlySet<string> = new Set([
    'ac0e0af4a7f54c9b88af1c7cff0e22bf', // x_2320703_internma.student
    'ac96a3d0b2ba4c1fa0fb9314521cc4e6', // x_2320703_internma.adviser
    'af99d5310be312105bf96e1ef777b2b4', // snc_required_script_writer_permission (OOB PDI baseline user role)
])

const VALID_ACCOUNT_TYPES: ReadonlySet<string> = new Set([
    MANAGED_ACCOUNT_TYPE.STUDENT,
    MANAGED_ACCOUNT_TYPE.ADVISER,
])

const VALID_OWNERSHIP_SOURCES: ReadonlySet<string> = new Set([
    MANAGED_OWNERSHIP_SOURCE.PROVISIONED,
    MANAGED_OWNERSHIP_SOURCE.ASSOCIATED,
])

const VALID_STATUSES: ReadonlySet<string> = new Set([
    MANAGED_ACCOUNT_STATUS.ACTIVE,
    MANAGED_ACCOUNT_STATUS.INACTIVE,
])

function consumeTrustedManagedAccountContext(userId: string, operation: string): boolean {
    try {
        const session = gs.getSession()
        if (!session) return false
        const raw = String(session.getClientData('im_managed_acct_ctx') || '')
        if (!raw) return false
        // Always clear immediately on first read (single-use)
        session.putClientData('im_managed_acct_ctx', '')
        const ctx = JSON.parse(raw)
        if (!ctx || typeof ctx !== 'object') return false
        if (String(ctx.userId || '') !== userId) return false
        if (String(ctx.operation || '') !== operation) return false
        if (String(ctx.actorUserId || '') !== getCurrentUserId()) return false
        return true
    } catch (_e) {
        try {
            gs.getSession().putClientData('im_managed_acct_ctx', '')
        } catch (_ignored) {
            // ignore
        }
        return false
    }
}

function hasDisallowedUserRoles(userId: string): { blocked: boolean; reason: string } {
    const roleGr = new GlideRecord('sys_user_has_role')
    roleGr.addQuery('user', userId)
    roleGr.addQuery('state', '!=', 'inactive')
    roleGr.query()
    while (roleGr.next()) {
        const roleId = String(roleGr.getValue('role') || '')
        if (!roleId) continue
        if (PRIVILEGED_ROLE_IDS[roleId]) {
            return {
                blocked: true,
                reason: `Target user holds privileged role '${PRIVILEGED_ROLE_IDS[roleId]}' and cannot be managed by InternMatch.`,
            }
        }
        if (!ALLOWED_MANAGED_ROLE_IDS.has(roleId)) {
            return {
                blocked: true,
                reason: `Target user holds unrelated platform role (${roleId}) and cannot be managed by InternMatch.`,
            }
        }
    }
    return { blocked: false, reason: '' }
}

export function validateManagedAccountBeforeSave(current: GlideRecord, previous: GlideRecord): void {
    try {
        _validateManagedAccountBeforeSaveImpl(current, previous)
    } catch (err) {
        abortWithError(
            current,
            `Managed Account validation failed closed: ${err instanceof Error ? err.message : String(err)}`
        )
    }
}

function _validateManagedAccountBeforeSaveImpl(current: GlideRecord, previous: GlideRecord): void {
    const isAdmin = isInternMatchAdmin()
    const isSysAdmin = isPlatformAdmin()
    const isNew = current.isNewRecord()

    if (!isAdmin) {
        abortWithError(current, 'Access denied: only InternMatch administrators may manage Managed Account records.')
        return
    }

    const userId = String(current.getValue('user') || '').trim()
    const accountType = String(current.getValue('account_type') || '').trim()
    const ownershipSource = String(current.getValue('ownership_source') || '').trim()
    const status = String(current.getValue('status') || MANAGED_ACCOUNT_STATUS.ACTIVE).trim()

    if (!userId) {
        abortWithError(current, 'A valid ServiceNow User reference is required.')
        return
    }

    // 1. Enforce service-only mutation boundary (blocks direct registry insertion/bypass even by im_admin)
    const opName = isNew ? 'create' : 'update'
    const isTrustedService = consumeTrustedManagedAccountContext(userId, opName)
    if (!isTrustedService && !isSysAdmin) {
        abortWithError(
            current,
            'Direct Managed Account registry mutations are prohibited. Use InternMatchAccountService.'
        )
        return
    }

    // 2. Validate enums
    if (!VALID_ACCOUNT_TYPES.has(accountType)) {
        abortWithError(current, `Invalid account_type '${accountType}'. Must be student or adviser.`)
        return
    }
    if (!VALID_OWNERSHIP_SOURCES.has(ownershipSource)) {
        abortWithError(current, `Invalid ownership_source '${ownershipSource}'. Must be provisioned or associated.`)
        return
    }
    if (!VALID_STATUSES.has(status)) {
        abortWithError(current, `Invalid status '${status}'. Must be active or inactive.`)
        return
    }

    // 3. Enforce immutable ownership fields after creation
    if (!isNew && !isSysAdmin) {
        if (isFieldChanged(current, previous, 'user')) {
            abortWithError(current, 'Managed Account user reference cannot be changed after creation.')
            return
        }
        if (isFieldChanged(current, previous, 'ownership_source')) {
            abortWithError(current, 'Managed Account ownership_source cannot be changed after creation.')
            return
        }
        if (isFieldChanged(current, previous, 'account_type')) {
            abortWithError(current, 'Managed Account account_type cannot be changed directly.')
            return
        }
    }

    // 4. Verify target sys_user exists and holds NO privileged or unrelated platform roles
    const uGr = new GlideRecord('sys_user')
    if (!uGr.get(userId)) {
        abortWithError(current, 'Referenced ServiceNow User does not exist.')
        return
    }
    const roleCheck = hasDisallowedUserRoles(userId)
    if (roleCheck.blocked) {
        abortWithError(current, roleCheck.reason)
        return
    }

    // 5. Enforce 1:1 uniqueness per sys_user (paired with DB unique index idx_im_macc_user_unique)
    const dupGr = new GlideRecord(TABLES.MANAGED_ACCOUNT)
    dupGr.addQuery('user', userId)
    if (!isNew) {
        dupGr.addQuery('sys_id', '!=', current.getUniqueValue())
    }
    dupGr.setLimit(1)
    dupGr.query()
    if (dupGr.next()) {
        abortWithError(current, 'A Managed Account ownership record already exists for this user.')
        return
    }

    // 6. Stamp system-managed audit fields
    current.setValue('managed_by', getCurrentUserId())
    current.setValue('managed_at', nowUtcString())
}
