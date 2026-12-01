// Phase 3 Dependency-Aware Cleanup & Retained Record Integrity Verification
// Run in scope: global (cleans ONLY IM-P3TEST-* / IM-P3T3-* / imp3t2_* synthetic fixtures)
(function () {
    var deleted = {
        assignment_logs: 0,
        apps: 0,
        enrollments: 0,
        sections: 0,
        periods: 0,
        managed_accounts: 0,
        placements: 0,
        profiles: 0,
        roles: 0,
        users: 0
    };

    // 1. Find synthetic test users by prefix
    var testUserIds = [];
    var uGr = new GlideRecord('sys_user');
    var qcU = uGr.addQuery('user_name', 'STARTSWITH', 'im-p3test-');
    qcU.addOrCondition('user_name', 'STARTSWITH', 'im-p3t3-');
    qcU.addOrCondition('user_name', 'STARTSWITH', 'imp3t2_');
    uGr.query();
    while (uGr.next()) {
        testUserIds.push(String(uGr.getUniqueValue()));
    }

    // 2. Find synthetic profiles owned by test users
    var testProfileIds = [];
    if (testUserIds.length > 0) {
        var pGr = new GlideRecord('x_2320703_internma_profile');
        pGr.addQuery('user', 'IN', testUserIds.join(','));
        pGr.query();
        while (pGr.next()) {
            testProfileIds.push(String(pGr.getUniqueValue()));
        }
    }

    // 3. Delete synthetic applications and their assignment logs
    if (testProfileIds.length > 0) {
        var aGr = new GlideRecord('x_2320703_internma_app');
        aGr.addQuery('student', 'IN', testProfileIds.join(','));
        aGr.query();
        while (aGr.next()) {
            var aid = String(aGr.getUniqueValue());
            var lgGr = new GlideRecord('x_2320703_internma_assignment_log');
            lgGr.addQuery('application', aid);
            lgGr.query();
            while (lgGr.next()) {
                lgGr.setWorkflow(false);
                lgGr.deleteRecord();
                deleted.assignment_logs++;
            }
            aGr.setWorkflow(false);
            aGr.deleteRecord();
            deleted.apps++;
        }
    }

    // 4. Delete synthetic enrollments, sections, periods
    var periodIds = [];
    var perGr = new GlideRecord('x_2320703_internma_academic_period');
    var qcP = perGr.addQuery('name', 'STARTSWITH', 'IM-P3TEST-');
    qcP.addOrCondition('name', 'STARTSWITH', 'IM-P3T3-');
    perGr.query();
    while (perGr.next()) {
        periodIds.push(String(perGr.getUniqueValue()));
    }

    if (periodIds.length > 0) {
        var enrGr = new GlideRecord('x_2320703_internma_enrollment');
        enrGr.addQuery('academic_period', 'IN', periodIds.join(','));
        enrGr.query();
        while (enrGr.next()) {
            enrGr.setWorkflow(false);
            enrGr.deleteRecord();
            deleted.enrollments++;
        }
        var secGr = new GlideRecord('x_2320703_internma_section');
        secGr.addQuery('academic_period', 'IN', periodIds.join(','));
        secGr.query();
        while (secGr.next()) {
            secGr.setWorkflow(false);
            secGr.deleteRecord();
            deleted.sections++;
        }
        var perDel = new GlideRecord('x_2320703_internma_academic_period');
        perDel.addQuery('sys_id', 'IN', periodIds.join(','));
        perDel.query();
        while (perDel.next()) {
            perDel.setWorkflow(false);
            perDel.deleteRecord();
            deleted.periods++;
        }
    }

    // 5. Delete synthetic managed accounts
    if (testUserIds.length > 0) {
        var mGr = new GlideRecord('x_2320703_internma_managed_account');
        mGr.addQuery('user', 'IN', testUserIds.join(','));
        mGr.query();
        while (mGr.next()) {
            mGr.setWorkflow(false);
            mGr.deleteRecord();
            deleted.managed_accounts++;
        }
    }

    // 6. Delete synthetic placements
    var plcGr = new GlideRecord('x_2320703_internma_placement');
    var qcPlc = plcGr.addQuery('title', 'STARTSWITH', 'IM-P3TEST-');
    qcPlc.addOrCondition('title', 'STARTSWITH', 'IM-P3T3-');
    plcGr.query();
    while (plcGr.next()) {
        plcGr.setWorkflow(false);
        plcGr.deleteRecord();
        deleted.placements++;
    }

    // 7. Delete synthetic profiles, user roles, and users
    for (var pi = 0; pi < testProfileIds.length; pi++) {
        var pd = new GlideRecord('x_2320703_internma_profile');
        if (pd.get(testProfileIds[pi])) {
            pd.setWorkflow(false);
            pd.deleteRecord();
            deleted.profiles++;
        }
    }
    for (var ui = 0; ui < testUserIds.length; ui++) {
        var rDel = new GlideRecord('sys_user_has_role');
        rDel.addQuery('user', testUserIds[ui]);
        rDel.query();
        while (rDel.next()) {
            rDel.setWorkflow(false);
            rDel.deleteRecord();
            deleted.roles++;
        }
        var uDel = new GlideRecord('sys_user');
        if (uDel.get(testUserIds[ui])) {
            uDel.setWorkflow(false);
            uDel.deleteRecord();
            deleted.users++;
        }
    }

    // 8. Verify retained baseline counts
    function countTable(tbl) {
        var ga = new GlideAggregate(tbl);
        ga.addAggregate('COUNT');
        ga.query();
        return ga.next() ? parseInt(ga.getAggregate('COUNT'), 10) || 0 : 0;
    }

    var retained = {
        profiles: countTable('x_2320703_internma_profile'),
        placements: countTable('x_2320703_internma_placement'),
        applications: countTable('x_2320703_internma_app'),
        evidence: countTable('x_2320703_internma_evidence'),
        periods: countTable('x_2320703_internma_academic_period'),
        sections: countTable('x_2320703_internma_section'),
        enrollments: countTable('x_2320703_internma_enrollment'),
        assignment_logs: countTable('x_2320703_internma_assignment_log'),
        managed_accounts: countTable('x_2320703_internma_managed_account')
    };

    gs.info('IM_P3_CLEANUP_DELETED=' + JSON.stringify(deleted));
    gs.info('IM_P3_RETAINED_COUNTS=' + JSON.stringify(retained));
})();
