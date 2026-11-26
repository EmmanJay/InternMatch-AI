/**
 * InternMatch AI — Member 1 Synthetic Test User Provisioning (GLOBAL SCOPE)
 *
 * Non-deployable local utility. Execute ONLY with explicit lead authorization:
 *   cd servicenow-app
 *   npx now-sdk exec --scope global --reason "Member 1 synthetic test user provisioning" --file ../testing/member_1/01a_provision_users_global.js -a internmatch-pdi
 *
 * Safety:
 * - Idempotent (reuses existing im_* users and role assignments).
 * - Assigns ONLY scoped InternMatch AI roles (NEVER platform admin).
 * - Does NOT hardcode passwords (use ServiceNow Impersonate User in PDI UI, or set passwords interactively).
 */
(function () {
    var USERS = [
        { user_name: 'im_student_a', first_name: 'IM Test', last_name: 'Student A', email: 'im_student_a@internmatch.test', role: 'x_2320703_internma.student' },
        { user_name: 'im_student_b', first_name: 'IM Test', last_name: 'Student B', email: 'im_student_b@internmatch.test', role: 'x_2320703_internma.student' },
        { user_name: 'im_adviser_1', first_name: 'IM Test', last_name: 'Adviser Assigned', email: 'im_adviser_1@internmatch.test', role: 'x_2320703_internma.adviser' },
        { user_name: 'im_adviser_2', first_name: 'IM Test', last_name: 'Adviser Unassigned', email: 'im_adviser_2@internmatch.test', role: 'x_2320703_internma.adviser' },
        { user_name: 'im_admin', first_name: 'IM Test', last_name: 'Admin', email: 'im_admin@internmatch.test', role: 'x_2320703_internma.admin' },
    ];

    var results = [];

    for (var i = 0; i < USERS.length; i++) {
        var spec = USERS[i];
        var roleGr = new GlideRecord('sys_user_role');
        roleGr.addQuery('name', spec.role);
        roleGr.setLimit(1);
        roleGr.query();
        if (!roleGr.next()) {
            gs.error('[IM-PROVISION] Missing scoped role: ' + spec.role);
            continue;
        }
        var roleId = roleGr.getUniqueValue();

        var userGr = new GlideRecord('sys_user');
        userGr.addQuery('user_name', spec.user_name);
        userGr.setLimit(1);
        userGr.query();

        var userId = '';
        var userAction = 'reused';
        if (userGr.next()) {
            var existingTitle = String(userGr.getValue('title') || '');
            if (existingTitle !== '[IM-TEST-FIXTURE]') {
                results.push({
                    user_name: spec.user_name,
                    sys_id: userGr.getUniqueValue(),
                    user_action: 'COLLISION_BLOCKED',
                    role: spec.role,
                    role_action: 'skipped',
                    detail: 'Existing user does not carry [IM-TEST-FIXTURE] marker; refusing to modify.',
                });
                continue;
            }
            userId = userGr.getUniqueValue();
        } else {
            userGr.initialize();
            userGr.setValue('user_name', spec.user_name);
            userGr.setValue('first_name', spec.first_name);
            userGr.setValue('last_name', spec.last_name);
            userGr.setValue('email', spec.email);
            userGr.setValue('active', true);
            userGr.setValue('title', '[IM-TEST-FIXTURE]');
            userId = String(userGr.insert() || '');
            userAction = 'created';
        }

        // Safety assertion: never grant platform admin and confirm user does not hold admin
        var adminCheck = new GlideRecord('sys_user_has_role');
        adminCheck.addQuery('user', userId);
        adminCheck.addQuery('role.name', 'admin');
        adminCheck.setLimit(1);
        adminCheck.query();
        var hasPlatformAdmin = adminCheck.next();

        var hasRoleGr = new GlideRecord('sys_user_has_role');
        hasRoleGr.addQuery('user', userId);
        hasRoleGr.addQuery('role', roleId);
        hasRoleGr.setLimit(1);
        hasRoleGr.query();

        var roleAction = 'reused';
        if (!hasRoleGr.next() && userId && !hasPlatformAdmin) {
            hasRoleGr.initialize();
            hasRoleGr.setValue('user', userId);
            hasRoleGr.setValue('role', roleId);
            hasRoleGr.insert();
            roleAction = 'assigned';
        }

        results.push({
            user_name: spec.user_name,
            sys_id: userId,
            user_action: userAction,
            role: spec.role,
            role_action: roleAction,
            has_platform_admin: hasPlatformAdmin,
        });
    }

    gs.info('[IM-PROVISION-USERS] ' + JSON.stringify(results));
})();
