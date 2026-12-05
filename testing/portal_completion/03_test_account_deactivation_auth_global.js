/**
 * InternMatch AI — Phase 4 Managed Account Deactivation & Effective Authorization Verification (GLOBAL)
 *
 * Non-deployable local verification utility.
 * Run AFTER deploying the InternMatchAccountService.js deactivation fix:
 *   cd servicenow-app
 *   .\node_modules\.bin\now-sdk.cmd exec --scope global --reason "Verify managed account deactivation effective authorization" --file ..\testing\portal_completion\03_test_account_deactivation_auth_global.js -a internmatch-pdi
 *
 * Cleanup sequence (run in order so scoped cleanup resolves `im_p4_auth_*` user_name before global sys_user deletion):
 *   1. This script deactivates synthetic `im_p4_auth_*` users and removes temporary group/role grants.
 *   2. Run `testing/portal_completion/02_cleanup_portal_completion_scoped.js` (--scope x_2320703_internma) to remove `im_p4_auth_*` managed_account rows.
 *   3. Remove the deactivated `im_p4_auth_*` sys_user rows in global scope (see testing/README.md).
 */
(function () {
    var SCOPE = 'x_2320703_internma';
    var ROLE_STUDENT = SCOPE + '.student';
    var ROLE_ADVISER = SCOPE + '.adviser';
    var ROLE_STUDENT_ID = 'ac0e0af4a7f54c9b88af1c7cff0e22bf';
    var BASELINE_ROLE_ID = 'af99d5310be312105bf96e1ef777b2b4'; // snc_required_script_writer_permission
    var ts = String(new Date().getTime()).slice(-6);
    var origUser = gs.getUserID();
    var imp = new GlideImpersonate();

    var results = [];
    function assert(id, ok, detail) {
        results.push({ id: id, status: ok ? 'PASS' : 'FAIL', detail: detail });
    }

    function getUserByUserName(uname) {
        var gr = new GlideRecord('sys_user');
        gr.addQuery('user_name', uname);
        gr.setLimit(1);
        gr.query();
        return gr.next() ? String(gr.getUniqueValue()) : '';
    }

    function runWidgetServerScript(widgetId, inputPayload) {
        var wg = new GlideRecord('sp_widget');
        wg.addQuery('id', widgetId);
        wg.setLimit(1);
        wg.query();
        if (!wg.next()) throw new Error('Widget not found: ' + widgetId);
        var evaluator = new GlideScopedEvaluator();
        var dataObj = {};
        var optsObj = {};
        evaluator.putVariable('data', dataObj);
        evaluator.putVariable('input', inputPayload || null);
        evaluator.putVariable('options', optsObj);
        evaluator.putVariable('$sp', {
            getParameter: function () { return ''; },
            getPortalRecord: function () { return null; }
        });
        evaluator.evaluateScript(wg, 'script');
        return evaluator.getVariable('data');
    }

    function createUser(uname, firstName, lastName, addBaselineRole) {
        var u = new GlideRecord('sys_user');
        u.initialize();
        u.setValue('user_name', uname);
        u.setValue('first_name', firstName);
        u.setValue('last_name', lastName);
        u.setValue('email', uname + '@example.test');
        u.setValue('active', true);
        var uid = String(u.insert() || '');
        if (uid && addBaselineRole) {
            var uhr = new GlideRecord('sys_user_has_role');
            uhr.initialize();
            uhr.setValue('user', uid);
            uhr.setValue('role', BASELINE_ROLE_ID);
            uhr.setValue('state', 'active');
            uhr.insert();
        }
        return uid;
    }

    function getManagedStatus(userId) {
        var m = new GlideRecord(SCOPE + '_managed_account');
        m.addQuery('user', userId);
        m.setLimit(1);
        m.query();
        return m.next() ? String(m.getValue('status') || '') : 'MISSING';
    }

    function getSysUserActive(userId) {
        var u = new GlideRecord('sys_user');
        return u.get(userId) ? String(u.getValue('active')) === '1' : null;
    }

    function hasActiveRoleRow(userId, roleId) {
        var r = new GlideRecord('sys_user_has_role');
        r.addQuery('user', userId);
        r.addQuery('role', roleId);
        r.addQuery('state', '!=', 'inactive');
        r.setLimit(1);
        r.query();
        return r.hasNext();
    }

    var imAdminId = getUserByUserName('im_admin');
    var platformAdminId = getUserByUserName('admin');

    var createdUserIds = [];
    var createdGroupId = '';
    var createdGroupRoleId = '';
    var createdGroupMemberId = '';

    try {
        if (!imAdminId) throw new Error('im_admin test user not found');

        // Find an approved placement for student access/action checks
        var plcLookup = new GlideRecord(SCOPE + '_placement');
        plcLookup.addQuery('status', 'approved');
        plcLookup.addQuery('active', true);
        plcLookup.setLimit(1);
        plcLookup.query();
        var approvedPlcId = plcLookup.next() ? String(plcLookup.getUniqueValue()) : '';
        if (!approvedPlcId) throw new Error('No approved active placement found for verification');

        // -----------------------------------------------------------------
        // 1. Associated Student: Active -> Deactivate -> Reactivate -> Idempotency
        // -----------------------------------------------------------------
        var assocStuId = createUser('im_p4_auth_assoc_stu_' + ts, 'P4Auth', 'AssocStudent', true);
        createdUserIds.push(assocStuId);

        imp.impersonate(imAdminId);
        var assocStuRes = runWidgetServerScript('im-admin-dashboard', {
            action: 'associateAccount',
            form: {
                userId: assocStuId,
                accountType: 'student',
                reason: 'P4 auth verification associated student'
            }
        });
        assert('AUTH-0-ASSOC-STU', !assocStuRes.actionError && Boolean(assocStuRes.actionSuccess), 'Associated synthetic student via im-admin-dashboard: ' + (assocStuRes.actionError || assocStuRes.actionSuccess));

        // AUTH-1: Active associated student has intended InternMatch access
        imp.impersonate(assocStuId);
        var stuActiveHasRole = Boolean(gs.hasRole(ROLE_STUDENT));
        var stuActivePlc = new GlideRecordSecure(SCOPE + '_placement');
        stuActivePlc.addQuery('status', 'approved');
        stuActivePlc.setLimit(1);
        stuActivePlc.query();
        var stuActiveCanRead = Boolean(stuActivePlc.hasNext());
        var stuActiveWidget = runWidgetServerScript('im-placements-browse', null);
        assert(
            'AUTH-1-ACTIVE-ASSOC-STU',
            stuActiveHasRole && stuActiveCanRead && stuActiveWidget.authorized !== false,
            'hasRole=' + stuActiveHasRole + ' canReadPlacement=' + stuActiveCanRead + ' widgetAuth=' + stuActiveWidget.authorized
        );

        // Deactivate associated student via im-admin-dashboard
        imp.impersonate(imAdminId);
        var deactStuRes = runWidgetServerScript('im-admin-dashboard', {
            action: 'toggleUserActive',
            form: {
                userId: assocStuId,
                wantActive: false,
                reason: 'P4 auth verification deactivate associated student'
            }
        });

        // AUTH-2: Deactivated associated student loses protected InternMatch data access
        imp.impersonate(assocStuId);
        var stuDeactHasRole = Boolean(gs.hasRole(ROLE_STUDENT));
        var stuDeactPlc = new GlideRecordSecure(SCOPE + '_placement');
        stuDeactPlc.addQuery('status', 'approved');
        stuDeactPlc.setLimit(1);
        stuDeactPlc.query();
        var stuDeactCanRead = Boolean(stuDeactPlc.hasNext());
        assert(
            'AUTH-2-DEACT-ASSOC-STU-DATA',
            !deactStuRes.actionError && !stuDeactHasRole && !stuDeactCanRead,
            'actionError=' + (deactStuRes.actionError || 'none') + ' hasRole=' + stuDeactHasRole + ' canReadPlacement=' + stuDeactCanRead
        );

        // AUTH-3: Deactivated associated student cannot execute protected portal server actions
        var stuDeactApply = runWidgetServerScript('im-placements-browse', {
            action: 'apply',
            placementId: approvedPlcId
        });
        var stuDeactBlocked = (stuDeactApply.authorized === false || Boolean(stuDeactApply.errorMsg)) && !stuDeactApply.createdAppNumber;
        assert(
            'AUTH-3-DEACT-ASSOC-STU-ACTION',
            stuDeactBlocked,
            'authorized=' + stuDeactApply.authorized + ' errorMsg=' + (stuDeactApply.errorMsg || 'none') + ' createdApp=' + (stuDeactApply.createdAppNumber || 'none')
        );

        // AUTH-4 & AUTH-5: Underlying sys_user.active remains 1 and unrelated baseline role remains active
        imp.impersonate(origUser);
        var assocStuSysActive = getSysUserActive(assocStuId);
        var assocStuManagedStatus = getManagedStatus(assocStuId);
        var assocStuBaselineIntact = hasActiveRoleRow(assocStuId, BASELINE_ROLE_ID);
        assert(
            'AUTH-4-ASSOC-SYSUSER-ACTIVE',
            assocStuSysActive === true && assocStuManagedStatus === 'inactive',
            'sys_user.active=' + assocStuSysActive + ' managed_status=' + assocStuManagedStatus
        );
        assert(
            'AUTH-5-UNRELATED-ROLE-INTACT',
            assocStuBaselineIntact === true,
            'baselineRoleActive=' + assocStuBaselineIntact
        );

        // AUTH-10a: Repeated deactivation is idempotent
        imp.impersonate(imAdminId);
        var deactStuRepeat = runWidgetServerScript('im-admin-dashboard', {
            action: 'toggleUserActive',
            form: {
                userId: assocStuId,
                wantActive: false,
                reason: 'P4 repeated deactivation idempotency check'
            }
        });

        // AUTH-6: Reactivation restores intended student access
        var reactStuRes = runWidgetServerScript('im-admin-dashboard', {
            action: 'toggleUserActive',
            form: {
                userId: assocStuId,
                wantActive: true,
                reason: 'P4 auth verification reactivate associated student'
            }
        });
        // AUTH-10b: Repeated reactivation is idempotent
        var reactStuRepeat = runWidgetServerScript('im-admin-dashboard', {
            action: 'toggleUserActive',
            form: {
                userId: assocStuId,
                wantActive: true,
                reason: 'P4 repeated reactivation idempotency check'
            }
        });

        imp.impersonate(assocStuId);
        var stuReactHasRole = Boolean(gs.hasRole(ROLE_STUDENT));
        var stuReactPlc = new GlideRecordSecure(SCOPE + '_placement');
        stuReactPlc.addQuery('status', 'approved');
        stuReactPlc.setLimit(1);
        stuReactPlc.query();
        var stuReactCanRead = Boolean(stuReactPlc.hasNext());
        imp.impersonate(origUser);
        assert(
            'AUTH-6-REACT-ASSOC-STU',
            !reactStuRes.actionError && stuReactHasRole && stuReactCanRead && getManagedStatus(assocStuId) === 'active',
            'hasRole=' + stuReactHasRole + ' canReadPlacement=' + stuReactCanRead + ' managed=' + getManagedStatus(assocStuId)
        );
        assert(
            'AUTH-10-IDEMPOTENT-TOGGLE',
            !deactStuRepeat.actionError && !reactStuRepeat.actionError,
            'repeatDeactErr=' + (deactStuRepeat.actionError || 'none') + ' repeatReactErr=' + (reactStuRepeat.actionError || 'none')
        );

        // -----------------------------------------------------------------
        // 2. Associated Adviser: Active -> Deactivate -> Reactivate
        // -----------------------------------------------------------------
        var assocAdvId = createUser('im_p4_auth_assoc_adv_' + ts, 'P4Auth', 'AssocAdviser', true);
        createdUserIds.push(assocAdvId);

        imp.impersonate(imAdminId);
        var assocAdvRes = runWidgetServerScript('im-admin-dashboard', {
            action: 'associateAccount',
            form: {
                userId: assocAdvId,
                accountType: 'adviser',
                reason: 'P4 auth verification associated adviser'
            }
        });
        imp.impersonate(assocAdvId);
        var advActiveHasRole = Boolean(gs.hasRole(ROLE_ADVISER));
        var advActiveWidget = runWidgetServerScript('im-adviser-review', null);

        imp.impersonate(imAdminId);
        var deactAdvRes = runWidgetServerScript('im-admin-dashboard', {
            action: 'toggleUserActive',
            form: {
                userId: assocAdvId,
                wantActive: false,
                reason: 'P4 auth verification deactivate associated adviser'
            }
        });
        imp.impersonate(assocAdvId);
        var advDeactHasRole = Boolean(gs.hasRole(ROLE_ADVISER));
        var advDeactWidget = runWidgetServerScript('im-adviser-review', null);

        imp.impersonate(origUser);
        var advSysActiveAfterDeact = getSysUserActive(assocAdvId);
        var advBaselineIntact = hasActiveRoleRow(assocAdvId, BASELINE_ROLE_ID);

        imp.impersonate(imAdminId);
        var reactAdvRes = runWidgetServerScript('im-admin-dashboard', {
            action: 'toggleUserActive',
            form: {
                userId: assocAdvId,
                wantActive: true,
                reason: 'P4 auth verification reactivate associated adviser'
            }
        });
        imp.impersonate(assocAdvId);
        var advReactHasRole = Boolean(gs.hasRole(ROLE_ADVISER));
        var advReactWidget = runWidgetServerScript('im-adviser-review', null);

        assert(
            'AUTH-7-ASSOC-ADVISER-LIFECYCLE',
            !assocAdvRes.actionError &&
                advActiveHasRole && advActiveWidget.authorized === true &&
                !deactAdvRes.actionError && !advDeactHasRole && advDeactWidget.authorized === false &&
                advSysActiveAfterDeact === true && advBaselineIntact === true &&
                !reactAdvRes.actionError && advReactHasRole && advReactWidget.authorized === true,
            'activeAuth=' + advActiveWidget.authorized + ' deactRole=' + advDeactHasRole + ' deactAuth=' + advDeactWidget.authorized + ' sysActive=' + advSysActiveAfterDeact + ' reactAuth=' + advReactWidget.authorized
        );

        // -----------------------------------------------------------------
        // 3. App-Provisioned Account Lifecycle
        // -----------------------------------------------------------------
        imp.impersonate(imAdminId);
        var provUname = 'im_p4_auth_prov_stu_' + ts;
        var provCreate = runWidgetServerScript('im-admin-dashboard', {
            action: 'createAccount',
            form: {
                user_name: provUname,
                first_name: 'P4Auth',
                last_name: 'ProvStudent',
                email: provUname + '@example.test',
                targetRole: 'student'
            }
        });
        imp.impersonate(origUser);
        var provStuId = getUserByUserName(provUname);
        if (provStuId) createdUserIds.push(provStuId);

        imp.impersonate(imAdminId);
        var deactProv = runWidgetServerScript('im-admin-dashboard', {
            action: 'toggleUserActive',
            form: {
                userId: provStuId,
                wantActive: false,
                reason: 'P4 auth verification deactivate provisioned student'
            }
        });
        imp.impersonate(origUser);
        var provSysDeact = getSysUserActive(provStuId);
        var provManagedDeact = getManagedStatus(provStuId);
        var provRoleDeact = !hasActiveRoleRow(provStuId, ROLE_STUDENT_ID);

        imp.impersonate(imAdminId);
        var reactProv = runWidgetServerScript('im-admin-dashboard', {
            action: 'toggleUserActive',
            form: {
                userId: provStuId,
                wantActive: true,
                reason: 'P4 auth verification reactivate provisioned student'
            }
        });
        imp.impersonate(origUser);
        var provSysReact = getSysUserActive(provStuId);
        var provManagedReact = getManagedStatus(provStuId);
        var provRoleReact = hasActiveRoleRow(provStuId, ROLE_STUDENT_ID);

        assert(
            'AUTH-8-PROVISIONED-LIFECYCLE',
            !provCreate.actionError && Boolean(provStuId) &&
                !deactProv.actionError && provSysDeact === false && provManagedDeact === 'inactive' && provRoleDeact === true &&
                !reactProv.actionError && provSysReact === true && provManagedReact === 'active' && provRoleReact === true,
            'deact(sys=' + provSysDeact + ',m=' + provManagedDeact + ',roleOff=' + provRoleDeact + ') react(sys=' + provSysReact + ',m=' + provManagedReact + ',roleOn=' + provRoleReact + ')'
        );

        // -----------------------------------------------------------------
        // 4. Native Platform Admin Protection
        // -----------------------------------------------------------------
        imp.impersonate(imAdminId);
        var adminBlock = runWidgetServerScript('im-admin-dashboard', {
            action: 'toggleUserActive',
            form: {
                userId: platformAdminId,
                wantActive: false,
                reason: 'P4 negative test platform admin'
            }
        });
        imp.impersonate(origUser);
        assert(
            'AUTH-9-PLATFORM-ADMIN-PROTECTED',
            Boolean(adminBlock.actionError) && getSysUserActive(platformAdminId) === true,
            'blocked=' + Boolean(adminBlock.actionError) + ' error=' + (adminBlock.actionError || 'none')
        );

        // -----------------------------------------------------------------
        // 5. Inherited / Group-Derived Role Fail-Closed & Status Consistency
        // -----------------------------------------------------------------
        var grpStuId = createUser('im_p4_auth_inh_stu_' + ts, 'P4Auth', 'InheritedStu', false);
        createdUserIds.push(grpStuId);
        imp.impersonate(imAdminId);
        runWidgetServerScript('im-admin-dashboard', {
            action: 'associateAccount',
            form: {
                userId: grpStuId,
                accountType: 'student',
                reason: 'P4 inherited role fail-closed test'
            }
        });

        imp.impersonate(origUser);
        var grp = new GlideRecord('sys_user_group');
        grp.initialize();
        grp.setValue('name', 'IM_P4_AUTH_TMP_GRP_' + ts);
        createdGroupId = String(grp.insert() || '');

        var ghr = new GlideRecord('sys_group_has_role');
        ghr.initialize();
        ghr.setValue('group', createdGroupId);
        ghr.setValue('role', ROLE_STUDENT_ID);
        createdGroupRoleId = String(ghr.insert() || '');

        var gm = new GlideRecord('sys_user_grmember');
        gm.initialize();
        gm.setValue('group', createdGroupId);
        gm.setValue('user', grpStuId);
        createdGroupMemberId = String(gm.insert() || '');

        imp.impersonate(imAdminId);
        var inhDeact = runWidgetServerScript('im-admin-dashboard', {
            action: 'toggleUserActive',
            form: {
                userId: grpStuId,
                wantActive: false,
                reason: 'P4 inherited role deactivation should fail closed'
            }
        });
        imp.impersonate(origUser);
        var inhManagedStatus = getManagedStatus(grpStuId);
        assert(
            'AUTH-11-INHERITED-ROLE-FAIL-CLOSED',
            Boolean(inhDeact.actionError) && String(inhDeact.actionError).toLowerCase().indexOf('inherited') !== -1,
            'error=' + (inhDeact.actionError || 'none')
        );
        assert(
            'AUTH-12-FAILED-OP-STATUS-CONSISTENT',
            inhManagedStatus === 'active',
            'managed_account.status remained ' + inhManagedStatus + ' after blocked deactivation'
        );
    } finally {
        imp.impersonate(origUser);
        // Clean up temporary group/membership first
        if (createdGroupMemberId) {
            var gmDel = new GlideRecord('sys_user_grmember');
            if (gmDel.get(createdGroupMemberId)) gmDel.deleteRecord();
        }
        if (createdGroupRoleId) {
            var ghrDel = new GlideRecord('sys_group_has_role');
            if (ghrDel.get(createdGroupRoleId)) ghrDel.deleteRecord();
        }
        if (createdGroupId) {
            var grpDel = new GlideRecord('sys_user_group');
            if (grpDel.get(createdGroupId)) grpDel.deleteRecord();
        }
        // Deactivate synthetic test users and strip roles (leave sys_user rows briefly so
        // 02_cleanup_portal_completion_scoped.js resolves `im_p4_auth_*` managed_account ownership cleanly)
        for (var i = 0; i < createdUserIds.length; i++) {
            var rDel = new GlideRecord('sys_user_has_role');
            rDel.addQuery('user', createdUserIds[i]);
            rDel.deleteMultiple();
            var uDe = new GlideRecord('sys_user');
            if (uDe.get(createdUserIds[i])) {
                uDe.setValue('active', false);
                uDe.update();
            }
        }
    }

    var passed = 0;
    var failed = 0;
    for (var j = 0; j < results.length; j++) {
        if (results[j].status === 'PASS') passed++;
        else failed++;
        gs.info('[' + results[j].status + '] ' + results[j].id + ': ' + results[j].detail);
    }
    gs.info('PHASE4_AUTH_SUMMARY passed=' + passed + ' failed=' + failed + ' total=' + results.length + ' testUsers=' + createdUserIds.join(','));
    if (failed > 0) {
        throw new Error('Phase 4 account authorization verification failed (' + failed + ' failures).');
    }
})();
