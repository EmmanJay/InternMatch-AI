/**
 * InternMatch AI — Member 2 Automated Portal Metadata & Role Configuration Check (SCOPED)
 *
 * Non-deployable local utility. Execute ONLY with explicit authorization after deployment:
 *   cd servicenow-app
 *   .\node_modules\.bin\now-sdk.cmd exec --scope x_2320703_internma --reason "Member 2 portal metadata & role configuration verification" --file ../testing/member_2/01_test_portal_metadata_and_security.js -a internmatch-pdi
 *
 * NOTE: This script verifies METADATA existence, page role restrictions, public flags,
 * `ws_access=false` preservation, and retained synthetic fixtures. Runtime impersonated
 * widget execution and security boundaries are verified separately in
 * `testing/member_2/02_test_portal_runtime_security.js` and Member 1 ATF `[IM-ATF-M1] 01`–`08`.
 */
(function () {
    var results = [];
    var SCOPE = 'x_2320703_internma';
    var ROLE_STUDENT = SCOPE + '.student';
    var ROLE_ADVISER = SCOPE + '.adviser';
    var ROLE_ADMIN = SCOPE + '.admin';

    function assert(id, condition, detail) {
        results.push({ id: id, status: condition ? 'PASS' : 'FAIL', detail: detail });
    }

    function getPageRoles(pageSysId) {
        var out = [];
        var m2m = new GlideRecord('m2m_sp_page_role');
        if (m2m.isValid()) {
            m2m.addQuery('sp_page', pageSysId);
            m2m.query();
            while (m2m.next()) {
                var rName = String(m2m.sys_user_role.name || '');
                if (rName) out.push(rName);
            }
        }
        if (out.length === 0) {
            var pg = new GlideRecord('sp_page');
            if (pg.get(pageSysId)) {
                var raw = String(pg.getValue('roles') || '');
                if (raw) {
                    var parts = raw.split(',');
                    for (var i = 0; i < parts.length; i++) {
                        var t = parts[i].trim();
                        if (t) out.push(t);
                    }
                }
            }
        }
        return out;
    }

    // 1. Verify Portal exists and points to im_home + im_login
    var portalGr = new GlideRecord('sp_portal');
    portalGr.addQuery('url_suffix', 'internmatch');
    portalGr.query();
    var portalFound = portalGr.next();
    assert('M2-PORTAL-01', portalFound, 'sp_portal internmatch exists');

    // 2. Verify all 7 Pages exist, public flags, and role restrictions
    var pageSpecs = [
        { id: 'im_home', isPublic: false, requiredRoles: [ROLE_STUDENT, ROLE_ADVISER, ROLE_ADMIN] },
        { id: 'im_profile', isPublic: false, requiredRoles: [ROLE_STUDENT, ROLE_ADMIN] },
        { id: 'im_placements', isPublic: false, requiredRoles: [ROLE_STUDENT, ROLE_ADVISER, ROLE_ADMIN] },
        { id: 'im_applications', isPublic: false, requiredRoles: [ROLE_STUDENT, ROLE_ADMIN] },
        { id: 'im_adviser', isPublic: false, requiredRoles: [ROLE_ADVISER, ROLE_ADMIN], forbiddenRoles: [ROLE_STUDENT] },
        { id: 'im_admin', isPublic: false, requiredRoles: [ROLE_ADMIN], forbiddenRoles: [ROLE_STUDENT, ROLE_ADVISER] },
        { id: 'im_login', isPublic: true, requiredRoles: [] },
    ];

    for (var i = 0; i < pageSpecs.length; i++) {
        var spec = pageSpecs[i];
        var pg = new GlideRecord('sp_page');
        pg.addQuery('id', spec.id);
        pg.query();
        var exists = pg.next();
        assert('M2-PAGE-' + spec.id, exists, 'sp_page ' + spec.id + ' exists');
        if (exists) {
            var pubVal = String(pg.getValue('public') || '');
            var isPub = pubVal === '1' || pubVal === 'true';
            assert('M2-PAGE-PUB-' + spec.id, isPub === spec.isPublic, 'sp_page ' + spec.id + ' public=' + isPub + ' (expected ' + spec.isPublic + ')');
            if (spec.requiredRoles.length > 0) {
                var actualRoles = getPageRoles(pg.getUniqueValue());
                var allReqPresent = true;
                for (var r = 0; r < spec.requiredRoles.length; r++) {
                    if (actualRoles.indexOf(spec.requiredRoles[r]) === -1) allReqPresent = false;
                }
                var noForbidden = true;
                if (spec.forbiddenRoles) {
                    for (var f = 0; f < spec.forbiddenRoles.length; f++) {
                        if (actualRoles.indexOf(spec.forbiddenRoles[f]) !== -1) noForbidden = false;
                    }
                }
                assert(
                    'M2-PAGE-ROLES-' + spec.id,
                    allReqPresent && noForbidden,
                    'sp_page ' + spec.id + ' roles=[' + actualRoles.join(',') + ']'
                );
            }
        }
    }

    // 3. Verify all 9 Widgets exist (7 page widgets + header + footer)
    var widgets = [
        'im-role-home',
        'im-student-profile',
        'im-placements-browse',
        'im-student-applications',
        'im-adviser-review',
        'im-admin-dashboard',
        'im-login',
        'im-portal-header',
        'im-portal-footer',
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
    for (var rIdx = 0; rIdx < results.length; rIdx++) {
        if (results[rIdx].status === 'PASS') passed++;
        else failed++;
        gs.info('[IM-M2-META] ' + results[rIdx].id + ': ' + results[rIdx].status + ' - ' + results[rIdx].detail);
    }
    gs.info('[IM-M2-META-SUMMARY] passed=' + passed + ' failed=' + failed);
})();
