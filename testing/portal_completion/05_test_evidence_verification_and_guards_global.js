/**
 * InternMatch AI — Phase 4 Manual Acceptance Corrections Verification (MAN-01..MAN-04) (GLOBAL)
 *
 * Non-deployable local verification utility.
 * Run AFTER deploying MAN-01..MAN-04 fixes:
 *   cd servicenow-app
 *   .\node_modules\.bin\now-sdk.cmd exec --scope global --reason "Verify MAN-01..MAN-04 evidence, verification reversal, and confirmation guards" --file ..\testing\portal_completion\05_test_evidence_verification_and_guards_global.js -a internmatch-pdi
 *
 * Mandatory companion scoped cleanup immediately afterward:
 *   .\node_modules\.bin\now-sdk.cmd exec --scope x_2320703_internma --reason "Clean up MAN-01..MAN-04 synthetic fixtures" --file ..\testing\portal_completion\02_cleanup_portal_completion_scoped.js -a internmatch-pdi
 */
(function () {
    var SCOPE = 'x_2320703_internma';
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

    var studentBId = getUserByUserName('im_student_b');
    var adviser1Id = getUserByUserName('im_adviser_1');
    var adviser2Id = getUserByUserName('im_adviser_2');
    var imAdminId = getUserByUserName('im_admin');

    var studentBProfileId = '';
    var createdStudentBProfile = false;
    var samplePdfB64 = GlideStringUtil.base64Encode('%PDF-1.4\n1 0 obj\n<<>>\nendobj\ntrailer\n<<>>\n%%EOF\n');

    try {
        if (!studentBId || !adviser1Id || !adviser2Id || !imAdminId) {
            throw new Error('Required retained synthetic users not found.');
        }

        // Verify MAN-01 client controller + minimal adviser UI (no cluttered requirement_type/Mandatory pills, unchecked confirm checkboxes)
        var stuWg = new GlideRecord('sp_widget');
        stuWg.addQuery('id', 'im-student-applications');
        stuWg.setLimit(1);
        stuWg.query();
        var stuClient = stuWg.next() ? String(stuWg.getValue('client_script') || '') : '';
        var stuHtml = String(stuWg.getValue('template') || '');
        assert(
            'MAN01-CLIENT-MAP-STATE',
            stuClient.indexOf('c.selectedFiles = {}') !== -1 &&
                stuClient.indexOf('clearSelectedFile(') !== -1 &&
                stuHtml.indexOf('!c.selectedFiles[ev.sys_id]') !== -1,
            'im-student-applications manages per-evidence file selection via c.selectedFiles[ev.sys_id]'
        );

        var advWg = new GlideRecord('sp_widget');
        advWg.addQuery('id', 'im-adviser-review');
        advWg.setLimit(1);
        advWg.query();
        var advClient = advWg.next() ? String(advWg.getValue('client_script') || '') : '';
        var advHtml = String(advWg.getValue('template') || '');
        assert(
            'UI-MINIMAL-EVIDENCE-AND-UNCHECKED-CONFIRM',
            advHtml.indexOf('ev.mandatory') === -1 &&
                advHtml.indexOf('{{::ev.requirement_type}}') === -1 &&
                advClient.indexOf('host_accepted: false') !== -1 &&
                advClient.indexOf('institutional_verified: false') !== -1,
            'Minimal evidence cards (no extra pills) and unchecked confirmation checkboxes verified'
        );

        // Ensure im_student_b has a profile for this isolated test
        var pGr = new GlideRecord(SCOPE + '_profile');
        pGr.addQuery('user', studentBId);
        pGr.setLimit(1);
        pGr.query();
        if (pGr.next()) {
            studentBProfileId = String(pGr.getUniqueValue());
        } else {
            var newP = new GlideRecord(SCOPE + '_profile');
            newP.initialize();
            newP.setValue('user', studentBId);
            newP.setValue('program', 'BS Computer Science');
            newP.setValue('year_level', 3);
            newP.setValue('skills', 'JavaScript, ServiceNow');
            newP.setValue('interests', 'Backend Engineering');
            newP.setValue('availability', 'Full-time');
            newP.setValue('consent_given', true);
            studentBProfileId = String(newP.insert() || '');
            createdStudentBProfile = Boolean(studentBProfileId);
        }

        // Create isolated `P4 Test Placement EV-*` with 1 mandatory `document` req + 1 mandatory `other` req
        var futureGdt = new GlideDateTime();
        futureGdt.addDaysUTC(60);
        var futureDeadline = String(futureGdt.getValue() || '').substring(0, 10);
        var plc = new GlideRecord(SCOPE + '_placement');
        plc.initialize();
        plc.setValue('title', 'P4 Test Placement EV ' + ts);
        plc.setValue('organization', 'P4 Test Org');
        plc.setValue('description', 'Isolated MAN-01..04 test placement');
        plc.setValue('skills_required', 'JavaScript, ServiceNow');
        plc.setValue('program_required', 'BS Computer Science');
        plc.setValue('min_year_level', 3);
        plc.setValue('location', 'Remote');
        plc.setValue('deadline', futureDeadline);
        plc.setValue('approval_status', 'approved');
        plc.setValue('active', true);
        plc.setValue('capacity', 5);
        var plcId = String(plc.insert() || '');

        var reqDoc = new GlideRecord(SCOPE + '_req');
        reqDoc.initialize();
        reqDoc.setValue('placement', plcId);
        reqDoc.setValue('name', 'P4-REQ-DOC-' + ts);
        reqDoc.setValue('requirement_type', 'document');
        reqDoc.setValue('mandatory', true);
        var reqDocId = String(reqDoc.insert() || '');

        var reqOther = new GlideRecord(SCOPE + '_req');
        reqOther.initialize();
        reqOther.setValue('placement', plcId);
        reqOther.setValue('name', 'P4-REQ-OTHER-' + ts);
        reqOther.setValue('requirement_type', 'other');
        reqOther.setValue('mandatory', true);
        var reqOtherId = String(reqOther.insert() || '');

        // Student B submits application & Admin assigns Adviser 1 -> under_adviser_review
        imp.impersonate(studentBId);
        var appGr = new GlideRecord(SCOPE + '_app');
        appGr.initialize();
        appGr.setValue('student', studentBProfileId);
        appGr.setValue('placement', plcId);
        appGr.setValue('state', 'submitted');
        var appId = String(appGr.insert() || '');

        // Create both evidence records while application is in `submitted` (editable)
        var evDocRes = runWidgetServerScript('im-student-applications', {
            action: 'saveEvidence',
            appId: appId,
            requirementId: reqDocId,
            submittedNotes: 'Document evidence record created without attachment yet'
        });
        var evOtherRes = runWidgetServerScript('im-student-applications', {
            action: 'saveEvidence',
            appId: appId,
            requirementId: reqOtherId,
            submittedNotes: 'Notes-only requirement fulfillment'
        });
        imp.impersonate(origUser);

        var evDocId = '';
        var evOtherId = '';
        var evLookup = new GlideRecord(SCOPE + '_evidence');
        evLookup.addQuery('application', appId);
        evLookup.query();
        while (evLookup.next()) {
            if (String(evLookup.getValue('requirement')) === reqDocId) evDocId = String(evLookup.getUniqueValue());
            if (String(evLookup.getValue('requirement')) === reqOtherId) evOtherId = String(evLookup.getUniqueValue());
        }
        assert(
            'MAN01-TWO-EVIDENCE-CREATED',
            !evDocRes.errorMsg && !evOtherRes.errorMsg && Boolean(evDocId) && Boolean(evOtherId),
            'evDocId=' + evDocId + ' evOtherId=' + evOtherId
        );

        // Assign Adviser 1 to move app -> under_adviser_review
        imp.impersonate(imAdminId);
        var appAssign = new GlideRecord(SCOPE + '_app');
        appAssign.get(appId);
        appAssign.setValue('adviser', adviser1Id);
        appAssign.setValue('state', 'under_adviser_review');
        appAssign.update();

        // MAN-02a: Adviser attempts to verify document-type evidence with 0 attachments -> BLOCKED
        imp.impersonate(adviser1Id);
        var badVerifyDoc = runWidgetServerScript('im-adviser-review', {
            action: 'verifyEvidence',
            appId: appId,
            evidenceId: evDocId
        });
        assert(
            'MAN02-DOC-NO-ATTACH-BLOCKED',
            Boolean(badVerifyDoc.errorMsg) && String(badVerifyDoc.errorMsg).toLowerCase().indexOf('attachment') !== -1,
            'error=' + (badVerifyDoc.errorMsg || 'none')
        );

        // MAN-02b: Adviser verifies notes-only (`other`) evidence with 0 attachments -> ALLOWED
        var okVerifyOther = runWidgetServerScript('im-adviser-review', {
            action: 'verifyEvidence',
            appId: appId,
            evidenceId: evOtherId
        });
        assert(
            'MAN02-NOTES-ONLY-ALLOWED',
            !okVerifyOther.errorMsg && Boolean(okVerifyOther.actionSuccess),
            'result=' + (okVerifyOther.actionSuccess || okVerifyOther.errorMsg)
        );

        // MAN-03a: Unauthorized unverify attempts (Student B and unassigned Adviser 2) -> BLOCKED
        imp.impersonate(studentBId);
        var stuUnverify = new GlideRecord(SCOPE + '_evidence');
        stuUnverify.get(evOtherId);
        stuUnverify.setValue('verified', false);
        var stuUnverifyOk = Boolean(stuUnverify.update());
        imp.impersonate(adviser2Id);
        var adv2Unverify = runWidgetServerScript('im-adviser-review', {
            action: 'unverifyEvidence',
            appId: appId,
            evidenceId: evOtherId
        });
        assert(
            'MAN03-UNAUTH-UNVERIFY-BLOCKED',
            !stuUnverifyOk && Boolean(adv2Unverify.errorMsg),
            'studentBlocked=' + (!stuUnverifyOk) + ' adv2Error=' + (adv2Unverify.errorMsg || 'none')
        );

        // MAN-03b: Assigned Adviser 1 reverses verification (`unverifyEvidence`) -> ALLOWED & AUDITABLE
        imp.impersonate(adviser1Id);
        var okUnverify = runWidgetServerScript('im-adviser-review', {
            action: 'unverifyEvidence',
            appId: appId,
            evidenceId: evOtherId,
            reason: 'Need updated document upload'
        });
        imp.impersonate(origUser);
        var evAfterUnv = new GlideRecord(SCOPE + '_evidence');
        evAfterUnv.get(evOtherId);
        var unvNotes = String(evAfterUnv.getValue('notes') || '');
        var isUnverified = String(evAfterUnv.getValue('verified')) === '0' || String(evAfterUnv.getValue('verified')) === 'false';
        assert(
            'MAN03-ADVISER-UNVERIFY-AUDITABLE',
            !okUnverify.errorMsg && isUnverified && unvNotes.indexOf('[Unverified by ') !== -1,
            'verified=' + evAfterUnv.getValue('verified') + ' notes=' + unvNotes
        );

        // Adviser attempts to approve while mandatory evidence is incomplete/unverified -> BLOCKED
        imp.impersonate(adviser1Id);
        var badApproveIncomplete = runWidgetServerScript('im-adviser-review', {
            action: 'approve',
            appId: appId,
            notes: 'Should be blocked while mandatory evidence is unverified'
        });
        assert(
            'APPROVE-BLOCKED-INCOMPLETE-EVIDENCE',
            Boolean(badApproveIncomplete.errorMsg) && String(badApproveIncomplete.errorMsg).toLowerCase().indexOf('mandatory') !== -1,
            'error=' + (badApproveIncomplete.errorMsg || 'none')
        );

        // Adviser requests info -> awaiting_information
        runWidgetServerScript('im-adviser-review', {
            action: 'requestInfo',
            appId: appId,
            notes: 'Please attach missing endorsement document and supporting note PDF'
        });

        // Student attempts to resubmit BEFORE uploading mandatory document attachment -> BLOCKED
        imp.impersonate(studentBId);
        var badResubNoDoc = runWidgetServerScript('im-student-applications', {
            action: 'resubmit',
            appId: appId,
            notes: 'Attempting resubmission without mandatory document'
        });
        assert(
            'RESUBMIT-BLOCKED-MISSING-MANDATORY-DOC',
            Boolean(badResubNoDoc.errorMsg) && String(badResubNoDoc.errorMsg).toLowerCase().indexOf('supporting document') !== -1,
            'error=' + (badResubNoDoc.errorMsg || 'none')
        );

        // MAN-01b: Student B uploads independent PDFs to BOTH evDocId and evOtherId
        var up1 = runWidgetServerScript('im-student-applications', {
            action: 'uploadEvidenceFile',
            evidenceId: evDocId,
            fileName: 'p4_endorsement.pdf',
            base64Data: samplePdfB64
        });
        var up2 = runWidgetServerScript('im-student-applications', {
            action: 'uploadEvidenceFile',
            evidenceId: evOtherId,
            fileName: 'p4_other_support.pdf',
            base64Data: samplePdfB64
        });
        assert(
            'MAN01-INDEPENDENT-UPLOADS-OK',
            !up1.errorMsg && !up2.errorMsg,
            'up1=' + (up1.successMsg || up1.errorMsg) + ' up2=' + (up2.successMsg || up2.errorMsg)
        );

        // Student resubmits now that mandatory document attachment exists -> SUCCEEDS
        var okResub = runWidgetServerScript('im-student-applications', {
            action: 'resubmit',
            appId: appId,
            notes: 'Uploaded both supporting documents'
        });
        assert('RESUBMIT-ALLOWED-WITH-MANDATORY-DOC', !okResub.errorMsg, 'resubmit=' + (okResub.errorMsg || 'OK'));

        // Adviser verifies both evidence records now that attachments exist
        imp.impersonate(adviser1Id);
        var verDocOk = runWidgetServerScript('im-adviser-review', {
            action: 'verifyEvidence',
            appId: appId,
            evidenceId: evDocId
        });
        var verOtherOk = runWidgetServerScript('im-adviser-review', {
            action: 'verifyEvidence',
            appId: appId,
            evidenceId: evOtherId
        });
        assert(
            'MAN02-DOC-WITH-ATTACH-VERIFIED',
            !verDocOk.errorMsg && !verOtherOk.errorMsg,
            'doc=' + (verDocOk.actionSuccess || verDocOk.errorMsg) + ' other=' + (verOtherOk.actionSuccess || verOtherOk.errorMsg)
        );

        // MAN-03c: Verified attachment protection remains intact (student cannot attach to verified evidence)
        imp.impersonate(studentBId);
        var upVerifiedBlocked = runWidgetServerScript('im-student-applications', {
            action: 'uploadEvidenceFile',
            evidenceId: evDocId,
            fileName: 'tamper.pdf',
            base64Data: samplePdfB64
        });
        assert(
            'MAN03-VERIFIED-ATTACHMENT-LOCK-INTACT',
            Boolean(upVerifiedBlocked.errorMsg),
            'blockedError=' + (upVerifiedBlocked.errorMsg || 'none')
        );

        // MAN-04a: Adviser approves once all mandatory evidence is complete & verified -> SUCCEEDS
        imp.impersonate(adviser1Id);
        var approveRes = runWidgetServerScript('im-adviser-review', {
            action: 'approve',
            appId: appId,
            notes: 'Institutional endorsement after mandatory evidence verified'
        });
        assert(
            'MAN04-APPROVAL-ALLOWED-WHEN-VERIFIED',
            !approveRes.errorMsg,
            'result=' + (approveRes.actionSuccess || approveRes.errorMsg)
        );

        // Approved Application Correction Path:
        // Simulate unverify on Approved app -> Request Info returns Approved -> Awaiting Information & clears decision_at
        var unvOnApproved = runWidgetServerScript('im-adviser-review', {
            action: 'unverifyEvidence',
            appId: appId,
            evidenceId: evDocId,
            reason: 'Need clearer scan before confirmation'
        });
        var returnForInfo = runWidgetServerScript('im-adviser-review', {
            action: 'requestInfo',
            appId: appId,
            notes: 'Returning approved application so student can replace unverified document'
        });
        imp.impersonate(origUser);
        var chkReturned = new GlideRecord(SCOPE + '_app');
        chkReturned.get(appId);
        assert(
            'APPROVED-RETURN-TO-AWAITING-INFO',
            !unvOnApproved.errorMsg && !returnForInfo.errorMsg &&
                String(chkReturned.getValue('state')) === 'awaiting_information' &&
                !String(chkReturned.getValue('decision_at') || ''),
            'state=' + chkReturned.getValue('state') + ' decision_at=' + (chkReturned.getValue('decision_at') || 'cleared')
        );

        // Student resubmits -> Adviser re-verifies -> Adviser re-approves -> Placement Confirmed
        imp.impersonate(studentBId);
        runWidgetServerScript('im-student-applications', { action: 'resubmit', appId: appId, notes: 'Confirmed document ready' });
        imp.impersonate(adviser1Id);
        runWidgetServerScript('im-adviser-review', { action: 'verifyEvidence', appId: appId, evidenceId: evDocId });
        runWidgetServerScript('im-adviser-review', { action: 'approve', appId: appId, notes: 'Re-approved after verification' });

        // MAN-04b: Simulate legacy verified document with 0 attachments -> Placement Confirmation BLOCKED
        imp.impersonate(origUser);
        var attDel = new GlideRecord('sys_attachment');
        attDel.addQuery('table_name', SCOPE + '_evidence');
        attDel.addQuery('table_sys_id', evDocId);
        attDel.query();
        while (attDel.next()) {
            attDel.setWorkflow(false);
            attDel.deleteRecord();
        }
        imp.impersonate(adviser1Id);
        var confirmMissingDoc = runWidgetServerScript('im-adviser-review', {
            action: 'confirmPlacement',
            appId: appId,
            host_accepted: true,
            institutional_verified: true,
            host_acceptance_ref: 'P4-HOST-BLOCK-' + ts
        });
        assert(
            'MAN04-CONFIRM-BLOCKED-MISSING-DOC-ATTACH',
            Boolean(confirmMissingDoc.errorMsg) && String(confirmMissingDoc.errorMsg).toLowerCase().indexOf('missing supporting attachment') !== -1,
            'error=' + (confirmMissingDoc.errorMsg || 'none')
        );

        // Restore attachment -> re-verify -> confirm placement -> SUCCEEDS
        imp.impersonate(adviser1Id);
        runWidgetServerScript('im-adviser-review', { action: 'unverifyEvidence', appId: appId, evidenceId: evDocId });
        imp.impersonate(origUser);
        var gsa = new GlideSysAttachment();
        var evRec = new GlideRecord(SCOPE + '_evidence');
        evRec.get(evDocId);
        gsa.write(evRec, 'p4_endorsement_restored.pdf', 'application/pdf', '%PDF-1.4\n%%EOF\n');
        imp.impersonate(adviser1Id);
        runWidgetServerScript('im-adviser-review', { action: 'verifyEvidence', appId: appId, evidenceId: evDocId });

        var confirmOk = runWidgetServerScript('im-adviser-review', {
            action: 'confirmPlacement',
            appId: appId,
            host_accepted: true,
            institutional_verified: true
        });
        assert(
            'MAN04-CONFIRM-ALLOWED-WITHOUT-HOST-REF',
            !confirmOk.errorMsg,
            'Confirmed without host_acceptance_ref: ' + (confirmOk.actionSuccess || confirmOk.errorMsg)
        );

        // Post-confirmation unverify, requestInfo, markCompleted, and markNotPlaced are ALL BLOCKED
        var postConfirmUnv = runWidgetServerScript('im-adviser-review', {
            action: 'unverifyEvidence',
            appId: appId,
            evidenceId: evDocId
        });
        var postConfirmReqInfo = runWidgetServerScript('im-adviser-review', {
            action: 'requestInfo',
            appId: appId,
            notes: 'Should be blocked after placement_confirmed'
        });
        var postConfirmComp = runWidgetServerScript('im-adviser-review', {
            action: 'markCompleted',
            appId: appId
        });
        var postConfirmNotPlaced = runWidgetServerScript('im-adviser-review', {
            action: 'markNotPlaced',
            appId: appId
        });
        assert(
            'MAN03-POST-CONFIRM-LOCKED',
            Boolean(postConfirmUnv.errorMsg) && Boolean(postConfirmReqInfo.errorMsg) &&
                Boolean(postConfirmComp.errorMsg) && Boolean(postConfirmNotPlaced.errorMsg),
            'all 4 post-confirmation mutations blocked'
        );

        // Verify raw [Unverified by ...] system audit lines are filtered from displayed notes while preserved in DB
        var advDet = runWidgetServerScript('im-adviser-review', { action: 'loadReviewDetails', appId: appId });
        var advEvNotes = '';
        if (advDet.detailData && advDet.detailData.evidence) {
            for (var ae = 0; ae < advDet.detailData.evidence.length; ae++) {
                if (advDet.detailData.evidence[ae].sys_id === evOtherId) {
                    advEvNotes = String(advDet.detailData.evidence[ae].notes || '');
                }
            }
        }
        imp.impersonate(studentBId);
        var stuDet = runWidgetServerScript('im-student-applications', { action: 'loadAppDetails', appId: appId });
        var stuEvNotes = '';
        if (stuDet.detailData && stuDet.detailData.evidence) {
            for (var se = 0; se < stuDet.detailData.evidence.length; se++) {
                if (stuDet.detailData.evidence[se].sys_id === evOtherId) {
                    stuEvNotes = String(stuDet.detailData.evidence[se].reviewer_notes || '');
                }
            }
        }
        assert(
            'UI-RAW-AUDIT-HIDDEN-HUMAN-PRESERVED',
            advEvNotes.indexOf('[Unverified by ') === -1 && stuEvNotes.indexOf('[Unverified by ') === -1 &&
                advEvNotes.indexOf('Reversal reason: Need updated document upload') !== -1,
            'advNotes=' + advEvNotes + ' stuNotes=' + stuEvNotes
        );

        // Verify outcome-aware filters & KPIs (Adviser default active excludes confirmed/not_placed; Admin KPI excludes historical not_placed)
        imp.impersonate(adviser1Id);
        var advActiveQ = runWidgetServerScript('im-adviser-review', null);
        var advClosedQ = runWidgetServerScript('im-adviser-review', { stateFilter: 'closed' });
        var advConfQ = runWidgetServerScript('im-adviser-review', { stateFilter: 'placement_confirmed' });
        var hasConfirmedInActive = false;
        for (var ai = 0; ai < (advActiveQ.applications || []).length; ai++) {
            if (advActiveQ.applications[ai].sys_id === appId || advActiveQ.applications[ai].placement_outcome === 'not_placed') {
                hasConfirmedInActive = true;
            }
        }
        assert(
            'FILTER-ADVISER-OUTCOME-AWARE',
            advActiveQ.stateFilter === 'active' && !hasConfirmedInActive &&
                (advConfQ.applications || []).length >= 1 && (advClosedQ.applications || []).length >= 1,
            'default=' + advActiveQ.stateFilter + ' confCount=' + (advConfQ.applications || []).length + ' closedCount=' + (advClosedQ.applications || []).length
        );

        imp.impersonate(imAdminId);
        var admOverview = runWidgetServerScript('im-admin-dashboard', null);
        var admAppsTab = runWidgetServerScript('im-admin-dashboard', { action: 'loadTab', tab: 'applications', filters: { appState: 'closed' } });
        var admConfirmedKpi = -1;
        for (var ki = 0; ki < (admOverview.kpis || []).length; ki++) {
            if (admOverview.kpis[ki].label === 'Confirmed Placements') admConfirmedKpi = admOverview.kpis[ki].value;
        }
        var admHasOutcomeField = Boolean(
            admAppsTab.tabPayload && admAppsTab.tabPayload.applications &&
            admAppsTab.tabPayload.applications.length > 0 &&
            admAppsTab.tabPayload.applications[0].outcome_display
        );
        assert(
            'ADMIN-OUTCOME-AWARE-KPI-AND-TABLE',
            admConfirmedKpi >= 1 && admHasOutcomeField,
            'confirmedKpi=' + admConfirmedKpi + ' closedApps=' + ((admAppsTab.tabPayload && admAppsTab.tabPayload.applications) ? admAppsTab.tabPayload.applications.length : 0)
        );
    } finally {
        imp.impersonate(origUser);
    }

    var passed = 0;
    var failed = 0;
    for (var i = 0; i < results.length; i++) {
        if (results[i].status === 'PASS') passed++;
        else failed++;
        gs.info('[' + results[i].status + '] ' + results[i].id + ': ' + results[i].detail);
    }
    gs.info('PHASE4_MAN_SUMMARY passed=' + passed + ' failed=' + failed + ' total=' + results.length + ' createdStudentBProfile=' + createdStudentBProfile);
    if (failed > 0) {
        throw new Error('Phase 4 MAN-01..04 verification failed (' + failed + ' failures).');
    }
})();
