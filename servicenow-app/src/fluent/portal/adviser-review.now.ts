import '@servicenow/sdk/global'
import { SPPage, SPWidget } from '@servicenow/sdk/core'
import { ROLES, TABLES } from '../constants'

export const imAdviserReviewWidget = SPWidget({
    $id: Now.ID['im_widget_adviser_review'],
    name: 'InternMatch Adviser Review Queue',
    id: 'im-adviser-review',
    category: 'custom',
    description: 'Assigned adviser application review queue showing student qualifications, evidence, and confirmation readiness.',
    htmlTemplate: `
<div class="im-wrap">
  <div class="im-hero-banner">
    <div class="im-hero-main">
      <div class="im-hero-copy">
        <div class="im-hero-pill">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
          <span>Academic Year 2026&ndash;2027</span>
        </div>
        <h2>Adviser Review Queue</h2>
        <p>Only applications explicitly assigned to you (or all applications for Scoped Admin) are displayed via server-side ACLs.</p>
      </div>
      <div class="im-hero-art" aria-hidden="true">
        <svg width="92" height="92" viewBox="0 0 96 96" fill="none">
          <circle cx="48" cy="48" r="44" fill="#ccfbf1" fill-opacity="0.55"/>
          <rect x="24" y="22" width="48" height="52" rx="8" fill="#ffffff" stroke="#0f766e" stroke-width="2.5"/>
          <path d="M36 42L44 50L60 34" stroke="#0f766e" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
          <line x1="34" y1="60" x2="62" y2="60" stroke="#cbd5e1" stroke-width="2.5" stroke-linecap="round"/>
        </svg>
      </div>
    </div>
    <div class="im-hero-stats" ng-if="data.authorized">
      <div class="im-hero-stat">
        <div class="im-hero-stat-icon"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg></div>
        <div><div class="im-hero-stat-val im-mono">{{data.applications.length}}</div><div class="im-hero-stat-lbl">Assigned Applications</div></div>
      </div>
    </div>
  </div>

  <div class="im-alert im-alert-danger" ng-if="data.errorMsg" role="alert">{{data.errorMsg}}</div>

  <div class="im-alert im-alert-info" ng-if="data.authorized">
    <strong>Downstream Workflow Notice (Member 3):</strong> Adviser approval, rejection, information-request, and placement confirmation UI Actions/Flows will be wired in Member 3. This view surfaces assigned applications, student qualifications, and evidence status.
  </div>

  <div class="im-empty" ng-if="data.authorized && data.applications.length === 0">
    <span class="fa fa-inbox" aria-hidden="true"></span>
    No applications are currently assigned to your review queue.
  </div>

  <div class="im-card" ng-if="data.authorized" ng-repeat="app in data.applications track by app.sys_id">
    <div class="im-card-header">
      <h3 class="im-card-title im-title-icon">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>
        <span class="im-mono">{{::app.number}}</span>
        <span>&mdash; {{::app.student_name}} <span class="text-muted" style="font-weight:400;">({{::app.placement_title}})</span></span>
      </h3>
      <div style="display:flex; gap:8px; flex-wrap:wrap;">
        <span class="im-pill im-pill-primary">State: {{::app.state_display}}</span>
        <span class="im-pill im-pill-neutral">Outcome: {{::app.outcome_display}}</span>
      </div>
    </div>
    <div class="im-card-body">
      <div class="row">
        <div class="col-md-6">
          <p><strong>Academic Program:</strong> {{::app.student_program}} (Year {{::app.student_year}})</p>
          <p><strong>Skills:</strong> {{::app.student_skills}}</p>
          <p><strong>Availability:</strong> {{::app.student_availability}}</p>
          <p ng-if="app.student_resubmission_notes"><strong>Student Resubmission Notes:</strong> {{::app.student_resubmission_notes}}</p>
        </div>
        <div class="col-md-6">
          <p><strong>Host Accepted:</strong> {{app.host_accepted ? 'Yes' : 'No'}}</p>
          <p><strong>Institutional Verified:</strong> {{app.institutional_verified ? 'Yes' : 'No'}}</p>
          <p><strong>Evidence Items ({{app.evidence.length}}):</strong></p>
          <ul class="list-unstyled small" ng-if="app.evidence.length > 0">
            <li ng-repeat="ev in app.evidence track by ev.sys_id" style="margin-bottom:8px; padding:6px 8px; border:1px solid var(--im-border); border-radius:6px; background:var(--im-bg);">
              <div>
                <strong>{{::ev.requirement}}</strong> &mdash;
                <span class="im-pill" ng-class="ev.verified ? 'im-pill-success' : 'im-pill-warning'">
                  {{ev.verified ? 'Verified' : 'Unverified'}}
                </span>
              </div>
              <div class="text-muted" ng-if="ev.submitted_notes" style="margin-top:3px;">Notes: {{::ev.submitted_notes}}</div>
              <div class="text-muted" ng-if="ev.attachments && ev.attachments.length > 0" style="margin-top:3px;">
                Files ({{ev.attachments.length}}):
                <span ng-repeat="att in ev.attachments track by att.sys_id">
                  <a ng-href="/sys_attachment.do?sys_id={{::att.sys_id}}" target="_blank" rel="noopener">{{::att.file_name}}</a><span ng-if="!$last">, </span>
                </span>
              </div>
              <div class="text-muted" ng-if="!ev.attachments || ev.attachments.length === 0" style="margin-top:3px;">No files attached.</div>
            </li>
          </ul>
          <p class="small text-muted" ng-if="app.evidence.length === 0">No evidence records linked yet.</p>
        </div>
      </div>
    </div>
  </div>
</div>`,
    customCss: `.im-title-icon { display: inline-flex; align-items: center; gap: 8px; } .im-title-icon svg { color: var(--im-primary); flex-shrink: 0; }`,
    serverScript: `(function() {
  var isAdviser = gs.hasRole('${ROLES.ADVISER}');
  var isAdmin = gs.hasRole('${ROLES.ADMIN}') || gs.hasRole('admin');
  data.authorized = isAdviser || isAdmin;
  data.applications = [];
  data.errorMsg = '';

  if (!data.authorized) {
    data.errorMsg = 'Access denied. Adviser or Admin role is required.';
    return;
  }

  var uid = gs.getUserID();
  var appGr = new GlideRecordSecure('${TABLES.APPLICATION}');
  if (!isAdmin) {
    appGr.addQuery('adviser', uid);
  }
  appGr.orderByDesc('sys_updated_on');
  appGr.query();

  while (appGr.next()) {
    var appId = appGr.getUniqueValue();
    var profId = String(appGr.getValue('student') || '');
    var profGr = new GlideRecordSecure('${TABLES.PROFILE}');
    var sName = '';
    var sProg = '';
    var sYear = '';
    var sSkills = '';
    var sAvail = '';
    if (profId && profGr.get(profId)) {
      sName = String(profGr.getDisplayValue('user') || '');
      sProg = String(profGr.getValue('program') || '');
      sYear = String(profGr.getValue('year_level') || '');
      sSkills = String(profGr.getValue('skills') || '');
      sAvail = String(profGr.getValue('availability') || '');
    }

    var evList = [];
    var evGr = new GlideRecordSecure('${TABLES.EVIDENCE}');
    evGr.addQuery('application', appId);
    evGr.query();
    while (evGr.next()) {
      var evId = evGr.getUniqueValue();
      var attList = [];
      var attGr = new GlideRecord('sys_attachment');
      attGr.addQuery('table_name', '${TABLES.EVIDENCE}');
      attGr.addQuery('table_sys_id', evId);
      attGr.orderByDesc('sys_created_on');
      attGr.query();
      while (attGr.next()) {
        attList.push({
          sys_id: attGr.getUniqueValue(),
          file_name: String(attGr.getValue('file_name') || ''),
          size_bytes: String(attGr.getValue('size_bytes') || '0')
        });
      }
      evList.push({
        sys_id: evId,
        requirement: String(evGr.getDisplayValue('requirement') || 'Evidence'),
        submitted_notes: String(evGr.getValue('submitted_notes') || ''),
        verified: evGr.getValue('verified') == '1' || evGr.getValue('verified') === 'true',
        attachments: attList
      });
    }

    data.applications.push({
      sys_id: appId,
      number: String(appGr.getValue('number') || ''),
      placement_title: String(appGr.getDisplayValue('placement') || ''),
      state_display: String(appGr.getDisplayValue('state') || ''),
      outcome_display: String(appGr.getDisplayValue('placement_outcome') || ''),
      student_name: sName,
      student_program: sProg,
      student_year: sYear,
      student_skills: sSkills,
      student_availability: sAvail,
      student_resubmission_notes: String(appGr.getValue('student_resubmission_notes') || ''),
      host_accepted: appGr.getValue('host_accepted') == '1' || appGr.getValue('host_accepted') === 'true',
      institutional_verified: appGr.getValue('institutional_verified') == '1' || appGr.getValue('institutional_verified') === 'true',
      evidence: evList
    });
  }
})();`,
})

export const imAdviserPage = SPPage({
    pageId: 'im_adviser',
    title: 'InternMatch AI — Adviser Review',
    category: 'custom',
    roles: [ROLES.ADVISER, ROLES.ADMIN],
    containers: [
        {
            $id: Now.ID['im_adviser_container'],
            width: 'container',
            rows: [
                {
                    $id: Now.ID['im_adviser_row'],
                    columns: [
                        {
                            $id: Now.ID['im_adviser_col'],
                            size: 12,
                            instances: [
                                {
                                    $id: Now.ID['im_adviser_inst'],
                                    widget: imAdviserReviewWidget,
                                },
                            ],
                        },
                    ],
                },
            ],
        },
    ],
})
