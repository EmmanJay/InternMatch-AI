/**
 * InternMatch AI — Member 1 Automated Cross-Scope Isolation Check (GLOBAL SCOPE)
 *
 * Non-deployable local utility. Execute ONLY with explicit lead authorization:
 *   cd servicenow-app
 *   npx now-sdk exec --scope global --reason "Member 1 cross-scope isolation test" --file ../testing/member_1/02_test_cross_scope_global.js -a internmatch-pdi
 *
 * Verifies that package_private tables and Script Includes cannot be accessed from global scope.
 * Does NOT prove student/adviser ACL enforcement (tested separately via impersonated identities).
 */
(function () {
    var checks = [];

    function testGlobalReadBlocked(tableName) {
        try {
            var gr = new GlideRecord(tableName);
            gr.setLimit(1);
            gr.query();
            var canRead = gr.next();
            checks.push({
                check: 'cross_scope_table_read:' + tableName,
                passed: !canRead,
                detail: canRead ? 'UNEXPECTED: global scope read a record from package_private table' : 'Blocked or 0 rows accessible from global scope',
            });
        } catch (e) {
            checks.push({
                check: 'cross_scope_table_read:' + tableName,
                passed: true,
                detail: 'Blocked with exception: ' + e.message,
            });
        }
    }

    var tables = [
        'x_2320703_internma_profile',
        'x_2320703_internma_placement',
        'x_2320703_internma_req',
        'x_2320703_internma_rec',
        'x_2320703_internma_app',
        'x_2320703_internma_evidence',
    ];
    for (var i = 0; i < tables.length; i++) {
        testGlobalReadBlocked(tables[i]);
    }

    var scriptIncludes = [
        'InternMatchEligibilityService',
        'InternMatchStateGuard',
        'InternMatchPendingService',
        'InternMatchUtils',
    ];
    for (var j = 0; j < scriptIncludes.length; j++) {
        var siName = scriptIncludes[j];
        try {
            var inst = new x_2320703_internma[siName]();
            checks.push({
                check: 'cross_scope_si:' + siName,
                passed: false,
                detail: 'UNEXPECTED: global scope instantiated package_private Script Include ' + siName,
            });
        } catch (e) {
            checks.push({
                check: 'cross_scope_si:' + siName,
                passed: true,
                detail: 'Blocked with exception: ' + e.message,
            });
        }
    }

    gs.info('[IM-TEST-CROSS-SCOPE] ' + JSON.stringify(checks));
})();
