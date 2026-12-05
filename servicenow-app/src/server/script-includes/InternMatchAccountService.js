var InternMatchAccountService = Class.create();
InternMatchAccountService.prototype = {
    initialize: function () {
        this.TBL_MANAGED_ACCOUNT = 'x_2320703_internma_managed_account';
        this.TBL_PROFILE = 'x_2320703_internma_profile';
        this.ROLE_ADMIN = 'x_2320703_internma.admin';
        this.ROLE_STUDENT = 'x_2320703_internma.student';
        this.ROLE_ADVISER = 'x_2320703_internma.adviser';
        this.ALLOWED_ROLES = {
            'x_2320703_internma.student': 'ac0e0af4a7f54c9b88af1c7cff0e22bf',
            'x_2320703_internma.adviser': 'ac96a3d0b2ba4c1fa0fb9314521cc4e6'
        };
        this.PRIVILEGED_ROLE_IDS = {
            '2831a114c611228501d4ea6c309d626d': 'admin',
            'b05947ca0a0a0aa700fdef030c6bca07': 'maint',
            'b2d8f7130a0a0baa5bf52498ecaadeb4': 'security_admin',
            '049d55090a0a0a660162aa57a266b241': 'user_admin',
            '36adccf0236d4cbf823acfdbb32f048c': 'x_2320703_internma.admin'
        };
        this.SAFE_BASELINE_ROLE_IDS = {
            'ac0e0af4a7f54c9b88af1c7cff0e22bf': true, // x_2320703_internma.student
            'ac96a3d0b2ba4c1fa0fb9314521cc4e6': true, // x_2320703_internma.adviser
            'af99d5310be312105bf96e1ef777b2b4': true // snc_required_script_writer_permission (OOB PDI baseline user role)
        };
    },

    _isAdmin: function () {
        return gs.hasRole(this.ROLE_ADMIN) || gs.hasRole('admin');
    },

    _putTrustedContext: function (userId, operation) {
        var session = gs.getSession();
        if (session) {
            session.putClientData(
                'im_managed_acct_ctx',
                JSON.stringify({
                    userId: String(userId),
                    operation: String(operation),
                    actorUserId: String(gs.getUserID() || '')
                })
            );
        }
    },

    _clearTrustedContext: function () {
        try {
            var session = gs.getSession();
            if (session) session.putClientData('im_managed_acct_ctx', '');
        } catch (_e) {
            // ignore
        }
    },

    _generateSecureTempPassword: function () {
        var upper = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
        var lower = 'abcdefghijkmnopqrstuvwxyz';
        var digits = '23456789';
        var special = '!@#$%^&*-_';
        var all = upper + lower + digits + special;

        var chars = [
            upper.charAt(GlideSecureRandomUtil.getSecureRandomIntBound(upper.length)),
            lower.charAt(GlideSecureRandomUtil.getSecureRandomIntBound(lower.length)),
            digits.charAt(GlideSecureRandomUtil.getSecureRandomIntBound(digits.length)),
            special.charAt(GlideSecureRandomUtil.getSecureRandomIntBound(special.length))
        ];
        for (var i = 0; i < 12; i++) {
            chars.push(all.charAt(GlideSecureRandomUtil.getSecureRandomIntBound(all.length)));
        }
        // Fisher-Yates shuffle using cryptographically secure random
        for (var j = chars.length - 1; j > 0; j--) {
            var k = GlideSecureRandomUtil.getSecureRandomIntBound(j + 1);
            var tmp = chars[j];
            chars[j] = chars[k];
            chars[k] = tmp;
        }
        return chars.join('');
    },

    _inspectUserRoles: function (userId) {
        var roles = [];
        var isPrivileged = false;
        var hasUnrelatedRoles = false;
        var blockingRole = '';

        var gr = new GlideRecord('sys_user_has_role');
        gr.addQuery('user', userId);
        gr.addQuery('state', '!=', 'inactive');
        gr.query();
        while (gr.next()) {
            var roleId = String(gr.getValue('role') || '');
            if (!roleId) continue;
            roles.push(roleId);
            if (this.PRIVILEGED_ROLE_IDS[roleId]) {
                isPrivileged = true;
                if (!blockingRole) blockingRole = this.PRIVILEGED_ROLE_IDS[roleId];
            } else if (!this.SAFE_BASELINE_ROLE_IDS[roleId]) {
                hasUnrelatedRoles = true;
                if (!blockingRole) blockingRole = roleId;
            }
        }
        return {
            roles: roles,
            isPrivileged: isPrivileged,
            hasUnrelatedRoles: hasUnrelatedRoles,
            blockingRole: blockingRole
        };
    },

    _getRoleSysId: function (roleName) {
        return this.ALLOWED_ROLES[roleName] || '';
    },

    _grantAllowlistedRole: function (userId, roleName) {
        if (!this.ALLOWED_ROLES[roleName]) {
            return { ok: false, error: "Role '" + roleName + "' is not in the InternMatch role allowlist." };
        }
        var roleSysId = this._getRoleSysId(roleName);
        if (!roleSysId) {
            return { ok: false, error: "Allowed role '" + roleName + "' could not be resolved." };
        }

        // Check if already granted (direct or inactive)
        var existing = new GlideRecord('sys_user_has_role');
        existing.addQuery('user', userId);
        existing.addQuery('role', roleSysId);
        existing.setLimit(1);
        existing.query();
        if (existing.next()) {
            var prevState = String(existing.getValue('state') || '');
            if (prevState !== 'active') {
                existing.setValue('state', 'active');
                if (!existing.update()) {
                    return { ok: false, error: 'Failed to reactivate existing role assignment.' };
                }
                return {
                    ok: true,
                    roleAssignmentId: String(existing.getUniqueValue()),
                    alreadyAssigned: true,
                    alreadyActive: false
                };
            }
            return {
                ok: true,
                roleAssignmentId: String(existing.getUniqueValue()),
                alreadyAssigned: true,
                alreadyActive: true
            };
        }

        var uhr = new GlideRecord('sys_user_has_role');
        uhr.initialize();
        uhr.setValue('user', userId);
        uhr.setValue('role', roleSysId);
        uhr.setValue('state', 'active');
        var uhrId = uhr.insert();
        if (!uhrId) {
            return { ok: false, error: "Failed to grant role '" + roleName + "' to user." };
        }
        return {
            ok: true,
            roleAssignmentId: String(uhrId),
            alreadyAssigned: false,
            alreadyActive: false
        };
    },

    _revokeAllowlistedRoles: function (userId) {
        var allowedRoleIds = [
            this.ALLOWED_ROLES[this.ROLE_STUDENT],
            this.ALLOWED_ROLES[this.ROLE_ADVISER]
        ];
        var rows = [];
        var gr = new GlideRecord('sys_user_has_role');
        gr.addQuery('user', userId);
        gr.addQuery('role', 'IN', allowedRoleIds.join(','));
        gr.query();
        while (gr.next()) {
            var state = String(gr.getValue('state') || '');
            var inheritedVal = String(gr.getValue('inherited') || '').toLowerCase();
            var isInherited = (inheritedVal === 'true' || inheritedVal === '1');
            if (state !== 'inactive' && isInherited) {
                return {
                    ok: false,
                    error: 'Blocked: target user holds an inherited or group-derived InternMatch role that cannot be safely revoked by Managed Account deactivation. Remove the external group or parent-role grant first.'
                };
            }
            if (state !== 'inactive') {
                rows.push(String(gr.getUniqueValue()));
            }
        }

        var deactivatedIds = [];
        for (var i = 0; i < rows.length; i++) {
            var upd = new GlideRecord('sys_user_has_role');
            if (!upd.get(rows[i])) {
                this._restoreRoleRowsById(deactivatedIds);
                return {
                    ok: false,
                    error: 'Failed to locate InternMatch role assignment during deactivation; changes were rolled back.'
                };
            }
            upd.setValue('state', 'inactive');
            if (!upd.update()) {
                this._restoreRoleRowsById(deactivatedIds);
                return {
                    ok: false,
                    error: 'Failed to deactivate InternMatch role assignment; changes were rolled back.'
                };
            }
            deactivatedIds.push(rows[i]);
        }

        return {
            ok: true,
            deactivatedIds: deactivatedIds,
            alreadyInactive: deactivatedIds.length === 0
        };
    },

    _restoreRoleRowsById: function (rowIds) {
        if (!rowIds || !rowIds.length) return;
        for (var i = 0; i < rowIds.length; i++) {
            try {
                var r = new GlideRecord('sys_user_has_role');
                if (r.get(rowIds[i])) {
                    r.setValue('state', 'active');
                    r.update();
                }
            } catch (_e) {
                // best-effort rollback
            }
        }
    },

    _deactivateOrphanUser: function (userId) {
        try {
            var u = new GlideRecord('sys_user');
            if (u.get(userId)) {
                u.setValue('active', false);
                u.setValue('locked_out', true);
                return Boolean(u.update());
            }
        } catch (_e) {
            // ignore
        }
        return false;
    },

    listManagedUsers: function (filters) {
        if (!this._isAdmin()) {
            return { ok: false, error: 'Access denied: InternMatch administrator role required.' };
        }
        filters = filters || {};
        var page = Math.max(1, parseInt(filters.page, 10) || 1);
        var pageSize = Math.min(50, Math.max(1, parseInt(filters.pageSize, 10) || 20));
        var offset = (page - 1) * pageSize;

        var gr = new GlideRecord(this.TBL_MANAGED_ACCOUNT);
        if (filters.account_type) gr.addQuery('account_type', String(filters.account_type));
        if (filters.status) gr.addQuery('status', String(filters.status));
        if (filters.ownership_source) gr.addQuery('ownership_source', String(filters.ownership_source));
        if (filters.search) {
            var q = String(filters.search).trim();
            var qc = gr.addQuery('user.user_name', 'CONTAINS', q);
            qc.addOrCondition('user.name', 'CONTAINS', q);
            qc.addOrCondition('user.email', 'CONTAINS', q);
        }

        var encodedQuery = gr.getEncodedQuery();
        gr.orderByDesc('managed_at');
        gr.chooseWindow(offset, offset + pageSize);
        gr.query();

        var items = [];
        while (gr.next()) {
            var uId = String(gr.getValue('user') || '');
            var uGr = new GlideRecord('sys_user');
            var userInfo = uGr.get(uId)
                ? {
                    user_name: String(uGr.getValue('user_name') || ''),
                    first_name: String(uGr.getValue('first_name') || ''),
                    last_name: String(uGr.getValue('last_name') || ''),
                    name: String(uGr.getValue('name') || ''),
                    email: String(uGr.getValue('email') || ''),
                    sys_user_active: String(uGr.getValue('active')) === '1'
                }
                : null;

            items.push({
                sys_id: String(gr.getUniqueValue() || ''),
                user: uId,
                user_info: userInfo,
                account_type: String(gr.getValue('account_type') || ''),
                ownership_source: String(gr.getValue('ownership_source') || ''),
                status: String(gr.getValue('status') || ''),
                managed_by: String(gr.getValue('managed_by') || ''),
                managed_at: String(gr.getValue('managed_at') || ''),
                last_action_reason: String(gr.getValue('last_action_reason') || '')
            });
        }

        var ga = new GlideAggregate(this.TBL_MANAGED_ACCOUNT);
        if (encodedQuery) ga.addEncodedQuery(encodedQuery);
        ga.addAggregate('COUNT');
        ga.query();
        var total = ga.next() ? parseInt(ga.getAggregate('COUNT'), 10) || 0 : 0;

        return {
            ok: true,
            data: {
                items: items,
                total: total,
                page: page,
                pageSize: pageSize,
                totalPages: Math.max(1, Math.ceil(total / pageSize))
            }
        };
    },

    createManagedUser: function (dto) {
        if (!this._isAdmin()) {
            return { ok: false, error: 'Access denied: InternMatch administrator role required.' };
        }
        dto = dto || {};
        var userName = String(dto.user_name || '').trim();
        var firstName = String(dto.first_name || '').trim();
        var lastName = String(dto.last_name || '').trim();
        var email = String(dto.email || '').trim();
        var targetType = String(dto.targetRole || dto.account_type || '').trim().toLowerCase();

        if (!userName || !firstName || !lastName || !email) {
            return { ok: false, error: 'user_name, first_name, last_name, and email are required.' };
        }
        var targetRoleName = '';
        if (targetType === 'student' || targetType === this.ROLE_STUDENT) {
            targetType = 'student';
            targetRoleName = this.ROLE_STUDENT;
        } else if (targetType === 'adviser' || targetType === this.ROLE_ADVISER) {
            targetType = 'adviser';
            targetRoleName = this.ROLE_ADVISER;
        } else {
            return {
                ok: false,
                error: "Rejected targetRole '" + String(dto.targetRole || '') + "'. Only 'student' or 'adviser' accounts may be provisioned."
            };
        }

        // Check duplicate user_name
        var dupUser = new GlideRecord('sys_user');
        dupUser.addQuery('user_name', userName);
        dupUser.setLimit(1);
        dupUser.query();
        if (dupUser.hasNext()) {
            return { ok: false, error: "A user with user_name '" + userName + "' already exists." };
        }

        // 1. Create sys_user with cryptographically secure one-way hashed temporary password + mandatory reset
        var tempPassword = this._generateSecureTempPassword();
        var uGr = new GlideRecord('sys_user');
        uGr.initialize();
        uGr.setValue('user_name', userName);
        uGr.setValue('first_name', firstName);
        uGr.setValue('last_name', lastName);
        uGr.setValue('email', email);
        uGr.setValue('active', true);
        uGr.setValue('password_needs_reset', true);
        uGr.user_password.setDisplayValue(tempPassword);

        var userId = uGr.insert();
        if (!userId) {
            return { ok: false, error: 'Failed to create ServiceNow user account.' };
        }
        userId = String(userId);

        // 2. Grant allowlisted role (compensate by deactivating & locking user on failure)
        var roleRes = this._grantAllowlistedRole(userId, targetRoleName);
        if (!roleRes.ok) {
            var deactivated1 = this._deactivateOrphanUser(userId);
            return {
                ok: false,
                error: 'User created but role assignment failed: ' + roleRes.error,
                orphanedUserDeactivated: deactivated1
            };
        }

        // 3. Register explicit managed-account ownership (compensate on failure)
        var managedId = '';
        this._putTrustedContext(userId, 'create');
        try {
            var mGr = new GlideRecord(this.TBL_MANAGED_ACCOUNT);
            mGr.initialize();
            mGr.setValue('user', userId);
            mGr.setValue('account_type', targetType);
            mGr.setValue('ownership_source', 'provisioned');
            mGr.setValue('status', 'active');
            mGr.setValue('managed_by', String(gs.getUserID() || ''));
            mGr.setValue('managed_at', new GlideDateTime().getValue());
            mGr.setValue('last_action_reason', 'Provisioned by institutional administrator.');
            managedId = String(mGr.insert() || '');
        } finally {
            this._clearTrustedContext();
        }

        if (!managedId) {
            var deactivated2 = this._deactivateOrphanUser(userId);
            return {
                ok: false,
                error: 'User created but Managed Account ownership registration failed; user was deactivated to prevent an unmanaged orphan.',
                orphanedUserDeactivated: deactivated2
            };
        }

        // 4. Optional student profile initialization if complete profile metadata was provided
        var profileId = '';
        if (targetType === 'student' && dto.initializeProfile === true) {
            var pGr = new GlideRecord(this.TBL_PROFILE);
            pGr.initialize();
            pGr.setValue('user', userId);
            pGr.setValue('program', String(dto.program || 'TBD').trim());
            pGr.setValue('year_level', parseInt(dto.year_level, 10) || 4);
            pGr.setValue('skills', String(dto.skills || 'Pending onboarding').trim());
            pGr.setValue('interests', String(dto.interests || 'Pending onboarding').trim());
            pGr.setValue('availability', String(dto.availability || 'Full-time').trim());
            profileId = String(pGr.insert() || '');
        }

        // Audit log (NEVER log temporaryPassword!)
        gs.info(
            'IM_ACCOUNT_AUDIT action=createManagedUser userId=' +
                userId +
                ' accountType=' +
                targetType +
                ' managedAccountId=' +
                managedId +
                ' actor=' +
                gs.getUserID()
        );

        return {
            ok: true,
            userId: userId,
            userName: userName,
            managedAccountId: managedId,
            profileId: profileId || null,
            accountType: targetType,
            ownershipSource: 'provisioned',
            passwordNeedsReset: true,
            temporaryPassword: tempPassword
        };
    },

    associateExistingUser: function (userId, accountType, reason) {
        if (!this._isAdmin()) {
            return { ok: false, error: 'Access denied: InternMatch administrator role required.' };
        }
        if (!userId) {
            return { ok: false, error: 'Target user sys_id is required.' };
        }
        var targetType = String(accountType || '').trim().toLowerCase();
        var targetRoleName = '';
        if (targetType === 'student') {
            targetRoleName = this.ROLE_STUDENT;
        } else if (targetType === 'adviser') {
            targetRoleName = this.ROLE_ADVISER;
        } else {
            return { ok: false, error: "accountType must be 'student' or 'adviser'." };
        }

        var uGr = new GlideRecord('sys_user');
        if (!uGr.get(userId)) {
            return { ok: false, error: 'Target ServiceNow user not found.' };
        }

        // Strict ownership boundary: reject privileged or unrelated-role platform accounts
        var inspection = this._inspectUserRoles(userId);
        if (inspection.isPrivileged) {
            return {
                ok: false,
                error: "Cannot associate privileged platform account (holds role '" + inspection.blockingRole + "')."
            };
        }
        if (inspection.hasUnrelatedRoles) {
            return {
                ok: false,
                error: "Cannot associate account holding unrelated platform role '" + inspection.blockingRole + "'."
            };
        }

        // Reject if already managed
        var existing = new GlideRecord(this.TBL_MANAGED_ACCOUNT);
        existing.addQuery('user', userId);
        existing.setLimit(1);
        existing.query();
        if (existing.hasNext()) {
            return { ok: false, error: 'User is already registered in the Managed Account registry.' };
        }

        var roleRes = this._grantAllowlistedRole(userId, targetRoleName);
        if (!roleRes.ok) {
            return { ok: false, error: roleRes.error };
        }

        var managedId = '';
        this._putTrustedContext(userId, 'create');
        try {
            var mGr = new GlideRecord(this.TBL_MANAGED_ACCOUNT);
            mGr.initialize();
            mGr.setValue('user', userId);
            mGr.setValue('account_type', targetType);
            mGr.setValue('ownership_source', 'associated');
            mGr.setValue('status', 'active');
            mGr.setValue('managed_by', String(gs.getUserID() || ''));
            mGr.setValue('managed_at', new GlideDateTime().getValue());
            mGr.setValue('last_action_reason', String(reason || 'Explicitly associated by institutional administrator.').trim());
            managedId = String(mGr.insert() || '');
        } finally {
            this._clearTrustedContext();
        }

        if (!managedId) {
            return { ok: false, error: 'Failed to register associated Managed Account record.' };
        }

        gs.info(
            'IM_ACCOUNT_AUDIT action=associateExistingUser userId=' +
                userId +
                ' accountType=' +
                targetType +
                ' managedAccountId=' +
                managedId +
                ' actor=' +
                gs.getUserID()
        );

        return {
            ok: true,
            userId: String(userId),
            managedAccountId: managedId,
            accountType: targetType,
            ownershipSource: 'associated'
        };
    },

    assignAllowedRole: function (userId, roleName) {
        if (!this._isAdmin()) {
            return { ok: false, error: 'Access denied: InternMatch administrator role required.' };
        }
        if (!userId || !roleName) {
            return { ok: false, error: 'userId and roleName are required.' };
        }
        if (!this.ALLOWED_ROLES[roleName]) {
            return {
                ok: false,
                error: "HARD DENY: Role '" + roleName + "' is outside the InternMatch allowlist (only .student and .adviser allowed)."
            };
        }

        // Require explicit Managed Account ownership
        var mGr = new GlideRecord(this.TBL_MANAGED_ACCOUNT);
        mGr.addQuery('user', userId);
        mGr.setLimit(1);
        mGr.query();
        if (!mGr.next()) {
            return {
                ok: false,
                error: 'Access denied: target user is not an InternMatch Managed Account. Associate the user first through an authorized process.'
            };
        }

        // Re-verify no privileged or unrelated roles were externally added
        var inspection = this._inspectUserRoles(userId);
        if (inspection.isPrivileged || inspection.hasUnrelatedRoles) {
            return {
                ok: false,
                error: "Blocked: target user holds protected or unrelated role '" + inspection.blockingRole + "'."
            };
        }

        return this._grantAllowlistedRole(userId, roleName);
    },

    setUserActive: function (userId, active, reason) {
        if (!this._isAdmin()) {
            return { ok: false, error: 'Access denied: InternMatch administrator role required.' };
        }
        if (!userId) {
            return { ok: false, error: 'Target user sys_id is required.' };
        }
        var wantActive = (active === true || active === 'true' || active === '1');

        // 1. Require explicit Managed Account ownership
        var mGr = new GlideRecord(this.TBL_MANAGED_ACCOUNT);
        mGr.addQuery('user', userId);
        mGr.setLimit(1);
        mGr.query();
        if (!mGr.next()) {
            return {
                ok: false,
                error: 'Access denied: target user is not an InternMatch Managed Account and cannot be modified.'
            };
        }

        // 2. Re-validate roles before mutation (catches externally added privileged/unrelated roles)
        var inspection = this._inspectUserRoles(userId);
        if (inspection.isPrivileged || inspection.hasUnrelatedRoles) {
            return {
                ok: false,
                error: "Blocked: target user holds privileged or unrelated platform role '" + inspection.blockingRole + "' and cannot be modified by InternMatch."
            };
        }

        var ownershipSource = String(mGr.getValue('ownership_source') || '');
        var accountType = String(mGr.getValue('account_type') || '').trim().toLowerCase();
        var targetRoleName = '';
        if (accountType === 'student') {
            targetRoleName = this.ROLE_STUDENT;
        } else if (accountType === 'adviser') {
            targetRoleName = this.ROLE_ADVISER;
        }
        var globalAccountModified = false;
        var prevSysUserActive = null;
        var deactivatedRoleIds = [];
        var reactivatedRoleId = '';

        if (!wantActive) {
            // 3a. Deactivation: revoke allowlisted InternMatch roles first (fail-closed on inherited or failed role update)
            var revokeRes = this._revokeAllowlistedRoles(userId);
            if (!revokeRes.ok) {
                return { ok: false, error: revokeRes.error };
            }
            deactivatedRoleIds = revokeRes.deactivatedIds || [];

            // 3b. Provisioned accounts: also deactivate sys_user; Associated accounts: NEVER globally deactivate sys_user
            if (ownershipSource === 'provisioned') {
                var uDeact = new GlideRecord('sys_user');
                if (!uDeact.get(userId)) {
                    this._restoreRoleRowsById(deactivatedRoleIds);
                    return { ok: false, error: 'Referenced ServiceNow user not found; role revocation rolled back.' };
                }
                prevSysUserActive = (String(uDeact.getValue('active')) === '1');
                uDeact.setValue('active', false);
                if (!uDeact.update()) {
                    this._restoreRoleRowsById(deactivatedRoleIds);
                    return { ok: false, error: 'Failed to update provisioned user active status; role revocation rolled back.' };
                }
                globalAccountModified = true;
            }
        } else {
            // 3a. Reactivation: verify target allowlisted role
            if (!targetRoleName) {
                return { ok: false, error: "Managed Account has unsupported account_type '" + accountType + "'." };
            }

            // 3b. Provisioned accounts: reactivate sys_user before restoring InternMatch role
            if (ownershipSource === 'provisioned') {
                var uAct = new GlideRecord('sys_user');
                if (!uAct.get(userId)) {
                    return { ok: false, error: 'Referenced ServiceNow user not found.' };
                }
                prevSysUserActive = (String(uAct.getValue('active')) === '1');
                uAct.setValue('active', true);
                if (!uAct.update()) {
                    return { ok: false, error: 'Failed to activate provisioned user account.' };
                }
                globalAccountModified = true;
            }

            // 3c. Restore only the intended allowlisted InternMatch role
            var grantRes = this._grantAllowlistedRole(userId, targetRoleName);
            if (!grantRes.ok) {
                if (globalAccountModified && prevSysUserActive !== null) {
                    var uRollback1 = new GlideRecord('sys_user');
                    if (uRollback1.get(userId)) {
                        uRollback1.setValue('active', prevSysUserActive);
                        uRollback1.update();
                    }
                }
                return { ok: false, error: 'Failed to restore InternMatch role: ' + grantRes.error };
            }
            if (!grantRes.alreadyActive && grantRes.roleAssignmentId) {
                reactivatedRoleId = grantRes.roleAssignmentId;
            }
        }

        // 4. Update Managed Account status via trusted context (compensate on failure)
        var managedUpdated = false;
        this._putTrustedContext(userId, 'update');
        try {
            mGr.setValue('status', wantActive ? 'active' : 'inactive');
            mGr.setValue('last_action_reason', String(reason || (wantActive ? 'Activated' : 'Deactivated')).trim());
            managedUpdated = Boolean(mGr.update());
        } finally {
            this._clearTrustedContext();
        }

        if (!managedUpdated) {
            if (globalAccountModified && prevSysUserActive !== null) {
                var uRollback2 = new GlideRecord('sys_user');
                if (uRollback2.get(userId)) {
                    uRollback2.setValue('active', prevSysUserActive);
                    uRollback2.update();
                }
            }
            if (!wantActive) {
                this._restoreRoleRowsById(deactivatedRoleIds);
            } else if (reactivatedRoleId) {
                var rRollback = new GlideRecord('sys_user_has_role');
                if (rRollback.get(reactivatedRoleId)) {
                    rRollback.setValue('state', 'inactive');
                    rRollback.update();
                }
            }
            return { ok: false, error: 'Failed to update Managed Account status; account and role changes were rolled back.' };
        }

        gs.info(
            'IM_ACCOUNT_AUDIT action=setUserActive userId=' +
                userId +
                ' active=' +
                wantActive +
                ' ownershipSource=' +
                ownershipSource +
                ' globalAccountModified=' +
                globalAccountModified +
                ' internMatchRoleSynced=true' +
                ' actor=' +
                gs.getUserID()
        );

        return {
            ok: true,
            userId: String(userId),
            managedStatus: wantActive ? 'active' : 'inactive',
            ownershipSource: ownershipSource,
            globalAccountModified: globalAccountModified,
            internMatchRoleSynced: true
        };
    },

    type: 'InternMatchAccountService'
};
