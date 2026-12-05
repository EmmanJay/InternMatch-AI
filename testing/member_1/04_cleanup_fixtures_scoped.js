/**
 * InternMatch AI — Member 1 Safe Test Record Cleanup (SCOPED)
 *
 * WARNING — DO NOT RUN DURING ROUTINE PHASE 2–5 TESTING!
 * This script wipes the RETAINED Member 1 synthetic baseline (`im_student_a` profile,
 * `[IM-TEST-FIXTURE]` placements/requirements, and linked applications/evidence) required
 * by downstream regression and AI integration suites.
 *
 * Safety Guard: Set `ALLOW_RETAINED_FIXTURE_WIPE = true` explicitly ONLY when a full
 * Member 1 baseline teardown is intentionally authorized by the Project Lead.
 */
(function () {
    var ALLOW_RETAINED_FIXTURE_WIPE = false;
    if (!ALLOW_RETAINED_FIXTURE_WIPE) {
        gs.warn('[IM-CLEANUP-SCOPED] ABORTED: Retained Member 1 fixture wipe is disabled by default. Do not run 04_cleanup_fixtures_scoped.js during unrelated phases.');
        return;
    }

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
