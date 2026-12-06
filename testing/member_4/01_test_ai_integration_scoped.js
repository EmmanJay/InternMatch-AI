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

    // Minimal valid PDF (Hello)
    var miniPdfB64 =
        'JVBERi0xLjQKMSAwIG9iago8PAovVHlwZSAvQ2F0YWxvZwovUGFnZXMgMiAwIFIKPj4KZW5kb2JqCjIgMCBvYmoKPDwKL1R5cGUgL1BhZ2VzCi9LaWRzIFszIDAgUl0KL0NvdW50IDEKPj4KZW5kb2JqCjMgMCBvYmoKPDwKL1R5cGUgL1BhZ2UKL1BhcmVudCAyIDAgUgovTWVkaWFCb3ggWzAgMCAyMDAgMjAwXQovQ29udGVudHMgNCAwIFIKPj4KZW5kb2JqCjQgMCBvYmoKPDwKL0xlbmd0aCA0NAo+PgpzdHJlYW0KQlQKL0YxIDEyIFRmCjEwIDEwMCBUZAooSGVsbG8pIFRqCkVUCmVuZHN0cmVhbQplbmRvYmoKeHJlZgowIDUKMDAwMDAwMDAwMCA2NTUzNSBmIAowMDAwMDAwMDEwIDAwMDAwIG4gCjAwMDAwMDAwNjAgMDAwMDAgbiAKMDAwMDAwMDExNSAwMDAwMCBuIAowMDAwMDAwMjEyIDAwMDAwIG4gCnRyYWlsZXIKPDwKL1NpemUgNQovUm9vdCAxIDAgUgo+PgpzdGFydHhyZWYKMjk3CiUlRU9G';

    var studentA = getUserId('im_student_a');
    var profA = getStudentProfileId(studentA);
    var ai = new InternMatchAiClient();
    var processor = new InternMatchDocumentProcessor();
    var matching = new InternMatchMatchingService();
    var eligSvc = new InternMatchEligibilityService();

    assert('M4-AI-01_CONFIGURED', ai.isConfigured(), 'Gemini key configured=' + ai.isConfigured());

    var ping = ai.ping();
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

        // Synthetic attachment + extraction happy path (scoped fixture; cleaned below)
        var att = new GlideSysAttachment();
        var attId = String(
            att.write(
                PROFILE_TABLE,
                profA,
                'im_m4_resume_test.pdf',
                'application/pdf',
                GlideStringUtil.base64DecodeAsBytes(miniPdfB64)
            ) || ''
        );

        if (attId) {
            var profGr = new GlideRecord(PROFILE_TABLE);
            if (profGr.get(profA)) {
                profGr.setValue('consent_given', true);
                profGr.setValue('extraction_status', 'not_started');
                profGr.setValue('extraction_error', '');
                profGr.update();
            }

            var extract = processor.processResume(profA, attId);
            assert('M4-EXT-03_HAPPY', extract.success === true, extract.success ? 'status=' + extract.status : extract.error);
            if (extract.success) {
                assert('M4-EXT-04_JSON', Boolean(extract.data && extract.data.skills !== undefined), JSON.stringify(extract.data).substring(0, 240));
            }

            att.deleteAttachment(attId);
        } else {
            assert('M4-EXT-03_HAPPY', false, 'Failed to create synthetic PDF attachment.');
        }
    }

    if (profA) {
        var matchRes = matching.generateRecommendations(profA);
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

    gs.print('InternMatch Member 4 AI Integration Results');
    var pass = 0;
    var fail = 0;
    for (var r = 0; r < results.length; r++) {
        if (results[r].status === 'PASS') pass++;
        else fail++;
        gs.print(results[r].id + ': ' + results[r].status + ' — ' + results[r].detail);
    }
    gs.print('SUMMARY pass=' + pass + ' fail=' + fail);
})();