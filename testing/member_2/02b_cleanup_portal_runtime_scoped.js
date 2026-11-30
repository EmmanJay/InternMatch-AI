/**
 * InternMatch AI — Member 2 Scoped Cleanup Helper for 02_test_portal_runtime_security.js
 *
 * Non-deployable local utility. Runs in scope `x_2320703_internma` because all 6 InternMatch
 * tables enforce `access=package_private` (blocking cross-scope deletes from `global`).
 *
 * Safely cleans up ONLY `im_student_b` scratch records created by `02_test_portal_runtime_security.js`:
 *  1. Clears `verified=false` on scratch evidence only (never touches retained `fe5cf16d...`).
 *  2. Deletes scratch evidence attachments (never touches retained `7e5cf16d...`).
 *  3. Deletes scratch evidence -> applications -> recommendations -> profile in dependency order.
 *  4. Preserves all retained fixtures (`im_student_a`, `IMA01048`..`IMA01318`, `IM-PLC-*`, `fe5cf16d...`, `7e5cf16d...`).
 */
(function () {
    var SCOPE = 'x_2320703_internma';
    var RETAINED_EV_ID = 'fe5cf16d833c13103bd6c7b6feaad34a';
    var RETAINED_ATT_ID = '7e5cf16d833c13103bd6c7b6feaad363';
    var failures = [];
    var deleted = { att: 0, ev: 0, app: 0, rec: 0, prof: 0 };

    var uB = new GlideRecord('sys_user');
    if (!uB.get('user_name', 'im_student_b')) {
        gs.info('[IM-M2-SCOPED-CLEANUP] im_student_b not found; nothing to clean.');
        return;
    }

    var pB = new GlideRecord(SCOPE + '_profile');
    pB.addQuery('user', uB.getUniqueValue());
    pB.query();
    while (pB.next()) {
        var profId = pB.getUniqueValue();

        var apps = new GlideRecord(SCOPE + '_app');
        apps.addQuery('student', profId);
        apps.query();
        while (apps.next()) {
            var appId = apps.getUniqueValue();
            var evs = new GlideRecord(SCOPE + '_evidence');
            evs.addQuery('application', appId);
            evs.query();
            while (evs.next()) {
                var evId = evs.getUniqueValue();
                if (evId === RETAINED_EV_ID) continue;
                if (String(evs.getValue('verified') || '') === '1' || String(evs.getValue('verified') || '') === 'true') {
                    evs.setValue('verified', false);
                    if (!evs.update()) failures.push('ev_unverify:' + evId);
                }
                var att = new GlideRecord('sys_attachment');
                att.addQuery('table_name', SCOPE + '_evidence');
                att.addQuery('table_sys_id', evId);
                att.query();
                while (att.next()) {
                    if (att.getUniqueValue() === RETAINED_ATT_ID) continue;
                    if (att.deleteRecord()) deleted.att++;
                    else failures.push('att:' + att.getUniqueValue());
                }
                evs.setWorkflow(false);
                if (evs.deleteRecord()) deleted.ev++;
                else failures.push('ev:' + evId);
            }
            apps.setWorkflow(false);
            if (apps.deleteRecord()) deleted.app++;
            else failures.push('app:' + appId);
        }

        var recs = new GlideRecord(SCOPE + '_rec');
        recs.addQuery('student', profId);
        recs.query();
        while (recs.next()) {
            recs.setWorkflow(false);
            if (recs.deleteRecord()) deleted.rec++;
            else failures.push('rec:' + recs.getUniqueValue());
        }

        pB.setWorkflow(false);
        if (pB.deleteRecord()) deleted.prof++;
        else failures.push('prof:' + profId);
    }

    // Verify zero im_student_b scratch profiles remain
    var chk = new GlideRecord(SCOPE + '_profile');
    chk.addQuery('user', uB.getUniqueValue());
    chk.query();
    gs.info('[IM-M2-SCOPED-CLEANUP] deleted=' + JSON.stringify(deleted) + ' remaining_b_profiles=' + chk.getRowCount() + ' failures=' + failures.length + (failures.length ? ' detail=' + failures.join(',') : ''));
})();
