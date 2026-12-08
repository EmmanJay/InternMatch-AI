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
            stuClient.indexOf('c.uploadingMap = {}') !== -1 &&
                stuClient.indexOf('onRequirementFileSelected') !== -1 &&
                stuHtml.indexOf('ng-click="c.uploadEvidenceFile') === -1,
            'im-student-applications auto-uploads per requirement via independent c.uploadingMap state without redundant Attach Document button'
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

        // Remove any pre-existing résumé on Student B profile so RESUME-1 tests cleanly
        var preResAtt = new GlideRecord('sys_attachment');
        preResAtt.addQuery('table_name', SCOPE + '_profile');
        preResAtt.addQuery('table_sys_id', studentBProfileId);
        preResAtt.deleteMultiple();

        // WORK-SETUP: Admin creates placement with separate Location + Work Setup, and invalid Work Setup is rejected
        imp.impersonate(imAdminId);
        var badWs = runWidgetServerScript('im-admin-dashboard', {
            action: 'createPlacement',
            form: {
                title: 'P4 Test Placement BadWS ' + ts,
                organization: 'P4 Test Org',
                location: 'Cebu City',
                work_setup: 'invalid_mode',
                capacity: 2,
                deadline: '2027-06-01',
                approval_status: 'approved',
                skills_required: 'JavaScript',
                active: true
            }
        });
        assert('WORK-SETUP-INVALID-REJECTED', Boolean(badWs.actionError), 'invalid work_setup blocked: ' + (badWs.actionError || 'none'));

        imp.impersonate(origUser);
        // Create isolated `P4 Test Placement EV-*` with separate `location` and `work_setup`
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
        plc.setValue('location', 'Cebu City');
        plc.setValue('work_setup', 'hybrid');
        plc.setValue('deadline', futureDeadline);
        plc.setValue('approval_status', 'approved');
        plc.setValue('active', true);
        plc.setValue('capacity', 5);
        var plcId = String(plc.insert() || '');
        var plcChk = new GlideRecord(SCOPE + '_placement');
        plcChk.get(plcId);
        assert(
            'WORK-SETUP-PERSISTED-SEPARATELY',
            String(plcChk.getValue('location')) === 'Cebu City' && String(plcChk.getValue('work_setup')) === 'hybrid',
            'location=' + plcChk.getValue('location') + ' work_setup=' + plcChk.getValue('work_setup')
        );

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

        // RESUME-1: Applying without a profile résumé is BLOCKED (both portal & direct server insert)
        imp.impersonate(studentBId);
        var noResApply = runWidgetServerScript('im-placements-browse', { action: 'apply', placementId: plcId });
        var directNoRes = new GlideRecord(SCOPE + '_app');
        directNoRes.initialize();
        directNoRes.setValue('student', studentBProfileId);
        directNoRes.setValue('placement', plcId);
        directNoRes.setValue('state', 'submitted');
        var directNoResId = String(directNoRes.insert() || '');
        assert(
            'RESUME-PREREQ-BLOCKED-WITHOUT-RESUME',
            Boolean(noResApply.errorMsg) && !directNoResId,
            'portalErr=' + (noResApply.errorMsg || 'none') + ' directInsertBlocked=' + (!directNoResId)
        );

        // RESUME-2: Attach valid PDF résumé to Student B profile AND set extraction_status='failed' -> apply SUCCEEDS
        imp.impersonate(origUser);
        var pRecB = new GlideRecord(SCOPE + '_profile');
        pRecB.get(studentBProfileId);
        pRecB.setValue('extraction_status', 'failed');
        pRecB.update();
        new GlideSysAttachment().write(pRecB, 'student_b_resume.pdf', 'application/pdf', '%PDF-1.4\n%%EOF\n');

        // Student B submits application now that own profile résumé exists (even with AI extraction_status=failed)
        imp.impersonate(studentBId);
        var appGr = new GlideRecord(SCOPE + '_app');
        appGr.initialize();
        appGr.setValue('student', studentBProfileId);
        appGr.setValue('placement', plcId);
        appGr.setValue('state', 'submitted');
        var appId = String(appGr.insert() || '');
        assert('RESUME-PREREQ-ALLOWED-WITH-OWN-RESUME', Boolean(appId), 'appId=' + appId + ' (extraction_status=failed allowed)');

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

        // EV-UNIQUE: Duplicate evidence record for same (application, requirement) is BLOCKED
        imp.impersonate(studentBId);
        var dupEvInsert = new GlideRecord(SCOPE + '_evidence');
        dupEvInsert.initialize();
        dupEvInsert.setValue('application', appId);
        dupEvInsert.setValue('requirement', reqDocId);
        dupEvInsert.setValue('submitted_notes', 'Duplicate evidence attempt');
        var dupEvId = String(dupEvInsert.insert() || '');
        assert('EV-UNIQUE-PER-REQUIREMENT', !dupEvId, 'duplicate evidence insert blocked=' + (!dupEvId));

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

        // Verify outcome-aware filters, effective status pills & standardized Admin/Adviser parity (not_placed filter)
        imp.impersonate(adviser1Id);
        var advActiveQ = runWidgetServerScript('im-adviser-review', null);
        var advNotPlacedQ = runWidgetServerScript('im-adviser-review', { stateFilter: 'not_placed' });
        var advConfQ = runWidgetServerScript('im-adviser-review', { stateFilter: 'placement_confirmed' });
        var hasConfirmedInActive = false;
        for (var ai = 0; ai < (advActiveQ.applications || []).length; ai++) {
            if (advActiveQ.applications[ai].sys_id === appId || advActiveQ.applications[ai].placement_outcome === 'not_placed') {
                hasConfirmedInActive = true;
            }
        }
        var advNpAllNotPlaced = (advNotPlacedQ.applications || []).length >= 1 &&
            advNotPlacedQ.applications[0].effective_status_display === 'Not Placed';
        assert(
            'FILTER-ADVISER-STANDARDIZED-EFFECTIVE-STATUS',
            advActiveQ.stateFilter === 'active' && !hasConfirmedInActive &&
                (advConfQ.applications || []).length >= 1 && advNpAllNotPlaced,
            'default=' + advActiveQ.stateFilter + ' confCount=' + (advConfQ.applications || []).length + ' npCount=' + (advNotPlacedQ.applications || []).length
        );

        imp.impersonate(imAdminId);
        var admOverview = runWidgetServerScript('im-admin-dashboard', null);
        var admAppsNp = runWidgetServerScript('im-admin-dashboard', { action: 'loadTab', tab: 'applications', filters: { appState: 'not_placed' } });
        var admConfirmedKpi = -1;
        var admStatusConf = -1;
        var admStatusNp = -1;
        for (var ki = 0; ki < (admOverview.kpis || []).length; ki++) {
            if (admOverview.kpis[ki].label === 'Confirmed Placements') admConfirmedKpi = admOverview.kpis[ki].value;
        }
        for (var si = 0; si < (admOverview.stateCounts || []).length; si++) {
            if (admOverview.stateCounts[si].state === 'placement_confirmed') admStatusConf = admOverview.stateCounts[si].count;
            if (admOverview.stateCounts[si].state === 'not_placed') admStatusNp = admOverview.stateCounts[si].count;
        }
        var admHasEffStatus = Boolean(
            admAppsNp.tabPayload && admAppsNp.tabPayload.applications &&
            admAppsNp.tabPayload.applications.length > 0 &&
            admAppsNp.tabPayload.applications[0].effective_status_display === 'Not Placed'
        );
        assert(
            'ADMIN-DASHBOARD-RECONCILED-AND-EFFECTIVE-STATUS',
            admConfirmedKpi >= 1 && admConfirmedKpi === admStatusConf && admStatusNp >= 1 && admHasEffStatus,
            'confirmedKpi=' + admConfirmedKpi + ' statusConf=' + admStatusConf + ' statusNp=' + admStatusNp
        );

        // WITHDRAWAL MATRIX + APPROVED -> NOT PLACED WITH REASON (isolated second app on same plc)
        // Student B withdraws from Placement Confirmed -> BLOCKED
        imp.impersonate(studentBId);
        var wConfBlocked = runWidgetServerScript('im-student-applications', {
            action: 'withdraw',
            appId: appId,
            reason: 'Should be blocked after placement_confirmed'
        });
        assert('WITHDRAW-POST-CONFIRM-BLOCKED', Boolean(wConfBlocked.errorMsg), 'post-confirm withdraw blocked=' + Boolean(wConfBlocked.errorMsg));

        // Create second isolated placement for testing Approved -> Withdrawn and Approved -> Not Placed (with reason)
        imp.impersonate(origUser);
        var plc2 = new GlideRecord(SCOPE + '_placement');
        plc2.initialize();
        plc2.setValue('title', 'P4 Test Placement WDR ' + ts);
        plc2.setValue('organization', 'P4 Test Org');
        plc2.setValue('skills_required', 'JavaScript');
        plc2.setValue('program_required', 'BS Computer Science');
        plc2.setValue('min_year_level', 3);
        plc2.setValue('location', 'Manila');
        plc2.setValue('work_setup', 'remote');
        plc2.setValue('deadline', futureDeadline);
        plc2.setValue('approval_status', 'approved');
        plc2.setValue('active', true);
        plc2.setValue('capacity', 3);
        var plc2Id = String(plc2.insert() || '');

        // Approved -> Withdrawn (allowed before placement_confirmed, releases duplicate active pair lock)
        imp.impersonate(studentBId);
        var appW = new GlideRecord(SCOPE + '_app');
        appW.initialize();
        appW.setValue('student', studentBProfileId);
        appW.setValue('placement', plc2Id);
        appW.setValue('state', 'submitted');
        var appWId = String(appW.insert() || '');
        imp.impersonate(imAdminId);
        var appWAss = new GlideRecord(SCOPE + '_app');
        appWAss.get(appWId);
        appWAss.setValue('adviser', adviser1Id);
        appWAss.setValue('state', 'under_adviser_review');
        appWAss.update();
        imp.impersonate(adviser1Id);
        runWidgetServerScript('im-adviser-review', { action: 'approve', appId: appWId, notes: 'Approved for withdrawal test' });
        imp.impersonate(studentBId);
        var wApprovedOk = runWidgetServerScript('im-student-applications', {
            action: 'withdraw',
            appId: appWId,
            reason: 'Accepted another opportunity before confirmation'
        });
        // Repeat withdrawal on already-withdrawn app -> BLOCKED
        var wRepeatBlocked = runWidgetServerScript('im-student-applications', {
            action: 'withdraw',
            appId: appWId,
            reason: 'Duplicate withdraw attempt'
        });
        assert(
            'WITHDRAW-APPROVED-ALLOWED-AND-REPEAT-BLOCKED',
            !wApprovedOk.errorMsg && Boolean(wRepeatBlocked.errorMsg),
            'approvedWithdrawErr=' + (wApprovedOk.errorMsg || 'none') + ' repeatBlocked=' + Boolean(wRepeatBlocked.errorMsg)
        );

        // Re-apply to plc2 (proving withdrawal released active_pair_key) -> Approve -> Mark Not Placed (reason required!)
        var appNp = new GlideRecord(SCOPE + '_app');
        appNp.initialize();
        appNp.setValue('student', studentBProfileId);
        appNp.setValue('placement', plc2Id);
        appNp.setValue('state', 'submitted');
        var appNpId = String(appNp.insert() || '');
        imp.impersonate(imAdminId);
        var appNpAss = new GlideRecord(SCOPE + '_app');
        appNpAss.get(appNpId);
        appNpAss.setValue('adviser', adviser1Id);
        appNpAss.setValue('state', 'under_adviser_review');
        appNpAss.update();
        imp.impersonate(adviser1Id);
        runWidgetServerScript('im-adviser-review', { action: 'approve', appId: appNpId, notes: 'Approved for Not Placed test' });
        var npNoReason = runWidgetServerScript('im-adviser-review', { action: 'markNotPlaced', appId: appNpId, reason: '   ' });
        var npWithReason = runWidgetServerScript('im-adviser-review', { action: 'markNotPlaced', appId: appNpId, reason: 'Host company filled all slots externally' });
        imp.impersonate(studentBId);
        var wNotPlacedBlocked = runWidgetServerScript('im-student-applications', { action: 'withdraw', appId: appNpId, reason: 'Should be blocked on Not Placed' });
        assert(
            'APPROVED-TO-NOT-PLACED-REASON-AND-LOCKED',
            Boolean(appNpId) && Boolean(npNoReason.errorMsg) && !npWithReason.errorMsg && Boolean(wNotPlacedBlocked.errorMsg),
            'reapplied=' + Boolean(appNpId) + ' noReasonBlocked=' + Boolean(npNoReason.errorMsg) + ' withReasonOk=' + (!npWithReason.errorMsg) + ' withdrawNpBlocked=' + Boolean(wNotPlacedBlocked.errorMsg)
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
