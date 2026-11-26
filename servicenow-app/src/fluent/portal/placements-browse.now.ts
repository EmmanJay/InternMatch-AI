import '@servicenow/sdk/global'
import { SPPage, SPWidget } from '@servicenow/sdk/core'
import { ROLES, TABLES } from '../constants'

export const imPlacementsBrowseWidget = SPWidget({
    $id: Now.ID['im_widget_placements_browse'],
    name: 'InternMatch Placements & Recommendations',
    id: 'im-placements-browse',
    category: 'custom',
    description: 'Browse approved active placements, deterministic eligibility, recommendations (or clearly labeled mock preview), and apply.',
    htmlTemplate: `
<div class="im-placements-wrap">
  <div class="im-page-header">
    <h2>Approved Internships &amp; Recommendations</h2>
    <p class="text-muted">Only approved, active internship placements are shown. Eligibility is checked deterministically before submission.</p>
  </div>

  <div class="alert alert-danger" ng-if="data.errorMsg" role="alert">{{data.errorMsg}}</div>
  <div class="alert alert-success" ng-if="c.applySuccess" role="status">{{c.applySuccess}}</div>
  <div class="alert alert-warning" ng-if="data.isStudent && !data.hasProfile">
    <strong>Profile Required:</strong> Please complete and save your <a href="?id=im_profile">Student Profile</a> to check eligibility and apply.
  </div>

  <div class="panel panel-info" ng-if="data.isStudent">
    <div class="panel-heading">
      <strong>Recommendations</strong>
      <span class="label label-warning pull-right" ng-if="data.recommendationsAreMock">MOCK PREVIEW (Member 4 AI Pending)</span>
      <span class="label label-success pull-right" ng-if="!data.recommendationsAreMock">AI Recommendations</span>
    </div>
    <div class="panel-body">
      <p class="small text-muted" ng-if="data.recommendationsAreMock">
        <strong>Notice:</strong> Live AI matching (Member 4) is not yet connected. The ranked preview below is a <strong>mock/deterministic eligibility preview</strong> for UI testing and does not submit applications automatically.
      </p>
      <div class="alert alert-default" ng-if="data.recommendations.length === 0">
        No recommendations available yet. Complete your profile or browse approved placements below.
      </div>
      <div class="row" ng-if="data.recommendations.length > 0">
        <div class="col-md-6" ng-repeat="rec in data.recommendations track by rec.placement_id">
          <div class="well well-sm im-rec-card">
            <div class="clearfix">
              <strong>{{::rec.title}}</strong> &mdash; {{::rec.organization}}
              <span class="badge pull-right">{{::rec.score}}% Match</span>
            </div>
            <p class="small" style="margin-top:6px;">{{::rec.explanation}}</p>
            <div class="small text-danger" ng-if="rec.missing_requirements">
              <strong>Missing / Gaps:</strong> {{::rec.missing_requirements}}
            </div>
            <div class="small" style="margin-top:4px;">
              <span class="label" ng-class="rec.eligible ? 'label-success' : 'label-danger'">
                {{rec.eligible ? 'Eligible' : 'Ineligible'}}
              </span>
              <span class="label label-warning" ng-if="rec.is_mock">Mock Preview</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>

  <div class="panel panel-default">
    <div class="panel-heading clearfix">
      <strong class="pull-left" style="padding-top:6px;">Approved Placements ({{filteredPlacements.length}})</strong>
      <div class="pull-right form-inline">
        <input type="text" class="form-control input-sm" ng-model="c.searchText" placeholder="Search title, org, skill..." />
        <label class="checkbox-inline" style="margin-left:10px;" ng-if="data.isStudent && data.hasProfile">
          <input type="checkbox" ng-model="c.eligibleOnly" /> Eligible only
        </label>
      </div>
    </div>
    <div class="panel-body">
      <div class="alert alert-info" ng-if="data.placements.length === 0">
        No approved and active internship placements are currently available.
      </div>
      <div class="row" ng-if="data.placements.length > 0">
        <div class="col-md-6" ng-repeat="p in filteredPlacements = (data.placements | filter:c.filterPlacement) track by p.sys_id">
          <div class="panel panel-default im-plc-card">
            <div class="panel-body">
              <div class="clearfix">
                <h4 style="margin-top:0;" class="pull-left">{{::p.title}}</h4>
                <span class="label pull-right" ng-if="data.hasProfile" ng-class="p.eligible ? 'label-success' : 'label-danger'">
                  {{p.eligible ? 'Eligible' : 'Ineligible'}}
                </span>
              </div>
              <p class="text-muted"><strong>{{::p.organization}}</strong> &middot; {{::p.location || 'Unspecified location'}}</p>
              <p class="small">{{::p.description}}</p>
              <ul class="list-unstyled small">
                <li><strong>Required Skills:</strong> {{::p.skills_required}}</li>
                <li><strong>Program:</strong> {{::p.program_required || 'Any'}} &middot; <strong>Min Year:</strong> {{::p.min_year_level}}</li>
                <li><strong>Deadline:</strong> {{::p.deadline}} &middot; <strong>Remaining Slots:</strong> {{::p.remaining_capacity}} / {{::p.capacity}}</li>
              </ul>
              <div class="alert alert-danger small" ng-if="p.missing && p.missing.length > 0" style="padding:8px;">
                <strong>Unmet Requirements:</strong>
                <ul style="margin-bottom:0;padding-left:18px;">
                  <li ng-repeat="m in p.missing track by $index">{{::m}}</li>
                </ul>
              </div>
              <div ng-if="data.isStudent && data.hasProfile">
                <button type="button" class="btn btn-primary btn-sm"
                        ng-if="!p.active_app_number"
                        ng-disabled="!p.eligible || c.applyingId === p.sys_id"
                        ng-click="c.apply(p)">
                  {{c.applyingId === p.sys_id ? 'Submitting...' : 'Apply for Internship'}}
                </button>
                <span class="label label-info" ng-if="p.active_app_number">
                  Active Application: {{::p.active_app_number}} ({{::p.active_app_state}})
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>`,
    customCss: `
.im-placements-wrap { padding: 16px 0; }
.im-plc-card { min-height: 260px; }
.im-rec-card { background: #ffffff; }`,
    clientScript: `api.controller = function() {
  var c = this;
  c.searchText = '';
  c.eligibleOnly = false;
  c.applyingId = '';
  c.applySuccess = '';

  c.filterPlacement = function(p) {
    if (c.eligibleOnly && !p.eligible) return false;
    if (!c.searchText) return true;
    var q = c.searchText.toLowerCase();
    return (p.title || '').toLowerCase().indexOf(q) !== -1 ||
           (p.organization || '').toLowerCase().indexOf(q) !== -1 ||
           (p.skills_required || '').toLowerCase().indexOf(q) !== -1;
  };

  c.apply = function(placement) {
    if (!placement || !placement.sys_id) return;
    c.applySuccess = '';
    c.data.errorMsg = '';
    c.applyingId = placement.sys_id;

    c.server.get({
      action: 'apply',
      placementId: placement.sys_id
    }).then(function(resp) {
      c.applyingId = '';
      if (resp && resp.data) {
        c.data = resp.data;
        if (!c.data.errorMsg && c.data.createdAppNumber) {
          c.applySuccess = 'Application ' + c.data.createdAppNumber + ' submitted for ' + placement.title + '.';
        }
      }
    });
  };
};`,
    serverScript: `(function() {
  var isAdmin = gs.hasRole('${ROLES.ADMIN}') || gs.hasRole('admin');
  var isAdviser = gs.hasRole('${ROLES.ADVISER}');
  var isStudent = gs.hasRole('${ROLES.STUDENT}');
  data.isStudent = isStudent;
  data.hasProfile = false;
  data.placements = [];
  data.recommendations = [];
  data.recommendationsAreMock = true;
  data.errorMsg = '';
  data.createdAppNumber = '';

  if (!isStudent && !isAdviser && !isAdmin) {
    data.errorMsg = 'Access denied.';
    return;
  }

  var uid = gs.getUserID();
  var utils = new InternMatchUtils();
  var eligSvc = new InternMatchEligibilityService();
  var stateGuard = new InternMatchStateGuard();

  var prof = utils.getProfileForUser(uid);
  var profileId = prof ? prof.sys_id : '';
  data.hasProfile = Boolean(profileId);

  if (input && input.action === 'apply' && input.placementId) {
    if (!isStudent && !isAdmin) {
      data.errorMsg = 'Only students can submit internship applications.';
    } else if (!profileId) {
      data.errorMsg = 'Please save your student profile before applying.';
    } else {
      var check = eligSvc.checkEligibility(profileId, String(input.placementId));
      if (!check.eligible) {
        data.errorMsg = 'Application blocked: ' + (check.missingRequirements || []).join(' ');
      } else {
        var appGr = new GlideRecordSecure('${TABLES.APPLICATION}');
        appGr.initialize();
        if (!appGr.canCreate()) {
          data.errorMsg = 'You are not authorized to create an application.';
        } else {
          appGr.setValue('student', profileId);
          appGr.setValue('placement', String(input.placementId));
          appGr.setValue('state', 'submitted');
          var newId = appGr.insert();
          if (!newId) {
            data.errorMsg = 'Application submission failed (duplicate active application or server validation error).';
          } else {
            var readBack = new GlideRecordSecure('${TABLES.APPLICATION}');
            if (readBack.get(newId)) {
              data.createdAppNumber = String(readBack.getValue('number') || newId);
            }
          }
        }
      }
    }
  }

  // Map active applications for current student
  var activeAppsByPlacement = {};
  if (profileId) {
    var existingApp = new GlideRecordSecure('${TABLES.APPLICATION}');
    existingApp.addQuery('student', profileId);
    existingApp.query();
    while (existingApp.next()) {
      var st = String(existingApp.getValue('state') || '');
      var out = String(existingApp.getValue('placement_outcome') || 'none');
      if (stateGuard.isActiveApplication(st, out)) {
        activeAppsByPlacement[String(existingApp.getValue('placement') || '')] = {
          number: String(existingApp.getValue('number') || ''),
          state: String(existingApp.getDisplayValue('state') || st)
        };
      }
    }
  }

  // Load approved & active placements via GlideRecordSecure
  var plcGr = new GlideRecordSecure('${TABLES.PLACEMENT}');
  plcGr.addQuery('approval_status', 'approved');
  plcGr.addQuery('active', true);
  plcGr.orderBy('deadline');
  plcGr.query();

  while (plcGr.next()) {
    var pid = plcGr.getUniqueValue();
    var elig = profileId ? eligSvc.checkEligibility(profileId, pid) : { eligible: false, missingRequirements: [], remainingCapacity: parseInt(String(plcGr.getValue('capacity') || '0'), 10) };
    var activeApp = activeAppsByPlacement[pid];
    data.placements.push({
      sys_id: pid,
      title: String(plcGr.getValue('title') || ''),
      organization: String(plcGr.getValue('organization') || ''),
      description: String(plcGr.getValue('description') || ''),
      skills_required: String(plcGr.getValue('skills_required') || ''),
      program_required: String(plcGr.getValue('program_required') || ''),
      min_year_level: String(plcGr.getValue('min_year_level') || '1'),
      location: String(plcGr.getValue('location') || ''),
      deadline: String(plcGr.getDisplayValue('deadline') || ''),
      capacity: String(plcGr.getValue('capacity') || '1'),
      remaining_capacity: elig.remainingCapacity,
      eligible: elig.eligible,
      missing: elig.missingRequirements || [],
      active_app_number: activeApp ? activeApp.number : '',
      active_app_state: activeApp ? activeApp.state : ''
    });
  }

  // Load real AI recommendations if present; otherwise build clearly marked mock preview
  if (profileId) {
    var recGr = new GlideRecordSecure('${TABLES.RECOMMENDATION}');
    recGr.addQuery('student', profileId);
    recGr.orderByDesc('score');
    recGr.query();
    while (recGr.next()) {
      data.recommendationsAreMock = false;
      data.recommendations.push({
        placement_id: String(recGr.getValue('placement') || ''),
        title: String(recGr.getDisplayValue('placement') || 'Placement'),
        organization: '',
        score: String(recGr.getValue('score') || '0'),
        explanation: String(recGr.getValue('explanation') || ''),
        missing_requirements: String(recGr.getValue('missing_requirements') || ''),
        eligible: recGr.getValue('eligible') == '1' || recGr.getValue('eligible') === 'true',
        is_mock: false
      });
    }

    if (data.recommendations.length === 0 && data.placements.length > 0) {
      data.recommendationsAreMock = true;
      for (var i = 0; i < data.placements.length && i < 4; i++) {
        var item = data.placements[i];
        data.recommendations.push({
          placement_id: item.sys_id,
          title: item.title,
          organization: item.organization,
          score: item.eligible ? '85 (Mock)' : '35 (Mock)',
          explanation: item.eligible
            ? 'Mock preview: Meets deterministic program, year-level, deadline, and mandatory skill checks.'
            : 'Mock preview: Blocked by unmet mandatory eligibility criteria.',
          missing_requirements: (item.missing || []).join('; '),
          eligible: item.eligible,
          is_mock: true
        });
      }
    }
  }
})();`,
})

export const imPlacementsPage = SPPage({
    pageId: 'im_placements',
    title: 'InternMatch AI — Placements & Matches',
    category: 'custom',
    roles: [ROLES.STUDENT, ROLES.ADVISER, ROLES.ADMIN],
    containers: [
        {
            $id: Now.ID['im_placements_container'],
            width: 'container',
            rows: [
                {
                    $id: Now.ID['im_placements_row'],
                    columns: [
                        {
                            $id: Now.ID['im_placements_col'],
                            size: 12,
                            instances: [
                                {
                                    $id: Now.ID['im_placements_inst'],
                                    widget: imPlacementsBrowseWidget,
                                },
                            ],
                        },
                    ],
                },
            ],
        },
    ],
})
