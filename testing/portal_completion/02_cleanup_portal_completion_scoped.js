/**
 * InternMatch AI — Phase 4 Portal Completion Scoped Fixture Cleanup (SCOPED)
 *
 * Non-deployable local utility. Execute immediately after `01_test_portal_completion_runtime_global.js`:
 *   cd servicenow-app
 *   .\node_modules\.bin\now-sdk.cmd exec --scope x_2320703_internma --reason "Phase 4 Portal Completion scoped fixture cleanup" --file ..\testing\portal_completion\02_cleanup_portal_completion_scoped.js -a internmatch-pdi
 *
 * Safety:
 * - Executes inside `x_2320703_internma` scope (required because scoped tables enforce delete=false from global).
 * - Removes ONLY verified synthetic Phase 4 test fixtures (`P4 Test Period *`, `P4-SEC-*`, `P4 Test Placement *`,
 *   `im_p4_*` managed accounts, and assignment logs conclusively linked to those synthetic Phase 4 applications or sections).
 * - NEVER deletes unrelated assignment logs merely because `application` is null/missing, and NEVER deletes unrelated
 *   managed accounts merely because their referenced `sys_user` is missing.
 * - Preserves retained Member 1 fixtures (`IM-PLC-*`, `im_student_a`, etc.), Rence's preserved records, and all historical audit records.
 * - Explicitly detects and reports any failed deleteRecord() calls.
 */
