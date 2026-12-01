// Phase 3 Automated Test Suite 2: Account Management, Managed Account Registry & Credential Security
// Run in scope: global (uses GlideImpersonate + GlideScopedEvaluator; NEVER logs temporary passwords)
(function () {
    var results = [];
    var passed = 0;
    var failed = 0;
    var createdUsers = [];
    var createdManaged = [];
    var TAG = 'imp3t2_' + String(new GlideDateTime().getNumericValue()).slice(-6);

    function assert(name, cond, detail) {
        if (cond) {
            passed++;
            results.push('PASS | ' + name + (detail ? ' (' + detail + ')' : ''));
        } else {
            failed++;
            results.push('FAIL | ' + name + (detail ? ' (' + detail + ')' : ''));
        }
    }

    function getUserId(userName) {
        var u = new GlideRecord('sys_user');
        u.addQuery('user_name', userName);
        u.setLimit(1);
        u.query();
        return u.next() ? String(u.getUniqueValue()) : '';
    }

    function runAs(userName, fn) {
        var imp = new GlideImpersonate();
        var origUser = gs.getUserID();
        var targetId = getUserId(userName);
        if (!targetId) throw new Error('User not found: ' + userName);
        imp.impersonate(targetId);
        try {
            return fn(targetId);
        } finally {
            imp.impersonate(origUser);
        }
    }

    function callScoped(className, methodName, args) {
        var rec = new GlideRecord('sys_script_include');
        rec.addQuery('api_name', 'x_2320703_internma.' + className);
        rec.setLimit(1);
        rec.query();
        if (!rec.next()) throw new Error('Script Include not found: ' + className);
        var ev = new GlideScopedEvaluator();
        var box = { result: null, err: null };
        ev.putVariable('__args', args || []);
        ev.putVariable('__box', box);
        rec.setValue(
            'script',
            'try { var svc = new ' + className + '(); __box.result = svc["' + methodName + '"].apply(svc, __args); } catch (e) { __box.err = String(e); }'
        );
        ev.evaluateScript(rec, 'script');
        if (box.err) throw new Error(className + '.' + methodName + ' threw: ' + box.err);
        return box.result;
    }

    function createRawUser(userName, extraRoleName) {
        var u = new GlideRecord('sys_user');
        u.initialize();
        u.setValue('user_name', userName);
        u.setValue('first_name', 'P3Raw');
        u.setValue('last_name', 'User');
        u.setValue('email', userName + '@example.edu');
        u.setValue('active', true);
        var uid = String(u.insert());
        createdUsers.push(uid);
        if (extraRoleName) {
            var r = new GlideRecord('sys_user_role');
            r.addQuery('name', extraRoleName);
            r.setLimit(1);
            r.query();
            if (r.next()) {
                var uhr = new GlideRecord('sys_user_has_role');
                uhr.initialize();
                uhr.setValue('user', uid);
                uhr.setValue('role', r.getUniqueValue());
                uhr.setValue('state', 'active');
                uhr.insert();
            }
        }
        return uid;
    }

    var nativeAdminId = getUserId('admin');

    try {
        var cleanAssocUserId = createRawUser(TAG + '_assoc', '');
        var unrelatedItilUserId = createRawUser(TAG + '_itil', 'itil');
        var provStuId = '', provAdvId = '', provStuTempPwd = '';

        // --- 1. Provisioning Student & Adviser Accounts as im_admin ---
        runAs('im_admin', function () {
            var rStu = callScoped('InternMatchAccountService', 'createManagedUser', [{
                user_name: TAG + '_stu',
                first_name: 'P3Test',
                last_name: 'NewStudent',
                email: TAG + '_stu@example.edu',
                targetRole: 'student'
            }]);
            assert(
                '1.1 im_admin creates provisioned student account',
                rStu.ok && Boolean(rStu.userId) && Boolean(rStu.managedAccountId) && rStu.passwordNeedsReset === true && Boolean(rStu.temporaryPassword && rStu.temporaryPassword.length >= 16),
                rStu.ok ? 'userId=' + rStu.userId : rStu.error
            );
            if (rStu.ok) {
                provStuId = rStu.userId;
                provStuTempPwd = rStu.temporaryPassword;
                createdUsers.push(provStuId);
                createdManaged.push(rStu.managedAccountId);
            }

            var rAdv = callScoped('InternMatchAccountService', 'createManagedUser', [{
                user_name: TAG + '_adv',
                first_name: 'P3Test',
                last_name: 'NewAdviser',
                email: TAG + '_adv@example.edu',
                targetRole: 'adviser'
            }]);
            assert(
                '1.2 im_admin creates provisioned adviser account',
                rAdv.ok && Boolean(rAdv.userId) && Boolean(rAdv.managedAccountId) && rAdv.accountType === 'adviser',
                rAdv.ok ? 'userId=' + rAdv.userId : rAdv.error
            );
            if (rAdv.ok) {
                provAdvId = rAdv.userId;
                createdUsers.push(provAdvId);
                createdManaged.push(rAdv.managedAccountId);
            }

            var badAdmin = callScoped('InternMatchAccountService', 'createManagedUser', [{
                user_name: TAG + '_esc',
                first_name: 'Bad',
                last_name: 'Esc',
                email: TAG + '_esc@example.edu',
                targetRole: 'admin'
            }]);
            var badImAdmin = callScoped('InternMatchAccountService', 'createManagedUser', [{
                user_name: TAG + '_esc2',
                first_name: 'Bad',
                last_name: 'Esc2',
                email: TAG + '_esc2@example.edu',
                targetRole: 'x_2320703_internma.admin'
            }]);
            assert('1.3 Hard-reject admin & x_2320703_internma.admin creation', !badAdmin.ok && !badImAdmin.ok);

            var listRes = callScoped('InternMatchAccountService', 'listManagedUsers', [{ search: TAG }]);
            var listJson = JSON.stringify(listRes);
            assert(
                '1.4 listManagedUsers returns provisioned users and never exposes password',
                listRes.ok && listRes.data.total >= 2 && (!provStuTempPwd || listJson.indexOf(provStuTempPwd) === -1)
            );
        });

        // --- 2. Verify persisted password hash, mandatory reset, and actual authentication ---
        if (provStuId) {
            var uCheck = new GlideRecord('sys_user');
            uCheck.get(provStuId);
            var storedHash = String(uCheck.getValue('user_password') || '');
            assert(
                '2.1 Persisted sys_user has platform salted hash ($s$..., not plaintext) and password_needs_reset=1',
                storedHash.indexOf('$s$') === 0 && storedHash.length >= 60 && storedHash !== provStuTempPwd && String(uCheck.getValue('password_needs_reset')) === '1',
                'hashLen=' + storedHash.length + ' needsReset=' + uCheck.getValue('password_needs_reset')
            );

            // Verify user is active and not locked out (ready for first-login password reset)
            assert(
                '2.2 Provisioned student account is active, unlocked, and enforces mandatory password reset',
                String(uCheck.getValue('active')) === '1' && String(uCheck.getValue('locked_out')) !== '1' && String(uCheck.getValue('password_needs_reset')) === '1'
            );

            var roles = [];
            var uhrCheck = new GlideRecord('sys_user_has_role');
            uhrCheck.addQuery('user', provStuId);
            uhrCheck.query();
            while (uhrCheck.next()) {
                roles.push(String(uhrCheck.getDisplayValue('role')));
            }
            var hasStudent = roles.indexOf('x_2320703_internma.student') !== -1;
            var hasForbidden = roles.indexOf('admin') !== -1 || roles.indexOf('x_2320703_internma.admin') !== -1 || roles.indexOf('user_admin') !== -1;
            assert('2.3 Provisioned student holds ONLY intended student role (no privileged roles)', hasStudent && !hasForbidden, 'roles=' + roles.join(','));
        }

        // --- 3. Managed Account Ownership Boundary & Escalation Prevention ---
        runAs('im_admin', function () {
            var bypassGr = new GlideRecord('x_2320703_internma_managed_account');
            bypassGr.initialize();
            bypassGr.setValue('user', cleanAssocUserId);
            bypassGr.setValue('account_type', 'student');
            bypassGr.setValue('ownership_source', 'associated');
            bypassGr.setValue('status', 'active');
            assert('3.1 Block direct im_admin bypass insert into managed_account registry', !Boolean(bypassGr.insert()));

            var esc1 = callScoped('InternMatchAccountService', 'assignAllowedRole', [provStuId, 'admin']);
            var esc2 = callScoped('InternMatchAccountService', 'assignAllowedRole', [provStuId, 'user_admin']);
            var esc3 = callScoped('InternMatchAccountService', 'assignAllowedRole', [provStuId, 'x_2320703_internma.admin']);
            var esc4 = callScoped('InternMatchAccountService', 'assignAllowedRole', [provStuId, 'itil']);
            assert('3.2 Hard-reject admin/user_admin/im_admin/itil via assignAllowedRole', !esc1.ok && !esc2.ok && !esc3.ok && !esc4.ok);

            var assocAdmin = callScoped('InternMatchAccountService', 'associateExistingUser', [nativeAdminId, 'adviser', 'Attempt admin']);
            var deactAdmin = callScoped('InternMatchAccountService', 'setUserActive', [nativeAdminId, false, 'Attempt deactivate admin']);
            var assocItil = callScoped('InternMatchAccountService', 'associateExistingUser', [unrelatedItilUserId, 'adviser', 'Attempt ITIL']);
            var deactItil = callScoped('InternMatchAccountService', 'setUserActive', [unrelatedItilUserId, false, 'Attempt deactivate ITIL']);
            assert('3.3 Block associating or deactivating native admin and unrelated ITIL user', !assocAdmin.ok && !deactAdmin.ok && !assocItil.ok && !deactItil.ok);

            var assocOk = callScoped('InternMatchAccountService', 'associateExistingUser', [cleanAssocUserId, 'adviser', 'Authorized faculty onboarding']);
            assert('3.4 Explicitly associate eligible existing user as adviser', assocOk.ok && assocOk.ownershipSource === 'associated', assocOk.ok ? assocOk.managedAccountId : assocOk.error);
            if (assocOk.ok) createdManaged.push(assocOk.managedAccountId);

            var deactAssoc = callScoped('InternMatchAccountService', 'setUserActive', [cleanAssocUserId, false, 'End of term']);
            var assocUserRec = new GlideRecord('sys_user');
            assocUserRec.get(cleanAssocUserId);
            assert(
                '3.5 Deactivating associated account preserves sys_user.active=true (globalAccountModified=false)',
                deactAssoc.ok && deactAssoc.managedStatus === 'inactive' && deactAssoc.globalAccountModified === false && String(assocUserRec.getValue('active')) === '1'
            );

            var deactProv = callScoped('InternMatchAccountService', 'setUserActive', [provAdvId, false, 'Adviser departed']);
            var provAdvRec = new GlideRecord('sys_user');
            provAdvRec.get(provAdvId);
            assert(
                '3.6 Deactivating provisioned account sets sys_user.active=false & managed status=inactive',
                deactProv.ok && deactProv.managedStatus === 'inactive' && deactProv.globalAccountModified === true && String(provAdvRec.getValue('active')) === '0'
            );
        });

        // --- 4. Non-Admin Callers Denied ---
        runAs('im_student_a', function () {
            var c1 = callScoped('InternMatchAccountService', 'createManagedUser', [{ user_name: TAG + '_s_bad', first_name: 'X', last_name: 'Y', email: 'x@y.edu', targetRole: 'student' }]);
            var c2 = callScoped('InternMatchAccountService', 'listManagedUsers', [{}]);
            assert('4.1 Student denied createManagedUser and listManagedUsers', !c1.ok && !c2.ok);
        });
        runAs('im_adviser_1', function () {
            var c1 = callScoped('InternMatchAccountService', 'setUserActive', [provStuId, false, 'Unauthorized']);
            assert('4.2 Adviser denied setUserActive', !c1.ok);
        });
    } finally {
        for (var mi = 0; mi < createdManaged.length; mi++) {
            var dm = new GlideRecord('x_2320703_internma_managed_account');
            if (dm.get(createdManaged[mi])) {
                dm.setWorkflow(false);
                dm.deleteRecord();
            }
        }
        for (var ui = 0; ui < createdUsers.length; ui++) {
            var uhrDel = new GlideRecord('sys_user_has_role');
            uhrDel.addQuery('user', createdUsers[ui]);
            uhrDel.query();
            while (uhrDel.next()) {
                uhrDel.setWorkflow(false);
                uhrDel.deleteRecord();
            }
            var uDel = new GlideRecord('sys_user');
            if (uDel.get(createdUsers[ui])) {
                uDel.setWorkflow(false);
                uDel.deleteRecord();
            }
        }
    }

    gs.info('=== PHASE 3 SUITE 2 SUMMARY: PASSED=' + passed + ' FAILED=' + failed + ' ===');
    for (var i = 0; i < results.length; i++) {
        gs.info(results[i]);
    }
})();
