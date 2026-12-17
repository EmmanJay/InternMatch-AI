import '@servicenow/sdk/global'
import { SPPage, SPWidget } from '@servicenow/sdk/core'
import { ROLES, TABLES } from '../constants'

export const imAdminDashboardWidget = SPWidget({
    $id: Now.ID['im_widget_admin_dashboard'],
    name: 'InternMatch Admin Supervision Dashboard',
    id: 'im-admin-dashboard',
    category: 'custom',
    description: 'Institutional Administrator Portal for academic periods, sections, managed accounts, official enrollments, placements, and application assignment governance.',
    htmlTemplate: `
<div class="im-wrap">
  <div class="im-hero-banner">
    <div class="im-hero-main">
      <div class="im-hero-copy">
        <div class="im-hero-pill">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
          <span>{{data.periodLabel || 'Academic Period'}}</span>
        </div>
        <h2>Institutional Admin Portal</h2>
        <p>Manage academic periods, sections, managed accounts, official enrollments, placements, and adviser assignment exceptions inside InternMatch.</p>
      </div>
      <div class="im-hero-art" aria-hidden="true">
        <svg width="92" height="92" viewBox="0 0 96 96" fill="none">
          <circle cx="48" cy="48" r="44" fill="#ccfbf1" fill-opacity="0.55"/>
          <rect x="24" y="50" width="12" height="24" rx="3" fill="#0f766e"/>
          <rect x="42" y="36" width="12" height="38" rx="3" fill="#115e59"/>
          <rect x="60" y="24" width="12" height="50" rx="3" fill="#0d9488"/>
        </svg>
      </div>
    </div>
    <div class="im-hero-stats" ng-if="data.authorized">
      <div class="im-hero-stat" ng-repeat="kpi in data.kpis track by kpi.label">
        <div class="im-hero-stat-icon"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg></div>
        <div><div class="im-hero-stat-val im-mono">{{kpi.value}}</div><div class="im-hero-stat-lbl">{{::kpi.label}}</div></div>
      </div>
    </div>
  </div>

  <div class="im-alert im-alert-danger" ng-if="!data.authorized" role="alert">
    <strong>Access Denied:</strong> {{data.errorMsg}}
  </div>

  <div ng-if="data.authorized">
    <div class="im-alert im-alert-danger" ng-if="c.errorMsg" role="alert">{{c.errorMsg}}</div>
    <div class="im-alert im-alert-success" ng-if="c.successMsg" role="status">{{c.successMsg}}</div>

    <!-- One-time Temporary Password Display (never persisted) -->
    <div class="im-alert im-alert-warning" ng-if="c.tempPasswordBanner" role="alert" style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
      <div>
        <strong>One-Time Temporary Password for <span class="im-mono">{{c.tempPasswordBanner.user_name}}</span>:</strong>
        <code class="im-mono" style="margin:0 8px; padding:3px 8px; background:#fff; border:1px solid #d97706; border-radius:4px; font-size:14px;">{{c.tempPasswordBanner.temporaryPassword}}</code>
        <span class="small">Share securely now. This password is shown only once and will require reset on first login.</span>
      </div>
      <button type="button" class="im-btn im-btn-secondary im-btn-xs" ng-click="c.dismissTempPassword()">Dismiss</button>
    </div>

    <!-- Admin Portal Navigation Tabs -->
    <div class="im-tabs" role="tablist">
      <button type="button" class="im-tab" ng-class="{'is-active': c.activeTab === 'overview'}" ng-click="c.switchTab('overview')">Overview</button>
      <button type="button" class="im-tab" ng-class="{'is-active': c.activeTab === 'academic'}" ng-click="c.switchTab('academic')">Academic Setup</button>
      <button type="button" class="im-tab" ng-class="{'is-active': c.activeTab === 'accounts'}" ng-click="c.switchTab('accounts')">User Accounts</button>
      <button type="button" class="im-tab" ng-class="{'is-active': c.activeTab === 'enrollments'}" ng-click="c.switchTab('enrollments')">Enrollments</button>
      <button type="button" class="im-tab" ng-class="{'is-active': c.activeTab === 'placements'}" ng-click="c.switchTab('placements')">Internship Listings</button>
      <button type="button" class="im-tab" ng-class="{'is-active': c.activeTab === 'applications'}" ng-click="c.switchTab('applications')">
        Applications
        <span class="im-pill im-pill-warning im-mono" ng-if="data.diagnostics.unassignedApps > 0" style="margin-left:4px;">{{data.diagnostics.unassignedApps}}</span>
      </button>
    </div>

    <div class="im-empty" ng-if="c.loadingTab">Loading {{c.activeTab}} data...</div>

    <!-- TAB 1: OVERVIEW -->
    <div ng-if="c.activeTab === 'overview' && !c.loadingTab">
      <div class="im-grid-2">
        <div class="im-card" style="margin-bottom:0;">
          <div class="im-card-header">
            <h3 class="im-card-title">Applications by Status</h3>
          </div>
          <table class="im-table">
            <thead><tr><th>Status</th><th style="text-align:right; width:96px;">Count</th></tr></thead>
            <tbody>
              <tr ng-repeat="row in data.stateCounts track by row.state">
                <td>{{::row.label}}</td>
                <td style="text-align:right; width:96px;"><span class="im-pill im-pill-neutral im-mono">{{::row.count}}</span></td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="im-card" style="margin-bottom:0;">
          <div class="im-card-header">
            <h3 class="im-card-title">AI Service Status &amp; Operational Health</h3>
            <div style="display:flex; gap:6px; flex-wrap:wrap;">
              <button type="button" class="im-btn im-btn-secondary im-btn-xs" ng-if="data.diagnostics.unassignedApps > 0" ng-click="c.switchTab('applications')">Open Exception Queue</button>
              <button type="button" class="im-btn im-btn-primary im-btn-xs" ng-click="c.runLiveHealthCheck()" ng-disabled="c.checkingHealth">
                {{c.checkingHealth ? 'Checking...' : 'Run Live Health Check'}}
              </button>
            </div>
          </div>
          <div class="im-alert" style="margin:10px 16px 0;" ng-if="c.liveHealthResult" ng-class="c.liveHealthResult.ok ? 'im-alert-success' : 'im-alert-danger'">
            <strong>Live Check ({{c.liveHealthResult.checked_at}}):</strong> {{c.liveHealthResult.message}} ({{(c.liveHealthResult.duration_ms / 1000).toFixed(2)}} s)
          </div>
          <table class="im-table">
            <tbody>
              <tr>
                <td>Unassigned Applications (active, needs adviser)</td>
                <td class="text-right"><span class="im-pill im-pill-warning im-mono">{{data.diagnostics.unassignedApps}}</span></td>
              </tr>
              <tr>
                <td>AI Service State</td>
                <td class="text-right"><span class="im-pill" ng-class="data.diagnostics.aiEnabled ? 'im-pill-success' : 'im-pill-warning'">{{data.diagnostics.aiEnabled ? 'Enabled' : 'Disabled (Fallback Active)'}}</span></td>
              </tr>
              <tr>
                <td>Last Explicit Live Health Check</td>
                <td class="text-right small">
                  <span ng-if="data.diagnostics.lastHealthCheck">
                    <span class="im-pill" ng-class="data.diagnostics.lastHealthCheck.ok ? 'im-pill-success' : 'im-pill-danger'">{{data.diagnostics.lastHealthCheck.ok ? 'Healthy' : 'Failed'}}</span>
                    <span class="text-muted" style="margin-left:6px;">{{data.diagnostics.lastHealthCheck.checked_at}} ({{(data.diagnostics.lastHealthCheck.duration_ms / 1000).toFixed(2)}} s)</span>
                  </span>
                  <span class="text-muted" ng-if="!data.diagnostics.lastHealthCheck">Never checked</span>
                </td>
              </tr>
              <tr>
                <td>Last Observed Matching Operation</td>
                <td class="text-right small">
                  <span class="im-pill im-pill-neutral">{{data.diagnostics.lastObservedHealth}}</span>
                  <span class="text-muted" style="margin-left:6px;" ng-if="data.diagnostics.lastGenerationAt">{{data.diagnostics.lastGenerationAt}}</span>
                </td>
              </tr>
              <tr>
                <td>Current Student Profiles (Extracted / Failed)</td>
                <td class="text-right"><span class="im-pill im-pill-success im-mono">{{data.diagnostics.extractionSuccesses}}</span> / <span class="im-pill im-pill-danger im-mono">{{data.diagnostics.extractionFailures}}</span></td>
              </tr>
              <tr>
                <td>Saved Recommendation Rows (AI-Enriched / Fallback)</td>
                <td class="text-right"><span class="im-pill im-pill-success im-mono">{{data.diagnostics.hybridRecs}}</span> / <span class="im-pill im-pill-warning im-mono">{{data.diagnostics.fallbackRecs}}</span></td>
              </tr>
              <tr>
                <td>Recorded Matching Failures (Historical Attempts)</td>
                <td class="text-right"><span class="im-pill im-pill-danger im-mono">{{data.diagnostics.matchingFailures}}</span></td>
              </tr>
              <tr ng-if="data.diagnostics.lastGenerationAt">
                <td>Recent Average Generation Duration (last 25 rows)</td>
                <td class="text-right small im-mono">{{data.diagnostics.avgDurationSec}} s &middot; {{data.diagnostics.lastGenerationAt}}</td>
              </tr>
            </tbody>
          </table>
          <div style="padding:10px 16px; border-top:1px solid var(--im-border); background:var(--im-bg);">
            <button type="button" class="im-btn im-btn-secondary im-btn-xs" ng-click="c.showTechDiag = !c.showTechDiag">
              {{c.showTechDiag ? 'Hide Technical Diagnostics' : 'Show Technical Diagnostics'}}
            </button>
            <div ng-if="c.showTechDiag" style="margin-top:10px; font-size:12px; color:var(--im-text-muted);">
              <div><strong>Configured Model:</strong> <code>{{data.diagnostics.aiModel}}</code></div>
              <div ng-if="data.diagnostics.failureCategories && data.diagnostics.failureCategories.length > 0" style="margin-top:4px;">
                <strong>Sanitized Failure Categories (last 25 rows):</strong> <code>{{data.diagnostics.failureCategories.join(', ')}}</code>
              </div>
              <div style="margin-top:6px;">
                <strong>Recovery Guidance:</strong> Standard weighted matching remains available during AI outages. Administrators may inspect <code>x_2320703_internma.ai_enabled</code> and <code>x_2320703_internma.gemini_model</code> in System Properties. Credentials and résumé contents are never exposed here.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- TAB 2: ACADEMIC PERIODS & SECTIONS -->
    <div ng-if="c.activeTab === 'academic' && !c.loadingTab">
      <div class="im-card">
        <div class="im-card-header">
          <h3 class="im-card-title">Academic Periods</h3>
          <button type="button" class="im-btn im-btn-primary im-btn-xs" ng-click="c.openModal('createPeriod')">+ New Period</button>
        </div>
        <table class="im-table">
          <thead>
            <tr><th>Name</th><th>AY / Semester</th><th>Dates</th><th>Status</th><th>Current</th><th class="text-right">Actions</th></tr>
          </thead>
          <tbody>
            <tr ng-repeat="p in c.tabData.periods track by p.sys_id">
              <td><strong>{{::p.name}}</strong></td>
              <td class="im-mono">{{::p.academic_year}} &bull; {{::p.semester_label}}</td>
              <td class="small im-mono">{{::p.start_date}} &ndash; {{::p.end_date}}</td>
              <td><span class="im-pill" ng-class="p.status === 'active' ? 'im-pill-success' : (p.status === 'closed' ? 'im-pill-neutral' : 'im-pill-warning')">{{::p.status_label}}</span></td>
              <td><span class="im-pill im-pill-primary" ng-if="p.is_current">Current</span><span class="text-muted small" ng-if="!p.is_current">&mdash;</span></td>
              <td class="text-right" style="white-space:nowrap;">
                <button type="button" class="im-btn im-btn-secondary im-btn-xs" ng-click="c.openModal('editPeriod', p)">Edit</button>
                <button type="button" class="im-btn im-btn-primary im-btn-xs" ng-if="p.status === 'draft'" ng-click="c.setPeriodStatus(p, 'active', true)">Activate &amp; Set Current</button>
                <button type="button" class="im-btn im-btn-primary im-btn-xs" ng-if="p.status === 'active' && !p.is_current" ng-click="c.setPeriodStatus(p, 'active', true)">Set Current</button>
                <button type="button" class="im-btn im-btn-secondary im-btn-xs" ng-if="p.status === 'active'" ng-click="c.setPeriodStatus(p, 'closed', false)">Close</button>
              </td>
            </tr>
            <tr ng-if="!c.tabData.periods || c.tabData.periods.length === 0">
              <td colspan="6" class="text-center text-muted">No academic periods found.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="im-card">
        <div class="im-card-header">
          <h3 class="im-card-title">Academic Sections</h3>
          <div style="display:flex; gap:8px; align-items:center;">
            <select class="form-control" style="width:auto; height:32px; padding:4px 8px;" ng-model="c.filters.sectionPeriodId" ng-change="c.loadSections(1)">
              <option value="">All Periods</option>
              <option ng-repeat="p in c.tabData.periods track by p.sys_id" value="{{p.sys_id}}">{{p.name}}</option>
            </select>
            <button type="button" class="im-btn im-btn-primary im-btn-xs" ng-click="c.openModal('createSection')">+ New Section</button>
          </div>
        </div>
        <table class="im-table">
          <thead>
            <tr><th>Section</th><th>Period</th><th>Program / Year</th><th>Primary Adviser</th><th>Active</th><th class="text-right">Actions</th></tr>
          </thead>
          <tbody>
            <tr ng-repeat="s in c.tabData.sections track by s.sys_id">
              <td><strong>{{::s.name}}</strong></td>
              <td>{{::s.academic_period_name}}</td>
              <td>{{::s.program}} (Year <span class="im-mono">{{::s.year_level}}</span>)</td>
              <td>{{s.primary_adviser_name || 'Unassigned'}}</td>
              <td><span class="im-pill" ng-class="s.active ? 'im-pill-success' : 'im-pill-neutral'">{{s.active ? 'Active' : 'Inactive'}}</span></td>
              <td class="text-right">
                <button type="button" class="im-btn im-btn-secondary im-btn-xs" ng-click="c.openModal('editSection', s)">Edit / Adviser</button>
              </td>
            </tr>
            <tr ng-if="!c.tabData.sections || c.tabData.sections.length === 0">
              <td colspan="6" class="text-center text-muted">No academic sections found.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- TAB 3: MANAGED ACCOUNTS -->
    <div ng-if="c.activeTab === 'accounts' && !c.loadingTab">
      <div class="im-card">
        <div class="im-card-header">
          <h3 class="im-card-title">Managed User Accounts</h3>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button type="button" class="im-btn im-btn-primary im-btn-xs" ng-click="c.openModal('createAccount')">+ Create Account</button>
            <button type="button" class="im-btn im-btn-secondary im-btn-xs" ng-click="c.openModal('associateAccount')">Associate Existing User</button>
          </div>
        </div>
        <div style="padding:12px 16px; display:flex; gap:10px; flex-wrap:wrap; border-bottom:1px solid var(--im-border); background:#fafafa;">
          <input type="text" class="form-control" style="max-width:240px;" ng-model="c.filters.accountSearch" placeholder="Search username, name, email..." />
          <select class="form-control" style="width:auto;" ng-model="c.filters.accountType">
            <option value="">All Types</option>
            <option value="student">Student</option>
            <option value="adviser">Adviser</option>
          </select>
          <select class="form-control" style="width:auto;" ng-model="c.filters.accountStatus">
            <option value="">All Statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
          <button type="button" class="im-btn im-btn-secondary im-btn-sm" ng-click="c.loadAccounts(1)">Filter</button>
        </div>
        <table class="im-table">
          <thead>
            <tr><th>Username</th><th>Name / Email</th><th>Type</th><th>Source</th><th>Status</th><th class="text-right">Actions</th></tr>
          </thead>
          <tbody>
            <tr ng-repeat="u in c.tabData.accounts track by u.sys_id">
              <td class="im-mono"><strong>{{u.user_info ? u.user_info.user_name : u.user}}</strong></td>
              <td>{{u.user_info ? u.user_info.name : ''}}<div class="small text-muted">{{u.user_info ? u.user_info.email : ''}}</div></td>
              <td><span class="im-pill im-pill-primary">{{::u.account_type}}</span></td>
              <td class="small">{{::u.ownership_source}}</td>
              <td><span class="im-pill" ng-class="u.status === 'active' ? 'im-pill-success' : 'im-pill-neutral'">{{::u.status}}</span></td>
              <td class="text-right">
                <button type="button" class="im-btn im-btn-secondary im-btn-xs" ng-click="c.openModal('toggleUserActive', u)">
                  {{u.status === 'active' ? 'Deactivate' : 'Activate'}}
                </button>
              </td>
            </tr>
            <tr ng-if="!c.tabData.accounts || c.tabData.accounts.length === 0">
              <td colspan="6" class="text-center text-muted">No managed accounts found.</td>
            </tr>
          </tbody>
        </table>
        <div class="im-pagination" ng-if="c.tabData.accountsPagination && c.tabData.accountsPagination.totalPages > 1">
          <span class="small text-muted">Page {{c.tabData.accountsPagination.page}} of {{c.tabData.accountsPagination.totalPages}} ({{c.tabData.accountsPagination.total}} total)</span>
          <div style="display:flex; gap:6px;">
            <button type="button" class="im-btn im-btn-secondary im-btn-xs" ng-disabled="c.tabData.accountsPagination.page <= 1" ng-click="c.loadAccounts(c.tabData.accountsPagination.page - 1)">Previous</button>
            <button type="button" class="im-btn im-btn-secondary im-btn-xs" ng-disabled="c.tabData.accountsPagination.page >= c.tabData.accountsPagination.totalPages" ng-click="c.loadAccounts(c.tabData.accountsPagination.page + 1)">Next</button>
          </div>
        </div>
      </div>
    </div>

    <!-- TAB 4: OFFICIAL ENROLLMENTS -->
    <div ng-if="c.activeTab === 'enrollments' && !c.loadingTab">
      <div class="im-card">
        <div class="im-card-header">
          <h3 class="im-card-title">Official Student Enrollments</h3>
          <button type="button" class="im-btn im-btn-primary im-btn-xs" ng-click="c.openModal('enrollStudent')">+ Enroll Student</button>
        </div>
        <div style="padding:12px 16px; display:flex; gap:10px; flex-wrap:wrap; border-bottom:1px solid var(--im-border); background:#fafafa;">
          <select class="form-control" style="width:auto;" ng-model="c.filters.enrPeriodId">
            <option value="">All Periods</option>
            <option ng-repeat="p in c.tabData.periods track by p.sys_id" value="{{p.sys_id}}">{{p.name}}</option>
          </select>
          <select class="form-control" style="width:auto;" ng-model="c.filters.enrStatus">
            <option value="">All Statuses</option>
            <option value="active">Active</option>
            <option value="transferred">Transferred</option>
            <option value="dropped">Dropped</option>
            <option value="completed">Completed</option>
          </select>
          <button type="button" class="im-btn im-btn-secondary im-btn-sm" ng-click="c.loadEnrollments(1)">Filter</button>
        </div>
        <table class="im-table">
          <thead>
            <tr><th>Student</th><th>Section</th><th>Period</th><th>Status</th><th class="text-right">Actions</th></tr>
          </thead>
          <tbody>
            <tr ng-repeat="e in c.tabData.enrollments track by e.sys_id">
              <td><strong>{{::e.student_name}}</strong></td>
              <td>{{::e.section_name}}</td>
              <td>{{::e.academic_period_name}}</td>
              <td><span class="im-pill" ng-class="e.status === 'active' ? 'im-pill-success' : 'im-pill-neutral'">{{::e.status_label}}</span></td>
              <td class="text-right" style="white-space:nowrap;">
                <button type="button" class="im-btn im-btn-secondary im-btn-xs" ng-if="e.status === 'active'" ng-click="c.openModal('transferStudent', e)">Transfer</button>
                <button type="button" class="im-btn im-btn-danger im-btn-xs" ng-if="e.status === 'active'" ng-click="c.openModal('deactivateEnrollment', e)">Deactivate</button>
              </td>
            </tr>
            <tr ng-if="!c.tabData.enrollments || c.tabData.enrollments.length === 0">
              <td colspan="5" class="text-center text-muted">No enrollments found.</td>
            </tr>
          </tbody>
        </table>
        <div class="im-pagination" ng-if="c.tabData.enrollmentsPagination && c.tabData.enrollmentsPagination.totalPages > 1">
          <span class="small text-muted">Page {{c.tabData.enrollmentsPagination.page}} of {{c.tabData.enrollmentsPagination.totalPages}} ({{c.tabData.enrollmentsPagination.total}} total)</span>
          <div style="display:flex; gap:6px;">
            <button type="button" class="im-btn im-btn-secondary im-btn-xs" ng-disabled="c.tabData.enrollmentsPagination.page <= 1" ng-click="c.loadEnrollments(c.tabData.enrollmentsPagination.page - 1)">Previous</button>
            <button type="button" class="im-btn im-btn-secondary im-btn-xs" ng-disabled="c.tabData.enrollmentsPagination.page >= c.tabData.enrollmentsPagination.totalPages" ng-click="c.loadEnrollments(c.tabData.enrollmentsPagination.page + 1)">Next</button>
          </div>
        </div>
      </div>
    </div>

    <!-- TAB 5: PLACEMENTS & MANDATORY REQUIREMENTS -->
    <div ng-if="c.activeTab === 'placements' && !c.loadingTab">
      <div class="im-card">
        <div class="im-card-header">
          <h3 class="im-card-title">Internship Placements &amp; Requirements</h3>
          <button type="button" class="im-btn im-btn-primary im-btn-xs" ng-click="c.openModal('createPlacement')">+ New Placement</button>
        </div>
        <div style="padding:12px 16px; display:flex; gap:10px; flex-wrap:wrap; border-bottom:1px solid var(--im-border); background:#fafafa;">
          <input type="text" class="form-control" style="max-width:260px;" ng-model="c.filters.plcSearch" placeholder="Search title, organization..." />
          <select class="form-control" style="width:auto;" ng-model="c.filters.plcApproval">
            <option value="">All Approval Statuses</option>
            <option value="approved">Approved</option>
            <option value="pending_approval">Pending Approval</option>
            <option value="rejected">Rejected</option>
          </select>
          <button type="button" class="im-btn im-btn-secondary im-btn-sm" ng-click="c.loadPlacements(1)">Filter</button>
        </div>
        <table class="im-table">
          <thead>
            <tr><th>Title / Organization</th><th>Program / Min Year</th><th>Capacity</th><th>Approval</th><th>Active</th><th class="text-right">Actions</th></tr>
          </thead>
          <tbody>
            <tr ng-repeat="pl in c.tabData.placements track by pl.sys_id">
              <td><strong>{{::pl.title}}</strong><div class="small text-muted">{{::pl.organization}} &bull; {{::pl.location}}</div></td>
              <td>{{pl.program_required || 'Any'}} (Y<span class="im-mono">{{::pl.min_year_level}}</span>+)</td>
              <td class="im-mono">{{::pl.capacity}}</td>
              <td><span class="im-pill" ng-class="pl.approval_status === 'approved' ? 'im-pill-success' : 'im-pill-warning'">{{::pl.approval_status_display}}</span></td>
              <td><span class="im-pill" ng-class="pl.active ? 'im-pill-success' : 'im-pill-neutral'">{{pl.active ? 'Active' : 'Inactive'}}</span></td>
              <td class="text-right" style="white-space:nowrap;">
                <button type="button" class="im-btn im-btn-secondary im-btn-xs" ng-click="c.openModal('editPlacement', pl)">Edit</button>
                <button type="button" class="im-btn im-btn-primary im-btn-xs" ng-click="c.openRequirements(pl)">Requirements ({{pl.req_count || 0}})</button>
              </td>
            </tr>
            <tr ng-if="!c.tabData.placements || c.tabData.placements.length === 0">
              <td colspan="6" class="text-center text-muted">No placements found.</td>
            </tr>
          </tbody>
        </table>
        <div class="im-pagination" ng-if="c.tabData.placementsPagination && c.tabData.placementsPagination.totalPages > 1">
          <span class="small text-muted">Page {{c.tabData.placementsPagination.page}} of {{c.tabData.placementsPagination.totalPages}} ({{c.tabData.placementsPagination.total}} total)</span>
          <div style="display:flex; gap:6px;">
            <button type="button" class="im-btn im-btn-secondary im-btn-xs" ng-disabled="c.tabData.placementsPagination.page <= 1" ng-click="c.loadPlacements(c.tabData.placementsPagination.page - 1)">Previous</button>
            <button type="button" class="im-btn im-btn-secondary im-btn-xs" ng-disabled="c.tabData.placementsPagination.page >= c.tabData.placementsPagination.totalPages" ng-click="c.loadPlacements(c.tabData.placementsPagination.page + 1)">Next</button>
          </div>
        </div>
      </div>
    </div>

    <!-- TAB 6: APPLICATIONS & ASSIGNMENT GOVERNANCE -->
    <div ng-if="c.activeTab === 'applications' && !c.loadingTab">
      <div class="im-card">
        <div class="im-card-header">
          <h3 class="im-card-title">Manual Fallback Assignment Queue</h3>
          <span class="im-pill im-pill-warning im-mono">{{c.tabData.exceptionTotal || 0}} awaiting assignment</span>
        </div>
        <table class="im-table">
          <thead>
            <tr><th>Number</th><th>Student</th><th>Placement</th><th>Exception Reason</th><th class="text-right">Action</th></tr>
          </thead>
          <tbody>
            <tr ng-repeat="ex in c.tabData.exceptions track by ex.sys_id">
              <td class="im-mono"><strong>{{::ex.number}}</strong></td>
              <td>{{::ex.student_name}}</td>
              <td>{{::ex.placement_title}}</td>
              <td class="small text-muted">{{::ex.assignment_exception_reason}}</td>
              <td class="text-right">
                <button type="button" class="im-btn im-btn-primary im-btn-xs" ng-click="c.openModal('manualAssign', ex)">Assign Adviser</button>
              </td>
            </tr>
            <tr ng-if="!c.tabData.exceptions || c.tabData.exceptions.length === 0">
              <td colspan="5" class="text-center text-muted">No applications currently in the manual fallback queue.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="im-card">
        <div class="im-card-header">
          <h3 class="im-card-title">All Applications (Including Historical)</h3>
        </div>
        <div style="padding:12px 16px; display:flex; gap:10px; flex-wrap:wrap; border-bottom:1px solid var(--im-border); background:#fafafa;">
          <input type="text" class="form-control" style="max-width:220px;" ng-model="c.filters.appSearch" placeholder="Search number, student, placement..." />
          <select class="form-control" style="width:auto;" ng-model="c.filters.appPeriod" ng-change="c.loadApplications(1)">
            <option value="">All Academic Periods</option>
            <option ng-repeat="p in c.tabData.periods track by p.sys_id" value="{{p.sys_id}}">{{::p.name}}</option>
          </select>
          <select class="form-control" style="width:auto;" ng-model="c.filters.appSection" ng-change="c.loadApplications(1)">
            <option value="">All Sections</option>
            <option value="unassigned">Unassigned Section</option>
            <option ng-repeat="s in c.tabData.allSections track by s.sys_id" value="{{s.sys_id}}">{{::s.name}} ({{::s.academic_period_name}})</option>
          </select>
          <select class="form-control" style="width:auto;" ng-model="c.filters.appAdviser" ng-change="c.loadApplications(1)">
            <option value="">All Advisers</option>
            <option value="unassigned">Unassigned Adviser</option>
            <option ng-repeat="adv in c.lookups.advisers track by adv.sys_id" value="{{adv.sys_id}}">{{::adv.name}}</option>
          </select>
          <select class="form-control" style="width:auto;" ng-model="c.filters.appState" ng-change="c.loadApplications(1)">
            <option value="active">Active Applications</option>
            <option value="">All Statuses</option>
            <option value="submitted">Submitted</option>
            <option value="under_adviser_review">Under Adviser Review</option>
            <option value="awaiting_information">Awaiting Information</option>
            <option value="approved">Approved</option>
            <option value="placement_confirmed">Placement Confirmed</option>
            <option value="not_placed">Not Placed</option>
            <option value="rejected">Rejected</option>
            <option value="withdrawn">Withdrawn</option>
          </select>
          <button type="button" class="im-btn im-btn-secondary im-btn-sm" ng-click="c.loadApplications(1)">Filter</button>
        </div>
        <table class="im-table">
          <thead>
            <tr><th>Number</th><th>Student / Section</th><th>Placement</th><th>Status</th><th>Adviser / Mode</th><th class="text-right">Actions</th></tr>
          </thead>
          <tbody>
            <tr ng-repeat="a in c.tabData.applications track by a.sys_id">
              <td class="im-mono"><strong>{{::a.number}}</strong></td>
              <td>
                <div>{{::a.student_name}}</div>
                <div class="small text-muted" ng-if="a.section_name || a.period_name">{{::a.section_name || 'Unassigned Section'}}<span ng-if="a.period_name"> &bull; {{::a.period_name}}</span></div>
              </td>
              <td>{{::a.placement_title}}</td>
              <td><span class="im-pill" ng-class="a.effective_pill_class">{{::a.effective_status_display}}</span></td>
              <td>{{a.adviser_name || 'Unassigned'}} <span class="small text-muted">({{::a.assignment_mode_display}})</span></td>
              <td class="text-right" style="white-space:nowrap;">
                <button type="button" class="im-btn im-btn-secondary im-btn-xs" ng-click="c.openAppHistory(a)">History</button>
                <button type="button" class="im-btn im-btn-primary im-btn-xs"
                        ng-if="(a.state === 'submitted' || a.state === 'under_adviser_review' || a.state === 'awaiting_information' || a.state === 'approved') && a.placement_outcome === 'none'"
                        ng-click="c.openModal('reassignAdviser', a)">Reassign</button>
              </td>
            </tr>
            <tr ng-if="!c.tabData.applications || c.tabData.applications.length === 0">
              <td colspan="6" class="text-center text-muted">No applications match the filter.</td>
            </tr>
          </tbody>
        </table>
        <div class="im-pagination" ng-if="c.tabData.appsPagination && c.tabData.appsPagination.totalPages > 1">
          <span class="small text-muted">Page {{c.tabData.appsPagination.page}} of {{c.tabData.appsPagination.totalPages}} ({{c.tabData.appsPagination.total}} total)</span>
          <div style="display:flex; gap:6px;">
            <button type="button" class="im-btn im-btn-secondary im-btn-xs" ng-disabled="c.tabData.appsPagination.page <= 1" ng-click="c.loadApplications(c.tabData.appsPagination.page - 1)">Previous</button>
            <button type="button" class="im-btn im-btn-secondary im-btn-xs" ng-disabled="c.tabData.appsPagination.page >= c.tabData.appsPagination.totalPages" ng-click="c.loadApplications(c.tabData.appsPagination.page + 1)">Next</button>
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- SHARED ADMIN MODAL -->
  <div class="im-modal-backdrop" ng-if="c.modal.open" role="dialog" aria-modal="true">
    <div class="im-modal">
      <div class="im-modal-head">
        <h4>{{c.modal.title}}</h4>
        <button type="button" class="im-btn im-btn-secondary im-btn-xs" ng-click="c.closeModal()">Close</button>
      </div>
      <div class="im-modal-body">
        <div class="im-alert im-alert-danger" ng-if="c.modal.error">{{c.modal.error}}</div>

        <!-- Period Create/Edit -->
        <div ng-if="c.modal.mode === 'createPeriod' || c.modal.mode === 'editPeriod'">
          <div class="form-group">
            <label>Period Name</label>
            <input type="text" class="form-control" ng-model="c.modal.form.name" placeholder="e.g. AY 2026-2027 1st Semester" />
          </div>
          <div class="im-form-grid" ng-if="c.modal.mode === 'createPeriod'">
            <div class="form-group">
              <label>Academic Year <span class="text-danger">*</span></label>
              <input type="text" class="form-control" ng-model="c.modal.form.academic_year" placeholder="2026-2027" />
            </div>
            <div class="form-group">
              <label>Semester <span class="text-danger">*</span></label>
              <select class="form-control" ng-model="c.modal.form.semester">
                <option value="1st_semester">1st Semester</option>
                <option value="2nd_semester">2nd Semester</option>
                <option value="summer">Summer</option>
              </select>
            </div>
          </div>
          <div class="im-form-grid">
            <div class="form-group">
              <label>Start Date (YYYY-MM-DD) <span class="text-danger">*</span></label>
              <input type="text" class="form-control" ng-model="c.modal.form.start_date" placeholder="2026-08-01" />
            </div>
            <div class="form-group">
              <label>End Date (YYYY-MM-DD) <span class="text-danger">*</span></label>
              <input type="text" class="form-control" ng-model="c.modal.form.end_date" placeholder="2026-12-20" />
            </div>
          </div>
          <div class="im-form-grid" ng-if="c.modal.mode === 'createPeriod'">
            <div class="form-group">
              <label>Initial Status</label>
              <select class="form-control" ng-model="c.modal.form.status">
                <option value="draft">Draft</option>
                <option value="active">Active</option>
              </select>
            </div>
            <div class="checkbox" style="padding-top:24px;">
              <label><input type="checkbox" ng-model="c.modal.form.is_current" /> Mark as Current (requires Active)</label>
            </div>
          </div>
        </div>

        <!-- Section Create/Edit -->
        <div ng-if="c.modal.mode === 'createSection' || c.modal.mode === 'editSection'">
          <div class="form-group" ng-if="c.modal.mode === 'createSection'">
            <label>Academic Period <span class="text-danger">*</span></label>
            <select class="form-control" ng-model="c.modal.form.academic_period">
              <option value="">-- Select Period --</option>
              <option ng-repeat="p in c.tabData.periods track by p.sys_id" value="{{p.sys_id}}">{{p.name}} ({{p.status}})</option>
            </select>
          </div>
          <div class="im-form-grid">
            <div class="form-group">
              <label>Section Name <span class="text-danger">*</span></label>
              <input type="text" class="form-control" ng-model="c.modal.form.name" placeholder="e.g. BSCS-4A" />
            </div>
            <div class="form-group">
              <label>Year Level (1-6) <span class="text-danger">*</span></label>
              <input type="number" min="1" max="6" class="form-control" ng-model="c.modal.form.year_level" />
            </div>
          </div>
          <div class="form-group">
            <label>Program <span class="text-danger">*</span></label>
            <input type="text" class="form-control" ng-model="c.modal.form.program" placeholder="e.g. BS Computer Science" />
          </div>
          <div class="form-group">
            <label>Primary Adviser</label>
            <select class="form-control" ng-model="c.modal.form.primary_adviser">
              <option value="">-- Unassigned --</option>
              <option ng-repeat="adv in c.lookups.advisers track by adv.sys_id" value="{{adv.sys_id}}">{{adv.name}} ({{adv.user_name}})</option>
            </select>
          </div>
          <div class="checkbox">
            <label><input type="checkbox" ng-model="c.modal.form.active" /> Section Active</label>
          </div>
        </div>

        <!-- Create Managed Account -->
        <div ng-if="c.modal.mode === 'createAccount'">
          <div class="im-form-grid">
            <div class="form-group">
              <label>Username <span class="text-danger">*</span></label>
              <input type="text" class="form-control" ng-model="c.modal.form.user_name" placeholder="e.g. juan.delacruz" />
            </div>
            <div class="form-group">
              <label>Account Type <span class="text-danger">*</span></label>
              <select class="form-control" ng-model="c.modal.form.targetRole">
                <option value="student">Student (x_2320703_internma.student)</option>
                <option value="adviser">Adviser (x_2320703_internma.adviser)</option>
              </select>
            </div>
          </div>
          <div class="im-form-grid">
            <div class="form-group">
              <label>First Name <span class="text-danger">*</span></label>
              <input type="text" class="form-control" ng-model="c.modal.form.first_name" />
            </div>
            <div class="form-group">
              <label>Last Name <span class="text-danger">*</span></label>
              <input type="text" class="form-control" ng-model="c.modal.form.last_name" />
            </div>
          </div>
          <div class="form-group">
            <label>Email <span class="text-danger">*</span></label>
            <input type="email" class="form-control" ng-model="c.modal.form.email" />
          </div>
          <div class="checkbox" ng-if="c.modal.form.targetRole === 'student'">
            <label><input type="checkbox" ng-model="c.modal.form.initializeProfile" /> Initialize Student Profile immediately</label>
          </div>
          <div class="im-form-grid" ng-if="c.modal.form.targetRole === 'student' && c.modal.form.initializeProfile">
            <div class="form-group">
              <label>Program</label>
              <input type="text" class="form-control" ng-model="c.modal.form.program" placeholder="BS Computer Science" />
            </div>
            <div class="form-group">
              <label>Year Level</label>
              <input type="number" min="1" max="6" class="form-control" ng-model="c.modal.form.year_level" />
            </div>
          </div>
        </div>

        <!-- Associate Existing User -->
        <div ng-if="c.modal.mode === 'associateAccount'">
          <div class="form-group">
            <label>Existing ServiceNow User <span class="text-danger">*</span></label>
            <select class="form-control" ng-model="c.modal.form.userId">
              <option value="">-- Select User --</option>
              <option ng-repeat="u in c.lookups.users track by u.sys_id" value="{{u.sys_id}}">{{u.name}} ({{u.user_name}})</option>
            </select>
          </div>
          <div class="form-group">
            <label>Account Type <span class="text-danger">*</span></label>
            <select class="form-control" ng-model="c.modal.form.accountType">
              <option value="student">Student</option>
              <option value="adviser">Adviser</option>
            </select>
          </div>
          <div class="form-group">
            <label>Reason</label>
            <input type="text" class="form-control" ng-model="c.modal.form.reason" placeholder="Reason for association..." />
          </div>
        </div>

        <!-- Toggle User Active -->
        <div ng-if="c.modal.mode === 'toggleUserActive'">
          <p class="small text-muted">Confirm {{c.modal.form.wantActive ? 'activation' : 'deactivation'}} for <strong>{{c.modal.form.label}}</strong>.</p>
          <div class="form-group">
            <label>Reason <span class="text-danger">*</span></label>
            <input type="text" class="form-control" ng-model="c.modal.form.reason" placeholder="Audit reason..." />
          </div>
        </div>

        <!-- Enroll Student -->
        <div ng-if="c.modal.mode === 'enrollStudent'">
          <div class="form-group">
            <label>Student Profile <span class="text-danger">*</span></label>
            <input type="text" class="form-control" style="margin-bottom:6px;" ng-model="c.modal.studentSearch" placeholder="Search student by name, username, or program..." />
            <select class="form-control" ng-model="c.modal.form.profileId">
              <option value="">-- Select Student Profile --</option>
              <option ng-repeat="sp in c.filteredProfiles() track by sp.sys_id" value="{{sp.sys_id}}">{{sp.name}}<span ng-if="sp.user_name"> ({{sp.user_name}})</span> &mdash; {{sp.program || 'No Program'}} Y{{sp.year_level || '?'}}</option>
            </select>
            <div class="small text-muted" style="margin-top:4px;" ng-if="c.filteredProfiles().length === 0">No student profiles match your search.</div>
          </div>
          <div class="form-group">
            <label>Active Academic Section <span class="text-danger">*</span></label>
            <input type="text" class="form-control" style="margin-bottom:6px;" ng-model="c.modal.sectionSearch" placeholder="Search section by name, program, period, or adviser..." />
            <select class="form-control" ng-model="c.modal.form.sectionId">
              <option value="">-- Select Section --</option>
              <option ng-repeat="sec in c.filteredActiveSections() track by sec.sys_id" value="{{sec.sys_id}}">{{sec.name}} &bull; {{sec.program}} Y{{sec.year_level}} ({{sec.academic_period_name}}){{sec.primary_adviser_name ? ' — ' + sec.primary_adviser_name : ''}}</option>
            </select>
            <div class="small text-muted" style="margin-top:4px;" ng-if="c.filteredActiveSections().length === 0">No active sections match your search.</div>
          </div>
        </div>

        <!-- Transfer Student -->
        <div ng-if="c.modal.mode === 'transferStudent'">
          <p class="small text-muted">Transfer <strong>{{c.modal.form.student_name}}</strong> from {{c.modal.form.current_section_name}}.</p>
          <div class="form-group">
            <label>Destination Active Section <span class="text-danger">*</span></label>
            <select class="form-control" ng-model="c.modal.form.newSectionId">
              <option value="">-- Select Destination Section --</option>
              <option ng-repeat="sec in c.lookups.activeSections track by sec.sys_id" value="{{sec.sys_id}}">{{sec.name}} &bull; {{sec.program}} Y{{sec.year_level}} ({{sec.academic_period_name}})</option>
            </select>
          </div>
          <div class="form-group">
            <label>Transfer Reason <span class="text-danger">*</span></label>
            <textarea rows="2" class="form-control" ng-model="c.modal.form.reason" placeholder="Mandatory transfer reason..."></textarea>
          </div>
        </div>

        <!-- Deactivate Enrollment -->
        <div ng-if="c.modal.mode === 'deactivateEnrollment'">
          <p class="small text-muted">Deactivate enrollment for <strong>{{c.modal.form.student_name}}</strong>.</p>
          <div class="form-group">
            <label>Target Status <span class="text-danger">*</span></label>
            <select class="form-control" ng-model="c.modal.form.targetStatus">
              <option value="dropped">Dropped</option>
              <option value="completed">Completed</option>
            </select>
          </div>
          <div class="form-group">
            <label>Reason <span class="text-danger">*</span></label>
            <input type="text" class="form-control" ng-model="c.modal.form.reason" placeholder="Deactivation reason..." />
          </div>
        </div>

        <!-- Placement Create/Edit -->
        <div ng-if="c.modal.mode === 'createPlacement' || c.modal.mode === 'editPlacement'">
          <div class="im-form-grid">
            <div class="form-group">
              <label>Title <span class="text-danger">*</span></label>
              <input type="text" class="form-control" ng-model="c.modal.form.title" />
            </div>
            <div class="form-group">
              <label>Organization <span class="text-danger">*</span></label>
              <input type="text" class="form-control" ng-model="c.modal.form.organization" />
            </div>
          </div>
          <div class="im-form-grid">
            <div class="form-group">
              <label>Program Required</label>
              <input type="text" class="form-control" ng-model="c.modal.form.program_required" placeholder="e.g. BS Computer Science" />
            </div>
            <div class="form-group">
              <label>Min Year Level (1-6)</label>
              <input type="number" min="1" max="6" class="form-control" ng-model="c.modal.form.min_year_level" />
            </div>
          </div>
          <div class="im-form-grid">
            <div class="form-group">
              <label>Location</label>
              <input type="text" class="form-control" ng-model="c.modal.form.location" placeholder="e.g. Cebu City, Manila, Makati City" />
            </div>
            <div class="form-group">
              <label>Work Setup</label>
              <select class="form-control" ng-model="c.modal.form.work_setup">
                <option value="">-- Unspecified --</option>
                <option value="onsite">Onsite</option>
                <option value="hybrid">Hybrid</option>
                <option value="remote">Remote</option>
              </select>
            </div>
          </div>
          <div class="im-form-grid">
            <div class="form-group">
              <label>Capacity <span class="text-danger">*</span></label>
              <input type="number" min="1" class="form-control" ng-model="c.modal.form.capacity" />
            </div>
            <div class="form-group">
              <label>Deadline (YYYY-MM-DD)</label>
              <input type="text" class="form-control" ng-model="c.modal.form.deadline" placeholder="2026-12-31" />
            </div>
          </div>
          <div class="form-group">
            <label>Approval Status</label>
            <select class="form-control" ng-model="c.modal.form.approval_status">
              <option value="approved">Approved</option>
              <option value="draft">Draft</option>
              <option value="closed">Closed</option>
            </select>
          </div>
          <div class="form-group">
            <label>Skills Required</label>
            <input type="text" class="form-control" ng-model="c.modal.form.skills_required" placeholder="Comma-separated skills" />
          </div>
          <div class="form-group">
            <label>Description</label>
            <textarea rows="2" class="form-control" ng-model="c.modal.form.description"></textarea>
          </div>
          <div class="checkbox">
            <label><input type="checkbox" ng-model="c.modal.form.active" /> Placement Active</label>
          </div>
        </div>

        <!-- Requirements Manager -->
        <div ng-if="c.modal.mode === 'requirements'">
          <p class="small text-muted">Mandatory &amp; optional requirements for <strong>{{c.modal.form.placementTitle}}</strong>:</p>
          <ul class="list-unstyled small" ng-if="c.modal.reqs && c.modal.reqs.length > 0">
            <li ng-repeat="r in c.modal.reqs track by r.sys_id" style="padding:8px; border:1px solid var(--im-border); border-radius:6px; margin-bottom:6px; display:flex; justify-content:space-between; align-items:center; gap:8px;">
              <div>
                <strong>{{r.name}}</strong> <span class="im-pill im-pill-neutral">{{r.requirement_type}}</span>
                <span class="im-pill im-pill-warning" ng-if="r.mandatory">Mandatory</span>
                <div class="text-muted" ng-if="r.description">{{r.description}}</div>
              </div>
              <button type="button" class="im-btn im-btn-danger im-btn-xs" ng-click="c.deleteRequirement(r)">Delete</button>
            </li>
          </ul>
          <p class="small text-muted" ng-if="!c.modal.reqs || c.modal.reqs.length === 0">No requirements configured yet.</p>
          <hr/>
          <h5 style="margin-top:0;">Add Requirement</h5>
          <div class="im-form-grid">
            <div class="form-group">
              <label>Name <span class="text-danger">*</span></label>
              <input type="text" class="form-control" ng-model="c.modal.newReq.name" placeholder="e.g. Endorsement Letter" />
            </div>
            <div class="form-group">
              <label>Type</label>
              <select class="form-control" ng-model="c.modal.newReq.requirement_type">
                <option value="document">Supporting Document</option>
                <option value="skill">Required Skill</option>
                <option value="program">Academic Program</option>
                <option value="year_level">Minimum Year Level</option>
                <option value="other">Other</option>
              </select>
            </div>
          </div>
          <div class="form-group">
            <label>Description</label>
            <input type="text" class="form-control" ng-model="c.modal.newReq.description" />
          </div>
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <label class="checkbox-inline"><input type="checkbox" ng-model="c.modal.newReq.mandatory" /> Mandatory</label>
            <button type="button" class="im-btn im-btn-primary im-btn-xs" ng-click="c.addRequirement()">Add Requirement</button>
          </div>
        </div>

        <!-- Manual Assign / Reassign Adviser -->
        <div ng-if="c.modal.mode === 'manualAssign' || c.modal.mode === 'reassignAdviser'">
          <p class="small text-muted">Application <strong class="im-mono">{{c.modal.form.number}}</strong> ({{c.modal.form.student_name}})</p>
          <div class="form-group">
            <label>Adviser <span class="text-danger">*</span></label>
            <select class="form-control" ng-model="c.modal.form.adviserId">
              <option value="">-- Select Active Adviser --</option>
              <option ng-repeat="adv in c.lookups.advisers track by adv.sys_id" value="{{adv.sys_id}}">{{adv.name}} ({{adv.user_name}})</option>
            </select>
          </div>
          <div class="form-group">
            <label>Assignment Reason <span class="text-danger" ng-if="c.modal.mode === 'reassignAdviser'">*</span></label>
            <textarea rows="2" class="form-control" ng-model="c.modal.form.reason" placeholder="Audit reason..."></textarea>
          </div>
        </div>

        <!-- Assignment History -->
        <div ng-if="c.modal.mode === 'appHistory'">
          <p class="small text-muted">Assignment history for <strong class="im-mono">{{c.modal.form.number}}</strong>:</p>
          <div class="small text-muted" ng-if="!c.modal.history || c.modal.history.length === 0">No assignment history entries found.</div>
          <ul class="list-unstyled small" ng-if="c.modal.history && c.modal.history.length > 0">
            <li ng-repeat="h in c.modal.history" style="padding:8px; border:1px solid var(--im-border); border-radius:6px; margin-bottom:6px;">
              <strong>{{h.action_label || h.action_type}}</strong> &bull; {{h.acted_at}}<br/>
              <span ng-if="h.previous_adviser_name">From: {{h.previous_adviser_name}} &rarr; </span>To: {{h.new_adviser_name || 'Unassigned'}}<br/>
              <span class="text-muted" ng-if="h.reason">Reason: {{h.reason}}</span>
            </li>
          </ul>
        </div>
      </div>
      <div class="im-modal-foot">
        <button type="button" class="im-btn im-btn-secondary im-btn-sm" ng-click="c.closeModal()">
          {{(c.modal.mode !== 'requirements' && c.modal.mode !== 'appHistory') ? 'Cancel' : 'Close'}}
        </button>
        <button type="button" class="im-btn im-btn-primary im-btn-sm"
                ng-if="c.modal.mode !== 'requirements' && c.modal.mode !== 'appHistory'"
                ng-disabled="c.modal.submitting || (c.modal.mode === 'enrollStudent' && (!c.modal.form.profileId || !c.modal.form.sectionId))"
                ng-click="c.submitModal()">
          {{c.modal.submitting ? 'Saving...' : 'Save'}}
        </button>
      </div>
    </div>
  </div>
</div>`,
    customCss: ``,
    clientScript: `api.controller = function() {
  var c = this;
  c.activeTab = 'overview';
  c.loadingTab = false;
  c.errorMsg = '';
  c.successMsg = '';
  c.tempPasswordBanner = null;
  c.filters = {
    sectionPeriodId: '',
    accountSearch: '', accountType: '', accountStatus: '',
    enrPeriodId: '', enrStatus: '',
    plcSearch: '', plcApproval: '',
    appSearch: '', appPeriod: '', appSection: '', appAdviser: '', appState: ''
  };
  c.tabData = {
    periods: [], sections: [], allSections: [],
    accounts: [], accountsPagination: null,
    enrollments: [], enrollmentsPagination: null,
    placements: [], placementsPagination: null,
    exceptions: [], exceptionTotal: 0,
    applications: [], appsPagination: null
  };
  c.lookups = { advisers: [], users: [], profiles: [], activeSections: [] };
  c.modal = { open: false, mode: '', title: '', form: {}, error: '', submitting: false, reqs: [], newReq: {}, history: [], studentSearch: '', sectionSearch: '' };

  c.filteredProfiles = function() {
    var list = (c.lookups && c.lookups.profiles) || [];
    var q = String((c.modal && c.modal.studentSearch) || '').trim().toLowerCase();
    if (!q) return list;
    return list.filter(function(sp) {
      var hay = (String(sp.name || '') + ' ' + String(sp.user_name || '') + ' ' + String(sp.program || '') + ' y' + String(sp.year_level || '')).toLowerCase();
      return hay.indexOf(q) !== -1 || sp.sys_id === (c.modal.form && c.modal.form.profileId);
    });
  };

  c.filteredActiveSections = function() {
    var list = (c.lookups && c.lookups.activeSections) || [];
    var q = String((c.modal && c.modal.sectionSearch) || '').trim().toLowerCase();
    if (!q) return list;
    return list.filter(function(sec) {
      var hay = (String(sec.name || '') + ' ' + String(sec.program || '') + ' ' + String(sec.academic_period_name || '') + ' ' + String(sec.primary_adviser_name || '') + ' y' + String(sec.year_level || '')).toLowerCase();
      return hay.indexOf(q) !== -1 || sec.sys_id === (c.modal.form && c.modal.form.sectionId);
    });
  };

  c.checkingHealth = false;
  c.showTechDiag = false;
  c.liveHealthResult = null;
  c.runLiveHealthCheck = function() {
    if (c.checkingHealth) return;
    c.checkingHealth = true;
    c.liveHealthResult = null;
    c.server.get({ action: 'runLiveHealthCheck' }).then(function(resp) {
      c.checkingHealth = false;
      var d = resp && resp.data;
      if (d && d.liveHealthResult) {
        c.liveHealthResult = d.liveHealthResult;
        if (c.data && c.data.diagnostics) {
          c.data.diagnostics.lastHealthCheck = d.liveHealthResult;
        }
      }
    }, function() {
      c.checkingHealth = false;
      c.liveHealthResult = { ok: false, model: '', message: 'Network error during health check.', duration_ms: 0, checked_at: '' };
    });
  };

  c.dismissTempPassword = function() {
    c.tempPasswordBanner = null;
  };

  c.switchTab = function(tab) {
    c.activeTab = tab;
    c.errorMsg = '';
    c.successMsg = '';
    if (tab === 'overview') return;
    c.loadTab(tab);
  };

  c.loadTab = function(tab) {
    c.loadingTab = true;
    var payload = { action: 'loadTab', tab: tab, filters: c.filters };
    c.server.get(payload).then(function(resp) {
      c.loadingTab = false;
      var d = resp && resp.data;
      if (!d || d.actionError) {
        c.errorMsg = (d && d.actionError) || 'Unable to load tab data.';
        return;
      }
      if (d.tabPayload) {
        angular.extend(c.tabData, d.tabPayload);
      }
      if (d.lookups) {
        angular.extend(c.lookups, d.lookups);
      }
    }, function() {
      c.loadingTab = false;
      c.errorMsg = 'Network error while loading admin data.';
    });
  };

  c.loadSections = function(page) {
    c.server.get({ action: 'loadSections', periodId: c.filters.sectionPeriodId, page: page || 1 }).then(function(resp) {
      var d = resp && resp.data;
      if (d && d.tabPayload) angular.extend(c.tabData, d.tabPayload);
    });
  };

  c.loadAccounts = function(page) {
    c.server.get({ action: 'loadAccounts', page: page || 1, filters: c.filters }).then(function(resp) {
      var d = resp && resp.data;
      if (d && d.tabPayload) angular.extend(c.tabData, d.tabPayload);
    });
  };

  c.loadEnrollments = function(page) {
    c.server.get({ action: 'loadEnrollments', page: page || 1, filters: c.filters }).then(function(resp) {
      var d = resp && resp.data;
      if (d && d.tabPayload) angular.extend(c.tabData, d.tabPayload);
    });
  };

  c.loadPlacements = function(page) {
    c.server.get({ action: 'loadPlacements', page: page || 1, filters: c.filters }).then(function(resp) {
      var d = resp && resp.data;
      if (d && d.tabPayload) angular.extend(c.tabData, d.tabPayload);
    });
  };

  c.loadApplications = function(page) {
    c.server.get({ action: 'loadApplications', page: page || 1, filters: c.filters }).then(function(resp) {
      var d = resp && resp.data;
      if (d && d.tabPayload) angular.extend(c.tabData, d.tabPayload);
    });
  };

  c.setPeriodStatus = function(p, status, isCurrent) {
    c.errorMsg = '';
    c.successMsg = '';
    c.server.get({ action: 'setPeriodStatus', periodId: p.sys_id, status: status, isCurrent: isCurrent }).then(function(resp) {
      var d = resp && resp.data;
      if (!d || d.actionError) {
        c.errorMsg = (d && d.actionError) || 'Failed to update period status.';
        return;
      }
      c.successMsg = d.actionSuccess || 'Period status updated.';
      if (d.periodLabel) c.data.periodLabel = d.periodLabel;
      c.loadTab('academic');
    });
  };

  c.closeModal = function() {
    c.modal.open = false;
  };

  c.openModal = function(mode, item) {
    c.errorMsg = '';
    c.successMsg = '';
    var titles = {
      createPeriod: 'Create Academic Period',
      editPeriod: 'Edit Academic Period',
      createSection: 'Create Academic Section',
      editSection: 'Edit Academic Section',
      createAccount: 'Create Managed Account',
      associateAccount: 'Associate Existing ServiceNow User',
      toggleUserActive: 'Update Account Active Status',
      enrollStudent: 'Enroll Student in Section',
      transferStudent: 'Transfer Student Enrollment',
      deactivateEnrollment: 'Deactivate Enrollment',
      createPlacement: 'Create Internship Placement',
      editPlacement: 'Edit Internship Placement',
      manualAssign: 'Manual Fallback Adviser Assignment',
      reassignAdviser: 'Exceptional Adviser Reassignment'
    };
    var f = {};
    if (mode === 'createPeriod') f = { name: '', academic_year: '', semester: '1st_semester', start_date: '', end_date: '', status: 'draft', is_current: false };
    else if (mode === 'editPeriod') f = { sys_id: item.sys_id, name: item.name, start_date: item.start_date, end_date: item.end_date };
    else if (mode === 'createSection') f = { academic_period: c.filters.sectionPeriodId || '', name: '', program: '', year_level: 4, primary_adviser: '', active: true };
    else if (mode === 'editSection') f = { sys_id: item.sys_id, name: item.name, program: item.program, year_level: item.year_level, primary_adviser: item.primary_adviser || '', active: item.active };
    else if (mode === 'createAccount') f = { user_name: '', first_name: '', last_name: '', email: '', targetRole: 'student', initializeProfile: false, program: '', year_level: 4 };
    else if (mode === 'associateAccount') f = { userId: '', accountType: 'student', reason: '' };
    else if (mode === 'toggleUserActive') f = { userId: item.user, wantActive: item.status !== 'active', label: (item.user_info ? item.user_info.user_name : item.user), reason: '' };
    else if (mode === 'enrollStudent') f = { profileId: '', sectionId: '' };
    else if (mode === 'transferStudent') f = { enrollmentId: item.sys_id, student_name: item.student_name, current_section_name: item.section_name, newSectionId: '', reason: '' };
    else if (mode === 'deactivateEnrollment') f = { enrollmentId: item.sys_id, student_name: item.student_name, targetStatus: 'dropped', reason: '' };
    else if (mode === 'createPlacement') f = { title: '', organization: '', program_required: '', min_year_level: 1, location: '', capacity: 1, deadline: '', approval_status: 'approved', skills_required: '', description: '', active: true };
    else if (mode === 'editPlacement') f = angular.copy(item);
    else if (mode === 'manualAssign') f = { appId: item.sys_id, number: item.number, student_name: item.student_name, adviserId: '', reason: '' };
    else if (mode === 'reassignAdviser') f = { appId: item.sys_id, number: item.number, student_name: item.student_name, adviserId: '', reason: '' };

    c.modal = { open: true, mode: mode, title: titles[mode] || 'Admin Action', form: f, error: '', submitting: false, reqs: [], newReq: {}, history: [], studentSearch: '', sectionSearch: '' };
  };

  c.openRequirements = function(pl) {
    c.modal = { open: true, mode: 'requirements', title: 'Placement Requirements', form: { placementId: pl.sys_id, placementTitle: pl.title }, error: '', submitting: false, reqs: [], newReq: { name: '', requirement_type: 'document', mandatory: true, description: '' } };
    c.server.get({ action: 'loadRequirements', placementId: pl.sys_id }).then(function(resp) {
      var d = resp && resp.data;
      if (d && d.reqs) c.modal.reqs = d.reqs;
    });
  };

  c.addRequirement = function() {
    c.modal.error = '';
    if (!String(c.modal.newReq.name || '').trim()) {
      c.modal.error = 'Requirement name is required.';
      return;
    }
    c.server.get({ action: 'saveRequirement', placementId: c.modal.form.placementId, req: c.modal.newReq }).then(function(resp) {
      var d = resp && resp.data;
      if (!d || d.actionError) { c.modal.error = (d && d.actionError) || 'Failed to add requirement.'; return; }
      c.modal.reqs = d.reqs || [];
      c.modal.newReq = { name: '', requirement_type: 'document', mandatory: true, description: '' };
      c.loadPlacements(c.tabData.placementsPagination ? c.tabData.placementsPagination.page : 1);
    });
  };

  c.deleteRequirement = function(r) {
    c.server.get({ action: 'deleteRequirement', placementId: c.modal.form.placementId, reqId: r.sys_id }).then(function(resp) {
      var d = resp && resp.data;
      if (!d || d.actionError) { c.modal.error = (d && d.actionError) || 'Failed to delete requirement.'; return; }
      c.modal.reqs = d.reqs || [];
      c.loadPlacements(c.tabData.placementsPagination ? c.tabData.placementsPagination.page : 1);
    });
  };

  c.openAppHistory = function(a) {
    c.modal = { open: true, mode: 'appHistory', title: 'Assignment History', form: { number: a.number }, error: '', history: [] };
    c.server.get({ action: 'loadAppHistory', appId: a.sys_id }).then(function(resp) {
      var d = resp && resp.data;
      if (!d || d.actionError) { c.modal.error = (d && d.actionError) || 'Unable to load history.'; return; }
      c.modal.history = d.history || [];
    });
  };

  c.submitModal = function() {
    c.modal.error = '';
    c.modal.submitting = true;
    c.server.get({ action: c.modal.mode, form: c.modal.form }).then(function(resp) {
      c.modal.submitting = false;
      var d = resp && resp.data;
      if (!d || d.actionError) {
        c.modal.error = (d && d.actionError) || 'Operation failed.';
        return;
      }
      c.modal.open = false;
      c.successMsg = d.actionSuccess || 'Saved successfully.';
      if (d.temporaryPassword) {
        c.tempPasswordBanner = { user_name: c.modal.form.user_name, temporaryPassword: d.temporaryPassword };
      }
      if (d.diagnostics) c.data.diagnostics = d.diagnostics;
      c.loadTab(c.activeTab);
    }, function() {
      c.modal.submitting = false;
      c.modal.error = 'Network error while saving.';
    });
  };
};`,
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
  var isAdmin = hasExplicitRole(uid, '${ROLES.ADMIN}') || hasExplicitRole(uid, 'admin') || gs.hasRole('${ROLES.ADMIN}') || gs.hasRole('admin');
  data.authorized = isAdmin;
  data.errorMsg = '';
  data.periodLabel = 'Academic Period';
  data.kpis = [];
  data.stateCounts = [];
  data.diagnostics = { unassignedApps: 0, extractionFailures: 0, matchingFailures: 0 };

  if (!isAdmin) {
    data.errorMsg = 'InternMatch Administrator role is required.';
    return;
  }

  function loadPeriodLabel() {
    try {
      var acadSvc = new InternMatchAcademicService();
      var curPeriod = acadSvc.getCurrentPeriod();
      if (curPeriod && curPeriod.ok && curPeriod.data) {
        return String(curPeriod.data.name || curPeriod.data.academic_year || 'Academic Period');
      }
    } catch (e) {}
    return 'Academic Period';
  }
  data.periodLabel = loadPeriodLabel();

  function countRecords(tableName, encodedQuery) {
    var ga = new GlideAggregate(tableName);
    if (encodedQuery) ga.addEncodedQuery(encodedQuery);
    ga.addAggregate('COUNT');
    ga.query();
    return ga.next() ? (parseInt(String(ga.getAggregate('COUNT') || '0'), 10) || 0) : 0;
  }

  function loadDiagnostics() {
    var utils = new InternMatchUtils();
    var aiEnabled = String(gs.getProperty('x_2320703_internma.ai_enabled', 'true')).toLowerCase() === 'true';
    var aiModel = String(gs.getProperty('x_2320703_internma.gemini_model', 'gemini-3.6-flash'));
    var extractionSuccesses = countRecords('${TABLES.PROFILE}', 'extraction_status=completed^ORextraction_status=verified');
    var extractionFailures = countRecords('${TABLES.PROFILE}', 'extraction_status=failed');
    var matchingFailures = countRecords('${TABLES.RECOMMENDATION}', 'status=failed');
    var hybridRecs = countRecords('${TABLES.RECOMMENDATION}', 'status=generated^provenance=hybrid_gemini');
    var fallbackRecs = countRecords('${TABLES.RECOMMENDATION}', 'status=generated^provenance=deterministic_fallback');

    var lastGenAt = '';
    var totalDur = 0;
    var durCount = 0;
    var catSet = {};
    var recentRec = new GlideRecord('${TABLES.RECOMMENDATION}');
    recentRec.orderByDesc('sys_created_on');
    recentRec.setLimit(25);
    recentRec.query();
    var lastObserved = aiEnabled ? 'No recent live activity' : 'Provider disabled';
    var firstSeen = false;
    while (recentRec.next()) {
      if (!firstSeen) {
        firstSeen = true;
        lastGenAt = utils.formatPht(String(recentRec.getValue('generated_at') || recentRec.getValue('sys_created_on') || ''));
        var rSt = String(recentRec.getValue('status') || '');
        var rPr = String(recentRec.getValue('provenance') || '');
        if (rSt === 'failed') lastObserved = 'Last run failed (' + String(recentRec.getValue('failure_category') || 'provider_error') + ')';
        else if (rPr === 'deterministic_fallback') lastObserved = 'Fallback active';
        else lastObserved = 'Healthy (Hybrid AI)';
      }
      var dVal = parseInt(String(recentRec.getValue('duration_ms') || '0'), 10);
      if (dVal > 0) { totalDur += dVal; durCount++; }
      var cat = String(recentRec.getValue('failure_category') || '').trim();
      if (cat) catSet[cat] = true;
    }

    var avgMs = durCount > 0 ? Math.round(totalDur / durCount) : 0;
    var persistedHealth = null;
    try {
      persistedHealth = new InternMatchAiClient().getLastHealthCheck();
      if (persistedHealth && (persistedHealth.checked_at_ms || persistedHealth.checked_at)) {
        persistedHealth.checked_at = utils.formatPht(persistedHealth.checked_at_ms || persistedHealth.checked_at);
      }
    } catch (_eHc) {}
    return {
      unassignedApps: countRecords('${TABLES.APPLICATION}', 'adviserISEMPTY^state!=withdrawn^state!=rejected'),
      aiEnabled: aiEnabled,
      aiModel: aiModel,
      lastObservedHealth: lastObserved,
      lastHealthCheck: persistedHealth,
      extractionSuccesses: extractionSuccesses,
      extractionFailures: extractionFailures,
      hybridRecs: hybridRecs,
      fallbackRecs: fallbackRecs,
      matchingFailures: matchingFailures,
      lastGenerationAt: lastGenAt,
      avgDurationMs: avgMs,
      avgDurationSec: (avgMs / 1000).toFixed(2),
      failureCategories: Object.keys(catSet)
    };
  }

  function getAdviserLookups() {
    var list = [];
    var seen = {};
    var rGr = new GlideRecord('sys_user_has_role');
    rGr.addQuery('role.name', '${ROLES.ADVISER}');
    rGr.addQuery('state', 'active');
    rGr.addQuery('user.active', true);
    rGr.setLimit(100);
    rGr.query();
    while (rGr.next()) {
      var uId = String(rGr.getValue('user') || '');
      if (!uId || seen[uId]) continue;
      seen[uId] = true;
      list.push({
        sys_id: uId,
        name: String(rGr.getDisplayValue('user') || ''),
        user_name: String(rGr.getElement('user.user_name') || '')
      });
    }
    return list;
  }

  function getUserLookups() {
    var list = [];
    var uGr = new GlideRecord('sys_user');
    uGr.addQuery('active', true);
    uGr.orderBy('name');
    uGr.setLimit(100);
    uGr.query();
    while (uGr.next()) {
      list.push({
        sys_id: uGr.getUniqueValue(),
        name: String(uGr.getValue('name') || ''),
        user_name: String(uGr.getValue('user_name') || '')
      });
    }
    return list;
  }

  function getProfileLookups() {
    var list = [];
    var pGr = new GlideRecordSecure('${TABLES.PROFILE}');
    pGr.orderBy('user.name');
    pGr.setLimit(100);
    pGr.query();
    while (pGr.next()) {
      list.push({
        sys_id: pGr.getUniqueValue(),
        name: String(pGr.getDisplayValue('user') || ''),
        user_name: String(pGr.getElement('user.user_name') || ''),
        program: String(pGr.getValue('program') || ''),
        year_level: String(pGr.getValue('year_level') || '')
      });
    }
    return list;
  }

  function listPlacementsData(page, filters) {
    var p = Math.max(1, parseInt(page, 10) || 1);
    var ps = 15;
    var offset = (p - 1) * ps;
    var gr = new GlideRecordSecure('${TABLES.PLACEMENT}');
    if (filters && filters.plcApproval) gr.addQuery('approval_status', String(filters.plcApproval));
    if (filters && filters.plcSearch) {
      var q = String(filters.plcSearch).trim();
      var qc = gr.addQuery('title', 'CONTAINS', q);
      qc.addOrCondition('organization', 'CONTAINS', q);
    }
    var enc = gr.getEncodedQuery();
    gr.orderByDesc('sys_updated_on');
    gr.chooseWindow(offset, offset + ps);
    gr.query();
    var items = [];
    var ids = [];
    while (gr.next()) {
      var id = gr.getUniqueValue();
      ids.push(id);
      items.push({
        sys_id: id,
        title: String(gr.getValue('title') || ''),
        organization: String(gr.getValue('organization') || ''),
        program_required: String(gr.getValue('program_required') || ''),
        min_year_level: parseInt(String(gr.getValue('min_year_level') || '1'), 10) || 1,
        location: String(gr.getValue('location') || ''),
        work_setup: String(gr.getValue('work_setup') || ''),
        work_setup_display: String(gr.getDisplayValue('work_setup') || ''),
        capacity: parseInt(String(gr.getValue('capacity') || '1'), 10) || 1,
        deadline: String(gr.getValue('deadline') || ''),
        approval_status: String(gr.getValue('approval_status') || 'approved'),
        approval_status_display: String(gr.getDisplayValue('approval_status') || ''),
        skills_required: String(gr.getValue('skills_required') || ''),
        description: String(gr.getValue('description') || ''),
        active: gr.getValue('active') == '1' || gr.getValue('active') === 'true',
        req_count: 0
      });
    }
    if (ids.length > 0) {
      var reqMap = {};
      var rGa = new GlideAggregate('${TABLES.REQUIREMENT}');
      rGa.addQuery('placement', 'IN', ids.join(','));
      rGa.addAggregate('COUNT');
      rGa.groupBy('placement');
      rGa.query();
      while (rGa.next()) {
        reqMap[String(rGa.getValue('placement') || '')] = parseInt(String(rGa.getAggregate('COUNT') || '0'), 10) || 0;
      }
      for (var i = 0; i < items.length; i++) {
        items[i].req_count = reqMap[items[i].sys_id] || 0;
      }
    }
    var total = countRecords('${TABLES.PLACEMENT}', enc);
    return {
      placements: items,
      placementsPagination: { page: p, pageSize: ps, total: total, totalPages: Math.max(1, Math.ceil(total / ps)) }
    };
  }

  function computeEffectiveStatus(st, stDisplay, out) {
    if (out === 'not_placed') return { key: 'not_placed', label: 'Not Placed', pill: 'im-pill-warning' };
    if (st === 'placement_confirmed') return { key: 'placement_confirmed', label: 'Placement Confirmed', pill: 'im-pill-success' };
    if (st === 'rejected' || st === 'withdrawn') return { key: st, label: stDisplay || st, pill: 'im-pill-neutral' };
    if (st === 'awaiting_information') return { key: st, label: stDisplay || 'Awaiting Information', pill: 'im-pill-warning' };
    return { key: st, label: stDisplay || st, pill: 'im-pill-primary' };
  }

  function formatAssignmentMode(m) {
    if (m === 'automatic') return 'Automatic';
    if (m === 'manual') return 'Manual';
    if (m === 'manual_fallback') return 'Manual Assignment Required';
    return 'Unassigned';
  }

  function listApplicationsData(page, filters) {
    var p = Math.max(1, parseInt(page, 10) || 1);
    var ps = 15;
    var offset = (p - 1) * ps;
    var gr = new GlideRecordSecure('${TABLES.APPLICATION}');
    if (filters && filters.appPeriod) {
      gr.addQuery('academic_period', String(filters.appPeriod));
    }
    if (filters && filters.appSection) {
      var secF = String(filters.appSection);
      if (secF === 'unassigned') gr.addNullQuery('section');
      else gr.addQuery('section', secF);
    }
    if (filters && filters.appAdviser) {
      var advF = String(filters.appAdviser);
      if (advF === 'unassigned') gr.addNullQuery('adviser');
      else gr.addQuery('adviser', advF);
    }
    if (filters && filters.appState) {
      var af = String(filters.appState);
      if (af === 'active') {
        gr.addQuery('state', 'IN', 'submitted,under_adviser_review,awaiting_information,approved');
        gr.addQuery('placement_outcome', '!=', 'not_placed');
      } else if (af === 'placement_confirmed') {
        gr.addQuery('state', 'placement_confirmed');
        gr.addQuery('placement_outcome', '!=', 'not_placed');
      } else if (af === 'approved') {
        gr.addQuery('state', 'approved');
        gr.addQuery('placement_outcome', '!=', 'not_placed');
      } else if (af === 'not_placed') {
        gr.addQuery('placement_outcome', 'not_placed');
      } else if (af !== 'all') {
        gr.addQuery('state', af);
        gr.addQuery('placement_outcome', '!=', 'not_placed');
      }
    }
    if (filters && filters.appSearch) {
      var q = String(filters.appSearch).trim();
      var qc = gr.addQuery('number', 'CONTAINS', q);
      qc.addOrCondition('student.user.name', 'CONTAINS', q);
      qc.addOrCondition('placement.title', 'CONTAINS', q);
    }
    var enc = gr.getEncodedQuery();
    gr.orderByDesc('sys_updated_on');
    gr.chooseWindow(offset, offset + ps);
    gr.query();
    var items = [];
    while (gr.next()) {
      var stVal = String(gr.getValue('state') || '');
      var stDisp = String(gr.getDisplayValue('state') || '');
      var outVal = String(gr.getValue('placement_outcome') || 'none');
      var modeVal = String(gr.getValue('assignment_mode') || 'none');
      var eff = computeEffectiveStatus(stVal, stDisp, outVal);
      items.push({
        sys_id: gr.getUniqueValue(),
        number: String(gr.getValue('number') || ''),
        student_name: String(gr.getDisplayValue('student') || ''),
        section_name: String(gr.getDisplayValue('section') || ''),
        period_name: String(gr.getDisplayValue('academic_period') || ''),
        placement_title: String(gr.getDisplayValue('placement') || ''),
        state: stVal,
        state_display: stDisp,
        placement_outcome: outVal,
        outcome_display: String(gr.getDisplayValue('placement_outcome') || 'None'),
        effective_status: eff.key,
        effective_status_display: eff.label,
        effective_pill_class: eff.pill,
        adviser_name: String(gr.getDisplayValue('adviser') || ''),
        assignment_mode: modeVal,
        assignment_mode_display: formatAssignmentMode(modeVal)
      });
    }
    var total = countRecords('${TABLES.APPLICATION}', enc);
    return {
      applications: items,
      appsPagination: { page: p, pageSize: ps, total: total, totalPages: Math.max(1, Math.ceil(total / ps)) }
    };
  }

  var acadSvc = new InternMatchAcademicService();
  var enrSvc = new InternMatchEnrollmentService();
  var acctSvc = new InternMatchAccountService();
  var assignSvc = new InternMatchAssignmentService();

  if (input && input.action) {
    var act = String(input.action);
    var f = input.form || {};
    var filters = input.filters || {};

    if (act === 'runLiveHealthCheck') {
      var aiCli = new InternMatchAiClient();
      var hcRes = aiCli.runAdminHealthCheck();
      if (hcRes && (hcRes.checked_at_ms || hcRes.checked_at)) {
        hcRes.checked_at = new InternMatchUtils().formatPht(hcRes.checked_at_ms || hcRes.checked_at);
      }
      data.liveHealthResult = hcRes;
      return;
    }
    if (act === 'loadTab') {
      var tab = String(input.tab || 'overview');
      data.tabPayload = {};
      data.lookups = {};
      if (tab === 'academic') {
        var pRes = acadSvc.listPeriods({ page: 1, pageSize: 50 });
        var sRes = acadSvc.listSections(filters.sectionPeriodId || '', { page: 1, pageSize: 50 });
        data.tabPayload.periods = (pRes.ok && pRes.data) ? pRes.data.items : [];
        data.tabPayload.sections = (sRes.ok && sRes.data) ? sRes.data.items : [];
        data.lookups.advisers = getAdviserLookups();
      } else if (tab === 'accounts') {
        var aRes = acctSvc.listManagedUsers({ page: 1, pageSize: 20, account_type: filters.accountType, status: filters.accountStatus, search: filters.accountSearch });
        data.tabPayload.accounts = (aRes.ok && aRes.data) ? aRes.data.items : [];
        data.tabPayload.accountsPagination = (aRes.ok && aRes.data) ? { page: aRes.data.page, totalPages: aRes.data.totalPages, total: aRes.data.total } : null;
        data.lookups.users = getUserLookups();
      } else if (tab === 'enrollments') {
        var perRes = acadSvc.listPeriods({ page: 1, pageSize: 50 });
        var actSecRes = acadSvc.listSections('', { active: true, page: 1, pageSize: 50 });
        var eRes = enrSvc.listEnrollments({ page: 1, pageSize: 20, academic_period: filters.enrPeriodId, status: filters.enrStatus });
        data.tabPayload.periods = (perRes.ok && perRes.data) ? perRes.data.items : [];
        data.tabPayload.enrollments = (eRes.ok && eRes.data) ? eRes.data.items : [];
        data.tabPayload.enrollmentsPagination = (eRes.ok && eRes.data) ? { page: eRes.data.page, totalPages: eRes.data.totalPages, total: eRes.data.total } : null;
        data.lookups.profiles = getProfileLookups();
        data.lookups.activeSections = (actSecRes.ok && actSecRes.data) ? actSecRes.data.items : [];
      } else if (tab === 'placements') {
        data.tabPayload = listPlacementsData(1, filters);
      } else if (tab === 'applications') {
        var exRes = assignSvc.listExceptionQueue(1, 20);
        var appsObj = listApplicationsData(1, filters);
        var appPerRes = acadSvc.listPeriods({ page: 1, pageSize: 50 });
        var appSecRes = acadSvc.listSections('', { page: 1, pageSize: 100 });
        data.tabPayload = appsObj;
        data.tabPayload.exceptions = (exRes.ok && exRes.data) ? exRes.data.items : [];
        data.tabPayload.exceptionTotal = (exRes.ok && exRes.data) ? exRes.data.total : 0;
        data.tabPayload.periods = (appPerRes.ok && appPerRes.data) ? appPerRes.data.items : [];
        data.tabPayload.allSections = (appSecRes.ok && appSecRes.data) ? appSecRes.data.items : [];
        data.lookups.advisers = getAdviserLookups();
      }
      return;
    }

    if (act === 'loadSections') {
      var secRes = acadSvc.listSections(input.periodId || '', { page: input.page || 1, pageSize: 50 });
      data.tabPayload = { sections: (secRes.ok && secRes.data) ? secRes.data.items : [] };
      return;
    }
    if (act === 'loadAccounts') {
      var acRes = acctSvc.listManagedUsers({ page: input.page || 1, pageSize: 20, account_type: filters.accountType, status: filters.accountStatus, search: filters.accountSearch });
      data.tabPayload = {
        accounts: (acRes.ok && acRes.data) ? acRes.data.items : [],
        accountsPagination: (acRes.ok && acRes.data) ? { page: acRes.data.page, totalPages: acRes.data.totalPages, total: acRes.data.total } : null
      };
      return;
    }
    if (act === 'loadEnrollments') {
      var enRes = enrSvc.listEnrollments({ page: input.page || 1, pageSize: 20, academic_period: filters.enrPeriodId, status: filters.enrStatus });
      data.tabPayload = {
        enrollments: (enRes.ok && enRes.data) ? enRes.data.items : [],
        enrollmentsPagination: (enRes.ok && enRes.data) ? { page: enRes.data.page, totalPages: enRes.data.totalPages, total: enRes.data.total } : null
      };
      return;
    }
    if (act === 'loadPlacements') {
      data.tabPayload = listPlacementsData(input.page || 1, filters);
      return;
    }
    if (act === 'loadApplications') {
      data.tabPayload = listApplicationsData(input.page || 1, filters);
      return;
    }

    if (act === 'createPeriod') {
      var cp = acadSvc.createPeriod(f);
      if (!cp.ok) { data.actionError = cp.error; return; }
      data.actionSuccess = 'Academic Period created.';
      data.periodLabel = loadPeriodLabel();
      return;
    }
    if (act === 'editPeriod') {
      var ep = acadSvc.updatePeriod(f.sys_id, f);
      if (!ep.ok) { data.actionError = ep.error; return; }
      data.actionSuccess = 'Academic Period updated.';
      data.periodLabel = loadPeriodLabel();
      return;
    }
    if (act === 'setPeriodStatus') {
      var sp = acadSvc.setPeriodStatus(input.periodId, input.status, input.isCurrent);
      if (!sp.ok) { data.actionError = sp.error; return; }
      data.actionSuccess = 'Academic Period status updated.';
      data.periodLabel = loadPeriodLabel();
      return;
    }
    if (act === 'createSection') {
      var cs = acadSvc.createSection(f);
      if (!cs.ok) { data.actionError = cs.error; return; }
      data.actionSuccess = 'Academic Section created.';
      return;
    }
    if (act === 'editSection') {
      var es = acadSvc.updateSection(f.sys_id, f);
      if (!es.ok) { data.actionError = es.error; return; }
      if (f.primary_adviser) {
        var aa = acadSvc.assignPrimaryAdviser(f.sys_id, f.primary_adviser);
        if (!aa.ok) { data.actionError = aa.error; return; }
      }
      data.actionSuccess = 'Academic Section updated.';
      return;
    }
    if (act === 'createAccount') {
      var cu = acctSvc.createManagedUser(f);
      if (!cu.ok) { data.actionError = cu.error; return; }
      data.actionSuccess = 'Managed account created for ' + f.user_name + '.';
      data.temporaryPassword = cu.temporaryPassword;
      return;
    }
    if (act === 'associateAccount') {
      var au = acctSvc.associateExistingUser(f.userId, f.accountType, f.reason);
      if (!au.ok) { data.actionError = au.error; return; }
      data.actionSuccess = 'Existing user associated with InternMatch.';
      return;
    }
    if (act === 'toggleUserActive') {
      var ta = acctSvc.setUserActive(f.userId, f.wantActive, f.reason);
      if (!ta.ok) { data.actionError = ta.error; return; }
      data.actionSuccess = 'Account status updated.';
      return;
    }
    if (act === 'enrollStudent') {
      var en = enrSvc.enrollStudent(f.profileId, f.sectionId);
      if (!en.ok) { data.actionError = en.error; return; }
      data.actionSuccess = en.warning || 'Student enrolled and profile synchronized.';
      return;
    }
    if (act === 'transferStudent') {
      var tr = enrSvc.transferStudent(f.enrollmentId, f.newSectionId, f.reason);
      if (!tr.ok) { data.actionError = tr.error; return; }
      data.actionSuccess = 'Student transferred to new section.';
      return;
    }
    if (act === 'deactivateEnrollment') {
      var de = enrSvc.deactivateEnrollment(f.enrollmentId, f.targetStatus, f.reason);
      if (!de.ok) { data.actionError = de.error; return; }
      data.actionSuccess = 'Enrollment deactivated.';
      return;
    }
    if (act === 'createPlacement' || act === 'editPlacement') {
      var plGr = new GlideRecordSecure('${TABLES.PLACEMENT}');
      var isNewPl = (act === 'createPlacement');
      if (isNewPl) {
        plGr.initialize();
        if (!plGr.canCreate()) { data.actionError = 'Not authorized to create placements.'; return; }
      } else {
        if (!plGr.get(f.sys_id) || !plGr.canWrite()) { data.actionError = 'Placement not found or not authorized.'; return; }
      }
      plGr.setValue('title', String(f.title || '').trim());
      plGr.setValue('organization', String(f.organization || '').trim());
      plGr.setValue('program_required', String(f.program_required || '').trim());
      plGr.setValue('min_year_level', parseInt(f.min_year_level, 10) || 1);
      plGr.setValue('location', String(f.location || '').trim());
      var wsVal = String(f.work_setup || '').trim().toLowerCase();
      if (wsVal && wsVal !== 'onsite' && wsVal !== 'hybrid' && wsVal !== 'remote') {
        data.actionError = "Work Setup must be 'onsite', 'hybrid', 'remote', or left unspecified.";
        return;
      }
      plGr.setValue('work_setup', wsVal);
      plGr.setValue('capacity', parseInt(f.capacity, 10) || 1);
      if (f.deadline) plGr.setValue('deadline', String(f.deadline).trim());
      plGr.setValue('approval_status', String(f.approval_status || 'approved'));
      plGr.setValue('skills_required', String(f.skills_required || '').trim());
      plGr.setValue('description', String(f.description || '').trim());
      plGr.setValue('active', Boolean(f.active));
      var plSaved = isNewPl ? plGr.insert() : plGr.update();
      if (!plSaved) { data.actionError = gs.getErrorMessages().join(' ') || 'Failed to save placement.'; return; }
      data.actionSuccess = isNewPl ? 'Placement created.' : 'Placement updated.';
      return;
    }
    if (act === 'loadRequirements' || act === 'saveRequirement' || act === 'deleteRequirement') {
      var targetPlId = String(input.placementId || '').trim();
      if (!targetPlId) { data.actionError = 'Placement ID required.'; return; }
      if (act === 'saveRequirement') {
        var rDto = input.req || {};
        var rNew = new GlideRecordSecure('${TABLES.REQUIREMENT}');
        rNew.initialize();
        if (!rNew.canCreate()) { data.actionError = 'Not authorized to create requirement.'; return; }
        rNew.setValue('placement', targetPlId);
        rNew.setValue('name', String(rDto.name || '').trim());
        rNew.setValue('requirement_type', String(rDto.requirement_type || 'document'));
        rNew.setValue('mandatory', Boolean(rDto.mandatory));
        rNew.setValue('description', String(rDto.description || '').trim());
        if (!rNew.insert()) { data.actionError = 'Failed to create requirement.'; return; }
      } else if (act === 'deleteRequirement') {
        var rDel = new GlideRecordSecure('${TABLES.REQUIREMENT}');
        if (!rDel.get(input.reqId) || !rDel.canDelete()) { data.actionError = 'Requirement not found or cannot delete.'; return; }
        rDel.deleteRecord();
      }
      var rList = [];
      var rQ = new GlideRecordSecure('${TABLES.REQUIREMENT}');
      rQ.addQuery('placement', targetPlId);
      rQ.orderBy('name');
      rQ.query();
      while (rQ.next()) {
        rList.push({
          sys_id: rQ.getUniqueValue(),
          name: String(rQ.getValue('name') || ''),
          requirement_type: String(rQ.getValue('requirement_type') || ''),
          mandatory: rQ.getValue('mandatory') == '1' || rQ.getValue('mandatory') === 'true',
          description: String(rQ.getValue('description') || '')
        });
      }
      data.reqs = rList;
      return;
    }
    if (act === 'manualAssign') {
      var ma = assignSvc.manualAssignAdviser(f.appId, f.adviserId, f.reason);
      if (!ma.ok) { data.actionError = ma.error; return; }
      data.actionSuccess = 'Adviser manually assigned to ' + f.number + '.';
      data.diagnostics = loadDiagnostics();
      return;
    }
    if (act === 'reassignAdviser') {
      var ra = assignSvc.reassignAdviser(f.appId, f.adviserId, f.reason);
      if (!ra.ok) { data.actionError = ra.error; return; }
      data.actionSuccess = 'Adviser reassigned on ' + f.number + '.';
      return;
    }
    if (act === 'loadAppHistory') {
      var hs = assignSvc.getAssignmentHistory(input.appId);
      if (!hs.ok) { data.actionError = hs.error; return; }
      var hUtils = new InternMatchUtils();
      var hList = hs.data || [];
      for (var hi = 0; hi < hList.length; hi++) {
        hList[hi].action_label = hUtils.formatAssignmentAction(hList[hi].action_type);
        if (hList[hi].acted_at) hList[hi].acted_at = hUtils.formatPht(hList[hi].acted_at);
      }
      data.history = hList;
      return;
    }
  }

  // Initial Overview Load (GlideAggregate KPIs + state counts + diagnostics)
  data.kpis = [
    { label: 'Student Profiles', value: countRecords('${TABLES.PROFILE}', '') },
    { label: 'Approved Active Placements', value: countRecords('${TABLES.PLACEMENT}', 'approval_status=approved^active=true') },
    { label: 'Total Applications', value: countRecords('${TABLES.APPLICATION}', '') },
    { label: 'Confirmed Placements', value: countRecords('${TABLES.APPLICATION}', 'state=placement_confirmed^placement_outcome!=not_placed') }
  ];

  var states = [
    { state: 'draft', label: 'Draft' },
    { state: 'submitted', label: 'Submitted' },
    { state: 'under_adviser_review', label: 'Under Adviser Review' },
    { state: 'awaiting_information', label: 'Awaiting Information' },
    { state: 'approved', label: 'Approved' },
    { state: 'placement_confirmed', label: 'Placement Confirmed' },
    { state: 'not_placed', label: 'Not Placed' },
    { state: 'rejected', label: 'Rejected' },
    { state: 'withdrawn', label: 'Withdrawn' }
  ];
  var countsByState = {};
  var stGa = new GlideAggregate('${TABLES.APPLICATION}');
  stGa.addAggregate('COUNT');
  stGa.groupBy('state');
  stGa.groupBy('placement_outcome');
  stGa.query();
  while (stGa.next()) {
    var stKey = String(stGa.getValue('state') || '');
    var outKey = String(stGa.getValue('placement_outcome') || 'none');
    var stCnt = parseInt(String(stGa.getAggregate('COUNT') || '0'), 10) || 0;
    var effKey = (outKey === 'not_placed') ? 'not_placed' : stKey;
    if (effKey) countsByState[effKey] = (countsByState[effKey] || 0) + stCnt;
  }
  for (var i = 0; i < states.length; i++) {
    data.stateCounts.push({ state: states[i].state, label: states[i].label, count: countsByState[states[i].state] || 0 });
  }
  data.diagnostics = loadDiagnostics();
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
