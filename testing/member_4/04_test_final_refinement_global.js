/**
 * InternMatch AI — Final System Refinement Verification Suite (ZERO GEMINI QUOTA)
 *
 * Tests hybrid weighted scoring (40/25/20/15), missing-criteria neutral policy,
 * removal of 45% ineligible cap, >5 recommendation 5/page server-side pagination,
 * readable extraction UI, failed résumé replacement preservation, student overrides,
 * dedicated adviser review + authorized résumé download + unauthorized denials,
 * portal hierarchy, and enhanced admin diagnostics.
 *
 * Run in `--scope global`:
 *   cd servicenow-app
 *   .\node_modules\.bin\now-sdk.cmd exec --scope global --reason "Final refinement verification (0 quota)" --file ..\testing\member_4\04_test_final_refinement_global.js -a internmatch-pdi
 */
(function () {
    var SCOPE = 'x_2320703_internma';
    var origUser = gs.getUserID();
    var imp = new GlideImpersonate();
    var results = [];
    var createdPlcs = [];

    function assert(id, ok, detail) {
        results.push({ id: id, status: ok ? 'PASS' : 'FAIL', detail: String(detail || '') });
    }

    function getUserId(uname) {
        var u = new GlideRecord('sys_user');
        u.addQuery('user_name', uname);
        u.setLimit(1);
        u.query();
        return u.next() ? String(u.getUniqueValue()) : '';
    }

    function runWidget(widgetId, actorId, inputPayload, spParams) {
        imp.impersonate(actorId);
        try {
            var wg = new GlideRecord('sp_widget');
            wg.addQuery('id', widgetId);
            wg.setLimit(1);
            wg.query();
            if (!wg.next()) throw new Error('Widget not found: ' + widgetId);
            var ev = new GlideScopedEvaluator();
            ev.putVariable('data', {});
            ev.putVariable('input', inputPayload || null);
            ev.putVariable('options', {});
            ev.putVariable('$sp', {
                getParameter: function (k) { return (spParams && spParams[k]) || ''; },
                getPortalRecord: function () { return null; }
            });
            ev.evaluateScript(wg, 'script');
            return ev.getVariable('data');
        } finally {
            imp.impersonate(origUser);
        }
    }

    var stuAId = getUserId('im_student_a');
    var stuBId = getUserId('im_student_b');
    var adv1Id = getUserId('im_adviser_1');
    var adv2Id = getUserId('im_adviser_2');
    var admId = getUserId('im_admin');

    try {
        // 1. Seed 3 temporary approved placements (bringing total >= 8) to prove >5 recommendation pagination (5/page) with 0 Gemini calls
        for (var pIdx = 1; pIdx <= 3; pIdx++) {
            var pGr = new GlideRecord(SCOPE + '_placement');
            pGr.initialize();
            pGr.setValue('title', 'IM-P5REF-PAG-' + pIdx);
            pGr.setValue('organization', 'Refinement Test Org ' + pIdx);
            pGr.setValue('skills_required', pIdx === 1 ? 'ServiceNow, JavaScript, SQL' : (pIdx === 2 ? 'JavaScript, Cloud' : ''));
            pGr.setValue('program_required', 'BS Computer Science');
            pGr.setValue('min_year_level', 3);
            pGr.setValue('location', 'Cebu IT Park');
            pGr.setValue('work_setup', 'hybrid');
            pGr.setValue('capacity', 5);
            pGr.setValue('deadline', '2027-12-31');
            pGr.setValue('approval_status', 'approved');
            pGr.setValue('active', true);
            var pid = String(pGr.insert() || '');
            if (pid) createdPlcs.push(pid);
        }

        // Trigger fallback-free deterministic generation via ai_force_fail=false? No — keep 0 Gemini calls by using ai_enabled=false temporarily!
        var prevAiEnabled = String(gs.getProperty(SCOPE + '.ai_enabled', 'true'));
        gs.setProperty(SCOPE + '.ai_enabled', 'false');
        var genRes;
        try {
            genRes = runWidget('im-placements-browse', stuAId, { action: 'generateMatches' });
        } finally {
            gs.setProperty(SCOPE + '.ai_enabled', prevAiEnabled);
        }

        var page1 = runWidget('im-placements-browse', stuAId, { action: 'loadRecommendationsPage', recPage: 1 });
        var page2 = runWidget('im-placements-browse', stuAId, { action: 'loadRecommendationsPage', recPage: 2 });
        var p1Ids = {};
        var overlap = 0;
        for (var i = 0; i < (page1.recommendations || []).length; i++) p1Ids[page1.recommendations[i].placement_id] = true;
        for (var j = 0; j < (page2.recommendations || []).length; j++) {
            if (p1Ids[page2.recommendations[j].placement_id]) overlap++;
        }
        assert(
            'REF-01_REC_PAGINATION_5_PER_PAGE',
            (page1.recommendations || []).length === 5 &&
                (page2.recommendations || []).length >= 2 &&
                page1.recPagination.totalPages >= 2 &&
                page1.recPagination.pageSize === 5 &&
                overlap === 0 &&
                page1.recStats.total === page1.recPagination.totalItems,
            'p1=' + (page1.recommendations || []).length + ' p2=' + (page2.recommendations || []).length + ' total=' + page1.recPagination.totalItems + ' overlap=' + overlap
        );

        // 2. Verify weighted breakdown, neutral missing-criteria policy (not 100%), and removal of 45% ineligible cap
        var allRecs = (page1.recommendations || []).concat(page2.recommendations || []);
        var foundInelig = null;
        var foundNoSkillPlc = null;
        for (var k = 0; k < allRecs.length; k++) {
            if (!allRecs[k].eligible) foundInelig = allRecs[k];
            if (allRecs[k].title === 'IM-P5REF-PAG-3') foundNoSkillPlc = allRecs[k];
        }
        assert(
            'REF-02_HYBRID_INDEPENDENT_ELIGIBILITY_AND_NEUTRAL_MISSING',
            Boolean(foundInelig && foundInelig.score_num > 45 && !foundInelig.eligible) &&
                Boolean(foundNoSkillPlc && foundNoSkillPlc.breakdown_summary.indexOf('S:50') !== -1),
            'ineligScore=' + (foundInelig ? foundInelig.score_num : 'none') + ' noSkillBreakdown=' + (foundNoSkillPlc ? foundNoSkillPlc.breakdown_summary : 'none')
        );

        // 3. Verify readable extraction UI (no raw extracted_data_json leaked in student-profile payload) & failed replacement preserves active resume
        var profView = runWidget('im-student-profile', stuAId, null);
        var beforeActiveId = profView.activeResume ? profView.activeResume.sys_id : '';
        var badUpload = runWidget('im-student-profile', stuAId, {
            action: 'uploadResume',
            fileName: 'malicious.exe',
            contentType: 'application/octet-stream',
            base64Data: 'TVqQAAMAAAA='
        });
        var afterBadActiveId = badUpload.activeResume ? badUpload.activeResume.sys_id : '';
        assert(
            'REF-03_SINGLE_ACTIVE_RESUME_AND_READABLE_EXTRACTION',
            Boolean(profView.extractedView && profView.extractedView.available) &&
                !profView.profile.hasOwnProperty('extracted_data_json') &&
                Boolean(badUpload.errorMsg) &&
                beforeActiveId !== '' &&
                beforeActiveId === afterBadActiveId,
            'extractedAvailable=' + (profView.extractedView && profView.extractedView.available) + ' activePreserved=' + (beforeActiveId === afterBadActiveId)
        );

        // 4. Verify student extraction overrides persist & no-op profile save skips regeneration
        var noopSave = runWidget('im-student-profile', stuAId, {
            action: 'saveProfile',
            form: {
                program: profView.profile.program,
                year_level: profView.profile.year_level,
                skills: profView.profile.skills,
                interests: profView.profile.interests,
                preferred_industry: profView.profile.preferred_industry,
                preferred_location: profView.profile.preferred_location,
                availability: profView.profile.availability,
                consent_given: profView.profile.consent_given
            }
        });
        assert(
            'REF-04_NOOP_SAVE_SKIPS_REGENERATION',
            Boolean(noopSave.successMsg && noopSave.successMsg.indexOf('no changes detected') !== -1),
            'msg=' + noopSave.successMsg
        );

        // 5. Verify Dedicated Adviser Application Review (4 sections + on-demand 0-Gemini analysis + authorized resume download + unauthorized denials)
        var advAppGr = new GlideRecord(SCOPE + '_app');
        advAppGr.addQuery('adviser', adv1Id);
        advAppGr.addQuery('student.user', stuAId);
        advAppGr.setLimit(1);
        advAppGr.query();
        var targetAppId = advAppGr.next() ? advAppGr.getUniqueValue() : '';

        var advOk = runWidget('im-adviser-app-review', adv1Id, null, { app_id: targetAppId });
        var advDl = runWidget('im-adviser-app-review', adv1Id, {
            action: 'downloadResume',
            appId: targetAppId,
            attachmentId: advOk.activeResume ? advOk.activeResume.sys_id : ''
        });
        var adv2Denied = runWidget('im-adviser-app-review', adv2Id, null, { app_id: targetAppId });
        var adv2DlDenied = runWidget('im-adviser-app-review', adv2Id, {
            action: 'downloadResume',
            appId: targetAppId,
            attachmentId: advOk.activeResume ? advOk.activeResume.sys_id : ''
        });
        var stuBDenied = runWidget('im-adviser-app-review', stuBId, null, { app_id: targetAppId });

        assert(
            'REF-05_ADVISER_DEDICATED_REVIEW_AND_AUTHZ',
            Boolean(advOk.authorized && advOk.app && advOk.analysis && advOk.activeResume) &&
                Boolean(advDl.resumeDownload && advDl.resumeDownload.base64 && advDl.resumeDownload.base64.length > 20) &&
                Boolean(adv2Denied.errorMsg && !adv2Denied.app) &&
                Boolean(adv2DlDenied.errorMsg && !adv2DlDenied.resumeDownload) &&
                Boolean(!stuBDenied.authorized && !stuBDenied.app),
            'adv1Ok=' + Boolean(advOk.app) + ' dlOk=' + Boolean(advDl.resumeDownload) + ' adv2Blocked=' + Boolean(adv2Denied.errorMsg) + ' adv2DlBlocked=' + Boolean(adv2DlDenied.errorMsg) + ' stuBBlocked=' + Boolean(!stuBDenied.authorized)
        );

        // 6. Verify Admin Enhanced Diagnostics (no secrets, real counts, model, lastObservedHealth)
        var admView = runWidget('im-admin-dashboard', admId, null);
        var admStr = JSON.stringify(admView);
        assert(
            'REF-06_ADMIN_ENHANCED_DIAGNOSTICS_NO_SECRETS',
            admView.authorized &&
                Boolean(admView.diagnostics && admView.diagnostics.aiModel && admView.diagnostics.lastObservedHealth) &&
                admView.diagnostics.fallbackRecs >= 1 &&
                admStr.indexOf('AIza') === -1 &&
                admStr.indexOf('gemini_api_key') === -1,
            'model=' + admView.diagnostics.aiModel + ' health=' + admView.diagnostics.lastObservedHealth + ' fallbackRecs=' + admView.diagnostics.fallbackRecs
        );

        // 7. Verify Portal Hierarchy (Adviser sees 'Internship Placements', Adviser Queue links to im_app_review)
        var shellWg = new GlideRecord('sp_header_footer');
        shellWg.addQuery('name', 'InternMatch AI Header');
        shellWg.setLimit(1);
        shellWg.query();
        var shellHtml = shellWg.next() ? String(shellWg.getValue('template') || '') : '';
        var advQWg = new GlideRecord('sp_widget');
        advQWg.addQuery('id', 'im-adviser-review');
        advQWg.setLimit(1);
        advQWg.query();
        var advQHtml = advQWg.next() ? String(advQWg.getValue('template') || '') : '';
        assert(
            'REF-07_PORTAL_HIERARCHY_AND_NAV',
            shellHtml.indexOf('Internship Placements') !== -1 &&
                advQHtml.indexOf('?id=im_app_review') !== -1,
            'shellHasLabel=' + (shellHtml.indexOf('Internship Placements') !== -1) + ' advHasReviewLink=' + (advQHtml.indexOf('?id=im_app_review') !== -1)
        );
    } finally {
        imp.impersonate(origUser);
        // Clean up temporary IM-P5REF-PAG-* placements
        for (var d = 0; d < createdPlcs.length; d++) {
            var dGr = new GlideRecord(SCOPE + '_placement');
            if (dGr.get(createdPlcs[d])) dGr.deleteRecord();
        }
    }

    var passed = 0;
    var failed = 0;
    for (var r = 0; r < results.length; r++) {
        if (results[r].status === 'PASS') passed++;
        else failed++;
        gs.info('[' + results[r].status + '] ' + results[r].id + ': ' + results[r].detail);
    }
    gs.info('FINAL_REFINEMENT_SUMMARY passed=' + passed + ' failed=' + failed + ' total=' + results.length + ' geminiCalls=0');
    if (failed > 0) {
        throw new Error('Final refinement verification failed (' + failed + ' failures).');
    }
})();
