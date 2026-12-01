// Phase 3 Automated Test Suite 1: Academic Periods, Sections, Enrollments & Official Profile Sync
// Run in scope: global (uses GlideImpersonate + GlideScopedEvaluator to execute real package_private services in x_2320703_internma scope)
(function () {
    var results = [];
    var passed = 0;
    var failed = 0;
    var created = { periods: [], sections: [], enrollments: [], profiles: [], users: [] };
    var TAG = 'IM-P3TEST-' + String(new GlideDateTime().getNumericValue()).slice(-6);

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

    var studentAId = getUserId('im_student_a');
    var adv1Id = getUserId('im_adviser_1');
    var adv2Id = getUserId('im_adviser_2');
    var savedCurrentPeriods = [];

    try {
        // Create isolated synthetic student user + profile
        var testStuUser = new GlideRecord('sys_user');
        testStuUser.initialize();
        testStuUser.setValue('user_name', TAG.toLowerCase() + '_stu');
        testStuUser.setValue('first_name', 'P3Test');
        testStuUser.setValue('last_name', 'Student1');
        testStuUser.setValue('email', TAG.toLowerCase() + '_stu@example.edu');
        testStuUser.setValue('active', true);
        var testStuUserId = String(testStuUser.insert());
        created.users.push(testStuUserId);

        var stuRole = new GlideRecord('sys_user_role');
        stuRole.addQuery('name', 'x_2320703_internma.student');
        stuRole.query();
        if (stuRole.next()) {
            var uhr = new GlideRecord('sys_user_has_role');
            uhr.initialize();
            uhr.setValue('user', testStuUserId);
            uhr.setValue('role', stuRole.getUniqueValue());
            uhr.setValue('state', 'active');
            uhr.insert();
        }

        var testProf = new GlideRecord('x_2320703_internma_profile');
        testProf.initialize();
        testProf.setValue('user', testStuUserId);
        testProf.setValue('program', 'BSIT');
        testProf.setValue('year_level', 3);
        testProf.setValue('skills', 'JavaScript, SQL');
        testProf.setValue('interests', 'Backend Engineering');
        testProf.setValue('availability', 'Full-time');
        var testProfId = String(testProf.insert());
        created.profiles.push(testProfId);

        // Preserve any pre-existing current period
        var preP = new GlideRecord('x_2320703_internma_academic_period');
        preP.addQuery('is_current', true);
        preP.query();
        while (preP.next()) {
            savedCurrentPeriods.push(String(preP.getUniqueValue()));
            preP.setValue('is_current', false);
            preP.update();
        }

        // --- 1. Academic Period validation, uniqueness & lifecycle (as im_admin) ---
        var p1Id = '', p2Id = '';
        runAs('im_admin', function () {
            var badYr = callScoped('InternMatchAcademicService', 'createPeriod', [{
                name: TAG + ' Bad Year',
                academic_year: '2026-2028',
                semester: '1st_semester',
                start_date: '2026-08-01',
                end_date: '2026-12-15'
            }]);
            assert('1.1 Reject invalid academic_year (2026-2028)', !badYr.ok, badYr.error);

            var badDate = callScoped('InternMatchAcademicService', 'createPeriod', [{
                name: TAG + ' Bad Dates',
                academic_year: '2091-2092',
                semester: '1st_semester',
                start_date: '2091-12-15',
                end_date: '2091-08-01'
            }]);
            assert('1.2 Reject end_date <= start_date', !badDate.ok, badDate.error);

            var badCurr = callScoped('InternMatchAcademicService', 'createPeriod', [{
                name: TAG + ' Draft Current',
                academic_year: '2091-2092',
                semester: '1st_semester',
                start_date: '2091-08-01',
                end_date: '2091-12-15',
                status: 'draft',
                is_current: true
            }]);
            assert('1.3 Reject draft period marked is_current=true', !badCurr.ok, badCurr.error);

            var r1 = callScoped('InternMatchAcademicService', 'createPeriod', [{
                name: TAG + ' AY 2091-2092 1st Sem',
                academic_year: '2091-2092',
                semester: '1st_semester',
                start_date: '2091-08-01',
                end_date: '2091-12-15',
                status: 'draft',
                is_current: false
            }]);
            assert('1.4 Create Period 1 (draft, non-current)', r1.ok && Boolean(r1.data && r1.data.sys_id), r1.ok ? r1.data.sys_id : r1.error);
            p1Id = r1.ok ? r1.data.sys_id : '';
            if (p1Id) created.periods.push(p1Id);

            var r2 = callScoped('InternMatchAcademicService', 'createPeriod', [{
                name: TAG + ' AY 2091-2092 2nd Sem',
                academic_year: '2091-2092',
                semester: '2nd_semester',
                start_date: '2092-01-10',
                end_date: '2092-05-20',
                status: 'draft',
                is_current: false
            }]);
            assert('1.5 Multiple non-current periods coexist without empty-key conflict', r2.ok && Boolean(r2.data && r2.data.sys_id), r2.ok ? r2.data.sys_id : r2.error);
            p2Id = r2.ok ? r2.data.sys_id : '';
            if (p2Id) created.periods.push(p2Id);

            var dupP = callScoped('InternMatchAcademicService', 'createPeriod', [{
                name: TAG + ' Dup Period',
                academic_year: '2091-2092',
                semester: '1st_semester',
                start_date: '2091-08-01',
                end_date: '2091-12-15'
            }]);
            assert('1.6 Reject duplicate (academic_year, semester)', !dupP.ok, dupP.error);

            var act1 = callScoped('InternMatchAcademicService', 'setPeriodStatus', [p1Id, 'active', true]);
            assert('1.7 Activate Period 1 as current', act1.ok && act1.data.status === 'active' && act1.data.is_current === true);

            var conflictGr = new GlideRecord('x_2320703_internma_academic_period');
            conflictGr.get(p2Id);
            conflictGr.setValue('status', 'active');
            conflictGr.setValue('is_current', true);
            var conflictOk = Boolean(conflictGr.update());
            assert('1.8 Block second concurrent is_current=true via direct update', !conflictOk);

            var act2 = callScoped('InternMatchAcademicService', 'setPeriodStatus', [p2Id, 'active', false]);
            assert('1.9 Activate Period 2 as non-current', act2.ok && act2.data.is_current === false);

            var switch2 = callScoped('InternMatchAcademicService', 'setPeriodStatus', [p2Id, 'active', true]);
            assert('1.10 Switch current period cleanly to Period 2', switch2.ok && switch2.data.is_current === true);

            var switch1 = callScoped('InternMatchAcademicService', 'setPeriodStatus', [p1Id, 'active', true]);
            assert('1.11 Switch current period back to Period 1', switch1.ok && switch1.data.is_current === true);

            var close2 = callScoped('InternMatchAcademicService', 'setPeriodStatus', [p2Id, 'closed', false]);
            assert('1.12 Close Period 2', close2.ok && close2.data.status === 'closed' && close2.data.is_current === false);

            var reopen2 = callScoped('InternMatchAcademicService', 'setPeriodStatus', [p2Id, 'active', false]);
            assert('1.13 Block im_admin reopening closed period', !reopen2.ok);
        });

        // --- 2. Sections, Adviser Validation & Non-Admin Denial ---
        var sec1Id = '', sec2Id = '', secInactiveId = '';
        runAs('im_admin', function () {
            var badAdvSec = callScoped('InternMatchAcademicService', 'createSection', [{
                name: TAG + ' BAD-ADV',
                academic_period: p1Id,
                program: 'BSCS',
                year_level: 4,
                primary_adviser: studentAId
            }]);
            assert('2.1 Reject student user as section primary_adviser', !badAdvSec.ok, badAdvSec.error);

            var closedSec = callScoped('InternMatchAcademicService', 'createSection', [{
                name: TAG + ' CLOSED-SEC',
                academic_period: p2Id,
                program: 'BSCS',
                year_level: 4,
                primary_adviser: adv1Id
            }]);
            assert('2.2 Reject creating section in closed period', !closedSec.ok, closedSec.error);

            var s1 = callScoped('InternMatchAcademicService', 'createSection', [{
                name: TAG + ' BSCS 4-A',
                academic_period: p1Id,
                program: 'BSCS',
                year_level: 4,
                primary_adviser: adv1Id
            }]);
            assert('2.3 Create Section 1 (BSCS 4-A -> adv1)', s1.ok && Boolean(s1.data && s1.data.sys_id));
            sec1Id = s1.ok ? s1.data.sys_id : '';
            if (sec1Id) created.sections.push(sec1Id);

            var dupS = callScoped('InternMatchAcademicService', 'createSection', [{
                name: (TAG + ' bscs 4-a').toLowerCase(),
                academic_period: p1Id,
                program: 'BSCS',
                year_level: 4,
                primary_adviser: adv1Id
            }]);
            assert('2.4 Reject duplicate section name in same period (case-insensitive)', !dupS.ok);

            var s2 = callScoped('InternMatchAcademicService', 'createSection', [{
                name: TAG + ' BSIS 4-B',
                academic_period: p1Id,
                program: 'BSIS',
                year_level: 4,
                primary_adviser: adv2Id
            }]);
            assert('2.5 Create Section 2 (BSIS 4-B -> adv2)', s2.ok && Boolean(s2.data && s2.data.sys_id));
            sec2Id = s2.ok ? s2.data.sys_id : '';
            if (sec2Id) created.sections.push(sec2Id);

            var sInact = callScoped('InternMatchAcademicService', 'createSection', [{
                name: TAG + ' INACTIVE',
                academic_period: p1Id,
                program: 'BSIT',
                year_level: 4,
                active: false
            }]);
            secInactiveId = sInact.ok ? sInact.data.sys_id : '';
            if (secInactiveId) created.sections.push(secInactiveId);
        });

        runAs(TAG.toLowerCase() + '_stu', function () {
            var sp = callScoped('InternMatchAcademicService', 'createPeriod', [{ academic_year: '2095-2096', semester: '1st_semester', start_date: '2095-08-01', end_date: '2095-12-01' }]);
            var ss = callScoped('InternMatchAcademicService', 'createSection', [{ name: TAG + ' STU-SEC', academic_period: p1Id, program: 'BSCS', year_level: 4 }]);
            var se = callScoped('InternMatchEnrollmentService', 'enrollStudent', [testProfId, sec1Id]);
            assert('2.6 Student denied creating period, section, and self-enrolling', !sp.ok && !ss.ok && !se.ok);
        });

        // --- 3. Enrollment, Profile Official Sync, Lock, Transfer & Deactivation ---
        var enr1Id = '', enr2Id = '';
        runAs('im_admin', function () {
            var badEnr = callScoped('InternMatchEnrollmentService', 'enrollStudent', [testProfId, secInactiveId]);
            assert('3.1 Block enrollment into inactive section', !badEnr.ok);

            var e1 = callScoped('InternMatchEnrollmentService', 'enrollStudent', [testProfId, sec1Id]);
            assert('3.2 Enroll student into Section 1 & sync profile (BSCS, yr 4)', e1.ok && e1.profileSynced === true && e1.syncedProgram === 'BSCS' && e1.syncedYearLevel === 4);
            enr1Id = e1.ok ? e1.data.sys_id : '';
            if (enr1Id) created.enrollments.push(enr1Id);

            var dupEnr = callScoped('InternMatchEnrollmentService', 'enrollStudent', [testProfId, sec2Id]);
            assert('3.3 Block duplicate active enrollment in same academic period', !dupEnr.ok);
        });

        runAs(TAG.toLowerCase() + '_stu', function () {
            var pGr = new GlideRecord('x_2320703_internma_profile');
            pGr.get(testProfId);
            assert('3.4 Profile reflects synced official program=BSCS & year_level=4', String(pGr.getValue('program')) === 'BSCS' && String(pGr.getValue('year_level')) === '4');

            pGr.setValue('program', 'HACKED_PROGRAM');
            assert('3.5 Block student self-edit to program while actively enrolled', !Boolean(pGr.update()));

            var pGr2 = new GlideRecord('x_2320703_internma_profile');
            pGr2.get(testProfId);
            pGr2.setValue('year_level', 2);
            assert('3.6 Block student self-edit to year_level while actively enrolled', !Boolean(pGr2.update()));

            var pGr3 = new GlideRecord('x_2320703_internma_profile');
            pGr3.get(testProfId);
            pGr3.setValue('skills', 'JavaScript, SQL, TypeScript');
            assert('3.7 Allow legitimate student edit to skills while actively enrolled', Boolean(pGr3.update()));
        });

        runAs('im_adviser_1', function () {
            var sList = callScoped('InternMatchAcademicService', 'listSections', [p1Id, {}]);
            var eList = callScoped('InternMatchEnrollmentService', 'listEnrollments', [{ academic_period: p1Id }]);
            assert('3.8 Assigned adviser (adv1) sees Section 1 and its enrollment', sList.ok && sList.data.total === 1 && eList.ok && eList.data.total === 1);
        });
        runAs('im_adviser_2', function () {
            var eList = callScoped('InternMatchEnrollmentService', 'listEnrollments', [{ section: sec1Id }]);
            assert('3.9 Unassigned adviser (adv2) sees 0 enrollments for Section 1', eList.ok && eList.data.total === 0);
        });

        runAs('im_admin', function () {
            var badTr = callScoped('InternMatchEnrollmentService', 'transferStudent', [enr1Id, secInactiveId, 'Test invalid target']);
            assert('3.10 Transfer to inactive section rejected before mutation', !badTr.ok);

            var checkStillActive = new GlideRecord('x_2320703_internma_enrollment');
            checkStillActive.get(enr1Id);
            assert('3.11 Original enrollment still active after rejected transfer', String(checkStillActive.getValue('status')) === 'active');

            var tr = callScoped('InternMatchEnrollmentService', 'transferStudent', [enr1Id, sec2Id, 'Official registrar section transfer']);
            assert('3.12 Transfer student Section 1 -> Section 2 & re-sync profile to BSIS', tr.ok && tr.profileSynced === true && tr.syncedProgram === 'BSIS');
            enr2Id = tr.ok ? tr.data.sys_id : '';
            if (enr2Id) created.enrollments.push(enr2Id);

            var oldEnr = new GlideRecord('x_2320703_internma_enrollment');
            oldEnr.get(enr1Id);
            assert('3.13 Prior enrollment preserved as transferred with empty lock key', String(oldEnr.getValue('status')) === 'transferred' && !String(oldEnr.getValue('active_enrollment_key') || ''));

            var deact = callScoped('InternMatchEnrollmentService', 'deactivateEnrollment', [enr2Id, 'dropped', 'Test drop']);
            assert('3.14 Deactivate second enrollment (multiple empty active_enrollment_key rows coexist)', deact.ok && deact.data.status === 'dropped');
        });

        runAs(TAG.toLowerCase() + '_stu', function () {
            var pGr = new GlideRecord('x_2320703_internma_profile');
            pGr.get(testProfId);
            pGr.setValue('program', 'BSIT');
            assert('3.15 Student can edit program again once official enrollment becomes inactive', Boolean(pGr.update()));
        });
    } finally {
        for (var sp = 0; sp < savedCurrentPeriods.length; sp++) {
            var rp = new GlideRecord('x_2320703_internma_academic_period');
            if (rp.get(savedCurrentPeriods[sp])) {
                rp.setValue('is_current', true);
                rp.update();
            }
        }
        var cleanupTables = [
            { table: 'x_2320703_internma_enrollment', ids: created.enrollments },
            { table: 'x_2320703_internma_section', ids: created.sections },
            { table: 'x_2320703_internma_academic_period', ids: created.periods },
            { table: 'x_2320703_internma_profile', ids: created.profiles }
        ];
        for (var ct = 0; ct < cleanupTables.length; ct++) {
            var ids = cleanupTables[ct].ids;
            for (var ci = 0; ci < ids.length; ci++) {
                var delGr = new GlideRecord(cleanupTables[ct].table);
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

    gs.info('=== PHASE 3 SUITE 1 SUMMARY: PASSED=' + passed + ' FAILED=' + failed + ' ===');
    for (var i = 0; i < results.length; i++) {
        gs.info(results[i]);
    }
})();
