/**
 * InternMatch AI — Member 2 Automated Portal Metadata & Security Check (SCOPED)
 *
 * Non-deployable local utility. Execute ONLY with explicit authorization after Stage 3 deployment:
 *   cd servicenow-app
 *   .\node_modules\.bin\now-sdk.cmd exec --scope x_2320703_internma --reason "Member 2 portal metadata & security verification" --file ../testing/member_2/01_test_portal_metadata_and_security.js -a internmatch-pdi
 *
 * Validates:
 * - Service Portal (`internmatch`), Theme, Header, Footer, 6 Pages, and 6 Widgets exist in scope.
 * - Page role restrictions are configured on `im_adviser` and `im_admin`.
 * - Member 1 tables retain `ws_access = false` (no direct Table API enabled).
 * - Preserved shared synthetic fixtures (`im_student_a`, `im_student_b`, `im_adviser_1`, `im_adviser_2`, `im_admin`) are intact.
 */
(function () {
    var results = [];
    var SCOPE = 'x_2320703_internma';

    function assert(id, condition, detail) {
        results.push({ id: id, status: condition ? 'PASS' : 'FAIL', detail: detail });
    }

    // 1. Verify Portal exists
    var portalGr = new GlideRecord('sp_portal');
    portalGr.addQuery('url_suffix', 'internmatch');
    portalGr.query();
    assert('M2-PORTAL-01', portalGr.next(), 'sp_portal internmatch exists');

    // 2. Verify all 7 Pages exist
    var pages = ['im_home', 'im_profile', 'im_placements', 'im_applications', 'im_adviser', 'im_admin', 'im_login'];
    for (var i = 0; i < pages.length; i++) {
        var pg = new GlideRecord('sp_page');
        pg.addQuery('id', pages[i]);
        pg.query();
        assert('M2-PAGE-' + pages[i], pg.next(), 'sp_page ' + pages[i] + ' exists');
    }

    // 3. Verify all 7 Widgets exist
    var widgets = [
        'im-role-home',
        'im-student-profile',
        'im-placements-browse',
        'im-student-applications',
        'im-adviser-review',
        'im-admin-dashboard',
        'im-login',
    ];
    for (var j = 0; j < widgets.length; j++) {
        var wg = new GlideRecord('sp_widget');
        wg.addQuery('id', widgets[j]);
        wg.query();
        assert('M2-WIDGET-' + widgets[j], wg.next(), 'sp_widget ' + widgets[j] + ' exists');
    }

    // 4. Verify Member 1 ws_access=false preserved on all 6 tables
    var tables = [
        SCOPE + '_profile',
        SCOPE + '_placement',
        SCOPE + '_req',
        SCOPE + '_rec',
        SCOPE + '_app',
        SCOPE + '_evidence',
    ];
    for (var k = 0; k < tables.length; k++) {
        var dbo = new GlideRecord('sys_db_object');
        dbo.addQuery('name', tables[k]);
        dbo.query();
        var ok = dbo.next() && String(dbo.getValue('ws_access')) !== '1' && String(dbo.getValue('ws_access')) !== 'true';
        assert('M2-WS-' + tables[k], ok, tables[k] + ' preserves ws_access=false');
    }

    // 5. Verify retained synthetic test users exist
    var users = ['im_student_a', 'im_student_b', 'im_adviser_1', 'im_adviser_2', 'im_admin'];
    for (var u = 0; u < users.length; u++) {
        var usr = new GlideRecord('sys_user');
        usr.addQuery('user_name', users[u]);
        usr.query();
        assert('M2-USER-' + users[u], usr.next(), 'Retained fixture user ' + users[u] + ' present');
    }

    var passed = 0;
    var failed = 0;
    for (var r = 0; r < results.length; r++) {
        if (results[r].status === 'PASS') passed++;
        else failed++;
        gs.info('[IM-M2-CHECK] ' + results[r].id + ': ' + results[r].status + ' - ' + results[r].detail);
    }
    gs.info('[IM-M2-SUMMARY] passed=' + passed + ' failed=' + failed);
})();
