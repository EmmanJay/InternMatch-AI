import '@servicenow/sdk/global'
import { SPPage, SPWidget } from '@servicenow/sdk/core'
import { ROLES, TABLES } from '../constants'

export const imStudentApplicationsWidget = SPWidget({
    $id: Now.ID['im_widget_student_applications'],
    name: 'InternMatch Student Applications',
    id: 'im-student-applications',
    category: 'custom',
    description: 'View own applications, distinct Approved vs Placement Confirmed status, resubmit awaiting-info, and withdraw eligible apps.',
    htmlTemplate: `
<div class="im-wrap">
  <div class="im-page-header">
    <h2>My Applications &amp; Outcomes</h2>
    <p>Track adviser review states separately from final host placement confirmation and outcomes.</p>
  </div>

  <div class="im-alert im-alert-danger" ng-if="data.errorMsg" role="alert">{{data.errorMsg}}</div>
  <div class="im-alert im-alert-success" ng-if="c.successMsg" role="status">
    <span class="fa fa-check-circle" aria-hidden="true"></span> {{c.successMsg}}
  </div>

  <div class="im-empty" ng-if="data.applications.length === 0 && !data.errorMsg">
    <span class="fa fa-folder-open-o" aria-hidden="true"></span>
    You have not submitted any applications yet. Visit <a href="?id=im_placements">Placements &amp; Matches</a> to apply.
  </div>

  <div class="im-card" ng-repeat="app in data.applications track by app.sys_id">
    <div class="im-card-header">
      <h3 class="im-card-title">{{::app.number}} &mdash; {{::app.placement_title}}</h3>
      <div style="display:flex; gap:8px; flex-wrap:wrap;">
        <span class="im-pill im-pill-primary">State: {{::app.state_display}}</span>
        <span class="im-pill" ng-class="app.outcome === 'placement_confirmed' || app.outcome === 'completed' ? 'im-pill-success' : 'im-pill-neutral'">
          Outcome: {{::app.outcome_display}}
        </span>
      </div>
    </div>
    <div class="im-card-body">
      <div class="row">
        <div class="col-md-6">
          <p><strong>Submitted:</strong> {{::app.submitted_at || 'Not yet submitted'}}</p>
          <p><strong>Assigned Adviser:</strong> {{::app.adviser_name || 'Pending assignment'}}</p>
          <p ng-if="app.reason"><strong>Decision / Status Reason:</strong> {{::app.reason}}</p>
          <p ng-if="app.withdrawal_reason"><strong>Withdrawal Reason:</strong> {{::app.withdrawal_reason}}</p>
        </div>
        <div class="col-md-6">
          <p><strong>Host Accepted:</strong> {{app.host_accepted ? 'Yes' : 'No'}} <span ng-if="app.host_acceptance_ref">({{::app.host_acceptance_ref}})</span></p>
          <p><strong>Institutional Verified:</strong> {{app.institutional_verified ? 'Yes' : 'No'}}</p>
          <p ng-if="app.confirmed_at"><strong>Confirmed At:</strong> {{::app.confirmed_at}}</p>
          <div class="im-alert im-alert-warning" ng-if="app.state === 'approved' && app.outcome !== 'placement_confirmed'" style="padding:10px 12px; font-size:12.5px; margin-bottom:0;">
            <strong>Approved (Endorsed):</strong> Adviser approval is institutional endorsement only &mdash; your placement is <strong>not yet Placement Confirmed</strong> until host acceptance and requirements are verified.
          </div>
        </div>
      </div>

      <!-- Phase 7: Resubmission Panel -->
      <div class="im-subpanel" ng-if="app.state === 'awaiting_information'">
        <h4 style="margin-top:0; font-size:15px; font-weight:600;">Action Required: Supply Missing Information</h4>
        <p class="text-danger" ng-if="app.adviser_request_notes"><strong>Adviser Request:</strong> {{::app.adviser_request_notes}}</p>
        <div class="form-group">
          <label>Your Resubmission Response <span class="text-danger">*</span></label>
          <textarea rows="2" class="form-control" ng-model="app._resubmissionNotes" placeholder="Describe the updated information or documents provided..."></textarea>
        </div>
        <button type="button" class="im-btn im-btn-primary im-btn-sm" ng-click="c.submitResubmission(app)" ng-disabled="c.busyId === app.sys_id">
          Save Resubmission Notes
        </button>
        <span class="small text-muted" style="margin-left:8px;">(Member 3 Flow will automate transition back to Under Adviser Review.)</span>
      </div>

      <!-- Phase 8: Withdrawal Panel -->
      <div class="im-subpanel" ng-if="app.can_withdraw">
        <div ng-if="!app._showWithdraw">
          <button type="button" class="im-btn im-btn-ghost-danger im-btn-xs" ng-click="app._showWithdraw = true">Withdraw Application</button>
        </div>
        <div ng-if="app._showWithdraw">
          <div class="form-group">
            <label>Withdrawal Reason <span class="text-danger">*</span></label>
            <input type="text" class="form-control" ng-model="app._withdrawReason" placeholder="Provide reason for withdrawing..." />
          </div>
          <button type="button" class="im-btn im-btn-danger im-btn-sm" ng-click="c.withdrawApp(app)" ng-disabled="c.busyId === app.sys_id">Confirm Withdrawal</button>
          <button type="button" class="im-btn im-btn-secondary im-btn-sm" ng-click="app._showWithdraw = false">Cancel</button>
        </div>
      </div>
    </div>
  </div>
</div>`,
    customCss: `
.im-subpanel {
  margin-top: 14px;
  padding: 14px 16px;
  background: var(--im-bg);
  border: 1px solid var(--im-border);
  border-radius: 10px;
}`,
    clientScript: `api.controller = function() {
  var c = this;
  c.busyId = '';
  c.successMsg = '';

  c.submitResubmission = function(app) {
    c.data.errorMsg = '';
    c.successMsg = '';
    if (!app._resubmissionNotes || !String(app._resubmissionNotes).trim()) {
      c.data.errorMsg = 'Please enter resubmission notes before submitting.';
      return;
    }
    c.busyId = app.sys_id;
    c.server.get({
      action: 'resubmit',
      appId: app.sys_id,
      notes: app._resubmissionNotes
    }).then(function(resp) {
      c.busyId = '';
      if (resp && resp.data) {
        c.data = resp.data;
        if (!c.data.errorMsg) c.successMsg = 'Resubmission response saved for ' + app.number + '.';
      }
    });
  };

  c.withdrawApp = function(app) {
    c.data.errorMsg = '';
    c.successMsg = '';
    if (!app._withdrawReason || !String(app._withdrawReason).trim()) {
      c.data.errorMsg = 'Withdrawal reason is required.';
      return;
    }
    c.busyId = app.sys_id;
    c.server.get({
      action: 'withdraw',
      appId: app.sys_id,
      reason: app._withdrawReason
    }).then(function(resp) {
      c.busyId = '';
      if (resp && resp.data) {
        c.data = resp.data;
        if (!c.data.errorMsg) c.successMsg = 'Application ' + app.number + ' withdrawn.';
      }
    });
  };
};`,
    serverScript: `(function() {
  var isStudent = gs.hasRole('${ROLES.STUDENT}');
  var isAdmin = gs.hasRole('${ROLES.ADMIN}') || gs.hasRole('admin');
  data.applications = [];
  data.errorMsg = '';

  if (!isStudent && !isAdmin) {
    data.errorMsg = 'Access denied.';
    return;
  }

  var uid = gs.getUserID();
  var utils = new InternMatchUtils();
  var stateGuard = new InternMatchStateGuard();
  var prof = utils.getProfileForUser(uid);
  var profileId = prof ? prof.sys_id : '';

  if (input && input.action === 'resubmit' && input.appId) {
    var resGr = new GlideRecordSecure('${TABLES.APPLICATION}');
    if (!resGr.get(String(input.appId)) || !resGr.canWrite()) {
      data.errorMsg = 'Application not found or access denied.';
    } else if (String(resGr.getValue('state') || '') !== 'awaiting_information') {
      data.errorMsg = 'Resubmission is only allowed when state is Awaiting Information.';
    } else {
      resGr.setValue('student_resubmission_notes', String(input.notes || '').trim());
      resGr.setValue('resubmitted_at', new GlideDateTime().getValue());
      if (!resGr.update()) {
        data.errorMsg = 'Failed to save resubmission response.';
      }
    }
  }

  if (input && input.action === 'withdraw' && input.appId) {
    var wGr = new GlideRecordSecure('${TABLES.APPLICATION}');
    if (!wGr.get(String(input.appId)) || !wGr.canWrite()) {
      data.errorMsg = 'Application not found or access denied.';
    } else if (!stateGuard.canWithdrawFromState(String(wGr.getValue('state') || ''))) {
      data.errorMsg = 'Application cannot be withdrawn from its current state.';
    } else {
      wGr.setValue('withdrawal_reason', String(input.reason || '').trim());
      wGr.setValue('state', 'withdrawn');
      if (!wGr.update()) {
        data.errorMsg = 'Withdrawal failed server validation.';
      }
    }
  }

  var appGr = new GlideRecordSecure('${TABLES.APPLICATION}');
  if (profileId && !isAdmin) {
    appGr.addQuery('student', profileId);
  }
  appGr.orderByDesc('sys_created_on');
  appGr.query();

  while (appGr.next()) {
    var st = String(appGr.getValue('state') || '');
    var out = String(appGr.getValue('placement_outcome') || 'none');
    data.applications.push({
      sys_id: appGr.getUniqueValue(),
      number: String(appGr.getValue('number') || ''),
      placement_title: String(appGr.getDisplayValue('placement') || ''),
      adviser_name: String(appGr.getDisplayValue('adviser') || ''),
      state: st,
      state_display: String(appGr.getDisplayValue('state') || st),
      outcome: out,
      outcome_display: String(appGr.getDisplayValue('placement_outcome') || out),
      reason: String(appGr.getValue('reason') || ''),
      adviser_request_notes: String(appGr.getValue('adviser_request_notes') || ''),
      withdrawal_reason: String(appGr.getValue('withdrawal_reason') || ''),
      submitted_at: String(appGr.getDisplayValue('submitted_at') || ''),
      confirmed_at: String(appGr.getDisplayValue('confirmed_at') || ''),
      host_accepted: appGr.getValue('host_accepted') == '1' || appGr.getValue('host_accepted') === 'true',
      host_acceptance_ref: String(appGr.getValue('host_acceptance_ref') || ''),
      institutional_verified: appGr.getValue('institutional_verified') == '1' || appGr.getValue('institutional_verified') === 'true',
      can_withdraw: stateGuard.canWithdrawFromState(st)
    });
  }
})();`,
})

export const imApplicationsPage = SPPage({
    pageId: 'im_applications',
    title: 'InternMatch AI — My Applications',
    category: 'custom',
    roles: [ROLES.STUDENT, ROLES.ADMIN],
    containers: [
        {
            $id: Now.ID['im_applications_container'],
            width: 'container',
            rows: [
                {
                    $id: Now.ID['im_applications_row'],
                    columns: [
                        {
                            $id: Now.ID['im_applications_col'],
                            size: 12,
                            instances: [
                                {
                                    $id: Now.ID['im_applications_inst'],
                                    widget: imStudentApplicationsWidget,
                                },
                            ],
                        },
                    ],
                },
            ],
        },
    ],
})
