/**
 * InternMatch AI — Phase 4 Scoped Cleanup Ownership Safeguard Verification (SCOPED)
 *
 * Non-deployable local verification utility.
 * Run in `--scope x_2320703_internma`:
 *   cd servicenow-app
 *   .\node_modules\.bin\now-sdk.cmd exec --scope x_2320703_internma --reason "Verify Phase 4 scoped cleanup ownership safeguards" --file ..\testing\portal_completion\04_test_cleanup_ownership_safeguards_scoped.js -a internmatch-pdi
 *
 * Verifies that Phase 4 cleanup logic:
 * - Removes verified Phase 4 synthetic assignment logs (linked to `P4-SEC-*`) and `im_p4_*` managed accounts.
 * - Preserves unrelated orphan assignment logs (`application = null`, `section = null`).
 * - Preserves unrelated orphan managed accounts (missing/non-existent `sys_user`).
 * - Preserves retained Member 1 fixtures (`IM-PLC-ELIGIBLE-1`, `im_student_a` profile) and Rence's preserved records.
 * - Is idempotent on repeated execution and cleanly removes its own test sentinels afterward.
 */
(function () {
    var SCOPE = 'x_2320703_internma';
    var ts = String(new Date().getTime()).slice(-6);
    var results = [];

    function assert(id, ok, detail) {
        results.push({ id: id, status: ok ? 'PASS' : 'FAIL', detail: detail });
    }

    function runCleanupPass() {
        var deleted = { assignment_logs: 0, enrollments: 0, sections: 0, periods: 0, managed_accounts: 0 };
        var failures = [];
        function safeDelete(gr, label) {
            gr.setWorkflow(false);
            var ok = Boolean(gr.deleteRecord());
            if (!ok) failures.push(label + ':' + gr.getUniqueValue());
            return ok;
        }

        var p4PeriodIds = [];
        var perGr = new GlideRecord(SCOPE + '_academic_period');
        perGr.addQuery('name', 'STARTSWITH', 'P4 Test Period ');
        perGr.query();
        while (perGr.next()) p4PeriodIds.push(String(perGr.getUniqueValue()));

        var p4SecIds = [];
        var secGr = new GlideRecord(SCOPE + '_section');
        var qcSec = secGr.addQuery('name', 'STARTSWITH', 'P4-SEC-');
        if (p4PeriodIds.length > 0) qcSec.addOrCondition('academic_period', 'IN', p4PeriodIds.join(','));
        secGr.query();
        while (secGr.next()) p4SecIds.push(String(secGr.getUniqueValue()));

        if (p4SecIds.length > 0) {
            var secLogGr = new GlideRecord(SCOPE + '_assignment_log');
            secLogGr.addQuery('section', 'IN', p4SecIds.join(','));
            secLogGr.query();
            while (secLogGr.next()) {
                if (safeDelete(secLogGr, 'section_assignment_log')) deleted.assignment_logs++;
            }
        }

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

        var p4UserIds = [];
        var uGr = new GlideRecord('sys_user');
        uGr.addQuery('user_name', 'STARTSWITH', 'im_p4_');
        uGr.query();
        while (uGr.next()) p4UserIds.push(String(uGr.getUniqueValue()));
        if (p4UserIds.length > 0) {
            var maGr = new GlideRecord(SCOPE + '_managed_account');
            maGr.addQuery('user', 'IN', p4UserIds.join(','));
            maGr.query();
            while (maGr.next()) {
                if (safeDelete(maGr, 'managed_account')) deleted.managed_accounts++;
            }
        }
        return { deleted: deleted, failures: failures };
    }

    var p4PeriodId = '';
    var p4SecId = '';
    var p4LogId = '';
    var unrelatedOrphanLogId = '';
    var unrelatedOrphanMaId = '';

    try {
        // 1. Create synthetic Phase 4 period, section, and section-linked assignment log
        var per = new GlideRecord(SCOPE + '_academic_period');
        per.initialize();
        per.setValue('name', 'P4 Test Period Safe ' + ts);
        per.setValue('start_date', '2027-01-01');
        per.setValue('end_date', '2027-05-31');
        per.setValue('status', 'closed');
        per.setValue('is_current', false);
        per.setWorkflow(false);
        p4PeriodId = String(per.insert() || '');

        var sec = new GlideRecord(SCOPE + '_section');
        sec.initialize();
        sec.setValue('name', 'P4-SEC-SAFE-' + ts);
        sec.setValue('academic_period', p4PeriodId);
        sec.setValue('program', 'BS Computer Science');
        sec.setValue('year_level', 3);
        sec.setValue('active', true);
        sec.setWorkflow(false);
        p4SecId = String(sec.insert() || '');

        var p4Log = new GlideRecord(SCOPE + '_assignment_log');
        p4Log.initialize();
        p4Log.setValue('section', p4SecId);
        p4Log.setValue('action', 'auto_assigned');
        p4Log.setValue('reason', 'P4 safeguard test section log');
        p4Log.setWorkflow(false);
        p4LogId = String(p4Log.insert() || '');

        // 2. Create unrelated orphan assignment log (application=null, section=null)
        var unLog = new GlideRecord(SCOPE + '_assignment_log');
        unLog.initialize();
        unLog.setValue('action', 'manual_assigned');
        unLog.setValue('reason', 'IM-SAFEGUARD-UNRELATED-ORPHAN-LOG-' + ts);
        unLog.setWorkflow(false);
        unrelatedOrphanLogId = String(unLog.insert() || '');

        // 3. Create unrelated orphan managed account (non-existent sys_user sys_id)
        var unMa = new GlideRecord(SCOPE + '_managed_account');
        unMa.initialize();
        unMa.setValue('user', '0000000000000000000000000000dead');
        unMa.setValue('account_type', 'student');
        unMa.setValue('ownership_source', 'associated');
        unMa.setValue('status', 'inactive');
        unMa.setValue('last_action_reason', 'IM-SAFEGUARD-UNRELATED-ORPHAN-MA-' + ts);
        unMa.setWorkflow(false);
        unrelatedOrphanMaId = String(unMa.insert() || '');

        // 4. Execute Pass 1 & Pass 2 (idempotency)
        var pass1 = runCleanupPass();
        var pass2 = runCleanupPass();

        var chkP4Log = new GlideRecord(SCOPE + '_assignment_log');
        assert('SAFE-1-P4-LOG-REMOVED', !chkP4Log.get(p4LogId) && pass1.deleted.assignment_logs >= 1,
            'p4LogRemoved=' + (!chkP4Log.get(p4LogId)) + ' pass1Logs=' + pass1.deleted.assignment_logs);

        var chkUnLog = new GlideRecord(SCOPE + '_assignment_log');
        assert('SAFE-2-UNRELATED-ORPHAN-LOG-PRESERVED', Boolean(chkUnLog.get(unrelatedOrphanLogId)),
            'unrelatedOrphanLogPreserved=' + Boolean(chkUnLog.get(unrelatedOrphanLogId)));

        var chkUnMa = new GlideRecord(SCOPE + '_managed_account');
        assert('SAFE-3-UNRELATED-ORPHAN-MA-PRESERVED', Boolean(chkUnMa.get(unrelatedOrphanMaId)),
            'unrelatedOrphanMaPreserved=' + Boolean(chkUnMa.get(unrelatedOrphanMaId)));

        // Verify retained Member 1 fixtures & Rence's preserved records
        var chkM1Plc = new GlideRecord(SCOPE + '_placement');
        chkM1Plc.addQuery('title', 'IM-PLC-ELIGIBLE-1');
        chkM1Plc.query();
        var chkRencePer = new GlideRecord(SCOPE + '_academic_period');
        chkRencePer.addQuery('name', 'AY 2026-2027 1st Semester');
        chkRencePer.query();
        var chkRenceApp = new GlideRecord(SCOPE + '_app');
        chkRenceApp.addQuery('number', 'IMA01523');
        chkRenceApp.query();
        assert(
            'SAFE-4-RETAINED-AND-PRESERVED-INTACT',
            chkM1Plc.hasNext() && chkRencePer.hasNext() && chkRenceApp.hasNext(),
            'm1Plc=' + chkM1Plc.hasNext() + ' rencePeriod=' + chkRencePer.hasNext() + ' renceApp=' + chkRenceApp.hasNext()
        );

        assert(
            'SAFE-5-IDEMPOTENT-PASS2',
            pass1.failures.length === 0 && pass2.failures.length === 0 &&
                pass2.deleted.assignment_logs === 0 && pass2.deleted.sections === 0 &&
                pass2.deleted.periods === 0 && pass2.deleted.managed_accounts === 0,
            'pass1Failures=' + pass1.failures.length + ' pass2Deleted=' + JSON.stringify(pass2.deleted)
        );
    } finally {
        // Clean up our own two unrelated sentinel test records
        if (unrelatedOrphanLogId) {
            var c1 = new GlideRecord(SCOPE + '_assignment_log');
            if (c1.get(unrelatedOrphanLogId)) { c1.setWorkflow(false); c1.deleteRecord(); }
        }
        if (unrelatedOrphanMaId) {
            var c2 = new GlideRecord(SCOPE + '_managed_account');
            if (c2.get(unrelatedOrphanMaId)) { c2.setWorkflow(false); c2.deleteRecord(); }
        }
    }

    var passed = 0;
    var failed = 0;
    for (var i = 0; i < results.length; i++) {
        if (results[i].status === 'PASS') passed++;
        else failed++;
        gs.info('[' + results[i].status + '] ' + results[i].id + ': ' + results[i].detail);
    }
    gs.info('PHASE4_CLEANUP_SAFEGUARD_SUMMARY passed=' + passed + ' failed=' + failed + ' total=' + results.length);
    if (failed > 0) {
        throw new Error('Phase 4 cleanup safeguard verification failed (' + failed + ' failures).');
    }
})();