(function () {
    var SCOPE = 'x_2320703_internma';
    var deleted = {
        assignment_logs: 0,
        evidence: 0,
        apps: 0,
        reqs: 0,
        placements: 0,
        enrollments: 0,
        sections: 0,
        periods: 0,
        managed_accounts: 0,
    };
    var failures = [];

    function safeDelete(gr, label) {
        gr.setWorkflow(false);
        var ok = Boolean(gr.deleteRecord());
        if (!ok) {
            failures.push(label + ':' + gr.getUniqueValue());
        }
        return ok;
    }

    // 1. Identify synthetic Phase 4 placements (`P4 Test Placement *`)
    var p4PlcIds = [];
    var plcGr = new GlideRecord(SCOPE + '_placement');
    plcGr.addQuery('title', 'STARTSWITH', 'P4 Test Placement ');
    plcGr.query();
    while (plcGr.next()) {
        p4PlcIds.push(String(plcGr.getUniqueValue()));
    }

    // 2. Delete applications, evidence, and assignment logs linked to synthetic Phase 4 placements
    if (p4PlcIds.length > 0) {
        var appGr = new GlideRecord(SCOPE + '_app');
        appGr.addQuery('placement', 'IN', p4PlcIds.join(','));
        appGr.query();
        while (appGr.next()) {
            var aid = String(appGr.getUniqueValue());
            var lgGr = new GlideRecord(SCOPE + '_assignment_log');
            lgGr.addQuery('application', aid);
            lgGr.query();
            while (lgGr.next()) {
                if (safeDelete(lgGr, 'assignment_log')) deleted.assignment_logs++;
            }
            var evGr = new GlideRecord(SCOPE + '_evidence');
            evGr.addQuery('application', aid);
            evGr.query();
            while (evGr.next()) {
                if (safeDelete(evGr, 'evidence')) deleted.evidence++;
            }
            if (safeDelete(appGr, 'app')) deleted.apps++;
        }

        // Delete requirements linked to synthetic Phase 4 placements
        var reqGr = new GlideRecord(SCOPE + '_req');
        reqGr.addQuery('placement', 'IN', p4PlcIds.join(','));
        reqGr.query();
        while (reqGr.next()) {
            if (safeDelete(reqGr, 'req')) deleted.reqs++;
        }

        // Delete synthetic Phase 4 placements
        var plcDel = new GlideRecord(SCOPE + '_placement');
        plcDel.addQuery('sys_id', 'IN', p4PlcIds.join(','));
        plcDel.query();
        while (plcDel.next()) {
            if (safeDelete(plcDel, 'placement')) deleted.placements++;
        }
    }

    // 3. Identify synthetic Phase 4 periods (`P4 Test Period *`) and sections (`P4-SEC-*`)
    var p4PeriodIds = [];
    var perGr = new GlideRecord(SCOPE + '_academic_period');
    perGr.addQuery('name', 'STARTSWITH', 'P4 Test Period ');
    perGr.query();
    while (perGr.next()) {
        p4PeriodIds.push(String(perGr.getUniqueValue()));
    }

    var p4SecIds = [];
    var secGr = new GlideRecord(SCOPE + '_section');
    var qcSec = secGr.addQuery('name', 'STARTSWITH', 'P4-SEC-');
    if (p4PeriodIds.length > 0) {
        qcSec.addOrCondition('academic_period', 'IN', p4PeriodIds.join(','));
    }
    secGr.query();
    while (secGr.next()) {
        p4SecIds.push(String(secGr.getUniqueValue()));
    }

    // 4. Delete assignment logs and enrollments conclusively linked to synthetic Phase 4 sections/periods
    //    (executed BEFORE deleting sections so section ownership is preserved)
    if (p4SecIds.length > 0) {
        var secLogGr = new GlideRecord(SCOPE + '_assignment_log');
        secLogGr.addQuery('section', 'IN', p4SecIds.join(','));
        secLogGr.query();
        while (secLogGr.next()) {
            if (safeDelete(secLogGr, 'section_assignment_log')) deleted.assignment_logs++;
        }
    }

    if (p4SecIds.length > 0 || p4PeriodIds.length > 0) {
        var enrGr = new GlideRecord(SCOPE + '_enrollment');
        var qcEnr = null;
        if (p4SecIds.length > 0) {
            qcEnr = enrGr.addQuery('section', 'IN', p4SecIds.join(','));
        }
        if (p4PeriodIds.length > 0) {
            if (qcEnr) qcEnr.addOrCondition('academic_period', 'IN', p4PeriodIds.join(','));
            else enrGr.addQuery('academic_period', 'IN', p4PeriodIds.join(','));
        }
        enrGr.query();
        while (enrGr.next()) {
            if (safeDelete(enrGr, 'enrollment')) deleted.enrollments++;
        }
    }

    // 5. Delete synthetic Phase 4 sections and periods
    if (p4SecIds.length > 0) {
        var secDel = new GlideRecord(SCOPE + '_section');
        secDel.addQuery('sys_id', 'IN', p4SecIds.join(','));
        secDel.query();
        while (secDel.next()) {
            if (safeDelete(secDel, 'section')) deleted.sections++;
        }
    }
    if (p4PeriodIds.length > 0) {
        var perDel = new GlideRecord(SCOPE + '_academic_period');
        perDel.addQuery('sys_id', 'IN', p4PeriodIds.join(','));
        perDel.query();
        while (perDel.next()) {
            if (safeDelete(perDel, 'academic_period')) deleted.periods++;
        }
    }

    // 6. Delete managed accounts strictly for verified synthetic `im_p4_*` users ONLY
    //    (never delete unrelated managed accounts merely because their sys_user reference is missing)
    var p4UserIds = [];
    var uGr = new GlideRecord('sys_user');
    uGr.addQuery('user_name', 'STARTSWITH', 'im_p4_');
    uGr.query();
    while (uGr.next()) {
        p4UserIds.push(String(uGr.getUniqueValue()));
    }
    if (p4UserIds.length > 0) {
        var maGr = new GlideRecord(SCOPE + '_managed_account');
        maGr.addQuery('user', 'IN', p4UserIds.join(','));
        maGr.query();
        while (maGr.next()) {
            if (safeDelete(maGr, 'managed_account')) deleted.managed_accounts++;
        }
    }

    gs.info('[IM-P4-SCOPED-CLEANUP] deleted=' + JSON.stringify(deleted) + ' failures=' + failures.length + (failures.length ? ' detail=' + failures.join(';') : ''));
    if (failures.length > 0) {
        throw new Error('Phase 4 scoped cleanup had ' + failures.length + ' failure(s): ' + failures.join('; '));
    }
})();
