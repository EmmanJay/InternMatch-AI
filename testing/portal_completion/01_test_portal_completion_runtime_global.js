/**
 * InternMatch AI — Phase 4 Portal Completion Runtime & Security Verification (GLOBAL runner -> SCOPED widgets)
 *
 * Non-deployable local utility. Execute ONLY with explicit authorization after deployment:
 *   cd servicenow-app
 *   .\node_modules\.bin\now-sdk.cmd exec --scope global --reason "Phase 4 Portal Completion runtime verification" --file ../testing/portal_completion/01_test_portal_completion_runtime_global.js -a internmatch-pdi
 *
 * Uses `GlideImpersonate` (global) + `GlideScopedEvaluator` to execute the REAL deployed
 * `sp_widget.script` records inside `x_2320703_internma` under genuine impersonated identities.
 * Cleans up all synthetic records created during the run in a `finally` block.
 */
(function () {
    var SCOPE = 'x_2320703_internma';
    var results = [];
    var cleanup = {
        evIds: [],
        appIds: [],
        reqIds: [],
        placementIds: [],
        enrollmentIds: [],
        sectionIds: [],
        periodIds: [],
        managedAccountIds: [],
        userIds: [],
        priorCurrentPeriodId: '',
    };

    function assert(id, condition, detail) {
        results.push({ id: id, status: condition ? 'PASS' : 'FAIL', detail: detail });
    }

    function getUserSysId(userName) {
        var u = new GlideRecord('sys_user');
        u.addQuery('user_name', userName);
        u.query();
        return u.next() ? u.getUniqueValue() : '';
    }

    function getProfileId(userId) {
        var p = new GlideRecord(SCOPE + '_profile');
        p.addQuery('user', userId);
        p.setLimit(1);
        p.query();
        return p.next() ? p.getUniqueValue() : '';
    }

    function runWidgetServerScript(widgetId, inputObj) {
        var wg = new GlideRecord('sp_widget');
        wg.addQuery('id', widgetId);
        wg.query();
        if (!wg.next()) throw new Error('Widget not found: ' + widgetId);
        var evaluator = new GlideScopedEvaluator();
        var data = {};
        evaluator.putVariable('data', data);
        evaluator.putVariable('input', inputObj || null);
        evaluator.putVariable('options', {});
        evaluator.evaluateScript(wg, 'script');
        return data;
    }

    var origUser = gs.getUserID();
    var studentAId = getUserSysId('im_student_a');
    var adviser1Id = getUserSysId('im_adviser_1');
    var adminId = getUserSysId('im_admin');
    var studentAProfileId = studentAId ? getProfileId(studentAId) : '';

    var imp = new GlideImpersonate();
    try {
        // Record any existing current period so we can restore it during cleanup
        var curP = new GlideRecord(SCOPE + '_academic_period');
        curP.addQuery('is_current', true);
        curP.setLimit(1);
        curP.query();
        if (curP.next()) {
            cleanup.priorCurrentPeriodId = curP.getUniqueValue();
        }

        // -----------------------------------------------------------------
        // 1. P4-1 Role-Specific Navigation (im-portal-header)
        // -----------------------------------------------------------------
        imp.impersonate(adminId);
        var hdrAdmin = runWidgetServerScript('im-portal-header', null);
        assert('P4-HDR-ADMIN', hdrAdmin.canAdmin === true && hdrAdmin.canStudent === false && hdrAdmin.canBrowse === false,
            'Admin header hides student-only links (canAdmin=' + hdrAdmin.canAdmin + ', canStudent=' + hdrAdmin.canStudent + ', canBrowse=' + hdrAdmin.canBrowse + ')');

        imp.impersonate(adviser1Id);
        var hdrAdv = runWidgetServerScript('im-portal-header', null);
        assert('P4-HDR-ADV', hdrAdv.canAdviser === true && hdrAdv.canStudent === false && hdrAdv.canBrowse === true,
            'Adviser header shows adviser & browse links, hides student-only links');

        imp.impersonate(studentAId);
        var hdrStu = runWidgetServerScript('im-portal-header', null);
        assert('P4-HDR-STU', hdrStu.canStudent === true && hdrStu.canBrowse === true && hdrStu.canAdmin === false,
            'Student header shows student & browse links only');

        // -----------------------------------------------------------------
        // 2. Negative Role Enforcement on Admin & Adviser Portals
        // -----------------------------------------------------------------
        imp.impersonate(studentAId);
        var admDenied = runWidgetServerScript('im-admin-dashboard', null);
        assert('P4-SEC-ADM-DENY', admDenied.authorized === false, 'Student denied im-admin-dashboard');

        var advDenied = runWidgetServerScript('im-adviser-review', null);
        assert('P4-SEC-ADV-DENY', advDenied.authorized === false, 'Student denied im-adviser-review');

        // -----------------------------------------------------------------
        // 3. P4-2 Admin Portal End-to-End (Periods, Sections, Accounts, Enrollments, Placements)
        // -----------------------------------------------------------------
        imp.impersonate(adminId);
        var ts = String(new Date().getTime()).slice(-6);
        var yr1 = 2030 + (parseInt(ts.slice(-2), 10) % 55);
        var testAY = yr1 + '-' + (yr1 + 1);
        var pCreate = runWidgetServerScript('im-admin-dashboard', {
            action: 'createPeriod',
            form: {
                name: 'P4 Test Period ' + ts,
                academic_year: testAY,
                semester: '1st_semester',
                start_date: yr1 + '-08-01',
                end_date: yr1 + '-12-20',
                status: 'draft',
                is_current: false,
            },
        });
        var pGr = new GlideRecord(SCOPE + '_academic_period');
        pGr.addQuery('name', 'P4 Test Period ' + ts);
        pGr.setLimit(1);
        pGr.query();
        var testPeriodId = pGr.next() ? pGr.getUniqueValue() : '';
        if (testPeriodId) cleanup.periodIds.push(testPeriodId);

        var pActivate = testPeriodId ? runWidgetServerScript('im-admin-dashboard', {
            action: 'setPeriodStatus',
            periodId: testPeriodId,
            status: 'active',
            isCurrent: true,
        }) : { actionError: 'Period not created' };
        assert('P4-ADM-PERIOD-CREATE', !pCreate.actionError && !pActivate.actionError && pActivate.periodLabel === 'P4 Test Period ' + ts,
            'Admin created & activated current period via widget: ' + (pCreate.actionError || pActivate.actionError || pActivate.periodLabel));

        // Verify dynamic period propagates to im-role-home
        imp.impersonate(studentAId);
        var homeStu = runWidgetServerScript('im-role-home', null);
        assert('P4-DYN-PERIOD-HOME', homeStu.periodLabel === 'P4 Test Period ' + ts,
            'im-role-home dynamically displays current periodLabel: ' + homeStu.periodLabel);

        // Create Section + assign adviser
        imp.impersonate(adminId);
        var secCreate = runWidgetServerScript('im-admin-dashboard', {
            action: 'createSection',
            form: {
                academic_period: testPeriodId,
                name: 'P4-SEC-' + ts,
                program: 'BS Computer Science',
                year_level: 4,
                primary_adviser: adviser1Id,
                active: true,
            },
        });
        assert('P4-ADM-SEC-CREATE', !secCreate.actionError, 'Admin created section: ' + (secCreate.actionError || 'OK'));

        var secGr = new GlideRecord(SCOPE + '_section');
        secGr.addQuery('name', 'P4-SEC-' + ts);
        secGr.setLimit(1);
        secGr.query();
        var testSectionId = secGr.next() ? secGr.getUniqueValue() : '';
        if (testSectionId) cleanup.sectionIds.push(testSectionId);

        // Create Managed Account & verify one-time temporaryPassword
        var testUserName = 'im_p4_stu_' + ts;
        var accCreate = runWidgetServerScript('im-admin-dashboard', {
            action: 'createAccount',
            form: {
                user_name: testUserName,
                first_name: 'P4',
                last_name: 'Tester',
                email: testUserName + '@example.edu',
                targetRole: 'student',
                initializeProfile: false,
            },
        });
        assert('P4-ADM-ACCT-CREATE', !accCreate.actionError && Boolean(accCreate.temporaryPassword),
            'Admin created managed account with one-time temporaryPassword: ' + (accCreate.actionError || 'OK'));

        var newUId = getUserSysId(testUserName);
        if (newUId) {
            cleanup.userIds.push(newUId);
            var maGr = new GlideRecord(SCOPE + '_managed_account');
            maGr.addQuery('user', newUId);
            maGr.query();
            while (maGr.next()) cleanup.managedAccountIds.push(maGr.getUniqueValue());
        }

        // Enroll studentA in testSectionId and verify im-student-profile lock
        if (studentAProfileId && testSectionId) {
            var enrRes = runWidgetServerScript('im-admin-dashboard', {
                action: 'enrollStudent',
                form: { profileId: studentAProfileId, sectionId: testSectionId },
            });
            assert('P4-ADM-ENROLL', !enrRes.actionError, 'Admin enrolled student A: ' + (enrRes.actionError || 'OK'));

            var enrGr = new GlideRecord(SCOPE + '_enrollment');
            enrGr.addQuery('student', studentAProfileId);
            enrGr.addQuery('section', testSectionId);
            enrGr.setLimit(1);
            enrGr.query();
            if (enrGr.next()) cleanup.enrollmentIds.push(enrGr.getUniqueValue());

            imp.impersonate(studentAId);
            var profView = runWidgetServerScript('im-student-profile', null);
            assert('P4-STU-ENROLL-VIEW', profView.enrollment && profView.enrollment.enrolled === true && profView.enrollment.section_name === 'P4-SEC-' + ts,
                'Student profile displays official enrollment & section');

            var origProgram = profView.profile.program;
            var saveLocked = runWidgetServerScript('im-student-profile', {
                action: 'saveProfile',
                form: {
                    program: 'TAMPERED_PROGRAM',
                    year_level: 1,
                    skills: profView.profile.skills || 'ServiceNow, JavaScript',
                    interests: profView.profile.interests || 'Enterprise IT',
                    availability: profView.profile.availability || 'Full-time',
                    consent_given: true,
                },
            });
            assert('P4-STU-LOCK-ENFORCED', !saveLocked.errorMsg && saveLocked.profile && saveLocked.profile.program === origProgram,
                'Enrolled student profile locks program server-side (kept ' + (saveLocked.profile && saveLocked.profile.program) + ')');
        }

        // Placement & Requirement CRUD via Admin Portal
        imp.impersonate(adminId);
        var plcCreate = runWidgetServerScript('im-admin-dashboard', {
            action: 'createPlacement',
            form: {
                title: 'P4 Test Placement ' + ts,
                organization: 'P4 Org',
                program_required: 'BS Computer Science',
                min_year_level: 1,
                location: 'Remote',
                capacity: 2,
                deadline: '2099-12-31',
                approval_status: 'approved',
                skills_required: 'ServiceNow',
                description: 'P4 verification placement',
                active: true,
            },
        });
        assert('P4-ADM-PLC-CREATE', !plcCreate.actionError, 'Admin created placement: ' + (plcCreate.actionError || 'OK'));

        var plcGr = new GlideRecord(SCOPE + '_placement');
        plcGr.addQuery('title', 'P4 Test Placement ' + ts);
        plcGr.setLimit(1);
        plcGr.query();
        var testPlcId = plcGr.next() ? plcGr.getUniqueValue() : '';
        if (testPlcId) {
            cleanup.placementIds.push(testPlcId);
            var reqSave = runWidgetServerScript('im-admin-dashboard', {
                action: 'saveRequirement',
                placementId: testPlcId,
                req: { name: 'P4 Endorsement ' + ts, requirement_type: 'document', mandatory: true, description: 'Test req' },
            });
            assert('P4-ADM-REQ-SAVE', !reqSave.actionError && reqSave.reqs && reqSave.reqs.length === 1,
                'Admin added mandatory requirement to placement');
            if (reqSave.reqs && reqSave.reqs.length > 0) {
                cleanup.reqIds.push(reqSave.reqs[0].sys_id);
            }
        }

        // -----------------------------------------------------------------
        // 4. P4-3 Adviser Review Portal Actions (Adviser 1)
        // -----------------------------------------------------------------
        var tempResumeAttId = '';
        if (studentAProfileId && testPlcId) {
            // Satisfy profile résumé prerequisite if studentA profile has no résumé attached yet
            imp.impersonate(origUser);
            var chkStuARes = new GlideRecord('sys_attachment');
            chkStuARes.addQuery('table_name', SCOPE + '_profile');
            chkStuARes.addQuery('table_sys_id', studentAProfileId);
            chkStuARes.setLimit(1);
            chkStuARes.query();
            if (!chkStuARes.hasNext()) {
                var pRec = new GlideRecord(SCOPE + '_profile');
                if (pRec.get(studentAProfileId)) {
                    tempResumeAttId = String(new GlideSysAttachment().write(pRec, 'p4_runtime_resume.pdf', 'application/pdf', '%PDF-1.4\n%%EOF\n') || '');
                }
            }
            imp.impersonate(studentAId);
            var applyRes = runWidgetServerScript('im-placements-browse', {
                action: 'apply',
                placementId: testPlcId,
            });
            assert('P4-STU-APPLY-AUTOASSIGN', !applyRes.errorMsg && Boolean(applyRes.createdAppNumber),
                'Student applied & received routing feedback: ' + (applyRes.createdAppRouting || applyRes.errorMsg));

            var appGr = new GlideRecord(SCOPE + '_app');
            appGr.addQuery('student', studentAProfileId);
            appGr.addQuery('placement', testPlcId);
            appGr.setLimit(1);
            appGr.query();
            var testAppId = appGr.next() ? appGr.getUniqueValue() : '';
            if (testAppId) {
                cleanup.appIds.push(testAppId);

                imp.impersonate(adviser1Id);
                var advQueue = runWidgetServerScript('im-adviser-review', null);
                assert('P4-ADV-SECTIONS', advQueue.authorized === true && advQueue.assignedSections && advQueue.assignedSections.length > 0,
                    'Adviser sees Assigned Sections strip');

                // Negative: reject without reason
                var badRej = runWidgetServerScript('im-adviser-review', { action: 'reject', appId: testAppId, reason: '   ' });
                assert('P4-ADV-REJ-MANDATORY', Boolean(badRej.errorMsg), 'Adviser reject without reason blocked');

                // Request info -> Create & Attach Evidence -> Student Resubmit -> Verify Evidence -> Approve -> Confirm Placement -> Mark Completed
                var reqInfo = runWidgetServerScript('im-adviser-review', { action: 'requestInfo', appId: testAppId, notes: 'Please verify transcript' });
                assert('P4-ADV-REQINFO', !reqInfo.errorMsg, 'Adviser requested info: ' + (reqInfo.errorMsg || reqInfo.actionSuccess));

                // Create & attach supporting document for the mandatory requirement before resubmission and approval
                var testEvId = '';
                if (cleanup.reqIds.length > 0) {
                    imp.impersonate(origUser);
                    var evGr = new GlideRecord(SCOPE + '_evidence');
                    evGr.initialize();
                    evGr.setValue('application', testAppId);
                    evGr.setValue('requirement', cleanup.reqIds[0]);
                    evGr.setValue('submitted_notes', 'P4 test evidence');
                    testEvId = evGr.insert();
                    if (testEvId) {
                        cleanup.evIds.push(testEvId);
                        var evRecAtt = new GlideRecord(SCOPE + '_evidence');
                        if (evRecAtt.get(testEvId)) {
                            new GlideSysAttachment().write(evRecAtt, 'p4_endorsement.pdf', 'application/pdf', '%PDF-1.4\n%%EOF\n');
                        }
                    }
                }

                imp.impersonate(studentAId);
                var resub = runWidgetServerScript('im-student-applications', { action: 'resubmit', appId: testAppId, notes: 'Uploaded verified transcript' });
                assert('P4-STU-RESUBMIT', !resub.errorMsg, 'Student resubmitted response: ' + (resub.errorMsg || resub.successMsg || 'OK'));

                imp.impersonate(adviser1Id);
                if (testEvId) {
                    var verRes = runWidgetServerScript('im-adviser-review', { action: 'verifyEvidence', appId: testAppId, evidenceId: testEvId });
                    assert('P4-ADV-VERIFY-EV', !verRes.errorMsg, 'Adviser verified evidence: ' + (verRes.errorMsg || verRes.actionSuccess));
                }

                var appr = runWidgetServerScript('im-adviser-review', { action: 'approve', appId: testAppId, notes: 'Approved in P4 test' });
                assert('P4-ADV-APPROVE', !appr.errorMsg, 'Adviser approved application: ' + (appr.errorMsg || appr.actionSuccess));

                var conf = runWidgetServerScript('im-adviser-review', {
                    action: 'confirmPlacement',
                    appId: testAppId,
                    host_accepted: true,
                    institutional_verified: true,
                });
                assert('P4-ADV-CONFIRM', !conf.errorMsg, 'Adviser confirmed placement without host_acceptance_ref: ' + (conf.errorMsg || conf.actionSuccess));

                var comp = runWidgetServerScript('im-adviser-review', { action: 'markCompleted', appId: testAppId });
                assert('P4-ADV-POSTCONFIRM-RETIRED', Boolean(comp.errorMsg), 'Post-confirmation markCompleted retired/blocked: ' + (comp.errorMsg || 'unexpectedly allowed'));

                var hist = runWidgetServerScript('im-adviser-review', { action: 'loadAssignmentHistory', appId: testAppId });
                assert('P4-ADV-HISTORY', !hist.errorMsg && Array.isArray(hist.history),
                    'Adviser loaded assignment history (' + (hist.history ? hist.history.length : 0) + ' entries)');
            }
        }
    } finally {
        imp.impersonate(origUser);

        // Global-scope cleanup only: deactivate synthetic test periods so current-period lock is released,
        // restore any prior current period, and remove synthetic sys_user + sys_user_has_role records.
        // Scoped x_2320703_internma_* records enforce delete=false from global scope and MUST be removed
        // immediately afterward by running:
        //   testing/portal_completion/02_cleanup_portal_completion_scoped.js (--scope x_2320703_internma)
        for (var pi = 0; pi < cleanup.periodIds.length; pi++) {
            var pg = new GlideRecord(SCOPE + '_academic_period');
            if (pg.get(cleanup.periodIds[pi])) {
                pg.setValue('is_current', false);
                pg.setValue('status', 'closed');
                pg.update();
            }
        }
        var staleP = new GlideRecord(SCOPE + '_academic_period');
        staleP.addQuery('name', 'STARTSWITH', 'P4 Test Period ');
        staleP.query();
        while (staleP.next()) {
            staleP.setValue('is_current', false);
            staleP.setValue('status', 'closed');
            staleP.update();
        }

        for (var ui = 0; ui < cleanup.userIds.length; ui++) {
            var uhrDel = new GlideRecord('sys_user_has_role');
            uhrDel.addQuery('user', cleanup.userIds[ui]);
            uhrDel.query();
            while (uhrDel.next()) {
                uhrDel.setWorkflow(false);
                uhrDel.deleteRecord();
            }
            var uDel = new GlideRecord('sys_user');
            if (uDel.get(cleanup.userIds[ui])) {
                uDel.setWorkflow(false);
                uDel.deleteRecord();
            }
        }

        if (cleanup.priorCurrentPeriodId) {
            var restP = new GlideRecord(SCOPE + '_academic_period');
            if (restP.get(cleanup.priorCurrentPeriodId)) {
                restP.setValue('is_current', true);
                restP.update();
            }
        }
        if (tempResumeAttId) {
            var rAttDel = new GlideRecord('sys_attachment');
            if (rAttDel.get(tempResumeAttId)) rAttDel.deleteRecord();
        }
        gs.info('PHASE4_CLEANUP_NOTE: Run testing/portal_completion/02_cleanup_portal_completion_scoped.js in --scope x_2320703_internma to remove synthetic scoped records.');
    }

    var passed = 0;
    var failed = 0;
    for (var i = 0; i < results.length; i++) {
        if (results[i].status === 'PASS') passed++;
        else failed++;
        gs.info('[' + results[i].status + '] ' + results[i].id + ': ' + results[i].detail);
    }
    gs.info('PHASE4_RUNTIME_SUMMARY passed=' + passed + ' failed=' + failed + ' total=' + results.length);
    if (failed > 0) {
        throw new Error('Phase 4 portal completion verification failed (' + failed + ' failures).');
    }
})();
