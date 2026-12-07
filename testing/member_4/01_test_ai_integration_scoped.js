/**
 * InternMatch AI — Member 4 live AI integration verification (scoped)
 *
 * cd servicenow-app
 * npx now-sdk exec --scope x_2320703_internma --reason "Member 4 AI integration regression" --file ../testing/member_4/01_test_ai_integration_scoped.js -a internmatch-pdi
 */
(function () {
    var SCOPE = 'x_2320703_internma';
    var PROFILE_TABLE = SCOPE + '_profile';
    var results = [];
    var createdRecs = [];

    function assert(id, condition, detail) {
        results.push({ id: id, status: condition ? 'PASS' : 'FAIL', detail: String(detail || '') });
    }

    function getUserId(userName) {
        var u = new GlideRecord('sys_user');
        u.addQuery('user_name', userName);
        u.query();
        return u.next() ? u.getUniqueValue() : '';
    }

    function getStudentProfileId(userId) {
        var p = new GlideRecord(PROFILE_TABLE);
        p.addQuery('user', userId);
        p.query();
        return p.next() ? p.getUniqueValue() : '';
    }

    function getPlacementId(title) {
        var plc = new GlideRecord(SCOPE + '_placement');
        plc.addQuery('title', title);
        plc.query();
        return plc.next() ? plc.getUniqueValue() : '';
    }

    function withRetries(label, maxAttempts, fn) {
        var attempt = 0;
        var last = null;
        while (attempt < maxAttempts) {
            attempt++;
            try {
                last = fn(attempt);
            } catch (e) {
                last = { ok: false, error: String(e) };
            }
            if (!last) continue;
            if (last.ok === true || last.success === true) {
                if (attempt > 1) {
                    gs.info('[IM-M4-RETRY] ' + label + ' succeeded on attempt ' + attempt);
                }
                return last;
            }
            var err = String(last.error || '');
            // Retry only transient transport/network style failures.
            if (err.indexOf('HTTP 0') === -1 && err.indexOf('transport error') === -1 && err.indexOf('timeout') === -1) {
                break;
            }
        }
        return last || { ok: false, error: label + ' failed with no result.' };
    }
    function getLatestPdfAttachmentId(profileSysId) {
        var a = new GlideRecord('sys_attachment');
        a.addQuery('table_name', PROFILE_TABLE);
        a.addQuery('table_sys_id', profileSysId);
        a.addQuery('file_name', 'ENDSWITH', '.pdf');
        a.orderByDesc('sys_created_on');
        a.setLimit(1);
        a.query();
        return a.next() ? a.getUniqueValue() : '';
    }

    var studentA = getUserId('im_student_a');
    var profA = getStudentProfileId(studentA);
    var ai = new InternMatchAiClient();
    var processor = new InternMatchDocumentProcessor();
    var matching = new InternMatchMatchingService();
    var eligSvc = new InternMatchEligibilityService();

    assert('M4-AI-01_CONFIGURED', ai.isConfigured(), 'Gemini key configured=' + ai.isConfigured());

    var ping = withRetries('ping', 3, function () { return ai.ping(); });
    assert('M4-AI-02_PING', ping.ok === true, ping.ok ? 'ping ok' : ping.error);

    assert('M4-AI-03_STUDENT_PROFILE', Boolean(profA), 'studentA profile=' + profA);

    if (profA) {
        var missingRes = processor.processResume('', '');
        assert('M4-EXT-01_MISSING_IDS', missingRes.success === false, missingRes.error);

        var noConsentProf = new GlideRecord(PROFILE_TABLE);
        if (noConsentProf.get(profA)) {
            var savedConsent = noConsentProf.getValue('consent_given');
            noConsentProf.setValue('consent_given', false);
            noConsentProf.update();
            var consentBlock = processor.processResume(profA, '00000000000000000000000000000001');
            assert('M4-EXT-02_CONSENT', consentBlock.success === false, consentBlock.error);
            noConsentProf.setValue('consent_given', savedConsent);
            noConsentProf.update();
        }

        // Scoped-safe happy path: use latest existing profile PDF attachment.
        var attId = getLatestPdfAttachmentId(profA);
        if (attId) {
            var profGr = new GlideRecord(PROFILE_TABLE);
            if (profGr.get(profA)) {
                profGr.setValue('consent_given', true);
                profGr.setValue('extraction_status', 'not_started');
                profGr.setValue('extraction_error', '');
                profGr.update();
            }

            var extract = withRetries('extractResume', 3, function () {
                var reset = new GlideRecord(PROFILE_TABLE);
                if (reset.get(profA)) {
                    reset.setValue('extraction_status', 'not_started');
                    reset.setValue('extraction_error', '');
                    reset.update();
                }
                return processor.processResume(profA, attId);
            });
            assert('M4-EXT-03_HAPPY', extract.success === true, extract.success ? 'status=' + extract.status : extract.error);
            if (extract.success) {
                assert('M4-EXT-04_JSON', Boolean(extract.data && extract.data.skills !== undefined), JSON.stringify(extract.data).substring(0, 240));
            }
        } else {
            assert('M4-EXT-03_HAPPY', false, 'No profile PDF attachment found for happy-path extraction test.');
        }
    }

    if (profA) {
        var matchRes = withRetries('generateRecommendations', 3, function () { return matching.generateRecommendations(profA); });
        assert('M4-MATCH-01_GENERATE', matchRes.success === true, matchRes.success ? 'generated=' + matchRes.generated : matchRes.error);
        if (matchRes.results) {
            for (var i = 0; i < matchRes.results.length; i++) {
                if (matchRes.results[i].sys_id) createdRecs.push(matchRes.results[i].sys_id);
            }
        }
        var plcInelig = getPlacementId('IM-PLC-INELIGIBLE-1');
        if (plcInelig) {
            var forced = eligSvc.saveValidatedRecommendation({
                student: profA,
                placement: plcInelig,
                score: 99,
                reasoning: 'AI attempted high score on ineligible placement.',
                matching_skills: 'Test',
                status: 'generated',
            });
            assert('M4-MATCH-02_ELIGIBILITY_GATE', forced.success && forced.eligible === false, JSON.stringify(forced));
        }
    }

    // Forced failure mode (does not require invalid API key)
    gs.setProperty('x_2320703_internma.ai_force_fail', 'true');
    var failPing = ai.ping();
    gs.setProperty('x_2320703_internma.ai_force_fail', 'false');
    assert('M4-AI-04_FORCE_FAIL', failPing.ok === false, failPing.error);

    gs.info('InternMatch Member 4 AI Integration Results');
    var pass = 0;
    var fail = 0;
    for (var r = 0; r < results.length; r++) {
        if (results[r].status === 'PASS') pass++;
        else fail++;
        gs.info(results[r].id + ': ' + results[r].status + ' — ' + results[r].detail);
    }
    gs.info('SUMMARY pass=' + pass + ' fail=' + fail);
})();