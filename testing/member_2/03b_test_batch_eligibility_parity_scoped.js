/**
 * InternMatch AI — Scoped Batch-vs-Single Eligibility Parity Test
 * Run via: npx now-sdk exec --scope x_2320703_internma --record-for-rollback false -a internmatch-pdi --stdin
 */
(function () {
    var svc = new InternMatchEligibilityService();
    var pass = 0, fail = 0;
    function assert(name, cond, detail) {
        if (cond) { pass++; gs.info('PARITY|PASS|' + name + (detail ? '|' + detail : '')); }
        else { fail++; gs.info('PARITY|FAIL|' + name + (detail ? '|' + detail : '')); }
    }

    // 1. Empty input
    var emptyRes = svc.checkEligibilityBatch('', []);
    assert('EMPTY_INPUT', Object.keys(emptyRes).length === 0, 'empty map');

    // 2. Missing profile ID
    var missProf = svc.checkEligibilityBatch('00000000000000000000000000000000', ['11111111111111111111111111111111']);
    var missSingle = svc.checkEligibility('00000000000000000000000000000000', '11111111111111111111111111111111');
    assert('MISSING_PROFILE_PARITY',
        missProf['11111111111111111111111111111111'].eligible === missSingle.eligible &&
        missProf['11111111111111111111111111111111'].missingRequirements.join('|') === missSingle.missingRequirements.join('|'),
        missSingle.missingRequirements.join('|'));

    // Find Student A's profile & all placements (eligible, ineligible, inactive/unapproved, + invalid ID + duplicate ID)
    var pGr = new GlideRecord('x_2320703_internma_profile');
    pGr.addQuery('user.user_name', 'im_student_a');
    pGr.setLimit(1);
    pGr.query();
    pGr.next();
    var profA = pGr.getUniqueValue();

    var pids = [];
    var plcGr = new GlideRecord('x_2320703_internma_placement');
    plcGr.setLimit(20);
    plcGr.query();
    while (plcGr.next()) pids.push(plcGr.getUniqueValue());
    // Include invalid placement ID & duplicate ID
    var testIds = pids.slice();
    testIds.push('99999999999999999999999999999999');
    if (pids.length > 0) testIds.push(pids[0]); // duplicate

    var batchMap = svc.checkEligibilityBatch(profA, testIds);
    var mismatches = 0;
    for (var i = 0; i < testIds.length; i++) {
        var pid = testIds[i];
        var single = svc.checkEligibility(profA, pid);
        var b = batchMap[pid];
        var ok = b &&
            b.eligible === single.eligible &&
            b.remainingCapacity === single.remainingCapacity &&
            b.missingRequirements.join('||') === single.missingRequirements.join('||');
        if (!ok) {
            mismatches++;
            gs.info('PARITY_DIFF|' + pid + '|single=' + JSON.stringify(single) + '|batch=' + JSON.stringify(b));
        }
    }
    assert('FULL_BATCH_VS_SINGLE_PARITY', mismatches === 0 && Object.keys(batchMap).length === (pids.length + 1), 'tested=' + testIds.length + ' unique=' + Object.keys(batchMap).length + ' mismatches=' + mismatches);

    gs.info('PARITY_SUMMARY|pass=' + pass + '|fail=' + fail + '|total=' + (pass + fail));
})();
