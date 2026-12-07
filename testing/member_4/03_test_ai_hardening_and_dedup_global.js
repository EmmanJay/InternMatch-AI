/**
 * InternMatch AI — Phase 5 AI Hardening, Deduplication, Coverage & Cooldown Tests (ZERO GEMINI QUOTA)
 *
 * Non-deployable local verification utility (0 Gemini API calls).
 * Run in `--scope global` (uses GlideImpersonate + GlideScopedEvaluator):
 *   cd servicenow-app
 *   .\node_modules\.bin\now-sdk.cmd exec --scope global --reason "Phase 5 AI hardening, deduplication, and security tests (0 quota)" --file ..\testing\member_4\03_test_ai_hardening_and_dedup_global.js -a internmatch-pdi
 */
(function () {
    var SCOPE = 'x_2320703_internma';
    var origUser = gs.getUserID();
    var imp = new GlideImpersonate();
    var results = [];

    function assert(id, ok, detail) {
        results.push({ id: id, status: ok ? 'PASS' : 'FAIL', detail: detail });
    }

    function getUserId(uname) {
        var u = new GlideRecord('sys_user');
        u.addQuery('user_name', uname);
        u.setLimit(1);
        u.query();
        return u.next() ? String(u.getUniqueValue()) : '';
    }

    function runWidgetServerScript(widgetId, inputPayload) {
        var wg = new GlideRecord('sp_widget');
        wg.addQuery('id', widgetId);
        wg.setLimit(1);
        wg.query();
        if (!wg.next()) throw new Error('Widget not found: ' + widgetId);
        var evaluator = new GlideScopedEvaluator();
        evaluator.putVariable('data', {});
        evaluator.putVariable('input', inputPayload || null);
        evaluator.putVariable('options', {});
        evaluator.putVariable('$sp', {
            getParameter: function () { return ''; },
            getPortalRecord: function () { return null; }
        });
        evaluator.evaluateScript(wg, 'script');
        return evaluator.getVariable('data');
    }

    var studentAId = getUserId('im_student_a');
    var studentBId = getUserId('im_student_b');
    var adviser1Id = getUserId('im_adviser_1');
    var imAdminId = getUserId('im_admin');

    try {
        // 1. Verify API key header authentication (no ?key= query string) on live InternMatchAiClient
        var siAi = new GlideRecord('sys_script_include');
        siAi.addQuery('name', 'InternMatchAiClient');
        siAi.setLimit(1);
        siAi.query();
        var aiScript = siAi.next() ? String(siAi.getValue('script') || '') : '';
        assert(
            'M4H-01_HEADER_AUTH_NO_QUERY_KEY',
            aiScript.indexOf("x-goog-api-key") !== -1 && aiScript.indexOf(':generateContent?key=') === -1,
            'x-goog-api-key header present, ?key= query string removed'
        );

        // 2. Verify cross-scope isolation of new package_private AI Script Includes from global scope
        var aiCrossBlocked = false;
        var matchCrossBlocked = false;
        try {
            new x_2320703_internma.InternMatchAiClient();
        } catch (e1) {
            aiCrossBlocked = String(e1).indexOf('Illegal access') !== -1 || String(e1).indexOf('SecurityException') !== -1;
        }
        try {
            new x_2320703_internma.InternMatchMatchingService();
        } catch (e2) {
            matchCrossBlocked = String(e2).indexOf('Illegal access') !== -1 || String(e2).indexOf('SecurityException') !== -1;
        }
        assert(
            'M4H-02_CROSS_SCOPE_AI_SI_BLOCKED',
            aiCrossBlocked && matchCrossBlocked,
            'aiClientBlocked=' + aiCrossBlocked + ' matchingSvcBlocked=' + matchCrossBlocked
        );

        // 3. Verify deduplication on im_student_a's live recommendations (19 rows across 4 placements -> 0 duplicate placement_ids!)
        imp.impersonate(studentAId);
        var browseData = runWidgetServerScript('im-placements-browse', null);
        var recs = browseData.recommendations || [];
        var seen = {};
        var dupCount = 0;
        for (var i = 0; i < recs.length; i++) {
            var pid = String(recs[i].placement_id || '');
            if (seen[pid]) dupCount++;
            seen[pid] = true;
        }
        assert(
            'M4H-03_DEDUP_NO_NGREPEAT_DUPES',
            recs.length >= 1 && dupCount === 0,
            'returned=' + recs.length + ' unique=' + Object.keys(seen).length + ' duplicates=' + dupCount
        );

        // 4. Verify recommendations sorted eligible-first then score DESC
        var sortOk = true;
        for (var s = 1; s < recs.length; s++) {
            var prev = recs[s - 1];
            var cur = recs[s];
            if (!prev.eligible && cur.eligible) sortOk = false;
            if (prev.eligible === cur.eligible && Number(prev.score_num || prev.score) < Number(cur.score_num || cur.score)) sortOk = false;
        }
        assert('M4H-04_SORT_ELIGIBLE_AND_SCORE_DESC', sortOk, 'eligible-first and score DESC verified across ' + recs.length + ' recs');

        // 5. Verify non-student (Adviser 1 & Admin) cannot invoke generateMatches via portal
        imp.impersonate(adviser1Id);
        var advGen = runWidgetServerScript('im-placements-browse', { action: 'generateMatches' });
        imp.impersonate(imAdminId);
        var admGen = runWidgetServerScript('im-placements-browse', { action: 'generateMatches' });
        assert(
            'M4H-05_NON_STUDENT_GENERATE_DENIED',
            Boolean(advGen.errorMsg) && Boolean(admGen.errorMsg),
            'adviserErr=' + (advGen.errorMsg || 'none') + ' adminErr=' + (admGen.errorMsg || 'none')
        );

        // 6. Verify forced-failure mode cleanly returns errorMsg on generateMatches (0 Gemini quota!)
        imp.impersonate(origUser);
        var prevForce = String(gs.getProperty(SCOPE + '.ai_force_fail', 'false'));
        gs.setProperty(SCOPE + '.ai_force_fail', 'true');
        try {
            imp.impersonate(studentAId);
            var ffRes = runWidgetServerScript('im-placements-browse', { action: 'generateMatches' });
            assert(
                'M4H-06_FORCE_FAIL_CLEAN_ERROR',
                Boolean(ffRes.errorMsg) && ffRes.errorMsg.indexOf('AIza') === -1,
                'errorMsg=' + (ffRes.errorMsg || 'none')
            );
        } finally {
            imp.impersonate(origUser);
            gs.setProperty(SCOPE + '.ai_force_fail', prevForce);
        }

        // 7. Verify InternMatchMatchingService live script has deadline >= today, MAX_PLACEMENTS=8, MAX_SCAN=40, and cooldown/concurrency guard
        var siMatch = new GlideRecord('sys_script_include');
        siMatch.addQuery('name', 'InternMatchMatchingService');
        siMatch.setLimit(1);
        siMatch.query();
        var mScript = siMatch.next() ? String(siMatch.getValue('script') || '') : '';
        assert(
            'M4H-07_MATCHING_COVERAGE_DEADLINE_AND_COOLDOWN',
            mScript.indexOf("addQuery('deadline', '>=', todayUtc)") !== -1 &&
                mScript.indexOf('MAX_PLACEMENTS = 8') !== -1 &&
                mScript.indexOf('COOLDOWN_SECONDS = 15') !== -1 &&
                mScript.indexOf('im_match_inflight_') !== -1,
            'deadline>=today, MAX_PLACEMENTS=8, COOLDOWN_SECONDS=15, and inflight lock confirmed live'
        );

        // 8. Verify no secret leakage in im-placements-browse or im-student-profile responses
        imp.impersonate(studentAId);
        var profData = runWidgetServerScript('im-student-profile', null);
        var serialized = JSON.stringify(browseData) + JSON.stringify(profData);
        assert(
            'M4H-08_NO_SECRET_IN_PORTAL_DATA',
            serialized.indexOf('AIza') === -1 && serialized.indexOf('gemini_api_key') === -1,
            '0 secret markers in portal data payloads'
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
    gs.info('PHASE5_HARDENING_SUMMARY passed=' + passed + ' failed=' + failed + ' total=' + results.length + ' geminiCalls=0');
    if (failed > 0) {
        throw new Error('Phase 5 AI hardening verification failed (' + failed + ' failures).');
    }
})();
