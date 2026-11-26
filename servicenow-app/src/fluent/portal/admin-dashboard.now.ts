import '@servicenow/sdk/global'
import { SPPage, SPWidget } from '@servicenow/sdk/core'
import { ROLES, TABLES } from '../constants'

export const imAdminDashboardWidget = SPWidget({
    $id: Now.ID['im_widget_admin_dashboard'],
    name: 'InternMatch Admin Supervision Dashboard',
    id: 'im-admin-dashboard',
    category: 'custom',
    description: 'Scoped administrator operational metrics, application pipeline counts, and extraction/matching failure visibility.',
    htmlTemplate: `
<div class="im-wrap">
  <div class="im-page-header">
    <h2>Admin Supervision Dashboard</h2>
    <p>Operational visibility across student profiles, approved placements, application states, and AI processing.</p>
  </div>

  <div class="im-alert im-alert-danger" ng-if="!data.authorized" role="alert">
    <strong>Access Denied:</strong> {{data.errorMsg}}
  </div>

  <div ng-if="data.authorized">
    <div class="row">
      <div class="col-sm-6 col-md-3" ng-repeat="kpi in data.kpis track by kpi.label">
        <div class="im-card im-kpi-card">
          <div class="im-card-body">
            <div class="im-kpi-val">{{::kpi.value}}</div>
            <div class="im-kpi-lbl">{{::kpi.label}}</div>
          </div>
        </div>
      </div>
    </div>

    <div class="row">
      <div class="col-md-6">
        <div class="im-card">
          <div class="im-card-header"><h3 class="im-card-title">Applications by State</h3></div>
          <table class="im-table">
            <thead><tr><th>State</th><th class="text-right">Count</th></tr></thead>
            <tbody>
              <tr ng-repeat="row in data.stateCounts track by row.state">
                <td>{{::row.label}}</td>
                <td class="text-right"><span class="im-pill im-pill-neutral">{{::row.count}}</span></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="col-md-6">
        <div class="im-card">
          <div class="im-card-header"><h3 class="im-card-title">Operational &amp; AI Diagnostics</h3></div>
          <table class="im-table">
            <tbody>
              <tr>
                <td>Unassigned Applications (needs adviser)</td>
                <td class="text-right"><span class="im-pill im-pill-warning">{{::data.diagnostics.unassignedApps}}</span></td>
              </tr>
              <tr>
                <td>Profile Extraction Failures</td>
                <td class="text-right"><span class="im-pill im-pill-danger">{{::data.diagnostics.extractionFailures}}</span></td>
              </tr>
              <tr>
                <td>AI Recommendation Failures</td>
                <td class="text-right"><span class="im-pill im-pill-danger">{{::data.diagnostics.matchingFailures}}</span></td>
              </tr>
            </tbody>
          </table>
          <div style="padding:12px 16px; border-top:1px solid var(--im-border); background:var(--im-bg); font-size:12.5px; color:var(--im-text-muted);">
            Note: Automated AI extraction/matching metrics will populate after Member 4 integration.
          </div>
        </div>
      </div>
    </div>
  </div>
</div>`,
    customCss: `
.im-kpi-card { text-align: left; border-top: 3px solid var(--im-primary); }
.im-kpi-val { font-size: 30px; font-weight: 700; color: var(--im-text); letter-spacing: -0.02em; }
.im-kpi-lbl { font-size: 13px; color: var(--im-text-muted); margin-top: 4px; font-weight: 500; }`,
    serverScript: `(function() {
  var isAdmin = gs.hasRole('${ROLES.ADMIN}') || gs.hasRole('admin');
  data.authorized = isAdmin;
  data.errorMsg = '';
  data.kpis = [];
  data.stateCounts = [];
  data.diagnostics = { unassignedApps: 0, extractionFailures: 0, matchingFailures: 0 };

  if (!isAdmin) {
    data.errorMsg = 'InternMatch Admin role is required to view this dashboard.';
    return;
  }

  function countTable(tableName, queryFn) {
    var gr = new GlideRecordSecure(tableName);
    if (queryFn) queryFn(gr);
    gr.query();
    var c = 0;
    while (gr.next()) c++;
    return c;
  }

  var totalProfiles = countTable('${TABLES.PROFILE}');
  var approvedPlacements = countTable('${TABLES.PLACEMENT}', function(g) {
    g.addQuery('approval_status', 'approved');
    g.addQuery('active', true);
  });
  var pendingAdviser = countTable('${TABLES.APPLICATION}', function(g) {
    g.addQuery('state', 'under_adviser_review');
  });
  var confirmedPlacements = countTable('${TABLES.APPLICATION}', function(g) {
    g.addQuery('state', 'placement_confirmed');
  });

  data.kpis = [
    { label: 'Registered Student Profiles', value: totalProfiles },
    { label: 'Approved & Active Placements', value: approvedPlacements },
    { label: 'Pending Adviser Approvals', value: pendingAdviser },
    { label: 'Confirmed Placements', value: confirmedPlacements }
  ];

  var states = [
    { state: 'draft', label: 'Draft' },
    { state: 'submitted', label: 'Submitted' },
    { state: 'under_adviser_review', label: 'Under Adviser Review' },
    { state: 'awaiting_information', label: 'Awaiting Information' },
    { state: 'approved', label: 'Approved' },
    { state: 'rejected', label: 'Rejected' },
    { state: 'placement_confirmed', label: 'Placement Confirmed' },
    { state: 'withdrawn', label: 'Withdrawn' }
  ];

  for (var i = 0; i < states.length; i++) {
    var st = states[i];
    data.stateCounts.push({
      state: st.state,
      label: st.label,
      count: countTable('${TABLES.APPLICATION}', function(g) { g.addQuery('state', st.state); })
    });
  }

  data.diagnostics.unassignedApps = countTable('${TABLES.APPLICATION}', function(g) {
    g.addNullQuery('adviser');
  });
  data.diagnostics.extractionFailures = countTable('${TABLES.PROFILE}', function(g) {
    g.addQuery('extraction_status', 'failed');
  });
  data.diagnostics.matchingFailures = countTable('${TABLES.RECOMMENDATION}', function(g) {
    g.addQuery('status', 'failed');
  });
})();`,
})

export const imAdminPage = SPPage({
    pageId: 'im_admin',
    title: 'InternMatch AI — Admin Dashboard',
    category: 'custom',
    roles: [ROLES.ADMIN],
    containers: [
        {
            $id: Now.ID['im_admin_container'],
            width: 'container',
            rows: [
                {
                    $id: Now.ID['im_admin_row'],
                    columns: [
                        {
                            $id: Now.ID['im_admin_col'],
                            size: 12,
                            instances: [
                                {
                                    $id: Now.ID['im_admin_inst'],
                                    widget: imAdminDashboardWidget,
                                },
                            ],
                        },
                    ],
                },
            ],
        },
    ],
})
