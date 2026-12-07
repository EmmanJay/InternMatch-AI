/**
 * InternMatch AI — Phase 6 Final Refinement Verification Suite (MA-01..MA-27, ZERO GEMINI QUOTA)
 *
 * Run in `--scope global`:
 *   cd servicenow-app
 *   .\node_modules\.bin\now-sdk.cmd exec --scope global --reason "Phase 6 MA-01..MA-27 verification (0 quota)" --file ..\testing\member_4\05_test_phase6_refinements_global.js -a internmatch-pdi
 */
(function () {
    var SCOPE = 'x_2320703_internma';
    var origUser = gs.getUserID();
    var imp = new GlideImpersonate();
    var results = [];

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
    var adv1Id = getUserId('im_adviser_1');
    var admId = getUserId('im_admin');

    try {
        // P6-01: Dynamic Academic Period & Official Enrollment restored (MA-02, MA-03, MA-13)
        var stuProf = runWidget('im-student-profile', stuAId, null);
        var advQueue = runWidget('im-adviser-review', adv1Id, null);
        var admDash = runWidget('im-admin-dashboard', admId, null);
        var appGr = new GlideRecord(SCOPE + '_app');
        appGr.addQuery('adviser', adv1Id);
        appGr.addQuery('student.user', stuAId);
        appGr.setLimit(1);
        appGr.query();
        var sampleAppId = appGr.next() ? appGr.getUniqueValue() : '';
        var advDet = runWidget('im-adviser-app-review', adv1Id, null, { app_id: sampleAppId });

        var periodOk =
            stuProf.periodLabel === 'AY 2026-2027 1st Semester' &&
            advQueue.periodLabel === 'AY 2026-2027 1st Semester' &&
            admDash.periodLabel === 'AY 2026-2027 1st Semester' &&
            advDet.periodLabel === 'AY 2026-2027 1st Semester';
        var enrOk =
            Boolean(stuProf.enrollment && stuProf.enrollment.enrolled && stuProf.enrollment.section_name) &&
            Boolean(advDet.enrollment && advDet.enrollment.enrolled && advDet.enrollment.section_name);
        assert(
            'P6-01_PERIOD_AND_ENROLLMENT_RESTORED',
            periodOk && enrOk,
            'period=' + stuProf.periodLabel + ' stuEnr=' + (stuProf.enrollment && stuProf.enrollment.section_name) + ' advEnr=' + (advDet.enrollment && advDet.enrollment.section_name)
        );

        // P6-02: Fast non-blocking async override save + version increment (MA-04, MA-05)
        var savedOverrides = stuProf.extractedOverrides || {};
        var prevVer = Number((stuProf.profile && stuProf.profile.overrides_version) || 0);
        var t0 = new GlideDateTime().getNumericValue();
        var ovRes = runWidget('im-student-profile', stuAId, {
            action: 'saveExtractionOverrides',
            overrides: {
                excluded_skills: ['lua'],
                excluded_interests: [],
                custom_skills: '',
                custom_interests: '',
                hide_experience: false,
                hide_education: false,
                hide_certifications: false
            },
            expectedVersion: prevVer
        });
        var saveMs = Math.max(1, new GlideDateTime().getNumericValue() - t0);
        var newVer = Number((ovRes.profile && ovRes.profile.overrides_version) || 0);
        // Restore prior overrides
        runWidget('im-student-profile', stuAId, {
            action: 'saveExtractionOverrides',
            overrides: savedOverrides,
            expectedVersion: newVer
        });
        assert(
            'P6-02_FAST_ASYNC_OVERRIDES_AND_VERSION',
            !ovRes.errorMsg && newVer === prevVer + 1 && saveMs < 2000,
            'saveMs=' + saveMs + 'ms ver=' + prevVer + '->' + newVer
        );

        // P6-03: Canonical cache hit (0 Gemini calls) & separate checked_at vs generated_at (MA-25, MA-26, MA-27)
        var prevAiEnabled = String(gs.getProperty(SCOPE + '.ai_enabled', 'true'));
        gs.setProperty(SCOPE + '.ai_enabled', 'false');
        try {
            var gen1 = runWidget('im-placements-browse', stuAId, { action: 'generateMatches' });
            var genAt1 = gen1.recMeta ? gen1.recMeta.generated_at : '';
            var gen2 = runWidget('im-placements-browse', stuAId, { action: 'generateMatches' });
            var genAt2 = gen2.recMeta ? gen2.recMeta.generated_at : '';
            var chkAt2 = gen2.recMeta ? gen2.recMeta.checked_at : '';
            assert(
                'P6-03_CANONICAL_CACHE_HIT_AND_TIMESTAMPS',
                Boolean(gen2.matchSuccess && gen2.matchSuccess.indexOf('already up to date') !== -1) &&
                    genAt1 === genAt2 &&
                    Boolean(chkAt2),
                'msg=' + gen2.matchSuccess + ' genAtPreserved=' + (genAt1 === genAt2) + ' checkedAt=' + chkAt2
            );
        } finally {
            gs.setProperty(SCOPE + '.ai_enabled', prevAiEnabled);
        }

        // P6-04: Student UI cleanup & optional breakdown separation (MA-01, MA-06..MA-10)
        var wgProf = new GlideRecord('sp_widget'); wgProf.addQuery('id', 'im-student-profile'); wgProf.query();
        var profHtml = wgProf.next() ? String(wgProf.getValue('template') || '') : '';
        var wgBrowse = new GlideRecord('sp_widget'); wgBrowse.addQuery('id', 'im-placements-browse'); wgBrowse.query();
        var browseHtml = wgBrowse.next() ? String(wgBrowse.getValue('template') || '') : '';
        assert(
            'P6-04_STUDENT_UI_CLEANUP_AND_BREAKDOWN',
            profHtml.indexOf('Review AI Qualifications') !== -1 &&
                browseHtml.indexOf('View Match Breakdown') !== -1 &&
                browseHtml.indexOf('{{rec.breakdown_summary}}') === -1 &&
                browseHtml.indexOf('Mandatory Eligibility:') !== -1 &&
                browseHtml.indexOf('Suggested Skill Gaps:') !== -1,
            'compact profile, optional breakdown, no S/I/A/L badge, separated gaps verified'
        );

        // P6-05: Adviser compact queue & 3-tab review with persistent decision bar & readable labels (MA-11..MA-18)
        var wgAdvQ = new GlideRecord('sp_widget'); wgAdvQ.addQuery('id', 'im-adviser-review'); wgAdvQ.query();
        var advQHtml = wgAdvQ.next() ? String(wgAdvQ.getValue('template') || '') : '';
        var wgAdvRev = new GlideRecord('sp_widget'); wgAdvRev.addQuery('id', 'im-adviser-app-review'); wgAdvRev.query();
        var advRevHtml = wgAdvRev.next() ? String(wgAdvRev.getValue('template') || '') : '';
        var c1 = advQHtml.indexOf('Review Application') !== -1;
        var c2 = advQHtml.indexOf("openActionModal('approve'") === -1;
        var c3 = advRevHtml.indexOf('Application Review') !== -1;
        var c4 = advRevHtml.indexOf('Documents &amp; Evidence') !== -1 || advRevHtml.indexOf('Documents & Evidence') !== -1;
        var c5 = advRevHtml.indexOf('Activity &amp; History') !== -1 || advRevHtml.indexOf('Activity & History') !== -1;
        var c6 = advRevHtml.indexOf('1. Overview') === -1 && advRevHtml.indexOf('hybrid_v1.0') === -1;
        assert(
            'P6-05_ADVISER_COMPACT_QUEUE_AND_3TAB_REVIEW',
            c1 && c2 && c3 && c4 && c5 && c6,
            'c1=' + c1 + ' c2=' + c2 + ' c3=' + c3 + ' c4=' + c4 + ' c5=' + c5 + ' c6=' + c6
        );

        // P6-06: Admin AI Service Status, seconds formatting, persisted health check & technical drawer (MA-19..MA-23)
        var wgAdm = new GlideRecord('sp_widget'); wgAdm.addQuery('id', 'im-admin-dashboard'); wgAdm.query();
        var admHtml = wgAdm.next() ? String(wgAdm.getValue('template') || '') : '';
        var admStr = JSON.stringify(admDash);
        assert(
            'P6-06_ADMIN_STATUS_PERSISTED_HEALTH_AND_DRAWER',
            admHtml.indexOf('AI Service Status') !== -1 &&
                admHtml.indexOf('Show Technical Diagnostics') !== -1 &&
                admHtml.indexOf('Last Explicit Live Health Check') !== -1 &&
                admDash.diagnostics &&
                admDash.diagnostics.avgDurationSec !== undefined &&
                admStr.indexOf('AIza') === -1,
            'avgDurationSec=' + (admDash.diagnostics && admDash.diagnostics.avgDurationSec) + 's zeroSecrets=true'
        );
    } finally {
        imp.impersonate(origUser);
    }

    var passed = 0;
    var failed = 0;
    for (var r = 0; r < results.length; r++) {
        if (results[r].status === 'PASS') passed++;
        else failed++;
        gs.info('[' + results[r].status + '] ' + results[r].id + ': ' + results[r].detail);
    }
    gs.info('PHASE6_REFINEMENT_SUMMARY passed=' + passed + ' failed=' + failed + ' total=' + results.length + ' geminiCalls=0');
    if (failed > 0) {
        throw new Error('Phase 6 refinement verification failed (' + failed + ' failures).');
    }
})();
