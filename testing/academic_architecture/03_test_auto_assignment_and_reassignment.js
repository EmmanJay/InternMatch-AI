// Phase 3 Automated Test Suite 3: Automatic Assignment, Fallback Queue, Reassignment, Audit Integrity & Portal Hardening
// Run in scope: global (uses GlideImpersonate + GlideScopedEvaluator)
(function () {
    var results = [];
    var passed = 0;
    var failed = 0;
    var created = { apps: [], logs: [], enrollments: [], sections: [], periods: [], profiles: [], placements: [], users: [] };
    var TAG = 'IM-P3T3-' + String(new GlideDateTime().getNumericValue()).slice(-6);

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

    function runWidget(widgetId, inputObj) {
        var wg = new GlideRecord('sp_widget');
        wg.addQuery('id', widgetId);
        wg.setLimit(1);
        wg.query();
        if (!wg.next()) throw new Error('Widget not found: ' + widgetId);
        var ev = new GlideScopedEvaluator();
        var data = {};
        ev.putVariable('data', data);
        ev.putVariable('input', inputObj || null);
        ev.putVariable('options', {});
        ev.evaluateScript(wg, 'script');
        return data;
    }

    function countAssignEvents(appId) {
        var ev = new GlideAggregate('sysevent');
        ev.addQuery('name', 'x_2320703_internma.adviser_review_assign');
        ev.addQuery('instance', appId);
        ev.addAggregate('COUNT');
        ev.query();
        return ev.next() ? parseInt(ev.getAggregate('COUNT'), 10) || 0 : 0;
    }

    function countAssignLogs(appId, actionType) {
        var lg = new GlideAggregate('x_2320703_internma_assignment_log');
        lg.addQuery('application', appId);
        if (actionType) lg.addQuery('action_type', actionType);
        lg.addAggregate('COUNT');
        lg.query();
        return lg.next() ? parseInt(lg.getAggregate('COUNT'), 10) || 0 : 0;
    }

    var adv1Id = getUserId('im_adviser_1');
    var adv2Id = getUserId('im_adviser_2');
    var savedCurrentPeriods = [];

    function makeTestStudent(suffix, program, yr) {
        var uName = TAG.toLowerCase() + '_' + suffix;
        var u = new GlideRecord('sys_user');
        u.initialize();
        u.setValue('user_name', uName);
        u.setValue('first_name', 'P3Auto');
        u.setValue('last_name', suffix);
        u.setValue('email', uName + '@example.edu');
        u.setValue('active', true);
        var uid = String(u.insert());
        created.users.push(uid);

        var r = new GlideRecord('sys_user_role');
        r.addQuery('name', 'x_2320703_internma.student');
        r.query();
        if (r.next()) {
            var uhr = new GlideRecord('sys_user_has_role');
            uhr.initialize();
            uhr.setValue('user', uid);
            uhr.setValue('role', r.getUniqueValue());
            uhr.setValue('state', 'active');
            uhr.insert();
        }

        var p = new GlideRecord('x_2320703_internma_profile');
        p.initialize();
        p.setValue('user', uid);
        p.setValue('program', program);
        p.setValue('year_level', yr);
        p.setValue('skills', 'JavaScript, Cloud, SQL');
        p.setValue('interests', 'Software Engineering');
        p.setValue('availability', 'Full-time');
        var pid = String(p.insert());
        created.profiles.push(pid);
        try {
            var pAttGr = new GlideRecord('x_2320703_internma_profile');
            if (pAttGr.get(pid)) {
                var gsa = new GlideSysAttachment();
                gsa.write(pAttGr, 'p3_test_resume_' + suffix + '.pdf', 'application/pdf', '%PDF-1.4\n% P3 AutoAssign Test Resume\n');
            }
        } catch (_eAtt) {}
        return { userName: uName, userId: uid, profileId: pid };
    }

    function makeTestPlacement(suffix) {
        var plc = new GlideRecord('x_2320703_internma_placement');
        plc.initialize();
        plc.setValue('organization', TAG + ' Org ' + suffix);
        plc.setValue('title', TAG + ' Intern ' + suffix);
        plc.setValue('skills_required', 'JavaScript');
        plc.setValue('program_required', '');
        plc.setValue('min_year_level', 1);
        plc.setValue('capacity', 10);
        plc.setValue('deadline', '2099-12-31');
        plc.setValue('approval_status', 'approved');
        plc.setValue('active', true);
        var id = String(plc.insert());
        created.placements.push(id);
        return id;
    }

    try {
        var stuEnrolled = makeTestStudent('enrolled', 'BSCS', 4);
        var stuUnenrolled = makeTestStudent('unenrolled', 'BSCS', 4);
        var plc1Id = makeTestPlacement('P1');
        var plc2Id = makeTestPlacement('P2');

        var preP = new GlideRecord('x_2320703_internma_academic_period');
        preP.addQuery('is_current', true);
        preP.query();
        while (preP.next()) {
            savedCurrentPeriods.push(String(preP.getUniqueValue()));
            preP.setValue('is_current', false);
            preP.update();
        }

        var periodId = '', secWithAdvId = '', secNoAdvId = '';

        runAs('im_admin', function () {
            var pr = callScoped('InternMatchAcademicService', 'createPeriod', [{
                name: TAG + ' AY 2093-2094 1st Sem',
                academic_year: '2093-2094',
                semester: '1st_semester',
                start_date: '2093-08-01',
                end_date: '2093-12-20',
                status: 'active',
                is_current: true
            }]);
            periodId = pr.ok ? pr.data.sys_id : '';
            if (periodId) created.periods.push(periodId);

            var s1 = callScoped('InternMatchAcademicService', 'createSection', [{
                name: TAG + ' BSCS 4-A',
                academic_period: periodId,
                program: 'BSCS',
                year_level: 4,
                primary_adviser: adv1Id
            }]);
            secWithAdvId = s1.ok ? s1.data.sys_id : '';
            if (secWithAdvId) created.sections.push(secWithAdvId);

            var s2 = callScoped('InternMatchAcademicService', 'createSection', [{
                name: TAG + ' NO-ADV',
                academic_period: periodId,
                program: 'BSCS',
                year_level: 4
            }]);
            secNoAdvId = s2.ok ? s2.data.sys_id : '';
            if (secNoAdvId) created.sections.push(secNoAdvId);

            var e1 = callScoped('InternMatchEnrollmentService', 'enrollStudent', [stuEnrolled.profileId, secWithAdvId]);
            if (e1.ok) created.enrollments.push(e1.data.sys_id);
        });

        // --- 1. Automatic Section-Based Adviser Assignment on Student Submit ---
        var autoAppId = '';
        runAs(stuEnrolled.userName, function () {
            var app = new GlideRecord('x_2320703_internma_app');
            app.initialize();
            app.setValue('student', stuEnrolled.profileId);
            app.setValue('placement', plc1Id);
            app.setValue('state', 'submitted');
            autoAppId = String(app.insert() || '');
        });
        if (autoAppId) created.apps.push(autoAppId);

        var checkAuto = new GlideRecord('x_2320703_internma_app');
        checkAuto.get(autoAppId);
        assert(
            '1.1 Enrolled student submit auto-routes to section primary_adviser (under_adviser_review)',
            Boolean(autoAppId) &&
                String(checkAuto.getValue('state')) === 'under_adviser_review' &&
                String(checkAuto.getValue('adviser')) === adv1Id &&
                String(checkAuto.getValue('assignment_mode')) === 'automatic' &&
                String(checkAuto.getValue('section')) === secWithAdvId &&
                String(checkAuto.getValue('academic_period')) === periodId &&
                Boolean(String(checkAuto.getValue('assigned_at') || '')),
            'state=' + checkAuto.getValue('state') + ' mode=' + checkAuto.getValue('assignment_mode')
        );

        var autoLogCount = countAssignLogs(autoAppId, 'auto_assigned');
        var autoEvtCount = countAssignEvents(autoAppId);
        assert('1.2 Auto-assign writes exactly 1 auto_assigned audit log', autoLogCount === 1, 'logs=' + autoLogCount);
        assert('1.3 Auto-assign emits at most 1 adviser_review_assign event (async Flow fires once)', autoEvtCount <= 1, 'events=' + autoEvtCount);

        var retryRes = callScoped('InternMatchAssignmentService', 'autoAssignOnSubmit', [autoAppId]);
        assert(
            '1.4 Retrying autoAssignOnSubmit is an idempotent no-op (0 extra logs/events)',
            retryRes.ok && retryRes.skipped === true && countAssignLogs(autoAppId, 'auto_assigned') === 1 && countAssignEvents(autoAppId) === autoEvtCount
        );

        runAs('im_admin', function () {
            callScoped('InternMatchAcademicService', 'assignPrimaryAdviser', [secWithAdvId, adv2Id]);
        });
        var checkAfterSecChange = new GlideRecord('x_2320703_internma_app');
        checkAfterSecChange.get(autoAppId);
        assert('1.5 Changing section primary_adviser does NOT rewrite existing application adviser', String(checkAfterSecChange.getValue('adviser')) === adv1Id);
        runAs('im_admin', function () {
            callScoped('InternMatchAcademicService', 'assignPrimaryAdviser', [secWithAdvId, adv1Id]);
        });

        // --- 2. Missing Enrollment Fallback Queue & Manual Assignment ---
        var fallbackAppId = '';
        runAs(stuUnenrolled.userName, function () {
            var app = new GlideRecord('x_2320703_internma_app');
            app.initialize();
            app.setValue('student', stuUnenrolled.profileId);
            app.setValue('placement', plc1Id);
            app.setValue('state', 'submitted');
            fallbackAppId = String(app.insert() || '');
        });
        if (fallbackAppId) created.apps.push(fallbackAppId);

        var checkFb = new GlideRecord('x_2320703_internma_app');
        checkFb.get(fallbackAppId);
        assert(
            '2.1 Unenrolled student submit stays in submitted with assignment_mode=manual_fallback and 0 adviser events',
            Boolean(fallbackAppId) &&
                String(checkFb.getValue('state')) === 'submitted' &&
                !String(checkFb.getValue('adviser') || '') &&
                String(checkFb.getValue('assignment_mode')) === 'manual_fallback' &&
                Boolean(String(checkFb.getValue('assignment_exception_reason') || '')) &&
                countAssignEvents(fallbackAppId) === 0 &&
                countAssignLogs(fallbackAppId, 'manual_fallback') === 1,
            'reason=' + checkFb.getValue('assignment_exception_reason')
        );

        var noAdvAppId = '';
        runAs('im_admin', function () {
            var eNoAdv = callScoped('InternMatchEnrollmentService', 'enrollStudent', [stuUnenrolled.profileId, secNoAdvId]);
            if (eNoAdv.ok) created.enrollments.push(eNoAdv.data.sys_id);
        });
        runAs(stuUnenrolled.userName, function () {
            var app = new GlideRecord('x_2320703_internma_app');
            app.initialize();
            app.setValue('student', stuUnenrolled.profileId);
            app.setValue('placement', plc2Id);
            app.setValue('state', 'submitted');
            noAdvAppId = String(app.insert() || '');
        });
        if (noAdvAppId) created.apps.push(noAdvAppId);

        var checkNoAdv = new GlideRecord('x_2320703_internma_app');
        checkNoAdv.get(noAdvAppId);
        assert(
            '2.2 Section without primary_adviser routes to manual_fallback with 0 adviser events',
            String(checkNoAdv.getValue('state')) === 'submitted' &&
                String(checkNoAdv.getValue('assignment_mode')) === 'manual_fallback' &&
                countAssignEvents(noAdvAppId) === 0
        );

        runAs('im_admin', function () {
            var q = callScoped('InternMatchAssignmentService', 'listExceptionQueue', [1, 25]);
            assert('2.3 Admin exception queue lists manual_fallback applications', q.ok && q.data.total >= 2);

            var man = callScoped('InternMatchAssignmentService', 'manualAssignAdviser', [fallbackAppId, adv1Id, 'Verified manually by coordinator']);
            assert(
                '2.4 Admin manualAssignAdviser transitions submitted -> under_adviser_review and writes manual_assigned log',
                man.ok && man.mode === 'manual' && countAssignLogs(fallbackAppId, 'manual_assigned') === 1
            );
        });

        // --- 3. Exceptional Reassignment & Immediate Previous Adviser Access Revocation ---
        runAs('im_admin', function () {
            var noReason = callScoped('InternMatchAssignmentService', 'reassignAdviser', [autoAppId, adv2Id, '']);
            assert('3.1 Reassignment without mandatory reason rejected', !noReason.ok);

            var sameAdv = callScoped('InternMatchAssignmentService', 'reassignAdviser', [autoAppId, adv1Id, 'Same adviser test']);
            assert('3.2 Reassignment to same adviser rejected', !sameAdv.ok);
        });

        var evBefore = countAssignEvents(autoAppId);
        var reass = null;
        runAs('im_admin', function () {
            reass = callScoped('InternMatchAssignmentService', 'reassignAdviser', [autoAppId, adv2Id, 'Original adviser on leave']);
        });
        var evAfter = countAssignEvents(autoAppId);
        assert(
            '3.3 Valid reassignment updates adviser, logs reassigned audit row, and queues 1 event for new adviser',
            Boolean(reass && reass.ok) &&
                reass.previousAdviser === adv1Id &&
                reass.newAdviser === adv2Id &&
                countAssignLogs(autoAppId, 'reassigned') === 1 &&
                evAfter === evBefore + 1,
            'evBefore=' + evBefore + ' evAfter=' + evAfter
        );

        runAs('im_adviser_1', function () {
            var secGr = new GlideRecordSecure('x_2320703_internma_app');
            assert('3.4 Previous adviser (adv1) immediately loses GlideRecordSecure read access after reassignment', !secGr.get(autoAppId));
        });
        runAs('im_adviser_2', function () {
            var secGr = new GlideRecordSecure('x_2320703_internma_app');
            assert('3.5 New adviser (adv2) immediately gains GlideRecordSecure read access after reassignment', secGr.get(autoAppId));
        });

        runAs('im_admin', function () {
            var lg = new GlideRecord('x_2320703_internma_assignment_log');
            lg.addQuery('application', autoAppId);
            lg.setLimit(1);
            lg.query();
            var updateBlocked = false;
            if (lg.next()) {
                lg.setValue('reason', 'TAMPERED');
                updateBlocked = !Boolean(lg.update());
            }
            assert('3.6 Adviser Assignment Log records are immutable (update blocked)', updateBlocked);
        });

        // --- 4. Trusted Context Misuse & Terminal Reassignment Protection ---
        runAs(stuUnenrolled.userName, function () {
            var sess = gs.getSession();
            sess.putClientData(
                'im_auto_assign_ctx',
                JSON.stringify({
                    appId: noAdvAppId,
                    studentProfileId: stuUnenrolled.profileId,
                    sectionId: secNoAdvId,
                    periodId: periodId,
                    adviserId: adv2Id,
                    actorUserId: stuUnenrolled.userId,
                    expectedPrevState: 'submitted',
                    targetState: 'under_adviser_review',
                    nonce: 'forged_nonce_12345'
                })
            );
            var appForge = new GlideRecord('x_2320703_internma_app');
            appForge.get(noAdvAppId);
            appForge.setValue('adviser', adv2Id);
            appForge.setValue('section', secNoAdvId);
            appForge.setValue('academic_period', periodId);
            appForge.setValue('assignment_mode', 'automatic');
            appForge.setValue('state', 'under_adviser_review');
            assert('4.1 Forged im_auto_assign_ctx blocked by live section/adviser server-side re-verification', !Boolean(appForge.update()));

            var appW = new GlideRecord('x_2320703_internma_app');
            appW.get(noAdvAppId);
            appW.setValue('state', 'withdrawn');
            appW.setValue('withdrawal_reason', 'Testing terminal reassignment block');
            appW.update();
        });

        runAs('im_admin', function () {
            var termReass = callScoped('InternMatchAssignmentService', 'reassignAdviser', [noAdvAppId, adv1Id, 'Attempt on withdrawn']);
            assert('4.2 Reassignment blocked on terminal (withdrawn) application', !termReass.ok);
        });

        // --- 5. Decision 5: Live Impersonated Portal Role-Check Hardening ---
        runAs('im_admin', function () {
            var browseApply = runWidget('im-placements-browse', { action: 'apply', placementId: plc1Id });
            assert('5.1 Live widget runtime: im_admin blocked from applying in im-placements-browse', browseApply.isStudent === false && Boolean(browseApply.errorMsg), browseApply.errorMsg);

            var profData = runWidget('im-student-profile', null);
            assert('5.2 Live widget runtime: im_admin blocked from student-profile management', profData.authorized === false && Boolean(profData.errorMsg), profData.errorMsg);
        });
        runAs('im_student_a', function () {
            var profData = runWidget('im-student-profile', null);
            assert('5.3 Live widget runtime: im_student_a remains authorized in im-student-profile', profData.authorized === true);
        });
    } finally {
        for (var sp = 0; sp < savedCurrentPeriods.length; sp++) {
            var rp = new GlideRecord('x_2320703_internma_academic_period');
            if (rp.get(savedCurrentPeriods[sp])) {
                rp.setValue('is_current', true);
                rp.update();
            }
        }
        for (var ai = 0; ai < created.apps.length; ai++) {
            var lgDel = new GlideRecord('x_2320703_internma_assignment_log');
            lgDel.addQuery('application', created.apps[ai]);
            lgDel.query();
            while (lgDel.next()) {
                lgDel.setWorkflow(false);
                lgDel.deleteRecord();
            }
            var appDel = new GlideRecord('x_2320703_internma_app');
            if (appDel.get(created.apps[ai])) {
                appDel.setWorkflow(false);
                appDel.deleteRecord();
            }
        }
        var cleanupOrder = [
            { table: 'x_2320703_internma_enrollment', ids: created.enrollments },
            { table: 'x_2320703_internma_section', ids: created.sections },
            { table: 'x_2320703_internma_academic_period', ids: created.periods },
            { table: 'x_2320703_internma_placement', ids: created.placements },
            { table: 'x_2320703_internma_profile', ids: created.profiles }
        ];
        for (var ct = 0; ct < cleanupOrder.length; ct++) {
            var ids = cleanupOrder[ct].ids;
            for (var ci = 0; ci < ids.length; ci++) {
                var delGr = new GlideRecord(cleanupOrder[ct].table);
                if (delGr.get(ids[ci])) {
                    delGr.setWorkflow(false);
                    delGr.deleteRecord();
                }
            }
        }
        for (var ui = 0; ui < created.users.length; ui++) {
            var uhrDel = new GlideRecord('sys_user_has_role');
            uhrDel.addQuery('user', created.users[ui]);
            uhrDel.query();
            while (uhrDel.next()) {
                uhrDel.setWorkflow(false);
                uhrDel.deleteRecord();
            }
            var uDel = new GlideRecord('sys_user');
            if (uDel.get(created.users[ui])) {
                uDel.setWorkflow(false);
                uDel.deleteRecord();
            }
        }
    }

    gs.info('=== PHASE 3 SUITE 3 SUMMARY: PASSED=' + passed + ' FAILED=' + failed + ' ===');
    for (var i = 0; i < results.length; i++) {
        gs.info(results[i]);
    }
})();
