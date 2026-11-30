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
        <div><div class="im-hero-stat-val im-mono">{{data.totalAssigned || 0}}</div><div class="im-hero-stat-lbl">Assigned Applications</div></div>
      </div>
    </div>
  </div>

  <div class="im-alert im-alert-danger" ng-if="data.errorMsg" role="alert">{{data.errorMsg}}</div>

  <div class="im-alert im-alert-info" ng-if="data.authorized">
    <strong>Downstream Workflow Notice (Member 3):</strong> Adviser approval, rejection, information-request, and placement confirmation UI Actions/Flows are available in ServiceNow; portal action controls will be completed in Phase 4. This view surfaces assigned applications, student qualifications, and on-demand evidence details.
  </div>

  <div class="im-card" ng-if="data.authorized" style="margin-bottom:16px;">
    <div style="padding:12px 16px; display:flex; align-items:center; justify-content:space-between; gap:12px; flex-wrap:wrap; background:#fafafa;">
      <input type="text" class="form-control" style="max-width:300px;" ng-model="c.searchText" ng-change="c.onSearchChange()" placeholder="Search by number, placement, or student..." />
      <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
        <select class="form-control" style="width:auto;" ng-model="c.stateFilter" ng-change="c.onFilterChange()">
          <option value="all">All States</option>
          <option value="submitted">Submitted</option>
          <option value="under_adviser_review">Under Adviser Review</option>
          <option value="awaiting_information">Awaiting Information</option>
          <option value="approved">Approved</option>
          <option value="placement_confirmed">Placement Confirmed</option>
          <option value="rejected">Rejected</option>
          <option value="withdrawn">Withdrawn</option>
        </select>
        <span class="im-pill im-pill-neutral im-mono">{{data.pagination ? data.pagination.totalItems : data.applications.length}} matching</span>
      </div>
    </div>
  </div>

  <div class="im-empty" ng-if="data.authorized && c.loadingList">Loading assigned applications...</div>

  <div class="im-empty" ng-if="data.authorized && !c.loadingList && data.applications.length === 0">
    <span class="fa fa-inbox" aria-hidden="true"></span>
    No applications match your current review queue filters.
  </div>

  <div class="im-card" ng-if="data.authorized && !c.loadingList" ng-repeat="app in data.applications track by app.sys_id">
    <div class="im-card-header">
      <h3 class="im-card-title im-title-icon">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>
        <span class="im-mono">{{::app.number}}</span>
        <span>&mdash; {{::app.student_name}} <span class="text-muted" style="font-weight:400;">({{::app.placement_title}})</span></span>
      </h3>
      <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
        <span class="im-pill im-pill-primary">State: {{::app.state_display}}</span>
        <span class="im-pill im-pill-neutral">Outcome: {{::app.outcome_display}}</span>
        <button type="button" class="im-btn im-btn-secondary im-btn-xs" ng-click="c.toggleDetails(app)">
          {{app._expanded ? 'Hide Evidence' : 'View Evidence (' + (app.evidence_count || 0) + ')'}}
        </button>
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
          <p><strong>Evidence Items:</strong> <span class="im-mono">{{app._detailsLoaded ? (app.evidence || []).length : (app.evidence_count || 0)}}</span></p>

          <div ng-if="app._expanded">
            <div class="small text-muted" ng-if="app._loadingDetails" style="padding:6px 0;">Loading evidence and attachments...</div>
            <div class="im-alert im-alert-danger" ng-if="app._detailError && !app._loadingDetails" style="padding:8px 10px; font-size:12.5px;">
              {{app._detailError}}
              <button type="button" class="im-btn im-btn-secondary im-btn-xs" style="margin-left:8px;" ng-click="c.loadDetails(app, true)">Retry</button>
            </div>
            <div ng-if="app._detailsLoaded && !app._loadingDetails">
              <ul class="list-unstyled small" ng-if="(app.evidence || []).length > 0">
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
              <p class="small text-muted" ng-if="(app.evidence || []).length === 0">No evidence records linked yet.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>

  <div class="im-card" ng-if="data.authorized && data.pagination && data.pagination.totalPages > 1">
    <div style="display:flex; justify-content:space-between; align-items:center; padding:12px 18px; background:#fafafa; flex-wrap:wrap; gap:10px;">
      <div class="small text-muted">
        Page <strong class="im-mono">{{data.pagination.page}}</strong> of <strong class="im-mono">{{data.pagination.totalPages}}</strong>
        (<span class="im-mono">{{data.pagination.totalItems}}</span> matching)
      </div>
      <div style="display:flex; gap:8px;">
        <button type="button" class="im-btn im-btn-secondary im-btn-xs" ng-disabled="!data.pagination.hasPrev || c.loadingList" ng-click="c.goToPage(data.pagination.page - 1)">Previous</button>
        <button type="button" class="im-btn im-btn-secondary im-btn-xs" ng-disabled="!data.pagination.hasNext || c.loadingList" ng-click="c.goToPage(data.pagination.page + 1)">Next</button>
      </div>
    </div>
  </div>
