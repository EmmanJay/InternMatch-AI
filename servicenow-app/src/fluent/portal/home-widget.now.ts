import '@servicenow/sdk/global'
import { SPPage, SPWidget } from '@servicenow/sdk/core'
import { ROLES, TABLES } from '../constants'

export const imRoleHomeWidget = SPWidget({
    $id: Now.ID['im_widget_role_home'],
    name: 'InternMatch Role Home',
    id: 'im-role-home',
    category: 'custom',
    description: 'Data-dense Bento workspace dashboard for Student, Adviser, and Admin users.',
    htmlTemplate: `
<div class="im-wrap">
  <div class="im-hero-banner">
    <div class="im-hero-main">
      <div class="im-hero-copy">
        <div class="im-hero-pill">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
          <span>{{data.periodLabel}}</span>
        </div>
        <h2>Workspace Overview</h2>
        <p>Signed in as <strong>{{data.userName}}</strong> &middot; Role: <span class="im-pill im-pill-success">{{data.primaryRole}}</span></p>
        <div class="im-hero-actions" ng-if="!data.noRole">
          <a ng-if="data.isStudent" href="?id=im_profile" class="im-btn im-btn-secondary im-btn-sm">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
            <span>Edit Profile</span>
          </a>
          <a ng-if="data.isStudent || data.isAdviser" href="?id=im_placements" class="im-btn im-btn-primary im-btn-sm">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>
            <span>Browse Placements</span>
          </a>
          <a ng-if="data.isAdviser" href="?id=im_adviser" class="im-btn im-btn-primary im-btn-sm">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>
            <span>Open Review Queue</span>
          </a>
          <a ng-if="data.isAdmin" href="?id=im_admin" class="im-btn im-btn-primary im-btn-sm">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>
            <span>Open Admin Portal</span>
          </a>
        </div>
      </div>
      <div class="im-hero-art" aria-hidden="true">
        <svg width="96" height="96" viewBox="0 0 96 96" fill="none">
          <circle cx="48" cy="48" r="44" fill="#ccfbf1" fill-opacity="0.55"/>
          <path d="M48 22L16 38L48 54L80 38L48 22Z" fill="#0f766e"/>
          <path d="M28 45V61C28 66.5 37 72 48 72C59 72 68 66.5 68 61V45L48 55L28 45Z" fill="#115e59"/>
          <path d="M74 41V60" stroke="#d97706" stroke-width="3" stroke-linecap="round"/>
          <circle cx="74" cy="63" r="3.5" fill="#d97706"/>
        </svg>
      </div>
    </div>
    <div class="im-hero-stats" ng-if="!data.noRole">
      <div class="im-hero-stat">
        <div class="im-hero-stat-icon"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg></div>
        <div><div class="im-hero-stat-val im-mono">{{::data.totalApprovedPlacements}}</div><div class="im-hero-stat-lbl">Approved Placements</div></div>
      </div>
      <div class="im-hero-stat">
        <div class="im-hero-stat-icon"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg></div>
        <div><div class="im-hero-stat-val im-mono">{{::data.totalApps}}</div><div class="im-hero-stat-lbl">Visible Applications</div></div>
      </div>
      <div class="im-hero-stat" ng-if="data.isStudent">
        <div class="im-hero-stat-icon"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg></div>
        <div><div class="im-hero-stat-val im-mono">{{data.completedSteps}} / 4</div><div class="im-hero-stat-lbl">Readiness Steps</div></div>
      </div>
      <div class="im-hero-stat" ng-if="data.isAdviser || data.isAdmin">
        <div class="im-hero-stat-icon"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg></div>
        <div><div class="im-hero-stat-val im-mono">{{::data.pendingReviewCount}}</div><div class="im-hero-stat-lbl">Pending Adviser Review</div></div>
      </div>
    </div>
  </div>

  <div class="im-alert im-alert-warning" ng-if="data.noRole">
    <strong>Access Restricted:</strong> Your account does not have an assigned InternMatch AI role (<code>student</code>, <code>adviser</code>, or <code>admin</code>). Please contact an administrator.
  </div>

  <div class="im-bento" ng-if="!data.noRole">
    <!-- Left Primary Column -->
    <div class="im-bento-main">
      <!-- Student Readiness Stepper -->
      <div class="im-card" ng-if="data.isStudent">
        <div class="im-card-header">
          <h3 class="im-card-title im-title-icon">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
            <span>Internship Readiness</span>
          </h3>
          <span class="im-mono im-pill im-pill-primary">{{data.completedSteps}} / 4 Complete</span>
        </div>
        <div class="im-card-body">
          <div class="im-stepper">
            <div class="im-step" ng-repeat="st in data.steps track by st.label" ng-class="{'done': st.done}">
              <div class="im-step-dot">
                <span ng-if="st.done">&#10003;</span>
                <span ng-if="!st.done">{{$index + 1}}</span>
              </div>
              <div class="im-step-text">
                <div class="im-step-lbl">{{::st.label}}</div>
                <div class="im-step-sub">{{::st.sub}}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Featured Approved Placements -->
      <div class="im-card">
        <div class="im-card-header">
          <h3 class="im-card-title im-title-icon">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>
            <span>Featured Approved Placements</span>
          </h3>
          <a href="?id=im_placements" class="im-link-sm">View all ({{::data.totalApprovedPlacements}}) &rarr;</a>
        </div>
        <div class="im-card-body" style="padding:0;">
          <div class="im-empty" style="border:none;" ng-if="data.featuredPlacements.length === 0">
            No approved and active placements found.
          </div>
          <table class="im-table" ng-if="data.featuredPlacements.length > 0">
            <thead>
              <tr>
                <th>Position &amp; Host</th>
                <th>Deadline</th>
                <th>Slots</th>
                <th ng-if="data.hasProfile">Status</th>
                <th class="text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              <tr ng-repeat="p in data.featuredPlacements track by p.sys_id">
                <td>
                  <div style="font-weight:600;">{{::p.title}}</div>
                  <div style="font-size:12px; color:var(--im-text-muted);">{{::p.organization}} &middot; {{::p.location || 'Unspecified'}}</div>
                </td>
                <td class="im-mono" style="font-size:12px;">{{::p.deadline}}</td>
                <td class="im-mono">{{::p.remaining_capacity}} / {{::p.capacity}}</td>
                <td ng-if="data.hasProfile">
                  <span class="im-pill" ng-class="p.eligible ? 'im-pill-success' : 'im-pill-danger'">
                    {{p.eligible ? 'Eligible' : 'Ineligible'}}
                  </span>
                </td>
                <td class="text-right">
                  <a href="?id=im_placements" class="im-btn im-btn-secondary im-btn-xs">Open</a>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Recent Applications / Queue Activity -->
      <div class="im-card">
        <div class="im-card-header">
          <h3 class="im-card-title im-title-icon">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
            <span>{{data.isAdviser && !data.isStudent ? 'Recent Assigned Review Queue' : 'Recent Applications'}}</span>
          </h3>
          <a ng-if="data.isStudent || data.isAdmin" href="?id=im_applications" class="im-link-sm">All applications &rarr;</a>
          <a ng-if="data.isAdviser && !data.isStudent" href="?id=im_adviser" class="im-link-sm">Open queue &rarr;</a>
        </div>
        <div class="im-card-body" style="padding:0;">
          <div class="im-empty" style="border:none;" ng-if="data.recentApps.length === 0">
            No recent applications visible for your account.
          </div>
          <table class="im-table" ng-if="data.recentApps.length > 0">
            <thead>
              <tr>
                <th>Position</th>
                <th>Reference</th>
                <th>Status</th>
                <th ng-if="data.isAdviser && !data.isStudent" class="text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              <tr ng-repeat="a in data.recentApps track by a.sys_id">
                <td><strong>{{::a.placement_title}}</strong><div class="small text-muted" ng-if="data.isAdviser && a.student_name">{{::a.student_name}}</div></td>
                <td class="im-mono small">{{::a.number}}</td>
                <td><span class="im-pill" ng-class="a.effective_pill_class">{{::a.effective_status_display}}</span></td>
                <td ng-if="data.isAdviser && !data.isStudent" class="text-right"><a class="im-btn im-btn-secondary im-btn-xs" ng-href="?id=im_app_review&amp;app_id={{::a.sys_id}}">Review</a></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Right Context Sidebar -->
    <div class="im-bento-side">
      <!-- Profile Snapshot -->
      <div class="im-card" ng-if="data.isStudent">
        <div class="im-card-header">
          <h3 class="im-card-title im-title-icon">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
            <span>Profile Snapshot</span>
          </h3>
          <span class="im-pill" ng-class="data.hasProfile ? 'im-pill-success' : 'im-pill-warning'">
            {{data.hasProfile ? (data.profile.status_display || 'Saved') : 'Incomplete'}}
          </span>
        </div>
        <div class="im-card-body" ng-if="!data.hasProfile">
          <p style="font-size:13px; color:var(--im-text-muted); margin-bottom:12px;">Create your academic profile and upload your PDF resume to unlock eligibility checks.</p>
          <a href="?id=im_profile" class="im-btn im-btn-primary im-btn-sm">Create Profile</a>
        </div>
        <div class="im-card-body" ng-if="data.hasProfile">
          <div style="font-weight:600; font-size:14px;">{{::data.profile.program}}</div>
          <div style="font-size:12.5px; color:var(--im-text-muted); margin-bottom:10px;">Year {{::data.profile.year_level}} &middot; {{::data.profile.availability}}</div>
          <div ng-if="data.enrollment" style="margin-bottom:12px; padding:8px 10px; border-radius:8px; background:var(--im-primary-soft); border:1px solid #99f6e4; font-size:12px;">
            <div><strong>Section:</strong> {{::data.enrollment.section_name}}</div>
            <div ng-if="data.enrollment.adviser_name"><strong>Primary Adviser:</strong> {{::data.enrollment.adviser_name}}</div>
          </div>
          <div class="im-chip-wrap" ng-if="data.profile.skillList.length > 0">
            <span class="im-chip" ng-repeat="sk in data.profile.skillList track by $index">{{::sk}}</span>
          </div>
          <div style="margin-top:14px; padding-top:12px; border-top:1px solid var(--im-border); display:flex; justify-content:space-between; font-size:12.5px;">
            <span style="color:var(--im-text-muted);">Resume PDFs</span>
            <strong class="im-mono">{{::data.attachmentCount}} attached</strong>
          </div>
        </div>
      </div>

      <!-- AI Matching Status & Downstream Note -->
      <div class="im-card">
        <div class="im-card-header">
          <h3 class="im-card-title im-title-icon">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
            <span>AI Matching Engine</span>
          </h3>
          <span class="im-pill im-pill-success">Live</span>
        </div>
        <div class="im-card-body">
          <p style="font-size:13px; color:var(--im-text-muted); margin-bottom:10px;">
            Deterministic eligibility is enforced server-side. Résumé extraction runs after consented PDF uploads, and students can generate live AI match explanations from Placements.
          </p>
          <a ng-if="data.isStudent || data.isAdmin" href="?id=im_placements" class="im-btn im-btn-secondary im-btn-xs">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
            <span>Open Placements &amp; Matches</span>
          </a>
        </div>
      </div>

      <!-- Role Quick Stats -->
      <div class="im-card">
        <div class="im-card-header">
          <h3 class="im-card-title im-title-icon">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>
            <span>Workspace Summary</span>
          </h3>
        </div>
        <div class="im-card-body" style="padding:0;">
          <table class="im-table">
            <tbody>
              <tr><td>Approved Placements</td><td class="text-right im-mono"><strong>{{::data.totalApprovedPlacements}}</strong></td></tr>
              <tr><td>Visible Applications</td><td class="text-right im-mono"><strong>{{::data.totalApps}}</strong></td></tr>
              <tr ng-if="data.isAdviser || data.isAdmin"><td>Pending Adviser Review</td><td class="text-right im-mono"><strong>{{::data.pendingReviewCount}}</strong></td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</div>`,
    customCss: `
.im-bento {
  display: grid;
  grid-template-columns: minmax(0, 1.85fr) minmax(290px, 1fr);
  gap: 20px;
  align-items: start;
}
.im-title-icon {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}
.im-title-icon svg {
  color: var(--im-primary);
  flex-shrink: 0;
}
@media (max-width: 900px) {
  .im-bento { grid-template-columns: 1fr; }
}
.im-link-sm { font-size: 12.5px; font-weight: 600; color: var(--im-primary); text-decoration: none; }
.im-link-sm:hover { text-decoration: underline; }
.im-stepper {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 10px;
}
@media (max-width: 767px) {
  .im-stepper { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
.im-step {
  padding: 10px 12px;
  border-radius: 8px;
  border: 1px solid var(--im-border);
  background: var(--im-bg);
  display: flex;
  align-items: flex-start;
  gap: 9px;
}
.im-step.done {
  background: var(--im-primary-soft);
  border-color: #99f6e4;
}
.im-step-dot {
  width: 22px;
  height: 22px;
  border-radius: 999px;
  background: var(--im-border);
  color: var(--im-text-muted);
  font-size: 11px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.im-step.done .im-step-dot { background: var(--im-primary); color: #ffffff; }
.im-step-lbl { font-size: 12.5px; font-weight: 600; color: var(--im-text); line-height: 1.3; }
.im-step-sub { font-size: 11px; color: var(--im-text-muted); margin-top: 2px; }
.im-chip-wrap { display: flex; flex-wrap: wrap; gap: 6px; }
.im-chip {
  font-size: 11.5px;
  font-weight: 500;
  padding: 3px 9px;
  border-radius: 6px;
  background: var(--im-surface-subtle);
  border: 1px solid var(--im-border);
  color: var(--im-text);
}`,
    serverScript: `(function() {
  function hasExplicitRole(userId, roleName) {
    var rGr = new GlideRecord('sys_user_has_role');
    rGr.addQuery('user', userId);
    rGr.addQuery('role.name', roleName);
    rGr.addQuery('state', 'active');
    rGr.setLimit(1);
    rGr.query();
    return rGr.hasNext();
  }

  var uid = gs.getUserID();
  data.userName = gs.getUserDisplayName() || gs.getUserName();
  var isAdmin = hasExplicitRole(uid, '${ROLES.ADMIN}') || hasExplicitRole(uid, 'admin');
  var isAdviser = hasExplicitRole(uid, '${ROLES.ADVISER}');
  var isStudent = hasExplicitRole(uid, '${ROLES.STUDENT}');
  data.isAdmin = isAdmin;
  data.isAdviser = isAdviser;
  data.isStudent = isStudent;
  data.noRole = !isAdmin && !isAdviser && !isStudent;
  data.hasProfile = false;
  data.profile = { skillList: [] };
  data.enrollment = null;
  data.periodLabel = 'Academic Period';
  data.attachmentCount = 0;
  data.featuredPlacements = [];
  data.recentApps = [];
  data.totalApprovedPlacements = 0;
  data.totalApps = 0;
  data.pendingReviewCount = 0;
  data.steps = [];
  data.completedSteps = 0;

  try {
    var acadSvc = new InternMatchAcademicService();
    var curPeriod = acadSvc.getCurrentPeriod();
    if (curPeriod && curPeriod.ok && curPeriod.data) {
      data.periodLabel = String(curPeriod.data.name || curPeriod.data.academic_year || 'Academic Period');
    }
  } catch (e) {}

  if (isAdmin) data.primaryRole = 'InternMatch Admin';
  else if (isAdviser) data.primaryRole = 'Faculty Adviser';
  else if (isStudent) data.primaryRole = 'Student';
  else data.primaryRole = 'Unassigned';

  if (data.noRole) return;

  var eligSvc = new InternMatchEligibilityService();

  // Profile snapshot for student
  var profileId = '';
  if (isStudent) {
    var profGr = new GlideRecordSecure('${TABLES.PROFILE}');
    profGr.addQuery('user', uid);
    profGr.setLimit(1);
    profGr.query();
    if (profGr.next()) {
      profileId = profGr.getUniqueValue();
      data.hasProfile = true;
      var rawSkills = String(profGr.getValue('skills') || '');
      var skillArr = rawSkills.split(/[,;\\n]+/).map(function(s) { return s.trim(); }).filter(function(s) { return s.length > 0; }).slice(0, 8);
      data.profile = {
        program: String(profGr.getValue('program') || ''),
        year_level: String(profGr.getValue('year_level') || ''),
        availability: String(profGr.getValue('availability') || ''),
        status_display: String(profGr.getDisplayValue('profile_status') || ''),
        skillList: skillArr
      };
      var attGa = new GlideAggregate('sys_attachment');
      attGa.addQuery('table_name', '${TABLES.PROFILE}');
      attGa.addQuery('table_sys_id', profileId);
      attGa.addAggregate('COUNT');
      attGa.query();
      data.attachmentCount = attGa.next() ? (parseInt(String(attGa.getAggregate('COUNT') || '0'), 10) || 0) : 0;

      try {
        var enrSvc = new InternMatchEnrollmentService();
        var enrRes = enrSvc.getActiveEnrollmentForStudent(profileId);
        if (enrRes && enrRes.ok && enrRes.data) {
          var advName = '';
          if (enrRes.data.section) {
            var sGr = new GlideRecordSecure('${TABLES.SECTION}');
            if (sGr.get(enrRes.data.section)) {
              advName = String(sGr.getDisplayValue('primary_adviser') || '');
            }
          }
          data.enrollment = {
            section_name: enrRes.data.section_name,
            period_name: enrRes.data.academic_period_name,
            adviser_name: advName,
            status_label: enrRes.data.status_label
          };
        }
      } catch (e2) {}
    }
  }

  // Approved placements: bounded featured 4 + accurate totalApprovedPlacements + chunked total eligibleCount (no 500-cap truncation)
  var plcGa = new GlideAggregate('${TABLES.PLACEMENT}');
  plcGa.addQuery('approval_status', 'approved');
  plcGa.addQuery('active', true);
  plcGa.addAggregate('COUNT');
  plcGa.query();
  data.totalApprovedPlacements = plcGa.next() ? (parseInt(String(plcGa.getAggregate('COUNT') || '0'), 10) || 0) : 0;

  var featRows = [];
  var featIds = {};
  var featGr = new GlideRecordSecure('${TABLES.PLACEMENT}');
  featGr.addQuery('approval_status', 'approved');
  featGr.addQuery('active', true);
  featGr.orderBy('deadline');
  featGr.orderBy('sys_id');
  featGr.setLimit(4);
  featGr.query();
  while (featGr.next()) {
    var fpid = featGr.getUniqueValue();
    featIds[fpid] = true;
    featRows.push({
      sys_id: fpid,
      title: String(featGr.getValue('title') || ''),
      organization: String(featGr.getValue('organization') || ''),
      location: String(featGr.getValue('location') || ''),
      deadline: String(featGr.getDisplayValue('deadline') || ''),
      capacity: String(featGr.getValue('capacity') || '1')
    });
  }

  var eligibleCount = 0;
  var featEligMap = {};
  if (profileId && data.totalApprovedPlacements > 0) {
    var CHUNK = 100;
    var offset = 0;
    while (offset < data.totalApprovedPlacements) {
      var idGr = new GlideRecordSecure('${TABLES.PLACEMENT}');
      idGr.addQuery('approval_status', 'approved');
      idGr.addQuery('active', true);
      idGr.orderBy('deadline');
      idGr.orderBy('sys_id');
      idGr.chooseWindow(offset, offset + CHUNK);
      idGr.query();
      var chunkIds = [];
      while (idGr.next()) chunkIds.push(idGr.getUniqueValue());
      if (chunkIds.length === 0) break;
      var cMap = eligSvc.checkEligibilityBatch(profileId, chunkIds);
      for (var bi = 0; bi < chunkIds.length; bi++) {
        var cid = chunkIds[bi];
        var res = cMap[cid];
        if (res && res.eligible) eligibleCount++;
        if (featIds[cid] && res) featEligMap[cid] = res;
      }
      offset += chunkIds.length;
      if (chunkIds.length < CHUNK) break;
    }
  }

  for (var fi = 0; fi < featRows.length; fi++) {
    var fr = featRows[fi];
    var elig = profileId
      ? (featEligMap[fr.sys_id] || { eligible: false, remainingCapacity: 0 })
      : { eligible: false, remainingCapacity: parseInt(fr.capacity || '0', 10) || 0 };
    data.featuredPlacements.push({
      sys_id: fr.sys_id,
      title: fr.title,
      organization: fr.organization,
      location: fr.location,
      deadline: fr.deadline,
      capacity: fr.capacity,
      remaining_capacity: elig.remainingCapacity,
      eligible: elig.eligible
    });
  }

  // Visible applications: scoped aggregate counts + bounded setLimit(5) recentApps preview
  var stateGuard = new InternMatchStateGuard();
  var activeAppCount = 0;
  var canQueryApps = isAdmin || isAdviser || Boolean(profileId);
  if (canQueryApps) {
    var appGa = new GlideAggregate('${TABLES.APPLICATION}');
    if (!isAdmin) {
      if (isAdviser && !isStudent) {
        appGa.addQuery('adviser', uid);
      } else if (isStudent && !isAdviser) {
        appGa.addQuery('student', profileId);
      } else {
        var cnd = appGa.addQuery('adviser', uid);
        if (profileId) cnd.addOrCondition('student', profileId);
      }
    }
    appGa.addAggregate('COUNT');
    appGa.groupBy('state');
    appGa.groupBy('placement_outcome');
    appGa.query();
    while (appGa.next()) {
      var st = String(appGa.getValue('state') || '');
      var out = String(appGa.getValue('placement_outcome') || 'none');
      var cnt = parseInt(String(appGa.getAggregate('COUNT') || '0'), 10) || 0;
      data.totalApps += cnt;
      if (stateGuard.isActiveApplication(st, out)) activeAppCount += cnt;
      if (st === 'under_adviser_review') data.pendingReviewCount += cnt;
    }
  }

  var appGr = new GlideRecordSecure('${TABLES.APPLICATION}');
  appGr.orderByDesc('sys_updated_on');
  appGr.orderByDesc('sys_id');
  appGr.setLimit(5);
  appGr.query();
  while (appGr.next()) {
    var rSt = String(appGr.getValue('state') || '');
    var rStDisp = String(appGr.getDisplayValue('state') || rSt);
    var rOut = String(appGr.getValue('placement_outcome') || 'none');
    var effLabel = rOut === 'not_placed' ? 'Not Placed' : (rSt === 'placement_confirmed' ? 'Placement Confirmed' : rStDisp);
    var effPill = rOut === 'not_placed' ? 'im-pill-warning' : (rSt === 'placement_confirmed' ? 'im-pill-success' : (rSt === 'rejected' || rSt === 'withdrawn' ? 'im-pill-neutral' : (rSt === 'awaiting_information' ? 'im-pill-warning' : 'im-pill-primary')));
    data.recentApps.push({
      sys_id: appGr.getUniqueValue(),
      number: String(appGr.getValue('number') || ''),
      student_name: String(appGr.getDisplayValue('student') || ''),
      placement_title: String(appGr.getDisplayValue('placement') || ''),
      state_display: rStDisp,
      outcome_display: String(appGr.getDisplayValue('placement_outcome') || 'None'),
      effective_status_display: effLabel,
      effective_pill_class: effPill
    });
  }

  if (isStudent) {
    var s1 = data.hasProfile;
    var s2 = data.attachmentCount > 0;
    var s3 = eligibleCount > 0;
    var s4 = activeAppCount > 0;
    data.steps = [
      { label: 'Profile Saved', sub: s1 ? 'Ready for review' : 'Complete form', done: s1 },
      { label: 'Resume PDF', sub: s2 ? data.attachmentCount + ' file(s)' : 'Upload PDF', done: s2 },
      { label: 'Eligibility', sub: s3 ? eligibleCount + ' match(es)' : 'Check placements', done: s3 },
      { label: 'Applied', sub: s4 ? activeAppCount + ' active' : (data.totalApps > 0 ? '0 active (' + data.totalApps + ' closed)' : 'Submit application'), done: s4 }
    ];
    data.completedSteps = (s1 ? 1 : 0) + (s2 ? 1 : 0) + (s3 ? 1 : 0) + (s4 ? 1 : 0);
  }
})();`,
})

export const imHomePage = SPPage({
    pageId: 'im_home',
    title: 'InternMatch AI — Home',
    category: 'custom',
    roles: [ROLES.STUDENT, ROLES.ADVISER, ROLES.ADMIN],
    containers: [
        {
            $id: Now.ID['im_home_container'],
            width: 'container',
            rows: [
                {
                    $id: Now.ID['im_home_row'],
                    columns: [
                        {
                            $id: Now.ID['im_home_col'],
                            size: 12,
                            instances: [
                                {
                                    $id: Now.ID['im_home_inst'],
                                    widget: imRoleHomeWidget,
                                },
                            ],
                        },
                    ],
                },
            ],
        },
    ],
})
