/**
 * InternMatch AI — Member 1 Safe Test Record Cleanup (SCOPED)
 *
 * Non-deployable local utility. Execute ONLY with explicit lead authorization:
 *   cd servicenow-app
 *   npx now-sdk exec --scope x_2320703_internma --reason "Member 1 test fixture cleanup" --file ../testing/member_1/04_cleanup_fixtures_scoped.js -a internmatch-pdi
 *
 * Safety:
 * - Removes ONLY records linked to im_* test users or [IM-TEST-FIXTURE] placements/requirements.
 * - Deletes in strict reverse-dependency order (evidence -> apps -> recommendations -> profiles -> requirements -> placements).
 * - Never touches unrelated records.
 */
(function () {
    var deleted = { evidence: 0, apps: 0, recs: 0, profiles: 0, reqs: 0, placements: 0 };

    // 1. Collect test user sys_ids (im_student_a, im_student_b, etc. carrying [IM-TEST-FIXTURE])
    var testUserIds = [];
    var uGr = new GlideRecord('sys_user');
    uGr.addQuery('user_name', 'STARTSWITH', 'im_');
    uGr.addQuery('title', '[IM-TEST-FIXTURE]');
    uGr.query();
    while (uGr.next()) {
        testUserIds.push(uGr.getUniqueValue());
    }

    // 2. Collect test profile sys_ids
    var testProfileIds = [];
    if (testUserIds.length > 0) {
        var pGr = new GlideRecord('x_2320703_internma_profile');
        pGr.addQuery('user', 'IN', testUserIds.join(','));
        pGr.query();
        while (pGr.next()) {
            testProfileIds.push(pGr.getUniqueValue());
        }
    }

    // 3. Collect test placement sys_ids
    var testPlacementIds = [];
    var plcGr = new GlideRecord('x_2320703_internma_placement');
    plcGr.addQuery('description', 'CONTAINS', '[IM-TEST-FIXTURE]');
    plcGr.query();
    while (plcGr.next()) {
        testPlacementIds.push(plcGr.getUniqueValue());
    }

    // 4. Delete test applications & their evidence
    var appIds = [];
    if (testProfileIds.length > 0 || testPlacementIds.length > 0) {
        var appGr = new GlideRecord('x_2320703_internma_app');
        var qc = null;
        if (testProfileIds.length > 0) {
            qc = appGr.addQuery('student', 'IN', testProfileIds.join(','));
        }
        if (testPlacementIds.length > 0) {
            if (qc) qc.addOrCondition('placement', 'IN', testPlacementIds.join(','));
            else appGr.addQuery('placement', 'IN', testPlacementIds.join(','));
        }
        appGr.query();
        while (appGr.next()) {
            appIds.push(appGr.getUniqueValue());
        }
    }

    if (appIds.length > 0) {
        var evGr = new GlideRecord('x_2320703_internma_evidence');
        evGr.addQuery('application', 'IN', appIds.join(','));
        evGr.query();
        while (evGr.next()) {
            evGr.deleteRecord();
            deleted.evidence++;
        }

        var delApp = new GlideRecord('x_2320703_internma_app');
        delApp.addQuery('sys_id', 'IN', appIds.join(','));
        delApp.query();
        while (delApp.next()) {
            delApp.deleteRecord();
            deleted.apps++;
        }
    }

    // 5. Delete test recommendations
    if (testProfileIds.length > 0) {
        var recGr = new GlideRecord('x_2320703_internma_rec');
        recGr.addQuery('student', 'IN', testProfileIds.join(','));
        recGr.query();
        while (recGr.next()) {
            recGr.deleteRecord();
            deleted.recs++;
        }

        var delProf = new GlideRecord('x_2320703_internma_profile');
        delProf.addQuery('sys_id', 'IN', testProfileIds.join(','));
        delProf.query();
        while (delProf.next()) {
            delProf.deleteRecord();
            deleted.profiles++;
        }
    }

    // 6. Delete test requirements & placements
    if (testPlacementIds.length > 0) {
        var reqGr = new GlideRecord('x_2320703_internma_req');
        reqGr.addQuery('placement', 'IN', testPlacementIds.join(','));
        reqGr.query();
        while (reqGr.next()) {
            reqGr.deleteRecord();
            deleted.reqs++;
        }

        var delPlc = new GlideRecord('x_2320703_internma_placement');
        delPlc.addQuery('sys_id', 'IN', testPlacementIds.join(','));
        delPlc.query();
        while (delPlc.next()) {
            delPlc.deleteRecord();
            deleted.placements++;
        }
    }

    gs.info('[IM-CLEANUP-SCOPED] ' + JSON.stringify(deleted));
})();
