/**
 * InternMatch AI — Scoped Cleanup for Final Refinement Temporary Fixtures
 *
 * Run in `--scope x_2320703_internma`:
 *   cd servicenow-app
 *   .\node_modules\.bin\now-sdk.cmd exec --scope x_2320703_internma --reason "Clean up temporary IM-P5REF-PAG placements" --file ..\testing\member_4\04b_cleanup_final_refinement_scoped.js -a internmatch-pdi
 */
(function () {
    var del = 0;
    var gr = new GlideRecord('x_2320703_internma_placement');
    gr.addQuery('title', 'STARTSWITH', 'IM-P5REF-PAG-');
    gr.query();
    while (gr.next()) {
        if (gr.deleteRecord()) del++;
    }
    gs.info('IM_P5REF_SCOPED_CLEANUP_DELETED_PLACEMENTS=' + del);
})();
