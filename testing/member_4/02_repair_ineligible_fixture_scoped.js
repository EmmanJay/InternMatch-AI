/**
 * Patch retained IM-PLC-INELIGIBLE-1 so Student A (year 3–4) stays deterministically ineligible after enrollment sync.
 *
 * npx now-sdk exec --scope x_2320703_internma --reason "Repair IM-PLC-INELIGIBLE-1 year-5 gate" \
 *   --file ../testing/member_4/02_repair_ineligible_fixture_scoped.js -a internmatch-pdi
 */
(function () {
    var TAG = '[IM-TEST-FIXTURE]';
    var plcGr = new GlideRecord('x_2320703_internma_placement');
    plcGr.addQuery('title', 'IM-PLC-INELIGIBLE-1');
    plcGr.query();
    if (!plcGr.next()) {
        gs.error('[IM-M4-REPAIR] IM-PLC-INELIGIBLE-1 not found.');
        return;
    }
    var pid = plcGr.getUniqueValue();
    plcGr.setValue('min_year_level', 5);
    plcGr.setValue('description', TAG + ' Approved placement with unmet Year 5 mandatory requirement for retained Student A (year 3–4).');
    plcGr.update();

    var yr5 = new GlideRecord('x_2320703_internma_req');
    yr5.addQuery('placement', pid);
    yr5.addQuery('name', 'IM-REQ-YR5');
    yr5.query();
    if (!yr5.next()) {
        yr5.initialize();
        yr5.setValue('placement', pid);
        yr5.setValue('name', 'IM-REQ-YR5');
        yr5.setValue('mandatory', true);
        yr5.setValue('requirement_type', 'year_level');
        yr5.setValue('min_value', '5');
        yr5.setValue('description', TAG + ' Mandatory Year 5 standing.');
        yr5.insert();
    } else {
        yr5.setValue('min_value', '5');
        yr5.setValue('mandatory', true);
        yr5.setValue('requirement_type', 'year_level');
        yr5.update();
    }

  var yr4 = new GlideRecord('x_2320703_internma_req');
    yr4.addQuery('placement', pid);
    yr4.addQuery('name', 'IM-REQ-YR4');
    yr4.query();
    while (yr4.next()) {
        yr4.deleteRecord();
    }

    gs.info('[IM-M4-REPAIR] IM-PLC-INELIGIBLE-1 patched (min_year_level=5, IM-REQ-YR5 active).');
})();