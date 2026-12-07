import '@servicenow/sdk/global'
import { SPPage, SPWidget } from '@servicenow/sdk/core'
import { ROLES, TABLES } from '../constants'

export const imPlacementsBrowseWidget = SPWidget({
    $id: Now.ID['im_widget_placements_browse'],
    name: 'InternMatch Placements & Recommendations',
    id: 'im-placements-browse',
    category: 'custom',
    description: 'Browse approved active placements, deterministic eligibility, live AI recommendations, and apply.',
    htmlTemplate: `
<div class="im-wrap">
  <div class="im-hero-banner">
    <div class="im-hero-main">
      <div class="im-hero-copy">
        <div class="im-hero-pill">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
          <span>{{data.periodLabel}}</span>
        </div>
        <h2>Internship Opportunities</h2>
        <p>Explore your recommended and approved internship placements. Eligibility is checked deterministically before submission.</p>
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
    <div class="im-hero-stats" ng-if="data.isStudent">
      <div class="im-hero-stat">
        <div class="im-hero-stat-icon"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg></div>
        <div><div class="im-hero-stat-val im-mono">{{data.recStats ? data.recStats.total : data.recommendations.length}}</div><div class="im-hero-stat-lbl">Recommendations</div></div>
      </div>
      <div class="im-hero-stat">
        <div class="im-hero-stat-icon"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg></div>
        <div><div class="im-hero-stat-val im-mono">{{data.recStats ? data.recStats.eligible : (data.stats.eligibleCount || 0)}}</div><div class="im-hero-stat-lbl">Eligible Recommendations</div></div>
      </div>
      <div class="im-hero-stat">
        <div class="im-hero-stat-icon"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg></div>
        <div><div class="im-hero-stat-val im-mono">{{data.stats.activeAppCount || 0}}</div><div class="im-hero-stat-lbl">Active Applications</div></div>
      </div>
    </div>
  </div>

  <div class="im-alert im-alert-danger" ng-if="data.errorMsg" role="alert">{{data.errorMsg}}</div>
  <div class="im-alert im-alert-success" ng-if="c.applySuccess" role="status">
    <span class="fa fa-check-circle" aria-hidden="true"></span> {{c.applySuccess}}
  </div>
  <div class="im-alert im-alert-warning" ng-if="data.isStudent && !data.hasProfile">
    <strong>Profile Required:</strong> Please complete and save your <a href="?id=im_profile">Student Profile</a> to check eligibility and apply.
  </div>

  <!-- Recommended for you -->
  <div class="im-card" ng-if="data.isStudent">
    <div class="im-card-header">
      <div>
        <h3 class="im-card-title im-title-icon">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
          <span>Recommended for you</span>
        </h3>
        <div class="im-card-sub">Ranked internship opportunities based on your eligibility and qualifications.</div>
      </div>
      <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
        <span class="im-pill" ng-if="data.recMeta && data.recMeta.status"
              ng-class="data.recMeta.status === 'current' ? 'im-pill-success' : (data.recMeta.status === 'stale' || data.recMeta.status === 'fallback' ? 'im-pill-warning' : 'im-pill-neutral')">
          {{data.recMeta.status_label}}
        </span>
        <button type="button" class="im-btn im-btn-primary im-btn-xs" ng-if="data.isStudent && data.hasProfile"
          ng-click="c.generateMatches()" ng-disabled="c.generatingMatches">
          <span ng-if="!c.generatingMatches">Refresh Matches</span>
          <span ng-if="c.generatingMatches">Checking&hellip;</span>
        </button>
      </div>
    </div>
    <div style="padding:8px 18px; border-bottom:1px solid var(--im-border); background:#fafafa; font-size:12px; color:var(--im-text-muted); display:flex; justify-content:space-between; flex-wrap:wrap; gap:8px;" ng-if="data.recMeta && (data.recMeta.generated_at || data.recMeta.checked_at)">
      <span>
        <span ng-if="data.recMeta.generated_at">Last updated: <strong>{{data.recMeta.generated_at}}</strong></span>
        <span ng-if="data.recMeta.checked_at && data.recMeta.checked_at !== data.recMeta.generated_at"> &middot; Last checked: <strong>{{data.recMeta.checked_at}}</strong></span>
      </span>
      <span ng-if="data.recMeta.fallback_notice" class="text-warning">{{data.recMeta.fallback_notice}}</span>
    </div>
    <div class="im-card-body" style="padding:0;">
      <div class="im-alert im-alert-success" style="margin:12px 18px 0;" ng-if="c.matchSuccess" role="status">{{c.matchSuccess}}</div>
      <div class="im-alert im-alert-warning" style="margin:12px 18px 0;" ng-if="c.matchWarning" role="status">{{c.matchWarning}}</div>
      <div class="im-empty" style="border:none;" ng-if="c.loadingRecs">Loading recommendations...</div>
      <div class="im-empty" style="border:none;" ng-if="!c.loadingRecs && data.recommendations.length === 0">
        No recommendations yet. Select <strong>Refresh Matches</strong> after completing your profile.
      </div>
      <div class="im-plc-row-wrap" ng-if="!c.loadingRecs" ng-repeat="rec in data.recommendations track by rec.sys_id">
        <div class="im-list-row im-rec-row">
          <div class="im-row-left">
            <div class="im-org-badge im-mono">{{rec.rank_display}}</div>
            <div>
              <div class="im-row-title">{{rec.title}}</div>
              <div class="im-row-org" ng-if="rec.organization">{{rec.organization}}<span ng-if="rec.location"> &middot; {{rec.location}}</span><span ng-if="rec.work_setup"> &middot; {{rec.work_setup}}</span></div>
            </div>
          </div>
          <div class="im-row-mid">
            <div class="im-row-desc" ng-if="rec.reasoning">{{rec.reasoning}}</div>
            <div class="im-chip-row" ng-if="rec.matching_skills">
              <span class="im-chip">Matching Skills: {{rec.matching_skills}}</span>
            </div>
            <div class="im-gap-box" ng-if="rec.missing_requirements">
              <strong>Mandatory Eligibility:</strong> {{rec.missing_requirements}}
            </div>
            <div class="small text-muted" style="margin-top:4px;" ng-if="rec.ai_skill_gaps">
              <strong>Suggested Skill Gaps:</strong> {{rec.ai_skill_gaps}}
            </div>
          </div>
          <div class="im-row-right">
            <div class="im-score-col">
              <div class="im-score-val im-mono">{{rec.score_display}}</div>
              <div class="im-score-lbl">Suitability</div>
            </div>
            <span class="im-pill" ng-class="rec.eligible ? 'im-pill-success' : 'im-pill-danger'">
              {{rec.eligible ? 'Eligible' : 'Ineligible'}}
            </span>
            <button type="button" class="im-btn im-btn-secondary im-btn-xs" ng-if="rec.breakdown" ng-click="rec._showBreakdown = !rec._showBreakdown">
              {{rec._showBreakdown ? 'Hide Breakdown' : 'View Match Breakdown'}}
            </button>
          </div>
        </div>
        <div ng-if="rec._showBreakdown && rec.breakdown" style="margin:0 18px 14px; padding:10px 14px; border:1px solid var(--im-border); border-radius:8px; background:#fafafa; font-size:12.5px;">
          <div style="font-weight:600; margin-bottom:6px;">Weighted Suitability Breakdown <span class="text-muted" style="font-weight:400;">(Suitability is evaluated separately from mandatory eligibility)</span></div>
          <div style="display:grid; grid-template-columns:repeat(4, minmax(0,1fr)); gap:8px;">
            <div><strong>Technical Skills (40%):</strong> <span class="im-mono">{{rec.breakdown.components.skills.score}}%</span></div>
            <div><strong>Interests (25%):</strong> <span class="im-mono">{{rec.breakdown.components.interests.score}}%</span></div>
            <div><strong>Academic Fit (20%):</strong> <span class="im-mono">{{rec.breakdown.components.academic.score}}%</span></div>
            <div><strong>Location Fit (15%):</strong> <span class="im-mono">{{rec.breakdown.components.location.score}}%</span></div>
          </div>
        </div>
      </div>
    </div>
    <div class="im-pager" ng-if="data.recPagination && data.recPagination.totalPages > 1" style="display:flex; justify-content:space-between; align-items:center; padding:12px 18px; border-top:1px solid var(--im-border); background:#fafafa; flex-wrap:wrap; gap:10px;">
      <div class="small text-muted">
        Page <strong class="im-mono">{{data.recPagination.page}}</strong> of <strong class="im-mono">{{data.recPagination.totalPages}}</strong>
        (<span class="im-mono">{{data.recPagination.totalItems}}</span> recommendations &middot; <span class="im-mono">{{data.recStats.eligible}}</span> eligible)
      </div>
      <div style="display:flex; gap:8px;">
        <button type="button" class="im-btn im-btn-secondary im-btn-xs" ng-disabled="!data.recPagination.hasPrev || c.loadingRecs" ng-click="c.goToRecPage(data.recPagination.page - 1)">Previous</button>
        <button type="button" class="im-btn im-btn-secondary im-btn-xs" ng-disabled="!data.recPagination.hasNext || c.loadingRecs" ng-click="c.goToRecPage(data.recPagination.page + 1)">Next</button>
      </div>
    </div>
  </div>

  <!-- Approved Internship Placements -->
  <div class="im-card">
    <div class="im-card-header">
      <div>
        <h3 class="im-card-title im-title-icon">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>
          <span>Approved Internship Placements</span>
        </h3>
        <div class="im-card-sub">Browse active opportunities approved by the institution.</div>
      </div>
      <span class="im-pill im-pill-neutral im-mono">{{data.pagination ? data.pagination.totalItems : data.placements.length}} matching</span>
    </div>
    <div class="im-toolbar">
      <div class="im-search-wrap">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
        <input type="text" class="im-search-bare" ng-model="c.searchText" ng-change="c.onSearchChange()" placeholder="Search by organization, title, or skill..." />
      </div>
      <label class="im-filter-check" ng-if="data.isStudent && data.hasProfile">
        <input type="checkbox" ng-model="c.eligibleOnly" ng-change="c.onFilterChange()" /> Eligible only
      </label>
    </div>
    <div class="im-card-body" style="padding:0;">
      <div class="im-empty" style="border:none;" ng-if="c.loadingList">Loading internship placements...</div>
      <div class="im-empty" style="border:none;" ng-if="!c.loadingList && data.placements.length === 0">
        No approved and active internship placements match your current filters.
      </div>
      <div class="im-plc-row-wrap" ng-if="!c.loadingList" ng-repeat="p in data.placements track by p.sys_id">
        <div class="im-list-row im-plc-row">
          <div class="im-row-left">
            <div class="im-org-badge">{{::(p.organization || 'IM').substring(0,2).toUpperCase()}}</div>
            <div>
              <div class="im-row-title">{{::p.title}}</div>
              <div class="im-row-org">{{::p.organization}} &middot; {{::p.location || 'Unspecified'}}<span ng-if="p.work_setup_display"> &middot; {{::p.work_setup_display}}</span></div>
              <div class="im-chip-row">
                <span class="im-chip">{{::p.skills_required}}</span>
              </div>
            </div>
          </div>
          <div class="im-plc-cols">
            <div><span class="im-meta-lbl">Program &amp; Year</span><br /><strong>{{::p.program_required || 'Any'}}</strong> &middot; Yr {{::p.min_year_level}}+</div>
            <div><span class="im-meta-lbl">Deadline</span><br /><strong class="im-mono">{{::p.deadline}}</strong></div>
            <div><span class="im-meta-lbl">Slots</span><br /><strong class="im-mono">{{p.remaining_capacity}} / {{::p.capacity}}</strong></div>
          </div>
          <div class="im-row-right">
            <span class="im-pill" ng-if="data.hasProfile" ng-class="p.eligible ? 'im-pill-success' : 'im-pill-danger'">
              {{p.eligible ? 'Eligible' : 'Ineligible'}}
            </span>
            <div ng-if="data.isStudent && data.hasProfile">
              <button type="button" class="im-btn im-btn-primary im-btn-sm"
                      ng-if="!p.active_app_number"
                      ng-disabled="!p.eligible || c.applyingId === p.sys_id"
                      ng-click="c.apply(p)">
                <span>{{c.applyingId === p.sys_id ? 'Submitting...' : 'Apply for Internship'}}</span>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
              </button>
              <span class="im-pill im-pill-primary im-mono" ng-if="p.active_app_number">
                {{p.active_app_number}} ({{p.active_app_state}})
              </span>
            </div>
          </div>
        </div>
        <div class="im-gap-box" style="margin:0 18px 14px;" ng-if="p.missing && p.missing.length > 0">
          <strong>Unmet Requirements:</strong> {{p.missing.join(' ')}}
        </div>
      </div>
    </div>
    <div class="im-pager" ng-if="data.pagination && data.pagination.totalPages > 1" style="display:flex; justify-content:space-between; align-items:center; padding:12px 18px; border-top:1px solid var(--im-border); background:#fafafa; flex-wrap:wrap; gap:10px;">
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
    customCss: `
.im-title-icon { display: inline-flex; align-items: center; gap: 8px; }
.im-title-icon svg { color: var(--im-primary); flex-shrink: 0; }
.im-card-sub { font-size: 12.5px; color: var(--im-text-muted); margin-top: 2px; }
.im-kpi-strip {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
  margin-bottom: 18px;
}
@media (max-width: 767px) { .im-kpi-strip { grid-template-columns: 1fr; } }
.im-kpi-mini {
  background: var(--im-surface);
  border: 1px solid var(--im-border);
  border-radius: var(--im-radius);
  padding: 14px 18px;
  display: flex;
  align-items: center;
  gap: 14px;
}
.im-kpi-mini-icon {
  width: 38px;
  height: 38px;
  border-radius: 9px;
  background: var(--im-primary-soft);
  color: var(--im-primary);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.im-kpi-mini-val { font-size: 20px; font-weight: 700; color: var(--im-text); line-height: 1.2; }
.im-kpi-mini-lbl { font-size: 12.5px; color: var(--im-text-muted); }
.im-toolbar {
  padding: 12px 18px;
  border-bottom: 1px solid var(--im-border);
  background: #fafafa;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  flex-wrap: wrap;
}
.im-search-wrap {
  flex: 1;
  min-width: 220px;
  display: flex;
  align-items: center;
  gap: 8px;
  background: var(--im-surface);
  border: 1px solid var(--im-border-strong);
  border-radius: 8px;
  padding: 6px 12px;
  color: var(--im-text-muted);
}
.im-search-bare {
  border: none;
  outline: none;
  width: 100%;
  font-size: 13.5px;
  color: var(--im-text);
  background: transparent;
}
.im-filter-check { margin: 0; font-size: 13px; font-weight: 500; display: inline-flex; align-items: center; gap: 6px; cursor: pointer; }
.im-list-row {
  display: grid;
  grid-template-columns: minmax(220px, 1.4fr) minmax(200px, 1.5fr) auto;
  align-items: center;
  gap: 16px;
  padding: 16px 18px;
  border-bottom: 1px solid var(--im-border);
  transition: var(--im-transition);
}
.im-plc-row-wrap { border-bottom: 1px solid var(--im-border); }
.im-plc-row-wrap .im-plc-row { border-bottom: none; }
.im-plc-row-wrap:last-child, .im-rec-row:last-child { border-bottom: none; }
.im-list-row:hover { background: #f8fafc; }
@media (max-width: 900px) { .im-list-row { grid-template-columns: 1fr; align-items: start; } }
.im-row-left { display: flex; align-items: flex-start; gap: 12px; }
.im-org-badge {
  width: 38px;
  height: 38px;
  border-radius: 9px;
  background: var(--im-surface-subtle);
  border: 1px solid var(--im-border);
  color: var(--im-primary);
  font-weight: 700;
  font-size: 13px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.im-row-title { font-weight: 600; font-size: 14.5px; color: var(--im-text); }
.im-row-org { font-size: 12.5px; color: var(--im-text-muted); margin-top: 2px; }
.im-row-desc { font-size: 13px; color: var(--im-text-muted); line-height: 1.45; }
.im-gap-box {
  background: var(--im-danger-soft);
  border: 1px solid #fecaca;
  color: #991b1b;
  border-radius: 8px;
  padding: 8px 12px;
  font-size: 12.5px;
}
.im-plc-cols { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; font-size: 12.5px; }
@media (max-width: 600px) { .im-plc-cols { grid-template-columns: 1fr; } }
.im-meta-lbl { font-size: 10.5px; text-transform: uppercase; letter-spacing: 0.04em; color: var(--im-text-muted); font-weight: 600; }
.im-row-right { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; justify-content: flex-end; }
.im-score-col { text-align: right; margin-right: 4px; }
.im-score-val { font-size: 16px; font-weight: 700; color: var(--im-primary); }
.im-score-lbl { font-size: 10.5px; color: var(--im-text-muted); }
.im-chip-row { display: flex; flex-wrap: wrap; gap: 5px; margin-top: 6px; }
.im-chip { font-size: 11px; padding: 2px 8px; border-radius: 5px; background: var(--im-surface-subtle); border: 1px solid var(--im-border); color: var(--im-text-muted); }`,
    clientScript: `api.controller = function($timeout) {
  var c = this;
  c.searchText = (c.data && c.data.searchText) || '';
  c.eligibleOnly = Boolean(c.data && c.data.eligibleOnly);
  c.applyingId = '';
  c.applySuccess = '';
  c.generatingMatches = false;
  c.matchSuccess = '';
  c.loadingList = false;
  var searchTimer = null;
  var listSeq = 0;

  c.fetchPlacements = function(targetPage) {
    var reqId = ++listSeq;
    c.loadingList = true;
    c.data.errorMsg = '';
    c.server.get({
      action: 'loadPlacements',
      page: targetPage || 1,
      pageSize: 10,
      searchText: c.searchText || '',
      eligibleOnly: Boolean(c.eligibleOnly)
    }).then(function(resp) {
      if (reqId !== listSeq) return;
      c.loadingList = false;
      if (resp && resp.data) {
        c.data.placements = resp.data.placements || [];
        c.data.pagination = resp.data.pagination;
        c.data.stats = resp.data.stats || c.data.stats;
        c.data.errorMsg = resp.data.errorMsg || '';
      }
    }, function() {
      if (reqId !== listSeq) return;
      c.loadingList = false;
      c.data.errorMsg = 'Unable to load placements right now. Please try again.';
    });
  };

  c.onSearchChange = function() {
    if (searchTimer) $timeout.cancel(searchTimer);
    searchTimer = $timeout(function() {
      c.fetchPlacements(1);
    }, 300);
  };

  c.onFilterChange = function() {
    c.fetchPlacements(1);
  };

  c.goToPage = function(p) {
    if (!c.data.pagination || p < 1 || p > c.data.pagination.totalPages) return;
    c.fetchPlacements(p);
  };

  c.loadingRecs = false;
  c.matchWarning = '';

  c.goToRecPage = function(p) {
    if (!c.data.recPagination || p < 1 || p > c.data.recPagination.totalPages || c.loadingRecs) return;
    c.loadingRecs = true;
    c.server.get({ action: 'loadRecommendationsPage', recPage: p }).then(function(resp) {
      c.loadingRecs = false;
      var d = resp && resp.data;
      if (!d) return;
      c.data.recommendations = d.recommendations || [];
      c.data.recPagination = d.recPagination || c.data.recPagination;
      if (d.recStats) c.data.recStats = d.recStats;
      if (d.recMeta) c.data.recMeta = d.recMeta;
    }, function() {
      c.loadingRecs = false;
    });
  };

  c.generateMatches = function() {
    if (c.generatingMatches) return;
    c.generatingMatches = true;
    c.matchSuccess = '';
    c.matchWarning = '';
    c.data.errorMsg = '';
    c.server.get({ action: 'generateMatches' }).then(function(resp) {
      c.generatingMatches = false;
      var d = resp && resp.data;
      if (!d) return;
      if (d.errorMsg) {
        c.data.errorMsg = d.errorMsg;
        return;
      }
      c.data.recommendations = d.recommendations || [];
      if (d.recPagination) c.data.recPagination = d.recPagination;
      if (d.recStats) c.data.recStats = d.recStats;
      if (d.recMeta) c.data.recMeta = d.recMeta;
      c.matchSuccess = d.matchSuccess || 'Recommendations updated.';
      c.matchWarning = d.matchWarning || '';
    }, function() {
      c.generatingMatches = false;
      c.data.errorMsg = 'Network error while generating recommendations. Please try again.';
    });
  };

  c.apply = function(placement) {
    if (!placement || !placement.sys_id || c.applyingId) return;
    c.applySuccess = '';
    c.data.errorMsg = '';
    c.applyingId = placement.sys_id;

    c.server.get({
      action: 'apply',
      placementId: placement.sys_id
    }).then(function(resp) {
      c.applyingId = '';
      var d = resp && resp.data;
      if (!d) return;
      if (d.errorMsg) {
        c.data.errorMsg = d.errorMsg;
      } else if (d.createdAppNumber) {
        placement.active_app_number = d.createdAppNumber;
        placement.active_app_state = d.createdAppState || 'Submitted';
        if (c.data.stats) {
          c.data.stats.activeAppCount = (c.data.stats.activeAppCount || 0) + 1;
        }
        c.applySuccess = 'Application ' + d.createdAppNumber + ' submitted for ' + placement.title + (d.createdAppRouting ? ' (' + d.createdAppRouting + ')' : '.');
      }
    }, function() {
      c.applyingId = '';
      c.data.errorMsg = 'Network error while submitting application. Please try again.';
    });
  };
};`,
    serverScript: `(function() {
  var uid = gs.getUserID();
  function hasExplicitRole(userId, roleName) {
    var rGr = new GlideRecord('sys_user_has_role');
    rGr.addQuery('user', userId);
    rGr.addQuery('role.name', roleName);
    rGr.addQuery('state', 'active');
    rGr.setLimit(1);
    rGr.query();
    return rGr.hasNext();
  }
  var isAdmin = gs.hasRole('${ROLES.ADMIN}') || gs.hasRole('admin');
  var isAdviser = gs.hasRole('${ROLES.ADVISER}');
  var isStudent = hasExplicitRole(uid, '${ROLES.STUDENT}');
  data.isStudent = isStudent;
  data.hasProfile = false;
  data.placements = [];
  data.recommendations = [];
  data.recPagination = { page: 1, pageSize: 5, totalItems: 0, totalPages: 1, hasPrev: false, hasNext: false };
  data.recStats = { total: 0, eligible: 0 };
  data.recMeta = { status: '', status_label: '', source: '', source_label: '', generated_at: '' };
  data.matchSuccess = '';
  data.matchWarning = '';
  data.errorMsg = '';
  data.createdAppNumber = '';
  data.createdAppState = '';
  data.createdAppRouting = '';
  data.periodLabel = 'Academic Period';
  try {
    var acadSvc = new InternMatchAcademicService();
    var curPeriod = acadSvc.getCurrentPeriod();
    if (curPeriod && curPeriod.ok && curPeriod.data) {
      data.periodLabel = String(curPeriod.data.name || curPeriod.data.academic_year || 'Academic Period');
    }
  } catch (e) {}
  data.stats = { eligibleCount: 0, activeAppCount: 0, totalApproved: 0 };

  if (!isStudent && !isAdviser && !isAdmin) {
    data.errorMsg = 'Access denied.';
    return;
  }

  var utils = new InternMatchUtils();
  var eligSvc = new InternMatchEligibilityService();
  var stateGuard = new InternMatchStateGuard();

  var prof = utils.getProfileForUser(uid);
  var profileId = prof ? prof.sys_id : '';
  data.hasProfile = Boolean(profileId);

  function loadRecommendationsForProfile(targetProfileId, reqRecPage) {
    var REC_PAGE_SIZE = 5;
    var pageNum = parseInt(String(reqRecPage || '1'), 10);
    if (isNaN(pageNum) || pageNum < 1) pageNum = 1;
    var recRows = [];
    var recPids = [];
    var seenPlc = {};
    if (!targetProfileId) {
      data.recommendations = [];
      data.recPagination = { page: 1, pageSize: REC_PAGE_SIZE, totalItems: 0, totalPages: 1, hasPrev: false, hasNext: false };
      data.recStats = { total: 0, eligible: 0 };
      return;
    }

    var profMetaGr = new GlideRecordSecure('${TABLES.PROFILE}');
    var latestBatchId = '';
    if (profMetaGr.get(targetProfileId)) {
      latestBatchId = String(profMetaGr.getValue('latest_match_batch_id') || '');
      var mStat = String(profMetaGr.getValue('latest_match_status') || '');
      var mSrc = String(profMetaGr.getValue('latest_match_source') || '');
      var statLabels = { current: 'Up to date', stale: 'Updates available', fallback: 'Standard matching mode', pending: 'Updating', failed: 'Needs refresh' };
      data.recMeta = {
        status: mStat || (latestBatchId ? 'current' : ''),
        status_label: statLabels[mStat] || (latestBatchId ? 'Up to date' : ''),
        source: mSrc,
        fallback_notice: mStat === 'fallback' ? 'AI enrichment was temporarily unavailable; standard weighted matching is shown.' : '',
        generated_at: String(profMetaGr.getDisplayValue('latest_match_generated_at') || ''),
        checked_at: String(profMetaGr.getDisplayValue('latest_match_checked_at') || '')
      };
    }

    var recGr = new GlideRecordSecure('${TABLES.RECOMMENDATION}');
    recGr.addQuery('student', targetProfileId);
    recGr.addQuery('status', 'generated');
    if (latestBatchId) {
      recGr.addQuery('generation_batch_id', latestBatchId);
    }
    recGr.orderByDesc('generated_at');
    recGr.orderByDesc('sys_created_on');
    recGr.orderByDesc('sys_id');
    recGr.setLimit(120);
    recGr.query();

    var latestBatchMs = null;
    var BATCH_WINDOW_MS = 5000;
    var provLabels = { hybrid_gemini: 'Hybrid AI', deterministic_standard: 'Standard Weighted', deterministic_fallback: 'Deterministic Fallback' };
    while (recGr.next()) {
      var genVal = String(recGr.getValue('generated_at') || recGr.getValue('sys_created_on') || '');
      if (!latestBatchId && genVal) {
        var rowGdt = new GlideDateTime();
        rowGdt.setValue(genVal);
        var rowMs = rowGdt.getNumericValue();
        if (latestBatchMs === null) {
          latestBatchMs = rowMs;
        } else if (latestBatchMs - rowMs > BATCH_WINDOW_MS) {
          break;
        }
      }
      var recPid = String(recGr.getValue('placement') || '');
      if (!recPid || seenPlc[recPid]) continue;
      seenPlc[recPid] = true;
      recPids.push(recPid);
      var rawScore = String(recGr.getValue('score') || '0');
      var numericScore = parseFloat(rawScore);
      var formattedScore = isNaN(numericScore) ? rawScore + '%' : Math.round(numericScore) + '%';
      var prov = String(recGr.getValue('provenance') || 'hybrid_gemini');
      var bdObj = null;
      var bdSummary = '';
      var aiSkillGaps = '';
      try {
        bdObj = JSON.parse(String(recGr.getValue('breakdown_json') || 'null'));
        if (bdObj && bdObj.components) {
          bdSummary = 'S:' + bdObj.components.skills.score + ' I:' + bdObj.components.interests.score + ' A:' + bdObj.components.academic.score + ' L:' + bdObj.components.location.score;
        }
        if (bdObj && bdObj.ai_skill_gaps) aiSkillGaps = String(bdObj.ai_skill_gaps);
      } catch (_eBd) {}
      recRows.push({
        sys_id: recGr.getUniqueValue(),
        placement_id: recPid,
        title: String(recGr.getDisplayValue('placement') || 'Placement'),
        organization: '',
        location: '',
        work_setup: '',
        deadline: '',
        score: rawScore,
        score_num: isNaN(numericScore) ? 0 : numericScore,
        score_display: formattedScore,
        reasoning: String(recGr.getValue('reasoning') || ''),
        matching_skills: String(recGr.getValue('matching_skills') || ''),
        missing_requirements: String(recGr.getValue('missing_requirements') || ''),
        ai_skill_gaps: aiSkillGaps,
        provenance: prov,
        provenance_label: provLabels[prov] || prov,
        breakdown: bdObj,
        breakdown_summary: bdSummary,
        generated_at: genVal,
        eligible: recGr.getValue('eligible') == '1' || recGr.getValue('eligible') === 'true'
      });
    }

    if (recPids.length > 0) {
      var todayUtcRec = String(new GlideDateTime().getValue() || '').substring(0, 10);
      var activeMetaByPid = {};
      var rPlcGr = new GlideRecordSecure('${TABLES.PLACEMENT}');
      rPlcGr.addQuery('sys_id', 'IN', recPids.join(','));
      rPlcGr.addQuery('approval_status', 'approved');
      rPlcGr.addQuery('active', true);
      if (todayUtcRec) rPlcGr.addQuery('deadline', '>=', todayUtcRec);
      rPlcGr.query();
      while (rPlcGr.next()) {
        activeMetaByPid[rPlcGr.getUniqueValue()] = {
          organization: String(rPlcGr.getValue('organization') || ''),
          location: String(rPlcGr.getValue('location') || ''),
          work_setup: String(rPlcGr.getDisplayValue('work_setup') || ''),
          deadline: String(rPlcGr.getValue('deadline') || '')
        };
      }
      var liveRows = [];
      for (var ri = 0; ri < recRows.length; ri++) {
        var pidKey = recRows[ri].placement_id;
        if (!activeMetaByPid.hasOwnProperty(pidKey)) continue;
        recRows[ri].organization = activeMetaByPid[pidKey].organization;
        recRows[ri].location = activeMetaByPid[pidKey].location;
        recRows[ri].work_setup = activeMetaByPid[pidKey].work_setup;
        recRows[ri].deadline = activeMetaByPid[pidKey].deadline;
        liveRows.push(recRows[ri]);
      }
      recRows = liveRows;
    }

    // Stable deterministic sort: eligible DESC, score DESC, deadline ASC, placement_id ASC
    recRows.sort(function (a, b) {
      if (a.eligible !== b.eligible) return a.eligible ? -1 : 1;
      if (b.score_num !== a.score_num) return b.score_num - a.score_num;
      if (a.deadline !== b.deadline) return a.deadline < b.deadline ? -1 : 1;
      return a.placement_id < b.placement_id ? -1 : 1;
    });

    var eligTotal = 0;
    for (var ec = 0; ec < recRows.length; ec++) {
      if (recRows[ec].eligible) eligTotal++;
    }

    var totalRecs = recRows.length;
    var totalRecPages = totalRecs > 0 ? Math.ceil(totalRecs / REC_PAGE_SIZE) : 1;
    if (pageNum > totalRecPages) pageNum = totalRecPages;
    var startIdx = (pageNum - 1) * REC_PAGE_SIZE;
    var pageSlice = recRows.slice(startIdx, startIdx + REC_PAGE_SIZE);
    for (var si = 0; si < pageSlice.length; si++) {
      var rankNum = startIdx + si + 1;
      pageSlice[si].rank_display = rankNum < 10 ? '0' + rankNum : String(rankNum);
    }

    data.recStats = { total: totalRecs, eligible: eligTotal };
    data.recPagination = {
      page: pageNum,
      pageSize: REC_PAGE_SIZE,
      totalItems: totalRecs,
      totalPages: totalRecPages,
      hasPrev: pageNum > 1,
      hasNext: pageNum < totalRecPages
    };
    data.recommendations = pageSlice;
  }

  if (input && input.action === 'loadRecommendationsPage') {
    if (isStudent && profileId) {
      loadRecommendationsForProfile(profileId, input.recPage || 1);
    }
    return;
  }

  if (input && input.action === 'generateMatches') {
    if (!isStudent) {
      data.errorMsg = 'Only students can generate AI internship matches.';
      return;
    }
    if (!profileId) {
      data.errorMsg = 'Please save your student profile before generating matches.';
      return;
    }
    var matchSvc = new InternMatchMatchingService();
    var matchRes = matchSvc.generateRecommendations(profileId, { forceRefresh: false });
    if (!matchRes.success) {
      data.errorMsg = String(matchRes.error || 'AI matching failed.') + (matchRes.failed ? ' (' + matchRes.failed + ' placement(s) skipped.)' : '');
      return;
    }
    loadRecommendationsForProfile(profileId, 1);
    if (matchRes.unchanged) {
      data.matchSuccess = 'Your recommendations are already up to date (no changes detected).';
    } else if (matchRes.fallback) {
      data.matchSuccess = 'Updated ' + matchRes.generated + ' recommendation(s) using standard weighted matching.';
      data.matchWarning = 'AI enrichment was temporarily unavailable; standard weighted matching was applied.';
    } else if (matchRes.usedCache) {
      data.matchSuccess = 'Refreshed ' + matchRes.generated + ' recommendation(s).';
    } else {
      data.matchSuccess = 'Updated ' + matchRes.generated + ' internship recommendation(s).';
    }
    return;
  }

  // Targeted apply mutation (authoritative student-only check + checkEligibility + GlideRecordSecure)
  if (input && input.action === 'apply' && input.placementId) {
    if (!isStudent) {
      data.errorMsg = 'Only students can submit internship applications.';
    } else if (!profileId) {
      data.errorMsg = 'Please save your student profile before applying.';
    } else {
      var resAttGr = new GlideRecord('sys_attachment');
      resAttGr.addQuery('table_name', '${TABLES.PROFILE}');
      resAttGr.addQuery('table_sys_id', profileId);
      resAttGr.setLimit(1);
      resAttGr.query();
      if (!resAttGr.hasNext()) {
        data.errorMsg = 'A résumé PDF must be attached to your Student Profile before submitting an internship application. Please upload your résumé on the Profile page and try again.';
        return;
      }
      var targetPid = String(input.placementId || '').trim();
      var check = eligSvc.checkEligibility(profileId, targetPid);
      if (!check.eligible) {
        data.errorMsg = 'Application blocked: ' + (check.missingRequirements || []).join(' ');
      } else {
        var appGr = new GlideRecordSecure('${TABLES.APPLICATION}');
        appGr.initialize();
        if (!appGr.canCreate()) {
          data.errorMsg = 'You are not authorized to create an application.';
        } else {
          appGr.setValue('student', profileId);
          appGr.setValue('placement', targetPid);
          appGr.setValue('state', 'submitted');
          var newId = appGr.insert();
          if (!newId) {
            data.errorMsg = 'Application submission failed (duplicate active application or server validation error).';
          } else {
            var readBack = new GlideRecordSecure('${TABLES.APPLICATION}');
            if (readBack.get(newId)) {
              data.createdAppNumber = String(readBack.getValue('number') || newId);
              data.createdAppState = String(readBack.getDisplayValue('state') || 'Submitted');
              var advName = String(readBack.getDisplayValue('adviser') || '');
              var aMode = String(readBack.getValue('assignment_mode') || '');
              if (advName) {
                data.createdAppRouting = 'Assigned Adviser: ' + advName;
              } else if (aMode === 'manual_fallback') {
                data.createdAppRouting = 'Queued for Admin Manual Adviser Assignment';
              }
            }
          }
        }
      }
    }
    return;
  }

  // Validate pagination, search, and filter inputs server-side
  var reqPage = parseInt(String((input && input.page) || '1'), 10);
  if (isNaN(reqPage) || reqPage < 1) reqPage = 1;
  var pageSize = parseInt(String((input && input.pageSize) || '10'), 10);
  if (isNaN(pageSize) || pageSize < 1) pageSize = 10;
  if (pageSize > 25) pageSize = 25;
  var searchText = String((input && input.searchText) || '').trim().substring(0, 100);
  var eligibleOnly = Boolean(input && (input.eligibleOnly === true || input.eligibleOnly === 'true'));
  var isListOnly = Boolean(input && input.action === 'loadPlacements');

  data.searchText = searchText;
  data.eligibleOnly = eligibleOnly;

  // Map active applications for current student (bounded to student's own applications)
  var activeAppsByPlacement = {};
  var activeAppCount = 0;
  if (profileId) {
    var existingApp = new GlideRecordSecure('${TABLES.APPLICATION}');
    existingApp.addQuery('student', profileId);
    existingApp.addQuery('state', 'IN', 'draft,submitted,under_adviser_review,awaiting_information,approved,placement_confirmed');
    existingApp.query();
    while (existingApp.next()) {
      var st = String(existingApp.getValue('state') || '');
      var out = String(existingApp.getValue('placement_outcome') || 'none');
      if (stateGuard.isActiveApplication(st, out)) {
        activeAppCount++;
        activeAppsByPlacement[String(existingApp.getValue('placement') || '')] = {
          number: String(existingApp.getValue('number') || ''),
          state: String(existingApp.getDisplayValue('state') || st)
        };
      }
    }
  }
  data.stats.activeAppCount = activeAppCount;

  function applyPlacementSearch(gr) {
    gr.addQuery('approval_status', 'approved');
    gr.addQuery('active', true);
    if (searchText) {
      var qCond = gr.addQuery('title', 'CONTAINS', searchText);
      qCond.addOrCondition('organization', 'CONTAINS', searchText);
      qCond.addOrCondition('skills_required', 'CONTAINS', searchText);
    }
  }

  function toPlacementSummary(gr, elig, activeApp) {
    return {
      sys_id: gr.getUniqueValue(),
      title: String(gr.getValue('title') || ''),
      organization: String(gr.getValue('organization') || ''),
      skills_required: String(gr.getValue('skills_required') || ''),
      program_required: String(gr.getValue('program_required') || ''),
      min_year_level: String(gr.getValue('min_year_level') || '1'),
      location: String(gr.getValue('location') || ''),
      work_setup: String(gr.getValue('work_setup') || ''),
      work_setup_display: String(gr.getDisplayValue('work_setup') || ''),
      deadline: String(gr.getDisplayValue('deadline') || ''),
      capacity: String(gr.getValue('capacity') || '1'),
      remaining_capacity: elig.remainingCapacity,
      eligible: elig.eligible,
      missing: elig.missingRequirements || [],
      active_app_number: activeApp ? activeApp.number : '',
      active_app_state: activeApp ? activeApp.state : ''
    };
  }

  // Exact authorized total matching approved active placements via GlideAggregate (no silent truncation)
  var totGa = new GlideAggregate('${TABLES.PLACEMENT}');
  applyPlacementSearch(totGa);
  totGa.addAggregate('COUNT');
  totGa.query();
  var totalApproved = totGa.next() ? (parseInt(String(totGa.getAggregate('COUNT') || '0'), 10) || 0) : 0;
  data.stats.totalApproved = totalApproved;

  var CHUNK = 100;
  var eligibleCount = 0;
  if (!eligibleOnly) {
    // Normal browsing: exact count + single chooseWindow page fetch + batch eligibility on current page only
    var totalItems = totalApproved;
    var totalPages = totalItems > 0 ? Math.ceil(totalItems / pageSize) : 1;
    if (reqPage > totalPages) reqPage = totalPages;
    var startRow = (reqPage - 1) * pageSize;

    data.pagination = {
      page: reqPage,
      pageSize: pageSize,
      totalItems: totalItems,
      totalPages: totalPages,
      hasPrev: reqPage > 1,
      hasNext: reqPage < totalPages
    };

    if (totalItems > 0) {
      var pageGr = new GlideRecordSecure('${TABLES.PLACEMENT}');
      applyPlacementSearch(pageGr);
      pageGr.orderBy('deadline');
      pageGr.orderBy('sys_id');
      pageGr.chooseWindow(startRow, startRow + pageSize);
      pageGr.query();

      var pageRaw = [];
      var pagePids = [];
      while (pageGr.next()) {
        var ppid = pageGr.getUniqueValue();
        pagePids.push(ppid);
        pageRaw.push({
          sys_id: ppid,
          title: String(pageGr.getValue('title') || ''),
          organization: String(pageGr.getValue('organization') || ''),
          skills_required: String(pageGr.getValue('skills_required') || ''),
          program_required: String(pageGr.getValue('program_required') || ''),
          min_year_level: String(pageGr.getValue('min_year_level') || '1'),
          location: String(pageGr.getValue('location') || ''),
          work_setup: String(pageGr.getValue('work_setup') || ''),
          work_setup_display: String(pageGr.getDisplayValue('work_setup') || ''),
          deadline: String(pageGr.getDisplayValue('deadline') || ''),
          capacity: String(pageGr.getValue('capacity') || '1')
        });
      }

      var pageEligMap = (profileId && pagePids.length > 0) ? eligSvc.checkEligibilityBatch(profileId, pagePids) : {};
      for (var pi = 0; pi < pageRaw.length; pi++) {
        var r = pageRaw[pi];
        var pe = profileId
          ? (pageEligMap[r.sys_id] || { eligible: false, missingRequirements: [], remainingCapacity: 0 })
          : { eligible: false, missingRequirements: [], remainingCapacity: parseInt(r.capacity || '0', 10) || 0 };
        var actApp = activeAppsByPlacement[r.sys_id];
        data.placements.push({
          sys_id: r.sys_id,
          title: r.title,
          organization: r.organization,
          skills_required: r.skills_required,
          program_required: r.program_required,
          min_year_level: r.min_year_level,
          location: r.location,
          work_setup: r.work_setup,
          work_setup_display: r.work_setup_display,
          deadline: r.deadline,
          capacity: r.capacity,
          remaining_capacity: pe.remainingCapacity,
          eligible: pe.eligible,
          missing: pe.missingRequirements || [],
          active_app_number: actApp ? actApp.number : '',
          active_app_state: actApp ? actApp.state : ''
        });
      }
    }

    // Compute accurate total eligibleCount across full matching catalog in bounded 100-record chunks (no 500-cap truncation)
    if (profileId && totalApproved > 0) {
      var offset = 0;
      while (offset < totalApproved) {
        var cGr = new GlideRecordSecure('${TABLES.PLACEMENT}');
        applyPlacementSearch(cGr);
        cGr.orderBy('deadline');
        cGr.orderBy('sys_id');
        cGr.chooseWindow(offset, offset + CHUNK);
        cGr.query();
        var chunkPids = [];
        while (cGr.next()) {
          chunkPids.push(cGr.getUniqueValue());
        }
        if (chunkPids.length === 0) break;
        var cElig = eligSvc.checkEligibilityBatch(profileId, chunkPids);
        for (var ci = 0; ci < chunkPids.length; ci++) {
          var ce = cElig[chunkPids[ci]];
          if (ce && ce.eligible) eligibleCount++;
        }
        offset += chunkPids.length;
        if (chunkPids.length < CHUNK) break;
      }
    }
    data.stats.eligibleCount = eligibleCount;
  } else {
    // Eligible-only browsing: stream matching catalog in bounded 100-record chunks (no 500-cap, no full-catalog DTO accumulation)
    var eligibleIds = [];
    if (profileId && totalApproved > 0) {
      var eOffset = 0;
      while (eOffset < totalApproved) {
        var ecGr = new GlideRecordSecure('${TABLES.PLACEMENT}');
        applyPlacementSearch(ecGr);
        ecGr.orderBy('deadline');
        ecGr.orderBy('sys_id');
        ecGr.chooseWindow(eOffset, eOffset + CHUNK);
        ecGr.query();
        var eChunkPids = [];
        while (ecGr.next()) {
          eChunkPids.push(ecGr.getUniqueValue());
        }
        if (eChunkPids.length === 0) break;
        var eChunkMap = eligSvc.checkEligibilityBatch(profileId, eChunkPids);
        for (var ei = 0; ei < eChunkPids.length; ei++) {
          var eid = eChunkPids[ei];
          if (eChunkMap[eid] && eChunkMap[eid].eligible) {
            eligibleIds.push(eid);
          }
        }
        eOffset += eChunkPids.length;
        if (eChunkPids.length < CHUNK) break;
      }
    }

    eligibleCount = eligibleIds.length;
    data.stats.eligibleCount = eligibleCount;

    var eTotalItems = eligibleCount;
    var eTotalPages = eTotalItems > 0 ? Math.ceil(eTotalItems / pageSize) : 1;
    if (reqPage > eTotalPages) reqPage = eTotalPages;
    var eStart = (reqPage - 1) * pageSize;
    var sliceIds = eligibleIds.slice(eStart, eStart + pageSize);

    data.pagination = {
      page: reqPage,
      pageSize: pageSize,
      totalItems: eTotalItems,
      totalPages: eTotalPages,
      hasPrev: reqPage > 1,
      hasNext: reqPage < eTotalPages
    };

    if (sliceIds.length > 0) {
      var sliceElig = eligSvc.checkEligibilityBatch(profileId, sliceIds);
      var sliceById = {};
      var sGr = new GlideRecordSecure('${TABLES.PLACEMENT}');
      sGr.addQuery('sys_id', 'IN', sliceIds.join(','));
      sGr.query();
      while (sGr.next()) {
        var sid = sGr.getUniqueValue();
        sliceById[sid] = toPlacementSummary(sGr, sliceElig[sid] || { eligible: true, missingRequirements: [], remainingCapacity: 0 }, activeAppsByPlacement[sid]);
      }
      // Preserve exact deterministic (deadline ASC, sys_id ASC) order from eligibleIds
      for (var si = 0; si < sliceIds.length; si++) {
        if (sliceById[sliceIds[si]]) {
          data.placements.push(sliceById[sliceIds[si]]);
        }
      }
    }
  }

  if (isListOnly) return;

  if (profileId && !isListOnly) {
    loadRecommendationsForProfile(profileId);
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
