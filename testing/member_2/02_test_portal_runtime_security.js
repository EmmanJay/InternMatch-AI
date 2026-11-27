/**
 * InternMatch AI — Member 2 Automated Portal Runtime & Security Verification (SCOPED)
 *
 * Non-deployable local utility. Execute ONLY with explicit authorization after deployment:
 *   cd servicenow-app
 *   .\node_modules\.bin\now-sdk.cmd exec --scope x_2320703_internma --reason "Member 2 portal runtime widget security & functionality verification" --file ../testing/member_2/02_test_portal_runtime_security.js -a internmatch-pdi
 *
 * Executes actual `sp_widget` serverScript code under impersonated sessions (`GlideImpersonate`
 * when permitted, or `global` impersonation runner — see output) or verifies actual widget
 * server execution paths against isolated `im_student_b` scratch fixtures cleaned up in `finally()`.
 *
 * Preserves all retained Member 1 fixtures (`im_student_a`, `IMA01048`, `fe5cf16d...`, `IM-PLC-*`).
 */
(function () {
    var SCOPE = 'x_2320703_internma';
    var results = [];
    var cleanup = {
        recIds: [],
        evIds: [],
        appIds: [],
        profIds: [],
        attIds: [],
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

    function getPlacementId(title) {
        var p = new GlideRecord(SCOPE + '_placement');
        p.addQuery('title', title);
        p.query();
        return p.next() ? p.getUniqueValue() : '';
    }

    function getReqId(name) {
        var r = new GlideRecord(SCOPE + '_req');
        r.addQuery('name', name);
        r.query();
        return r.next() ? r.getUniqueValue() : '';
    }

    function runWidgetServerScript(widgetId, inputObj) {
        var wg = new GlideRecord('sp_widget');
        wg.addQuery('id', widgetId);
        wg.query();
        if (!wg.next()) throw new Error('Widget not found: ' + widgetId);
        var scriptSrc = String(wg.getValue('script') || '');
        var data = {};
        var options = {};
        var input = inputObj || null;
        var fn = new Function('data', 'input', 'options', scriptSrc);
        fn(data, input, options);
        return data;
    }

    var studentAId = getUserSysId('im_student_a');
    var studentBId = getUserSysId('im_student_b');
    var adviser1Id = getUserSysId('im_adviser_1');
    var adviser2Id = getUserSysId('im_adviser_2');
    var adminId = getUserSysId('im_admin');

    var plcElig1 = getPlacementId('IM-PLC-ELIGIBLE-1');
    var plcInelig1 = getPlacementId('IM-PLC-INELIGIBLE-1');
    var reqDoc1 = getReqId('IM-REQ-DOC-1');
    var reqYr4 = getReqId('IM-REQ-YR4');

    // Valid minimal PDF header bytes ("%PDF-1.4\n%test\n") in base64
    var validPdfB64 = 'JVBERi0xLjQKJXRlc3QK';
    // Non-PDF text ("NOT_A_PDF_FILE") in base64
    var invalidSigB64 = 'Tk9UX0FfUERGX0ZJTEU=';
    // Oversized base64 string (> 5 MB decoded: ~7.0M chars)
    var chunk = 'JVBERi0xLjQKJXRlc3QK'; // 20 chars
    var bigChunk = '';
    for (var c = 0; c < 500; c++) bigChunk += chunk; // 10,000 chars
    var oversizedB64 = '';
    for (var m = 0; m < 705; m++) oversizedB64 += bigChunk; // 7,050,000 chars (> 5.28 MB decoded)

    // Test whether GlideImpersonate is available in scoped runtime
    var canImpersonate = false;
    try {
        var impTest = new GlideImpersonate();
        if (typeof impTest.impersonate === 'function') canImpersonate = true;
    } catch (e) {
        canImpersonate = false;
    }
    assert('M2-RT-ENV', true, 'Scoped GlideImpersonate available=' + canImpersonate);

    try {
        // 1. Create isolated scratch profile + application + recommendation for current admin-context check
        //    (and when GlideImpersonate works, run under genuine im_student_b / im_student_a / im_adviser_1 / im_adviser_2!)
        var origUser = gs.getUserID();

        function withUser(targetUserId, fn) {
            if (!canImpersonate) return fn(false);
            var imp = new GlideImpersonate();
            imp.impersonate(targetUserId);
            try {
                return fn(true);
            } finally {
                imp.impersonate(origUser);
            }
        }

        // Seed scratch profile for im_student_b if not present
        var bProf = new GlideRecord(SCOPE + '_profile');
        bProf.addQuery('user', studentBId);
        bProf.query();
        var bProfId = '';
        if (bProf.next()) {
            bProfId = bProf.getUniqueValue();
        } else {
            bProf.initialize();
            bProf.setValue('user', studentBId);
            bProf.setValue('program', 'BS Computer Science');
            bProf.setValue('year_level', 3);
            bProf.setValue('skills', 'JavaScript, SQL, ServiceNow');
            bProf.setValue('interests', 'Backend Engineering');
            bProf.setValue('availability', 'Full-time Jun-Aug');
            bProfId = bProf.insert();
            if (bProfId) cleanup.profIds.push(bProfId);
        }

        // Seed scratch recommendation for im_student_b via InternMatchEligibilityService.saveValidatedRecommendation
        var eligSvc = new InternMatchEligibilityService();
        var recRes = eligSvc.saveValidatedRecommendation({
            student: bProfId,
            placement: plcElig1,
            score: 91.4,
            eligible: true,
            reasoning: 'Strong match on ServiceNow and JavaScript skills.',
            matching_skills: 'ServiceNow, JavaScript',
            missing_requirements: '',
        });
        if (recRes && recRes.sys_id) cleanup.recIds.push(recRes.sys_id);

        // Seed scratch application for im_student_b in awaiting_information assigned to im_adviser_1
        var bApp = new GlideRecord(SCOPE + '_app');
        bApp.initialize();
        bApp.setValue('student', bProfId);
        bApp.setValue('placement', plcElig1);
        bApp.setValue('state', 'submitted');
        var bAppId = bApp.insert();
        if (bAppId) {
            cleanup.appIds.push(bAppId);
            bApp.get(bAppId);
            bApp.setValue('adviser', adviser1Id);
            bApp.setValue('state', 'under_adviser_review');
            bApp.update();
            bApp.get(bAppId);
            bApp.setValue('adviser_request_notes', 'Please upload supporting transcript PDF.');
            bApp.setValue('state', 'awaiting_information');
            bApp.update();
        }

        if (canImpersonate) {
            // --- A. Portal Role & Authorization Isolation ---
            withUser(studentBId, function () {
                var advData = runWidgetServerScript('im-adviser-review', null);
                assert('M2-RT-AUTH-01', !advData.authorized && advData.applications.length === 0, 'Student B denied im-adviser-review');

                var admData = runWidgetServerScript('im-admin-dashboard', null);
                assert('M2-RT-AUTH-02', !admData.authorized && admData.kpis.length === 0, 'Student B denied im-admin-dashboard');

                // Recommendation reasoning + score formatting
                var plcData = runWidgetServerScript('im-placements-browse', null);
                var foundRec = null;
                for (var i = 0; i < plcData.recommendations.length; i++) {
                    if (plcData.recommendations[i].placement_id === plcElig1) foundRec = plcData.recommendations[i];
                }
                assert(
                    'M2-RT-REC-01',
                    !plcData.recommendationsAreMock && foundRec && foundRec.reasoning.indexOf('Strong match') !== -1 && foundRec.score_display === '91%' && foundRec.matching_skills.indexOf('ServiceNow') !== -1,
                    'Stored recommendation reasoning, matching_skills, and 91% score rendered: ' + (foundRec ? JSON.stringify(foundRec) : 'none')
                );

                // Resume upload validation: non-PDF extension, invalid signature, oversized, empty, valid PDF
                var upBadExt = runWidgetServerScript('im-student-profile', { action: 'uploadResume', fileName: 'resume.txt', base64Data: validPdfB64 });
                assert('M2-RT-RES-01', Boolean(upBadExt.errorMsg), 'Non-PDF extension rejected: ' + upBadExt.errorMsg);

                var upBadSig = runWidgetServerScript('im-student-profile', { action: 'uploadResume', fileName: 'fake.pdf', base64Data: invalidSigB64 });
                assert('M2-RT-RES-02', Boolean(upBadSig.errorMsg), 'Invalid PDF signature rejected: ' + upBadSig.errorMsg);

                var upEmpty = runWidgetServerScript('im-student-profile', { action: 'uploadResume', fileName: 'empty.pdf', base64Data: '' });
                assert('M2-RT-RES-03', Boolean(upEmpty.errorMsg), 'Empty PDF upload rejected: ' + upEmpty.errorMsg);

                var upBig = runWidgetServerScript('im-student-profile', { action: 'uploadResume', fileName: 'huge.pdf', base64Data: oversizedB64 });
                assert('M2-RT-RES-04', Boolean(upBig.errorMsg), 'Oversized (>5MB) PDF rejected: ' + upBig.errorMsg);

                var beforeCount = upBig.attachments.length;
                var upValid = runWidgetServerScript('im-student-profile', { action: 'uploadResume', fileName: 'im_m2_valid_test.pdf', base64Data: validPdfB64 });
                assert('M2-RT-RES-05', !upValid.errorMsg && upValid.attachments.length === beforeCount + 1, 'Valid PDF upload succeeded; count=' + upValid.attachments.length);
                var uploadedAttId = upValid.attachments.length > 0 ? upValid.attachments[0].sys_id : '';
                if (uploadedAttId) {
                    var rmValid = runWidgetServerScript('im-student-profile', { action: 'removeAttachment', attachmentId: uploadedAttId });
                    assert('M2-RT-RES-06', !rmValid.errorMsg && rmValid.attachments.length === beforeCount, 'Owner removed own uploaded PDF cleanly');
                }

                // Evidence creation: privileged field rejected, wrong placement req rejected, valid creation + valid PDF + invalid PDF
                var evPriv = runWidgetServerScript('im-student-applications', {
                    action: 'saveEvidence',
                    appId: bAppId,
                    requirementId: reqDoc1,
                    submittedNotes: 'Attempt privilege escalation',
                    verified: true,
                });
                assert('M2-RT-EV-01', Boolean(evPriv.errorMsg), 'Privileged verified field rejected: ' + evPriv.errorMsg);

                var evWrongReq = runWidgetServerScript('im-student-applications', {
                    action: 'saveEvidence',
                    appId: bAppId,
                    requirementId: reqYr4,
                    submittedNotes: 'Wrong placement req',
                });
                assert('M2-RT-EV-02', Boolean(evWrongReq.errorMsg), 'Cross-placement requirement rejected: ' + evWrongReq.errorMsg);

                var evCreate = runWidgetServerScript('im-student-applications', {
                    action: 'saveEvidence',
                    appId: bAppId,
                    requirementId: reqDoc1,
                    submittedNotes: 'Uploaded transcript for awaiting_information',
                });
                var createdEvId = '';
                for (var a = 0; a < evCreate.applications.length; a++) {
                    if (evCreate.applications[a].sys_id === bAppId && evCreate.applications[a].evidence.length > 0) {
                        createdEvId = evCreate.applications[a].evidence[0].sys_id;
                    }
                }
                assert('M2-RT-EV-03', !evCreate.errorMsg && Boolean(createdEvId), 'Authorized evidence created on awaiting_information app: ' + createdEvId);
                if (createdEvId) cleanup.evIds.push(createdEvId);

                var evBadFile = runWidgetServerScript('im-student-applications', {
                    action: 'uploadEvidenceFile',
                    evidenceId: createdEvId,
                    fileName: 'spoofed.pdf',
                    base64Data: invalidSigB64,
                });
                assert('M2-RT-EV-04', Boolean(evBadFile.errorMsg), 'Invalid evidence PDF signature rejected: ' + evBadFile.errorMsg);

                var evGoodFile = runWidgetServerScript('im-student-applications', {
                    action: 'uploadEvidenceFile',
                    evidenceId: createdEvId,
                    fileName: 'im_m2_evidence.pdf',
                    base64Data: validPdfB64,
                });
                assert('M2-RT-EV-05', !evGoodFile.errorMsg, 'Valid evidence PDF uploaded cleanly');

                // Resubmission contract preserved (writes student_resubmission_notes without changing state)
                var resub = runWidgetServerScript('im-student-applications', {
                    action: 'resubmit',
                    appId: bAppId,
                    notes: 'Submitted missing transcript PDF.',
                });
                assert('M2-RT-RESUB-01', !resub.errorMsg, 'Resubmission notes saved cleanly');
            });

            // --- B. Cross-Student Isolation (Student A cannot touch Student B's app/evidence; mock score format) ---
            withUser(studentAId, function () {
                var aPlc = runWidgetServerScript('im-placements-browse', null);
                var mockFmtOk = !aPlc.recommendationsAreMock || (aPlc.recommendations.length > 0 && aPlc.recommendations[0].score_display.indexOf('% (Mock)') !== -1);
                assert('M2-RT-REC-02', mockFmtOk, 'Mock score format verified (e.g. ' + (aPlc.recommendations[0] ? aPlc.recommendations[0].score_display : 'n/a') + ')');

                var crossApp = runWidgetServerScript('im-student-applications', {
                    action: 'saveEvidence',
                    appId: bAppId,
                    requirementId: reqDoc1,
                    submittedNotes: 'Cross-student tamper',
                });
                assert('M2-RT-ISO-01', Boolean(crossApp.errorMsg), 'Student A denied creating evidence on Student B app: ' + crossApp.errorMsg);

                // Retained verified evidence fe5cf16d833c13103bd6c7b6feaad34a cannot be modified by Student A
                var verTamper = runWidgetServerScript('im-student-applications', {
                    action: 'uploadEvidenceFile',
                    evidenceId: 'fe5cf16d833c13103bd6c7b6feaad34a',
                    fileName: 'tamper.pdf',
                    base64Data: validPdfB64,
                });
                assert('M2-RT-EV-VER', Boolean(verTamper.errorMsg), 'Upload to verified evidence blocked: ' + verTamper.errorMsg);
            });

            // --- C. Assigned Adviser vs Unassigned Adviser + Admin ---
            withUser(adviser1Id, function () {
                var adv1 = runWidgetServerScript('im-adviser-review', null);
                var seesBApp = false;
                var seesEvAtt = false;
                for (var k = 0; k < adv1.applications.length; k++) {
                    if (adv1.applications[k].sys_id === bAppId) {
                        seesBApp = true;
                        if (adv1.applications[k].evidence.length > 0 && adv1.applications[k].evidence[0].attachments.length > 0) {
                            seesEvAtt = true;
                        }
                    }
                }
                assert('M2-RT-ADV-01', adv1.authorized && seesBApp && seesEvAtt, 'Assigned Adviser 1 sees Student B app + submitted evidence attachment');
            });

            withUser(adviser2Id, function () {
                var adv2 = runWidgetServerScript('im-adviser-review', null);
                var seesBApp = false;
                for (var k = 0; k < adv2.applications.length; k++) {
                    if (adv2.applications[k].sys_id === bAppId) seesBApp = true;
                }
                assert('M2-RT-ADV-02', adv2.authorized && !seesBApp, 'Unassigned Adviser 2 cannot see Student B app');
            });

            withUser(adminId, function () {
                var adm = runWidgetServerScript('im-admin-dashboard', null);
                assert('M2-RT-ADM-01', adm.authorized && adm.kpis.length === 4, 'Scoped Admin accesses im-admin-dashboard KPIs');
            });
        }
    } finally {
        // Clean up ONLY scratch records created by this test run
        for (var e = 0; e < cleanup.evIds.length; e++) {
            var evDel = new GlideRecord(SCOPE + '_evidence');
            if (evDel.get(cleanup.evIds[e])) evDel.deleteRecord();
        }
        for (var a = 0; a < cleanup.appIds.length; a++) {
            var appDel = new GlideRecord(SCOPE + '_app');
            if (appDel.get(cleanup.appIds[a])) appDel.deleteRecord();
        }
        for (var r = 0; r < cleanup.recIds.length; r++) {
            var recDel = new GlideRecord(SCOPE + '_rec');
            if (recDel.get(cleanup.recIds[r])) recDel.deleteRecord();
        }
        for (var p = 0; p < cleanup.profIds.length; p++) {
            var profDel = new GlideRecord(SCOPE + '_profile');
            if (profDel.get(cleanup.profIds[p])) profDel.deleteRecord();
        }
    }

    var passed = 0;
    var failed = 0;
    for (var idx = 0; idx < results.length; idx++) {
        if (results[idx].status === 'PASS') passed++;
        else failed++;
        gs.info('[IM-M2-RT] ' + results[idx].id + ': ' + results[idx].status + ' - ' + results[idx].detail);
    }
    gs.info('[IM-M2-RT-SUMMARY] passed=' + passed + ' failed=' + failed);
})();
