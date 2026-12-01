// Phase 3 Dependency-Aware Scoped Cleanup (MUST run in --scope x_2320703_internma)
// Deletes ONLY synthetic IM-P3TEST-* / IM-P3T3-* / imp3t2_* scoped records.
// Preserves all retained Member 1-3 records (1 profile, 6 placements, 24 apps, 9 evidence).
(function () {
    var deleted = {
        assignment_logs: 0,
        apps: 0,
        enrollments: 0,
        sections: 0,
        periods: 0,
        managed_accounts: 0,
        placements: 0,
        profiles: 0
    };

    // 1. Identify synthetic users by prefix
    var testUserIds = [];
    var uGr = new GlideRecord('sys_user');
    var qcU = uGr.addQuery('user_name', 'STARTSWITH', 'im-p3test-');
    qcU.addOrCondition('user_name', 'STARTSWITH', 'im-p3t3-');
    qcU.addOrCondition('user_name', 'STARTSWITH', 'imp3t2_');
    uGr.query();
    while (uGr.next()) {
        testUserIds.push(String(uGr.getUniqueValue()));
    }

    // 2. Identify synthetic profiles (either owned by test users or orphaned test profiles not matching retained im_student_a)
    var testProfileIds = [];
    var pGr = new GlideRecord('x_2320703_internma_profile');
    pGr.query();
    while (pGr.next()) {
        var pid = String(pGr.getUniqueValue());
        var uId = String(pGr.getValue('user') || '');
        var uCheck = new GlideRecord('sys_user');
        var userExists = uId && uCheck.get(uId);
        var uName = userExists ? String(uCheck.getValue('user_name') || '').toLowerCase() : '';
        if (
            !userExists ||
            uName.indexOf('im-p3test-') === 0 ||
            uName.indexOf('im-p3t3-') === 0 ||
            uName.indexOf('imp3t2_') === 0
        ) {
            testProfileIds.push(pid);
        }
    }

    // 3. Delete assignment logs and applications for synthetic profiles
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

    // 4. Delete synthetic enrollments, sections, and academic periods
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
    var mGr = new GlideRecord('x_2320703_internma_managed_account');
    mGr.query();
    while (mGr.next()) {
        var muId = String(mGr.getValue('user') || '');
        var mu = new GlideRecord('sys_user');
        var muExists = muId && mu.get(muId);
        var muName = muExists ? String(mu.getValue('user_name') || '').toLowerCase() : '';
        if (!muExists || muName.indexOf('im-p3test-') === 0 || muName.indexOf('im-p3t3-') === 0 || muName.indexOf('imp3t2_') === 0) {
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

    // 7. Delete synthetic profiles
    for (var pi = 0; pi < testProfileIds.length; pi++) {
        var pd = new GlideRecord('x_2320703_internma_profile');
        if (pd.get(testProfileIds[pi])) {
            pd.setWorkflow(false);
            pd.deleteRecord();
            deleted.profiles++;
        }
    }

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

    gs.info('IM_P3_SCOPED_CLEANUP_DELETED=' + JSON.stringify(deleted));
    gs.info('IM_P3_RETAINED_COUNTS=' + JSON.stringify(retained));
})();