</div>`,
    customCss: `.im-title-icon { display: inline-flex; align-items: center; gap: 8px; } .im-title-icon svg { color: var(--im-primary); flex-shrink: 0; }`,
    clientScript: `api.controller = function($timeout) {
  var c = this;
  c.searchText = (c.data && c.data.searchText) || '';
  c.stateFilter = (c.data && c.data.stateFilter) || 'all';
  c.loadingList = false;
  var searchTimer = null;
  var listSeq = 0;
  var detailSeqMap = {};

  c.fetchQueue = function(targetPage) {
    var reqId = ++listSeq;
    c.loadingList = true;
    c.data.errorMsg = '';
    c.server.get({
      action: 'loadQueue',
      page: targetPage || 1,
      pageSize: 10,
      stateFilter: c.stateFilter || 'all',
      searchText: c.searchText || ''
    }).then(function(resp) {
      if (reqId !== listSeq) return;
      c.loadingList = false;
      if (resp && resp.data) {
        c.data.applications = resp.data.applications || [];
        c.data.pagination = resp.data.pagination;
        c.data.totalAssigned = resp.data.totalAssigned;
        c.data.errorMsg = resp.data.errorMsg || '';
      }
    }, function() {
      if (reqId !== listSeq) return;
      c.loadingList = false;
      c.data.errorMsg = 'Unable to load adviser review queue. Please try again.';
    });
  };

  c.onSearchChange = function() {
    if (searchTimer) $timeout.cancel(searchTimer);
    searchTimer = $timeout(function() {
      c.fetchQueue(1);
    }, 300);
  };

  c.onFilterChange = function() {
    c.fetchQueue(1);
  };

  c.goToPage = function(p) {
    if (!c.data.pagination || p < 1 || p > c.data.pagination.totalPages) return;
    c.fetchQueue(p);
  };

  c.loadDetails = function(app, force) {
    if (!app || !app.sys_id) return;
    if (app._detailsLoaded && !force) return;
    var seq = (detailSeqMap[app.sys_id] || 0) + 1;
    detailSeqMap[app.sys_id] = seq;
    app._loadingDetails = true;
    app._detailError = '';

    c.server.get({
      action: 'loadReviewDetails',
      appId: app.sys_id
    }).then(function(resp) {
      if (detailSeqMap[app.sys_id] !== seq) return;
      app._loadingDetails = false;
      var d = resp && resp.data;
      if (!d || d.detailError) {
        app._detailError = (d && d.detailError) || 'Unable to load evidence details.';
        return;
      }
      app.evidence = (d.detailData && d.detailData.evidence) || [];
      app.evidence_count = app.evidence.length;
      app._detailsLoaded = true;
    }, function() {
      if (detailSeqMap[app.sys_id] !== seq) return;
      app._loadingDetails = false;
      app._detailError = 'Network error while loading evidence details. Please retry.';
    });
  };

  c.toggleDetails = function(app) {
    app._expanded = !app._expanded;
    if (app._expanded && !app._detailsLoaded) {
      c.loadDetails(app, false);
    }
  };
};`,
    serverScript: `(function() {
  var isAdviser = gs.hasRole('${ROLES.ADVISER}');
  var isAdmin = gs.hasRole('${ROLES.ADMIN}') || gs.hasRole('admin');
  data.authorized = isAdviser || isAdmin;
  data.applications = [];
  data.totalAssigned = 0;
  data.errorMsg = '';

  if (!data.authorized) {
    data.errorMsg = 'Access denied. Adviser or Admin role is required.';
    return;
  }

  var uid = gs.getUserID();

  // On-demand detail endpoint enforcing assigned-adviser / admin authorization via GlideRecordSecure
  if (input && input.action === 'loadReviewDetails') {
    var cleanAppId = String(input.appId || '').trim();
    if (!cleanAppId) {
      data.detailError = 'Application ID is required.';
      return;
    }
    var checkApp = new GlideRecordSecure('${TABLES.APPLICATION}');
    if (!checkApp.get(cleanAppId) || (!isAdmin && String(checkApp.getValue('adviser') || '') !== String(uid))) {
      data.detailError = 'Application not found or access denied.';
      return;
    }

    var evList = [];
    var evIds = [];
    var evGr = new GlideRecordSecure('${TABLES.EVIDENCE}');
    evGr.addQuery('application', cleanAppId);
    evGr.orderBy('sys_created_on');
    evGr.query();
    while (evGr.next()) {
      var evId = evGr.getUniqueValue();
      evIds.push(evId);
      evList.push({
        sys_id: evId,
        requirement: String(evGr.getDisplayValue('requirement') || 'Evidence'),
        submitted_notes: String(evGr.getValue('submitted_notes') || ''),
        verified: evGr.getValue('verified') == '1' || evGr.getValue('verified') === 'true',
        attachments: []
      });
    }

    if (evIds.length > 0) {
      var attByEv = {};
      var attGr = new GlideRecord('sys_attachment');
      attGr.addQuery('table_name', '${TABLES.EVIDENCE}');
      attGr.addQuery('table_sys_id', 'IN', evIds.join(','));
      attGr.orderByDesc('sys_created_on');
      attGr.query();
      while (attGr.next()) {
        var tid = String(attGr.getValue('table_sys_id') || '');
        if (!attByEv[tid]) attByEv[tid] = [];
        attByEv[tid].push({
          sys_id: attGr.getUniqueValue(),
          file_name: String(attGr.getValue('file_name') || ''),
          size_bytes: String(attGr.getValue('size_bytes') || '0')
        });
      }
      for (var ei = 0; ei < evList.length; ei++) {
        evList[ei].attachments = attByEv[evList[ei].sys_id] || [];
      }
    }

    data.detailAppId = cleanAppId;
    data.detailData = { evidence: evList };
    return;
  }

  // Validate pagination, state filter, and search inputs server-side
  var VALID_STATES = {
    submitted: true, under_adviser_review: true, awaiting_information: true,
    approved: true, placement_confirmed: true, rejected: true, withdrawn: true
  };
  var rawState = String((input && input.stateFilter) || 'all');
  var stateFilter = VALID_STATES[rawState] ? rawState : 'all';
  var searchText = String((input && input.searchText) || '').trim().substring(0, 100);
  var reqPage = parseInt(String((input && input.page) || '1'), 10);
  if (isNaN(reqPage) || reqPage < 1) reqPage = 1;
  var pageSize = parseInt(String((input && input.pageSize) || '10'), 10);
  if (isNaN(pageSize) || pageSize < 1) pageSize = 10;
  if (pageSize > 25) pageSize = 25;

  data.stateFilter = stateFilter;
  data.searchText = searchText;

  function applyBaseFilters(gr, includeFilters) {
    if (!isAdmin) {
      gr.addQuery('adviser', uid);
    }
    if (includeFilters) {
      if (stateFilter !== 'all') {
        gr.addQuery('state', stateFilter);
      }
      if (searchText) {
        var q = gr.addQuery('number', 'CONTAINS', searchText);
        q.addOrCondition('placement.title', 'CONTAINS', searchText);
        q.addOrCondition('student.user.name', 'CONTAINS', searchText);
      }
    }
  }

  // Total assigned count via GlideAggregate (scoped strictly by adviser=uid for non-admins)
  var totGa = new GlideAggregate('${TABLES.APPLICATION}');
  applyBaseFilters(totGa, false);
  totGa.addAggregate('COUNT');
  totGa.query();
  data.totalAssigned = totGa.next() ? (parseInt(String(totGa.getAggregate('COUNT') || '0'), 10) || 0) : 0;

  // Filtered total count via GlideAggregate
  var totalItems = data.totalAssigned;
  if (stateFilter !== 'all' || searchText) {
    var fltGa = new GlideAggregate('${TABLES.APPLICATION}');
    applyBaseFilters(fltGa, true);
    fltGa.addAggregate('COUNT');
    fltGa.query();
    totalItems = fltGa.next() ? (parseInt(String(fltGa.getAggregate('COUNT') || '0'), 10) || 0) : 0;
  }

  var totalPages = totalItems > 0 ? Math.ceil(totalItems / pageSize) : 1;
  if (reqPage > totalPages) reqPage = totalPages;
  var startRow = (reqPage - 1) * pageSize;
  var endRow = startRow + pageSize;

  data.pagination = {
    page: reqPage,
    pageSize: pageSize,
    totalItems: totalItems,
    totalPages: totalPages,
    hasPrev: reqPage > 1,
    hasNext: reqPage < totalPages
  };

  if (totalItems === 0) return;

  // Paginated application query with deterministic ordering (sys_updated_on DESC, sys_id DESC)
  var appGr = new GlideRecordSecure('${TABLES.APPLICATION}');
  applyBaseFilters(appGr, true);
  appGr.orderByDesc('sys_updated_on');
  appGr.orderByDesc('sys_id');
  appGr.chooseWindow(startRow, endRow);
  appGr.query();

  var pageApps = [];
  var pageAppIds = [];
  var profIdMap = {};
  var profIds = [];
  while (appGr.next()) {
    var appId = appGr.getUniqueValue();
    var profId = String(appGr.getValue('student') || '');
    pageAppIds.push(appId);
    if (profId && !profIdMap[profId]) {
      profIdMap[profId] = true;
      profIds.push(profId);
    }
    pageApps.push({
      sys_id: appId,
      prof_id: profId,
      number: String(appGr.getValue('number') || ''),
      placement_title: String(appGr.getDisplayValue('placement') || ''),
      state_display: String(appGr.getDisplayValue('state') || ''),
      outcome_display: String(appGr.getDisplayValue('placement_outcome') || ''),
      student_resubmission_notes: String(appGr.getValue('student_resubmission_notes') || ''),
      host_accepted: appGr.getValue('host_accepted') == '1' || appGr.getValue('host_accepted') === 'true',
      institutional_verified: appGr.getValue('institutional_verified') == '1' || appGr.getValue('institutional_verified') === 'true'
    });
  }

  // Batch-fetch student profiles for ONLY the current page (1 query instead of N)
  var profilesById = {};
  if (profIds.length > 0) {
    var profGr = new GlideRecordSecure('${TABLES.PROFILE}');
    profGr.addQuery('sys_id', 'IN', profIds.join(','));
    profGr.query();
    while (profGr.next()) {
      profilesById[profGr.getUniqueValue()] = {
        name: String(profGr.getDisplayValue('user') || ''),
        program: String(profGr.getValue('program') || ''),
        year: String(profGr.getValue('year_level') || ''),
        skills: String(profGr.getValue('skills') || ''),
        availability: String(profGr.getValue('availability') || '')
      };
    }
  }

  // Batch evidence counts for ONLY the current page (1 aggregate query)
  var evCountMap = {};
  if (pageAppIds.length > 0) {
    var evGa = new GlideAggregate('${TABLES.EVIDENCE}');
    evGa.addQuery('application', 'IN', pageAppIds.join(','));
    evGa.addAggregate('COUNT');
    evGa.groupBy('application');
    evGa.query();
    while (evGa.next()) {
      var aid = String(evGa.getValue('application') || '');
      if (aid) evCountMap[aid] = parseInt(String(evGa.getAggregate('COUNT') || '0'), 10) || 0;
    }
  }

  for (var i = 0; i < pageApps.length; i++) {
    var a = pageApps[i];
    var p = profilesById[a.prof_id] || { name: '', program: '', year: '', skills: '', availability: '' };
    data.applications.push({
      sys_id: a.sys_id,
      number: a.number,
      placement_title: a.placement_title,
      state_display: a.state_display,
      outcome_display: a.outcome_display,
      student_name: p.name,
      student_program: p.program,
      student_year: p.year,
      student_skills: p.skills,
      student_availability: p.availability,
      student_resubmission_notes: a.student_resubmission_notes,
      host_accepted: a.host_accepted,
      institutional_verified: a.institutional_verified,
      evidence_count: evCountMap[a.sys_id] || 0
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
