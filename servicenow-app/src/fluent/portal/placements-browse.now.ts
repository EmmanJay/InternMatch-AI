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
<div class="im-wrap">
  <div class="im-page-header">
    <h2>Approved Internships &amp; Recommendations</h2>
    <p>Only approved, active internship placements are shown. Eligibility is checked deterministically before submission.</p>
  </div>

  <div class="im-alert im-alert-danger" ng-if="data.errorMsg" role="alert">{{data.errorMsg}}</div>
  <div class="im-alert im-alert-success" ng-if="c.applySuccess" role="status">
    <span class="fa fa-check-circle" aria-hidden="true"></span> {{c.applySuccess}}
  </div>
  <div class="im-alert im-alert-warning" ng-if="data.isStudent && !data.hasProfile">
    <strong>Profile Required:</strong> Please complete and save your <a href="?id=im_profile">Student Profile</a> to check eligibility and apply.
  </div>

  <div class="im-card" ng-if="data.isStudent">
    <div class="im-card-header">
      <h3 class="im-card-title">Recommendations</h3>
      <span class="im-pill im-pill-warning" ng-if="data.recommendationsAreMock">MOCK PREVIEW (Member 4 AI Pending)</span>
      <span class="im-pill im-pill-success" ng-if="!data.recommendationsAreMock">AI Recommendations</span>
    </div>
    <div class="im-card-body">
      <div class="im-alert im-alert-info" ng-if="data.recommendationsAreMock" style="font-size:13px;">
        <strong>Notice:</strong> Live AI matching (Member 4) is not yet connected. The ranked preview below is a <strong>mock/deterministic eligibility preview</strong> for UI testing and does not submit applications automatically.
      </div>
      <div class="im-empty" ng-if="data.recommendations.length === 0">
        <span class="fa fa-lightbulb-o" aria-hidden="true"></span>
        No recommendations available yet. Complete your profile or browse approved placements below.
      </div>
      <div class="row" ng-if="data.recommendations.length > 0">
        <div class="col-md-6" ng-repeat="rec in data.recommendations track by rec.placement_id">
          <div class="im-rec-card">
            <div class="im-rec-top">
              <div>
                <div class="im-rec-title">{{::rec.title}}</div>
                <div class="im-rec-org" ng-if="rec.organization">{{::rec.organization}}</div>
              </div>
              <span class="im-pill im-pill-primary">{{::rec.score}}% Match</span>
            </div>
            <p class="im-rec-exp">{{::rec.explanation}}</p>
            <div class="im-alert im-alert-danger" ng-if="rec.missing_requirements" style="padding:8px 12px; font-size:12.5px; margin-bottom:10px;">
              <strong>Missing / Gaps:</strong> {{::rec.missing_requirements}}
            </div>
            <div style="display:flex; gap:6px; flex-wrap:wrap;">
              <span class="im-pill" ng-class="rec.eligible ? 'im-pill-success' : 'im-pill-danger'">
                {{rec.eligible ? 'Eligible' : 'Ineligible'}}
              </span>
              <span class="im-pill im-pill-warning" ng-if="rec.is_mock">Mock Preview</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>

  <div class="im-card">
    <div class="im-card-header">
      <h3 class="im-card-title">Approved Placements ({{filteredPlacements.length}})</h3>
      <div class="im-filter-bar">
        <input type="text" class="im-input im-search-input" ng-model="c.searchText" placeholder="Search title, org, skill..." />
        <label class="im-filter-check" ng-if="data.isStudent && data.hasProfile">
          <input type="checkbox" ng-model="c.eligibleOnly" /> Eligible only
        </label>
      </div>
    </div>
    <div class="im-card-body">
      <div class="im-empty" ng-if="data.placements.length === 0">
        <span class="fa fa-briefcase" aria-hidden="true"></span>
        No approved and active internship placements are currently available.
      </div>
      <div class="row" ng-if="data.placements.length > 0">
        <div class="col-md-6" ng-repeat="p in filteredPlacements = (data.placements | filter:c.filterPlacement) track by p.sys_id">
          <div class="im-card im-card-hover im-plc-card">
            <div class="im-card-body im-plc-body">
              <div class="im-plc-top">
                <div>
                  <h4 class="im-plc-title">{{::p.title}}</h4>
                  <div class="im-plc-org">{{::p.organization}} &middot; {{::p.location || 'Unspecified location'}}</div>
                </div>
                <span class="im-pill" ng-if="data.hasProfile" ng-class="p.eligible ? 'im-pill-success' : 'im-pill-danger'">
                  {{p.eligible ? 'Eligible' : 'Ineligible'}}
                </span>
              </div>
              <p class="im-plc-desc">{{::p.description}}</p>
              <div class="im-meta-grid">
                <div><span class="im-meta-lbl">Required Skills</span><br />{{::p.skills_required}}</div>
                <div><span class="im-meta-lbl">Program &amp; Year</span><br />{{::p.program_required || 'Any'}} &middot; Yr {{::p.min_year_level}}+</div>
                <div><span class="im-meta-lbl">Deadline</span><br />{{::p.deadline}}</div>
                <div><span class="im-meta-lbl">Slots Remaining</span><br />{{::p.remaining_capacity}} / {{::p.capacity}}</div>
              </div>
              <div class="im-alert im-alert-danger" ng-if="p.missing && p.missing.length > 0" style="padding:10px 12px; font-size:12.5px;">
                <strong>Unmet Requirements:</strong>
                <ul style="margin:4px 0 0; padding-left:18px;">
                  <li ng-repeat="m in p.missing track by $index">{{::m}}</li>
                </ul>
              </div>
              <div class="im-plc-actions" ng-if="data.isStudent && data.hasProfile">
                <button type="button" class="im-btn im-btn-primary im-btn-sm"
                        ng-if="!p.active_app_number"
                        ng-disabled="!p.eligible || c.applyingId === p.sys_id"
                        ng-click="c.apply(p)">
                  {{c.applyingId === p.sys_id ? 'Submitting...' : 'Apply for Internship'}}
                </button>
                <span class="im-pill im-pill-primary" ng-if="p.active_app_number">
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
.im-rec-card {
  background: var(--im-bg);
  border: 1px solid var(--im-border);
  border-radius: 10px;
  padding: 15px;
  margin-bottom: 14px;
}
.im-rec-top { display: flex; justify-content: space-between; align-items: flex-start; gap: 10px; }
.im-rec-title { font-weight: 600; font-size: 15px; color: var(--im-text); }
.im-rec-org { font-size: 12.5px; color: var(--im-text-muted); }
.im-rec-exp { font-size: 13px; color: var(--im-text-muted); margin: 8px 0 10px; line-height: 1.45; }
.im-filter-bar { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
.im-search-input { width: 230px; padding: 6px 11px; font-size: 13px; }
.im-filter-check { margin: 0; font-size: 13px; font-weight: 500; display: inline-flex; align-items: center; gap: 6px; cursor: pointer; }
.im-plc-card { min-height: 280px; display: flex; flex-direction: column; }
.im-plc-body { display: flex; flex-direction: column; flex: 1; }
.im-plc-top { display: flex; justify-content: space-between; align-items: flex-start; gap: 10px; margin-bottom: 8px; }
.im-plc-title { margin: 0; font-size: 16.5px; font-weight: 600; color: var(--im-text); }
.im-plc-org { font-size: 13px; color: var(--im-text-muted); font-weight: 500; }
.im-plc-desc { font-size: 13px; color: var(--im-text-muted); line-height: 1.5; margin-bottom: 12px; }
.im-meta-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px 14px;
  background: var(--im-bg);
  border: 1px solid var(--im-border);
  border-radius: 8px;
  padding: 10px 12px;
  font-size: 12.5px;
  margin-bottom: 14px;
}
.im-meta-lbl { font-size: 11px; text-transform: uppercase; letter-spacing: 0.04em; color: var(--im-text-muted); font-weight: 600; }
.im-plc-actions { margin-top: auto; }`,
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
