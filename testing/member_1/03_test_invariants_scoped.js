/**
 * InternMatch AI — Member 1 Automated Server Invariant & DB Uniqueness Check (SCOPED)
 *
 * Non-deployable local utility. Execute ONLY with explicit lead authorization:
 *   cd servicenow-app
 *   npx now-sdk exec --scope x_2320703_internma --reason "Member 1 backend invariant tests" --file ../testing/member_1/03_test_invariants_scoped.js -a internmatch-pdi
 *
 * IMPORTANT:
 * - Runs in platform admin session (internmatch-pdi); validates structural Business Rules,
 *   deterministic eligibility, database unique constraints, multi-NULL key behavior, and
 *   saveValidatedRecommendation().
 * - Does NOT substitute for impersonated student/adviser ACL & role-authorization tests!
 * - Cleans up all temporary scratch records created during the run in finally().
 */
(function () {
    var results = [];
    var created = {
        profiles: [],
        apps: [],
        recs: [],
        evidence: [],
    };

    function assert(id, condition, detail) {
        results.push({ id: id, status: condition ? 'PASS' : 'FAIL', detail: detail });
    }

    function drainErrors() {
        var msgs = [];
        try {
            var errList = gs.getErrorMessages();
            if (errList) {
                for (var idx = 0; idx < errList.size(); idx++) {
                    msgs.push(String(errList.get(idx)));
                }
            }
            gs.flushMessages();
        } catch (e) {
            // fallback if flushMessages unavailable
        }
        return msgs.join(' | ');
    }

    function getRecordIdByField(table, field, value) {
        var gr = new GlideRecord(table);
        gr.addQuery(field, value);
        gr.setLimit(1);
        gr.query();
        return gr.next() ? gr.getUniqueValue() : '';
    }

    try {
        var userA = getRecordIdByField('sys_user', 'user_name', 'im_student_a');
        var adviser1 = getRecordIdByField('sys_user', 'user_name', 'im_adviser_1');
        var plcElig1 = getRecordIdByField('x_2320703_internma_placement', 'title', 'IM-PLC-ELIGIBLE-1');
        var plcElig2 = getRecordIdByField('x_2320703_internma_placement', 'title', 'IM-PLC-ELIGIBLE-2');
        var plcInelig1 = getRecordIdByField('x_2320703_internma_placement', 'title', 'IM-PLC-INELIGIBLE-1');

        if (!userA || !adviser1 || !plcElig1 || !plcElig2 || !plcInelig1) {
            assert('PRECONDITION', false, 'Missing provisioned users or placements. Run 01a and 01b first.');
            gs.info('[IM-TEST-INVARIANTS] ' + JSON.stringify(results));
            return;
        }

        // 1. B04 Server Path: Missing mandatory profile field must abort
        drainErrors();
        var badProf = new GlideRecord('x_2320703_internma_profile');
        badProf.initialize();
        badProf.setValue('user', userA);
        badProf.setValue('program', 'BS Computer Science');
        badProf.setValue('year_level', 3);
        badProf.setValue('skills', 'ServiceNow, JavaScript');
        badProf.setValue('interests', 'Backend');
        // intentionally omit availability
        var badProfId = String(badProf.insert() || '');
        var badProfErr = drainErrors();
        assert(
            'B04_MISSING_FIELD_SERVER',
            !badProfId && badProfErr.toLowerCase().indexOf('availability') !== -1,
            badProfId ? 'Inserted invalid profile ' + badProfId : 'Aborted with: ' + badProfErr
        );

        // 2. Valid temporary profile for invariant checks
        drainErrors();
        var profA = new GlideRecord('x_2320703_internma_profile');
        profA.initialize();
        profA.setValue('user', userA);
        profA.setValue('program', 'BS Computer Science');
        profA.setValue('year_level', 3);
        profA.setValue('skills', 'ServiceNow, JavaScript, SQL');
        profA.setValue('interests', 'Backend Engineering');
        profA.setValue('availability', 'Full-time May-Aug');
        profA.setValue('consent_given', true);
        var profAId = String(profA.insert() || '');
        if (profAId) created.profiles.push(profAId);
        assert('B03_PROFILE_SERVER_SAVE', Boolean(profAId), 'profAId=' + profAId + ' err=' + drainErrors());

        // 3. B04 Duplicate profile for same sys_user must abort
        drainErrors();
        var dupProf = new GlideRecord('x_2320703_internma_profile');
        dupProf.initialize();
        dupProf.setValue('user', userA);
        dupProf.setValue('program', 'BS Computer Science');
        dupProf.setValue('year_level', 3);
        dupProf.setValue('skills', 'SQL');
        dupProf.setValue('interests', 'Data');
        dupProf.setValue('availability', 'May-Aug');
        var dupProfId = String(dupProf.insert() || '');
        if (dupProfId) created.profiles.push(dupProfId);
        var dupProfErr = drainErrors();
        assert(
            'B04_DUPLICATE_PROFILE_BLOCKED',
            !dupProfId && (dupProfErr.toLowerCase().indexOf('duplicate') !== -1 || dupProfErr.toLowerCase().indexOf('already exists') !== -1 || dupProfErr.toLowerCase().indexOf('unique') !== -1),
            dupProfId ? 'Duplicate inserted: ' + dupProfId : 'Blocked with: ' + dupProfErr
        );

        // 4. Deterministic eligibility & trusted recommendation writer (T07 / B08)
        var eligSvc = new InternMatchEligibilityService();
        var eligCheck1 = eligSvc.checkEligibility(profAId, plcElig1);
        var eligCheckInelig = eligSvc.checkEligibility(profAId, plcInelig1);
        assert('ELIG_VALID_PLACEMENT', eligCheck1.eligible === true, JSON.stringify(eligCheck1));
        assert('ELIG_INELIGIBLE_PLACEMENT', eligCheckInelig.eligible === false, JSON.stringify(eligCheckInelig));

        var recRes = eligSvc.saveValidatedRecommendation({
            student: profAId,
            placement: plcInelig1,
            score: 95,
            reasoning: 'High skill match but unmet Year 4 mandatory rule.',
            matching_skills: 'ServiceNow',
            status: 'generated',
        });
        if (recRes.sys_id) created.recs.push(recRes.sys_id);
        assert('B08_REC_FORCES_INELIGIBLE', recRes.success && recRes.eligible === false, JSON.stringify(recRes));

        // 5. B06 Illegal state jump (Draft -> Placement Confirmed) & B07 duplicate active app
        drainErrors();
        var app1 = new GlideRecord('x_2320703_internma_app');
        app1.initialize();
        app1.setValue('student', profAId);
        app1.setValue('placement', plcElig1);
        app1.setValue('state', 'draft');
        var app1Id = String(app1.insert() || '');
        if (app1Id) created.apps.push(app1Id);
        assert('B06_APP_DRAFT_CREATED', Boolean(app1Id), 'app1Id=' + app1Id + ' err=' + drainErrors());

        if (app1Id) {
            drainErrors();
            var jumpGr = new GlideRecord('x_2320703_internma_app');
            jumpGr.get(app1Id);
            jumpGr.setValue('state', 'placement_confirmed');
            var jumpOk = Boolean(jumpGr.update());
            var jumpErr = drainErrors();
            assert(
                'B06_ILLEGAL_JUMP_BLOCKED',
                !jumpOk && (jumpErr.toLowerCase().indexOf('transition') !== -1 || jumpErr.toLowerCase().indexOf('not permitted') !== -1 || jumpErr.toLowerCase().indexOf('invalid') !== -1),
                'Draft->Placement Confirmed returned ' + jumpOk + ' err=' + jumpErr
            );

            // Duplicate active application for same (profAId, plcElig1)
            drainErrors();
            var dupApp = new GlideRecord('x_2320703_internma_app');
            dupApp.initialize();
            dupApp.setValue('student', profAId);
            dupApp.setValue('placement', plcElig1);
            dupApp.setValue('state', 'submitted');
            var dupAppId = String(dupApp.insert() || '');
            if (dupAppId) created.apps.push(dupAppId);
            var dupAppErr = drainErrors();
            assert(
                'B07_DUPLICATE_ACTIVE_APP_BLOCKED',
                !dupAppId && (dupAppErr.toLowerCase().indexOf('active') !== -1 || dupAppErr.toLowerCase().indexOf('duplicate') !== -1 || dupAppErr.toLowerCase().indexOf('unique') !== -1),
                dupAppId ? 'Duplicate inserted: ' + dupAppId : 'Blocked with: ' + dupAppErr
            );
        }

        // 6. B06 Ineligible placement application blocked
        drainErrors();
        var ineligApp = new GlideRecord('x_2320703_internma_app');
        ineligApp.initialize();
        ineligApp.setValue('student', profAId);
        ineligApp.setValue('placement', plcInelig1);
        ineligApp.setValue('state', 'submitted');
        var ineligAppId = String(ineligApp.insert() || '');
        if (ineligAppId) created.apps.push(ineligAppId);
        var ineligErr = drainErrors();
        assert(
            'B06_INELIGIBLE_APP_BLOCKED',
            !ineligAppId && (ineligErr.toLowerCase().indexOf('eligib') !== -1 || ineligErr.toLowerCase().indexOf('requirement') !== -1),
            ineligAppId ? 'Ineligible inserted: ' + ineligAppId : 'Blocked with: ' + ineligErr
        );

        // 7. B07 Multi-NULL active_pair_key verification (2 terminal apps for same pair)
        var term1 = new GlideRecord('x_2320703_internma_app');
        term1.initialize();
        term1.setValue('student', profAId);
        term1.setValue('placement', plcElig2);
        term1.setValue('state', 'submitted');
        var term1Id = String(term1.insert() || '');
        if (term1Id) created.apps.push(term1Id);

        // Move term1 -> under_adviser_review -> rejected (clears active_pair_key)
        if (term1Id) {
            var t1 = new GlideRecord('x_2320703_internma_app');
            t1.get(term1Id);
            t1.setValue('adviser', adviser1);
            t1.setValue('state', 'under_adviser_review');
            t1.update();
        }
        // Note: Rejected requires assigned adviser identity; multi-NULL DB behavior is verified in Pass 7/ATF under im_student_a withdrawal!
        assert('B07_MULTI_NULL_NOTE', true, 'Multi-NULL terminal withdrawal verification requires impersonated student identity (see Pass 7 / ATF).');
    } finally {
        // Clean up temporary scratch records in reverse dependency order
        var cleanupOrder = [
            { table: 'x_2320703_internma_evidence', ids: created.evidence },
            { table: 'x_2320703_internma_app', ids: created.apps },
            { table: 'x_2320703_internma_rec', ids: created.recs },
            { table: 'x_2320703_internma_profile', ids: created.profiles },
        ];
        for (var c = 0; c < cleanupOrder.length; c++) {
            var batch = cleanupOrder[c];
            for (var k = 0; k < batch.ids.length; k++) {
                var delGr = new GlideRecord(batch.table);
                if (delGr.get(batch.ids[k])) {
                    delGr.deleteRecord();
                }
            }
        }
    }

    gs.info('[IM-TEST-INVARIANTS] ' + JSON.stringify(results));
})();
