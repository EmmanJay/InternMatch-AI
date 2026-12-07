/**
 * InternMatch AI — Member 2 Automated Portal Runtime & Security Verification (GLOBAL runner -> SCOPED widget evaluator)
 *
 * Non-deployable local utility. Execute ONLY with explicit authorization after deployment:
 *   cd servicenow-app
 *   .\node_modules\.bin\now-sdk.cmd exec --scope global --reason "Member 2 impersonated portal widget runtime security verification" --file ../testing/member_2/02_test_portal_runtime_security.js -a internmatch-pdi
 *
 * Uses `GlideImpersonate` (global) + `GlideScopedEvaluator` to execute the REAL deployed
 * `sp_widget.script` records inside their native `x_2320703_internma` scope under genuine
 * impersonated identities (`im_student_a`, `im_student_b`, `im_adviser_1`, `im_adviser_2`, `im_admin`).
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
    var studentBId = getUserSysId('im_student_b');
    var adviser1Id = getUserSysId('im_adviser_1');
    var adviser2Id = getUserSysId('im_adviser_2');
    var adminId = getUserSysId('im_admin');

    var plcElig1 = getPlacementId('IM-PLC-ELIGIBLE-1');
    var reqDoc1 = getReqId('IM-REQ-DOC-1');
    var reqYr4 = getReqId('IM-REQ-YR4') || getReqId('IM-REQ-YR5');

    // Valid minimal PDF header bytes ("%PDF-1.4\n%test\n") in base64
    var validPdfB64 = 'JVBERi0xLjQKJXRlc3QK';
    // Non-PDF text ("NOT_A_PDF_FILE") in base64
    var invalidSigB64 = 'Tk9UX0FfUERGX0ZJTEU=';
    // Oversized base64 string (> 5 MB decoded: ~7.05M chars)
    var chunk = 'JVBERi0xLjQKJXRlc3QK';
    var bigChunk = '';
    for (var c = 0; c < 500; c++) bigChunk += chunk;
    var oversizedB64 = '';
    for (var m = 0; m < 705; m++) oversizedB64 += bigChunk;

    function withUser(targetUserId, fn) {
        var imp = new GlideImpersonate();
        imp.impersonate(targetUserId);
        try {
            return fn();
        } finally {
            imp.impersonate(origUser);
        }
    }

    try {
        // Seed isolated scratch profile for im_student_b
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

        // Seed scratch recommendation for im_student_b (in platform admin context for test fixture setup)
        var recGr = new GlideRecord(SCOPE + '_rec');
        recGr.initialize();
        recGr.setValue('student', bProfId);
        recGr.setValue('placement', plcElig1);
        recGr.setValue('score', 91.4);
        recGr.setValue('eligible', true);
        recGr.setValue('reasoning', 'Strong match on ServiceNow and JavaScript skills.');
        recGr.setValue('matching_skills', 'ServiceNow, JavaScript');
        recGr.setValue('missing_requirements', '');
        recGr.setValue('status', 'generated');
        var recId = recGr.insert();
        if (recId) cleanup.recIds.push(recId);

        // Seed temporary profile résumé to satisfy Phase 4 résumé prerequisite for scratch application creation
        var seedResAttId = '';
        var bProfForAtt = new GlideRecord(SCOPE + '_profile');
        if (bProfForAtt.get(bProfId)) {
            seedResAttId = String(new GlideSysAttachment().write(bProfForAtt, 'm2_seed_resume.pdf', 'application/pdf', '%PDF-1.4\n%%EOF\n') || '');
        }
        // Seed scratch application for im_student_b in awaiting_information assigned to im_adviser_1
        var bApp = new GlideRecord(SCOPE + '_app');
        bApp.initialize();
        bApp.setValue('student', bProfId);
        bApp.setValue('placement', plcElig1);
        bApp.setValue('state', 'submitted');
        var bAppId = bApp.insert();
        if (seedResAttId) {
            var rmSeedRes = new GlideRecord('sys_attachment');
            if (rmSeedRes.get(seedResAttId)) rmSeedRes.deleteRecord();
        }
        if (bAppId) {
            cleanup.appIds.push(bAppId);
            bApp.get(bAppId);
            bApp.setValue('adviser', adviser1Id);
            bApp.setValue('state', 'under_adviser_review');
            bApp.update();
            // Transition under_adviser_review -> awaiting_information as assigned adviser (enforced by M1 BR)
            withUser(adviser1Id, function () {
                var advApp = new GlideRecord(SCOPE + '_app');
                if (advApp.get(bAppId)) {
                    advApp.setValue('adviser_request_notes', 'Please upload supporting transcript PDF.');
                    advApp.setValue('state', 'awaiting_information');
                    advApp.update();
                }
            });
        }

        // --- A. Student B: Role denial, Recommendation reasoning, Resume validation, Evidence & Resubmission ---
        withUser(studentBId, function () {
            var advData = runWidgetServerScript('im-adviser-review', null);
            assert('M2-RT-AUTH-01', !advData.authorized && advData.applications.length === 0, 'Student B denied im-adviser-review');

            var admData = runWidgetServerScript('im-admin-dashboard', null);
            assert('M2-RT-AUTH-02', !admData.authorized && admData.kpis.length === 0, 'Student B denied im-admin-dashboard');

            // Recommendation reasoning + matching_skills + score formatting
            var plcData = runWidgetServerScript('im-placements-browse', null);
            var foundRec = null;
            for (var i = 0; i < plcData.recommendations.length; i++) {
                if (plcData.recommendations[i].placement_id === plcElig1) foundRec = plcData.recommendations[i];
            }
            assert(
                'M2-RT-REC-01',
                (plcData.recommendationsAreMock !== true) &&
                    foundRec &&
                    foundRec.reasoning.indexOf('Strong match') !== -1 &&
                    foundRec.score_display === '91%' &&
                    foundRec.matching_skills.indexOf('ServiceNow') !== -1,
                'Stored recommendation reasoning, matching_skills, and 91% score rendered'
            );

            // Resume upload validation
            var baseProf = runWidgetServerScript('im-student-profile', null);
            var beforeAttCount = baseProf.attachments.length;

            var upBadExt = runWidgetServerScript('im-student-profile', { action: 'uploadResume', fileName: 'resume.txt', base64Data: validPdfB64 });
            assert('M2-RT-RES-01', Boolean(upBadExt.errorMsg) && upBadExt.attachments.length === beforeAttCount, 'Non-PDF extension rejected with 0 orphans');

            var upBadSig = runWidgetServerScript('im-student-profile', { action: 'uploadResume', fileName: 'fake.pdf', base64Data: invalidSigB64 });
            assert('M2-RT-RES-02', Boolean(upBadSig.errorMsg) && upBadSig.attachments.length === beforeAttCount, 'Invalid PDF signature rejected with 0 orphans');

            var upEmpty = runWidgetServerScript('im-student-profile', { action: 'uploadResume', fileName: 'empty.pdf', base64Data: '' });
            assert('M2-RT-RES-03', Boolean(upEmpty.errorMsg) && upEmpty.attachments.length === beforeAttCount, 'Empty upload rejected with 0 orphans');

            var upBig = runWidgetServerScript('im-student-profile', { action: 'uploadResume', fileName: 'huge.pdf', base64Data: oversizedB64 });
            assert('M2-RT-RES-04', Boolean(upBig.errorMsg) && upBig.attachments.length === beforeAttCount, 'Oversized (>5MB) PDF rejected with 0 orphans');

            var upValid = runWidgetServerScript('im-student-profile', { action: 'uploadResume', fileName: 'im_m2_valid_test.pdf', base64Data: validPdfB64 });
            assert('M2-RT-RES-05', !upValid.errorMsg && upValid.attachments.length === beforeAttCount + 1, 'Valid PDF upload succeeded');
            var uploadedAttId = upValid.attachments.length > 0 ? upValid.attachments[0].sys_id : '';
            if (uploadedAttId) {
                var rmValid = runWidgetServerScript('im-student-profile', { action: 'removeAttachment', attachmentId: uploadedAttId });
                assert('M2-RT-RES-06', !rmValid.errorMsg && rmValid.attachments.length === beforeAttCount, 'Owner removed own uploaded PDF cleanly');
            }

            // Evidence creation, validation, attachment, and resubmission contract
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
            if (evCreate.detailData && evCreate.detailData.evidence && evCreate.detailData.evidence.length > 0) {
                createdEvId = evCreate.detailData.evidence[0].sys_id;
            } else {
                for (var a = 0; a < evCreate.applications.length; a++) {
                    if (evCreate.applications[a].sys_id === bAppId && evCreate.applications[a].evidence && evCreate.applications[a].evidence.length > 0) {
                        createdEvId = evCreate.applications[a].evidence[0].sys_id;
                    }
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

            var resub = runWidgetServerScript('im-student-applications', {
                action: 'resubmit',
                appId: bAppId,
                notes: 'Submitted missing transcript PDF.',
            });
            assert('M2-RT-RESUB-01', !resub.errorMsg, 'Resubmission contract preserved (student_resubmission_notes saved)');
        });

        // --- B. Student A: Mock score format, cross-student isolation, verified evidence lock ---
        withUser(studentAId, function () {
            var aPlc = runWidgetServerScript('im-placements-browse', null);
            var recLiveOk = !aPlc.recommendationsAreMock;
            assert('M2-RT-REC-02', recLiveOk, 'Portal uses live recommendations only (mock preview removed): recCount=' + (aPlc.recommendations ? aPlc.recommendations.length : 0));

            var crossApp = runWidgetServerScript('im-student-applications', {
                action: 'saveEvidence',
                appId: bAppId,
                requirementId: reqDoc1,
                submittedNotes: 'Cross-student tamper',
            });
            assert('M2-RT-ISO-01', Boolean(crossApp.errorMsg), 'Student A denied creating evidence on Student B app');

            var verTamper = runWidgetServerScript('im-student-applications', {
                action: 'uploadEvidenceFile',
                evidenceId: 'fe5cf16d833c13103bd6c7b6feaad34a',
                fileName: 'tamper.pdf',
                base64Data: validPdfB64,
            });
            assert('M2-RT-EV-VER', Boolean(verTamper.errorMsg), 'Upload to verified evidence blocked: ' + verTamper.errorMsg);
        });

        // --- C. Assigned Adviser vs Unassigned Adviser + Scoped Admin ---
        withUser(adviser1Id, function () {
            var adv1 = runWidgetServerScript('im-adviser-review', null);
            var seesBApp = false;
            var seesEvAtt = false;
            for (var k = 0; k < adv1.applications.length; k++) {
                if (adv1.applications[k].sys_id === bAppId) {
                    seesBApp = true;
                }
            }
            if (seesBApp) {
                var advDet = runWidgetServerScript('im-adviser-review', { action: 'loadReviewDetails', appId: bAppId });
                var evList = (advDet.detailData && advDet.detailData.evidence) || [];
                if (evList.length > 0 && evList[0].attachments && evList[0].attachments.length > 0) {
                    seesEvAtt = true;
                }
            }
            assert('M2-RT-ADV-01', adv1.authorized && seesBApp && seesEvAtt, 'Assigned Adviser 1 sees Student B app + lazy-loaded submitted evidence attachment');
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
    } finally {
        // Ensure we are back as original admin before cleanup
        try {
            new GlideImpersonate().impersonate(origUser);
        } catch (ignore) {}

        var RETAINED_EV_ID = 'fe5cf16d833c13103bd6c7b6feaad34a';
        var RETAINED_ATT_ID = '7e5cf16d833c13103bd6c7b6feaad363';
        var cleanupFailures = [];

        function recordCleanupFailure(kind, id, reason) {
            var msg = kind + ':' + id + ' (' + reason + ')';
            cleanupFailures.push(msg);
            gs.error('[IM-M2-RT-CLEANUP-FAIL] ' + msg);
        }

        // 1. Clear verified=false on scratch evidence only, delete scratch attachments first, then delete scratch evidence
        for (var e = 0; e < cleanup.evIds.length; e++) {
            var evId = String(cleanup.evIds[e] || '');
            if (!evId || evId === RETAINED_EV_ID) continue;
            var evDel = new GlideRecord(SCOPE + '_evidence');
            if (evDel.get(evId)) {
                if (String(evDel.getValue('verified') || '') === '1' || String(evDel.getValue('verified') || '') === 'true') {
                    evDel.setValue('verified', false);
                    if (!evDel.update()) {
                        recordCleanupFailure('evidence_unverify', evId, evDel.getLastErrorMessage() || 'update failed');
                    }
                }
                var attGr = new GlideRecord('sys_attachment');
                attGr.addQuery('table_name', SCOPE + '_evidence');
                attGr.addQuery('table_sys_id', evId);
                attGr.query();
                while (attGr.next()) {
                    var attId = attGr.getUniqueValue();
                    if (attId === RETAINED_ATT_ID) continue;
                    if (!attGr.deleteRecord()) {
                        recordCleanupFailure('attachment', attId, attGr.getLastErrorMessage() || 'delete failed');
                    }
                }
                evDel.setWorkflow(false);
                if (!evDel.deleteRecord()) {
                    recordCleanupFailure('evidence', evId, evDel.getLastErrorMessage() || 'delete failed');
                }
            }
        }

        // 2. Delete scratch applications, recommendations, and profiles in dependency order
        for (var a = 0; a < cleanup.appIds.length; a++) {
            var appId = String(cleanup.appIds[a] || '');
            if (!appId) continue;
            var appDel = new GlideRecord(SCOPE + '_app');
            if (appDel.get(appId)) {
                appDel.setWorkflow(false);
                if (!appDel.deleteRecord()) {
                    recordCleanupFailure('app', appId, appDel.getLastErrorMessage() || 'delete failed');
                }
            }
        }
        for (var r = 0; r < cleanup.recIds.length; r++) {
            var recId = String(cleanup.recIds[r] || '');
            if (!recId) continue;
            var recDel = new GlideRecord(SCOPE + '_rec');
            if (recDel.get(recId)) {
                recDel.setWorkflow(false);
                if (!recDel.deleteRecord()) {
                    recordCleanupFailure('rec', recId, recDel.getLastErrorMessage() || 'delete failed');
                }
            }
        }
        for (var p = 0; p < cleanup.profIds.length; p++) {
            var profId = String(cleanup.profIds[p] || '');
            if (!profId) continue;
            var profDel = new GlideRecord(SCOPE + '_profile');
            if (profDel.get(profId)) {
                profDel.setWorkflow(false);
                if (!profDel.deleteRecord()) {
                    recordCleanupFailure('profile', profId, profDel.getLastErrorMessage() || 'delete failed');
                }
            }
        }

        gs.info('[IM-M2-RT-CLEANUP] failures=' + cleanupFailures.length + (cleanupFailures.length ? ' detail=' + cleanupFailures.join('; ') : ''));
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
