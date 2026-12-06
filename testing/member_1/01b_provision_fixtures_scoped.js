/**
 * InternMatch AI — Member 1 Synthetic Placement & Requirement Fixtures (SCOPED)
 *
 * Non-deployable local utility. Execute ONLY with explicit lead authorization:
 *   cd servicenow-app
 *   npx now-sdk exec --scope x_2320703_internma --reason "Member 1 synthetic placement fixtures" --file ../testing/member_1/01b_provision_fixtures_scoped.js -a internmatch-pdi
 *
 * Safety:
 * - Idempotent (matches by title / name + [IM-TEST-FIXTURE] tag).
 * - Does NOT pre-create Student Profiles or Placement Applications so B03/B04/B06/B07 tests remain valid.
 */
(function () {
    var PLACEMENT_TABLE = 'x_2320703_internma_placement';
    var REQ_TABLE = 'x_2320703_internma_req';
    var TAG = '[IM-TEST-FIXTURE]';

    var futureDateGdt = new GlideDateTime();
    futureDateGdt.addDaysUTC(60);
    var futureDeadline = String(futureDateGdt.getValue() || '').substring(0, 10);

    var PLACEMENTS = [
        {
            title: 'IM-PLC-ELIGIBLE-1',
            organization: 'Synthetic Tech Corp A',
            description: TAG + ' Approved eligible placement for B06/B07/B08 verification.',
            skills_required: 'ServiceNow, JavaScript, SQL',
            program_required: 'BS Computer Science',
            min_year_level: 3,
            location: 'Manila / Hybrid',
            deadline: futureDeadline,
            capacity: 2,
            approval_status: 'approved',
            active: true,
            requirements: [
                { name: 'IM-REQ-DOC-1', mandatory: true, requirement_type: 'document', min_value: '', description: TAG + ' Mandatory signed endorsement PDF.' },
                { name: 'IM-REQ-OTHER-1', mandatory: true, requirement_type: 'other', min_value: '', description: TAG + ' Mandatory institutional orientation clearance.' },
            ],
        },
        {
            title: 'IM-PLC-ELIGIBLE-2',
            organization: 'Synthetic Tech Corp B',
            description: TAG + ' Approved eligible placement reserved for B07 withdrawal and terminal key release.',
            skills_required: 'JavaScript, SQL',
            program_required: 'BS Computer Science',
            min_year_level: 3,
            location: 'Remote',
            deadline: futureDeadline,
            capacity: 2,
            approval_status: 'approved',
            active: true,
            requirements: [],
        },
        {
            title: 'IM-PLC-INELIGIBLE-1',
            organization: 'Synthetic Senior Systems Ltd',
            description: TAG + ' Approved placement with unmet Year 5 mandatory requirement for retained Student A (year 3–4).',
            skills_required: 'ServiceNow, Architecture',
            program_required: 'BS Computer Science',
            min_year_level: 5,
            location: 'Onsite',
            deadline: futureDeadline,
            capacity: 1,
            approval_status: 'approved',
            active: true,
            requirements: [
                { name: 'IM-REQ-YR5', mandatory: true, requirement_type: 'year_level', min_value: '5', description: TAG + ' Mandatory Year 5 standing.' },
            ],
        },
        {
            title: 'IM-PLC-UNAPPROVED-1',
            organization: 'Synthetic Draft Org',
            description: TAG + ' Draft unapproved placement that must remain hidden from students.',
            skills_required: 'ServiceNow',
            program_required: 'BS Computer Science',
            min_year_level: 1,
            location: 'Remote',
            deadline: futureDeadline,
            capacity: 1,
            approval_status: 'draft',
            active: true,
            requirements: [],
        },
    ];

    var summary = [];

    for (var i = 0; i < PLACEMENTS.length; i++) {
        var p = PLACEMENTS[i];
        var gr = new GlideRecord(PLACEMENT_TABLE);
        gr.addQuery('title', p.title);
        gr.setLimit(1);
        gr.query();

        var pid = '';
        var pAction = 'reused';
        if (gr.next()) {
            var existingDesc = String(gr.getValue('description') || '');
            if (existingDesc.indexOf(TAG) === -1) {
                summary.push({ title: p.title, sys_id: gr.getUniqueValue(), action: 'COLLISION_BLOCKED', requirements: [] });
                continue;
            }
            pid = gr.getUniqueValue();
        } else {
            gr.initialize();
            gr.setValue('title', p.title);
            gr.setValue('organization', p.organization);
            gr.setValue('description', p.description);
            gr.setValue('skills_required', p.skills_required);
            gr.setValue('program_required', p.program_required);
            gr.setValue('min_year_level', p.min_year_level);
            gr.setValue('location', p.location);
            gr.setValue('deadline', p.deadline);
            gr.setValue('capacity', p.capacity);
            gr.setValue('approval_status', p.approval_status);
            gr.setValue('active', p.active);
            pid = String(gr.insert() || '');
            pAction = 'created';
        }

        var reqSummary = [];
        for (var j = 0; j < p.requirements.length; j++) {
            var req = p.requirements[j];
            var rgr = new GlideRecord(REQ_TABLE);
            rgr.addQuery('placement', pid);
            rgr.addQuery('name', req.name);
            rgr.setLimit(1);
            rgr.query();

            var rid = '';
            var rAction = 'reused';
            if (rgr.next()) {
                rid = rgr.getUniqueValue();
            } else if (pid) {
                rgr.initialize();
                rgr.setValue('placement', pid);
                rgr.setValue('name', req.name);
                rgr.setValue('mandatory', req.mandatory);
                rgr.setValue('requirement_type', req.requirement_type);
                rgr.setValue('min_value', req.min_value);
                rgr.setValue('description', req.description);
                rid = String(rgr.insert() || '');
                rAction = 'created';
            }
            reqSummary.push({ name: req.name, sys_id: rid, action: rAction });
        }

        summary.push({ title: p.title, sys_id: pid, action: pAction, requirements: reqSummary });
    }

    gs.info('[IM-PROVISION-FIXTURES] ' + JSON.stringify(summary));
})();
