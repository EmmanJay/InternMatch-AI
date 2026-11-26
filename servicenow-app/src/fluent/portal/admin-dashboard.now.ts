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
<div class="im-admin-wrap">
  <div class="im-page-header">
    <h2>Admin Supervision Dashboard</h2>
    <p class="text-muted">Operational visibility across student profiles, approved placements, application states, and AI processing.</p>
  </div>

  <div class="alert alert-danger" ng-if="!data.authorized" role="alert">
    <strong>Access Denied:</strong> {{data.errorMsg}}
  </div>

  <div ng-if="data.authorized">
    <div class="row">
      <div class="col-sm-6 col-md-3" ng-repeat="kpi in data.kpis track by kpi.label">
        <div class="panel panel-default im-kpi-card">
          <div class="panel-body">
            <div class="im-kpi-val">{{::kpi.value}}</div>
            <div class="im-kpi-lbl">{{::kpi.label}}</div>
          </div>
        </div>
      </div>
    </div>

    <div class="row">
      <div class="col-md-6">
        <div class="panel panel-default">
          <div class="panel-heading"><strong>Applications by State</strong></div>
          <table class="table table-striped table-condensed" style="margin-bottom:0;">
            <thead><tr><th>State</th><th class="text-right">Count</th></tr></thead>
            <tbody>
              <tr ng-repeat="row in data.stateCounts track by row.state">
                <td>{{::row.label}}</td>
                <td class="text-right"><strong>{{::row.count}}</strong></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="col-md-6">
        <div class="panel panel-default">
          <div class="panel-heading"><strong>Operational &amp; AI Diagnostics</strong></div>
          <ul class="list-group" style="margin-bottom:0;">
            <li class="list-group-item">Unassigned Applications (needs adviser): <strong class="pull-right">{{::data.diagnostics.unassignedApps}}</strong></li>
            <li class="list-group-item">Profile Extraction Failures: <strong class="pull-right">{{::data.diagnostics.extractionFailures}}</strong></li>
            <li class="list-group-item">AI Recommendation Failures: <strong class="pull-right">{{::data.diagnostics.matchingFailures}}</strong></li>
          </ul>
          <div class="panel-footer small text-muted">
            Note: Automated AI extraction/matching metrics will populate after Member 4 integration.
          </div>
        </div>
      </div>
    </div>
  </div>
</div>`,
    customCss: `
.im-admin-wrap { padding: 16px 0; }
.im-kpi-card { text-align: center; }
.im-kpi-val { font-size: 28px; font-weight: 700; color: #1e3a5f; }
.im-kpi-lbl { font-size: 13px; color: #475569; margin-top: 4px; }`,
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
