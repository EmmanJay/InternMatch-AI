import '@servicenow/sdk/global'
import { SPHeaderFooter, SPTheme, ServicePortal } from '@servicenow/sdk/core'
import { ROLES } from '../constants'
import { imHomePage } from './home-widget.now'
import { imLoginPage } from './login-page.now'

export const imPortalHeader = SPHeaderFooter({
    $id: Now.ID['im_portal_header'],
    name: 'InternMatch AI Header',
    id: 'im-portal-header',
    static: true,
    htmlTemplate: `
<nav class="im-navbar" role="navigation" aria-label="Main Navigation">
  <div class="container im-navbar-inner">
    <div class="im-nav-left">
      <a class="im-brand" href="?id=im_home">
        <span class="im-brand-mark" aria-hidden="true">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>
          </svg>
        </span>
        <span class="im-brand-text">InternMatch</span>
        <span class="im-brand-tag">AI</span>
      </a>
      <div class="im-nav-links" ng-if="data.loggedIn" ng-class="{'open': c.menuOpen}">
        <a href="?id=im_home" ng-class="{'active': c.currentPage === 'im_home'}">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
          <span>Home</span>
        </a>
        <a ng-if="data.canStudent" href="?id=im_profile" ng-class="{'active': c.currentPage === 'im_profile'}">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
          <span>Profile</span>
        </a>
        <a ng-if="data.canBrowse" href="?id=im_placements" ng-class="{'active': c.currentPage === 'im_placements'}">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>
          <span>{{data.canStudent ? 'Placements &amp; Matches' : 'Internship Placements'}}</span>
        </a>
        <a ng-if="data.canStudent" href="?id=im_applications" ng-class="{'active': c.currentPage === 'im_applications'}">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
          <span>Applications</span>
        </a>
        <a ng-if="data.canAdviser" href="?id=im_adviser" ng-class="{'active': c.currentPage === 'im_adviser' || c.currentPage === 'im_app_review'}">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>
          <span>Adviser Queue</span>
        </a>
        <a ng-if="data.canAdmin" href="?id=im_admin" ng-class="{'active': c.currentPage === 'im_admin'}">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>
          <span>Admin</span>
        </a>
      </div>
    </div>
    <div class="im-nav-right">
      <div class="im-profile-menu" ng-if="data.loggedIn">
        <button type="button" class="im-profile-trigger" ng-click="c.userMenuOpen = !c.userMenuOpen" aria-expanded="{{c.userMenuOpen}}" aria-haspopup="true">
          <span class="im-avatar" aria-hidden="true">{{::data.userInitials}}</span>
          <span class="im-user-name">{{::data.userName}}</span>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <polyline points="6 9 12 15 18 9"/>
          </svg>
        </button>
        <div class="im-dropdown" ng-if="c.userMenuOpen" role="menu">
          <div class="im-dropdown-head">
            <div class="im-dropdown-name">{{::data.userName}}</div>
            <div class="im-dropdown-role">Role: {{::data.roleLabel}}</div>
          </div>
          <a ng-if="data.canStudent" class="im-dropdown-item" href="?id=im_profile" ng-click="c.userMenuOpen = false" role="menuitem">
            Profile &amp; Resume
          </a>
          <div class="im-dropdown-sep"></div>
          <a class="im-dropdown-item im-dropdown-danger" href="/logout.do?sysparm_goto_url=%2Finternmatch%3Fid%3Dim_login" role="menuitem">
            Sign out
          </a>
        </div>
      </div>
      <button type="button" class="im-nav-toggle" ng-click="c.menuOpen = !c.menuOpen" aria-label="Toggle navigation">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
          <line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/>
        </svg>
      </button>
    </div>
  </div>
</nav>`,
    customCss: `
.im-navbar {
  background: #ffffff;
  color: var(--im-text);
  border-bottom: 1px solid var(--im-border);
  position: sticky;
  top: 0;
  z-index: 100;
  width: 100%;
}
.im-navbar-inner {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  min-height: 60px;
  gap: 12px;
}
.im-nav-left {
  display: flex;
  align-items: center;
  gap: 24px;
  flex-wrap: wrap;
}
.im-nav-right {
  display: flex;
  align-items: center;
  gap: 10px;
}
.im-brand {
  color: var(--im-text);
  font-size: 16px;
  font-weight: 700;
  letter-spacing: -0.025em;
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  gap: 8px;
}
.im-brand:hover, .im-brand:focus { color: var(--im-text); text-decoration: none; }
.im-brand-mark {
  width: 30px;
  height: 30px;
  border-radius: 8px;
  background: var(--im-primary);
  color: #ffffff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.im-brand-tag {
  font-family: var(--im-mono);
  font-size: 10.5px;
  font-weight: 600;
  color: var(--im-primary);
  background: var(--im-primary-soft);
  border: 1px solid #99f6e4;
  padding: 1px 6px;
  border-radius: 5px;
}
.im-nav-toggle {
  display: none;
  background: var(--im-surface);
  border: 1px solid var(--im-border-strong);
  color: var(--im-text);
  padding: 6px 9px;
  border-radius: 8px;
  cursor: pointer;
}
.im-nav-links {
  display: flex;
  align-items: stretch;
  gap: 6px;
  flex-wrap: wrap;
}
.im-nav-links a {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--im-text-muted);
  padding: 19px 10px 17px;
  border-bottom: 2px solid transparent;
  text-decoration: none;
  font-size: 13.5px;
  font-weight: 500;
  transition: var(--im-transition);
}
.im-nav-links a:hover {
  color: var(--im-text);
  text-decoration: none;
}
.im-nav-links a.active {
  background: transparent;
  color: var(--im-primary);
  font-weight: 600;
  border-bottom-color: var(--im-primary);
}
.im-profile-menu {
  position: relative;
}
.im-profile-trigger {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 5px 10px 5px 6px;
  background: var(--im-surface);
  border: 1px solid var(--im-border);
  border-radius: 999px;
  cursor: pointer;
  font-size: 13px;
  color: var(--im-text);
  transition: var(--im-transition);
}
.im-profile-trigger:hover {
  background: var(--im-surface-subtle);
  border-color: var(--im-border-strong);
}
.im-profile-trigger:focus {
  outline: none;
  box-shadow: 0 0 0 3px rgba(15, 118, 110, 0.2);
}
.im-avatar {
  width: 26px;
  height: 26px;
  border-radius: 999px;
  background: var(--im-primary);
  color: #ffffff;
  font-size: 11px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  letter-spacing: 0.02em;
}
.im-user-name { color: var(--im-text); font-weight: 500; }
.im-role-pill {
  background: var(--im-surface-subtle);
  color: var(--im-text-muted);
  border: 1px solid var(--im-border);
  padding: 1px 8px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 600;
}
.im-dropdown {
  position: absolute;
  right: 0;
  top: calc(100% + 8px);
  min-width: 210px;
  background: var(--im-surface);
  border: 1px solid var(--im-border);
  border-radius: 10px;
  box-shadow: 0 10px 25px rgba(15, 23, 42, 0.1);
  padding: 6px;
  z-index: 200;
}
.im-dropdown-head {
  padding: 8px 10px;
  border-bottom: 1px solid var(--im-border);
  margin-bottom: 4px;
}
.im-dropdown-name { font-size: 13px; font-weight: 600; color: var(--im-text); }
.im-dropdown-role { font-size: 11.5px; color: var(--im-text-muted); margin-top: 2px; }
.im-dropdown-sep { height: 1px; background: var(--im-border); margin: 4px 0; }
.im-dropdown-item {
  display: block;
  padding: 8px 10px;
  border-radius: 7px;
  font-size: 13px;
  font-weight: 500;
  color: var(--im-text);
  text-decoration: none;
  transition: var(--im-transition);
}
.im-dropdown-item:hover { background: var(--im-surface-subtle); color: var(--im-text); text-decoration: none; }
.im-dropdown-danger { color: var(--im-danger); }
.im-dropdown-danger:hover { background: var(--im-danger-soft); color: var(--im-danger); }
@media (max-width: 900px) {
  .im-nav-toggle { display: inline-flex; align-items: center; }
  .im-nav-links {
    display: none;
    width: 100%;
    flex-direction: column;
    align-items: stretch;
    padding: 8px 0 12px;
    border-top: 1px solid var(--im-border);
  }
  .im-nav-links.open { display: flex; }
}`,
    clientScript: `api.controller = function($location, $document, $scope, $rootScope) {
  var c = this;
  c.menuOpen = false;
  c.userMenuOpen = false;

  function syncCurrentPage() {
    var s = $location.search() || {};
    c.currentPage = s.id ? s.id : 'im_home';
    c.menuOpen = false;
  }
  syncCurrentPage();

  var unbindRoute = $rootScope.$on('$locationChangeSuccess', syncCurrentPage);

  function onDocClick(evt) {
    if (!c.userMenuOpen) return;
    var target = evt && evt.target;
    if (target && target.closest && !target.closest('.im-profile-menu')) {
      c.userMenuOpen = false;
      $scope.$applyAsync();
    }
  }
  $document.on('click', onDocClick);
  $scope.$on('$destroy', function() {
    if (unbindRoute) unbindRoute();
    $document.off('click', onDocClick);
  });
};`,
    serverScript: `(function() {
  data.loggedIn = gs.isLoggedIn();
  data.userName = gs.getUserDisplayName() || gs.getUserName();
  var parts = String(data.userName || 'U').trim().split(/\\s+/);
  data.userInitials = parts.length >= 2
    ? (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase()
    : String(data.userName || 'U').substring(0, 2).toUpperCase();

  var uid = gs.getUserID();
  function hasExplicitRole(userId, roleName) {
    if (!userId || !roleName) return false;
    var r = new GlideRecord('sys_user_has_role');
    r.addQuery('user', userId);
    r.addQuery('role.name', roleName);
    r.addQuery('state', 'active');
    r.setLimit(1);
    r.query();
    return r.next();
  }

  var isAdmin = hasExplicitRole(uid, '${ROLES.ADMIN}') || gs.hasRole('admin');
  var isAdviser = hasExplicitRole(uid, '${ROLES.ADVISER}');
  var isStudent = hasExplicitRole(uid, '${ROLES.STUDENT}');
  data.canAdmin = isAdmin;
  data.canAdviser = isAdviser;
  data.canStudent = isStudent;
  data.canBrowse = isStudent || isAdviser;

  var labels = [];
  if (isAdmin) labels.push('Institutional Admin');
  if (isAdviser) labels.push('Faculty Adviser');
  if (isStudent) labels.push('Student');
  data.roleLabel = labels.length > 0 ? labels.join(' · ') : 'Guest';
})();`,
})

export const imPortalFooter = SPHeaderFooter({
    $id: Now.ID['im_portal_footer'],
    name: 'InternMatch AI Footer',
    id: 'im-portal-footer',
    static: true,
    htmlTemplate: `
<footer class="im-footer">
  <div class="container im-footer-inner">
    <span><strong>InternMatch AI</strong> &mdash; Academic Internship Matching &amp; Placement Portal</span>
  </div>
</footer>`,
    customCss: `
.im-footer {
  background: transparent;
  border-top: 1px solid var(--im-border);
  color: var(--im-text-muted);
  padding: 18px 0;
  margin-top: 40px;
  font-size: 12.5px;
}
.im-footer-inner {
  display: flex;
  justify-content: center;
  align-items: center;
  text-align: center;
  flex-wrap: wrap;
  gap: 8px;
}`,
})

export const imPortalTheme = SPTheme({
    $id: Now.ID['im_portal_theme'],
    name: 'InternMatch AI Theme',
    header: imPortalHeader,
    footer: imPortalFooter,
    fixedHeader: true,
    fixedFooter: false,
    turnOffScssCompilation: true,
    customCss: `
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap');

:root {
  --im-bg: #ffffff;
  --im-surface: #ffffff;
  --im-surface-subtle: #f1f5f9;
  --im-border: #e2e8f0;
  --im-border-strong: #cbd5e1;
  --im-text: #0f172a;
  --im-text-muted: #475569;
  --im-primary: #0f766e;
  --im-primary-hover: #115e59;
  --im-primary-soft: #f0fdfa;
  --im-info: #0369a1;
  --im-info-soft: #f0f9ff;
  --im-danger: #dc2626;
  --im-danger-soft: #fef2f2;
  --im-warning: #b45309;
  --im-warning-soft: #fffbeb;
  --im-radius-sm: 6px;
  --im-radius: 10px;
  --im-radius-lg: 14px;
  --im-shadow-sm: 0 1px 2px rgba(15, 23, 42, 0.04);
  --im-shadow: 0 4px 12px rgba(15, 23, 42, 0.05);
  --im-transition: all 0.16s cubic-bezier(0.4, 0, 0.2, 1);
  --im-font: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  --im-mono: 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace;
}

body, .sp-page-root, main.body {
  font-family: var(--im-font);
  background-color: #ffffff !important;
  color: var(--im-text);
  -webkit-font-smoothing: antialiased;
}
input[type="checkbox"], input[type="radio"] {
  accent-color: var(--im-primary);
  cursor: pointer;
}
.im-wrap { padding: 24px 0 16px; }
section.page { min-height: calc(100vh - 130px); }
.im-chip-row, .im-chip-wrap { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 4px; }
.im-chip {
  display: inline-flex;
  align-items: center;
  padding: 2px 9px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 500;
  background: var(--im-primary-soft);
  color: var(--im-primary);
  border: 1px solid #99f6e4;
}
.im-page-header {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 14px;
  padding-bottom: 18px;
  margin-bottom: 22px;
  border-bottom: 1px solid var(--im-border);
}
.im-page-header h2 {
  margin: 0 0 4px;
  font-size: 24px;
  font-weight: 700;
  letter-spacing: -0.025em;
  color: var(--im-text);
}
.im-page-header p { margin: 0; color: var(--im-text-muted); font-size: 14px; }

.im-mono { font-family: var(--im-mono); font-variant-numeric: tabular-nums; }

.im-card {
  background: var(--im-surface);
  border: 1px solid var(--im-border);
  border-radius: var(--im-radius);
  box-shadow: var(--im-shadow-sm);
  margin-bottom: 18px;
  overflow: hidden;
  transition: var(--im-transition);
}
.im-card-hover:hover {
  border-color: var(--im-border-strong);
  box-shadow: var(--im-shadow);
}
.im-card-header {
  padding: 13px 18px;
  border-bottom: 1px solid var(--im-border);
  background: var(--im-surface);
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px;
}
.im-card-title { font-size: 14.5px; font-weight: 600; color: var(--im-text); margin: 0; letter-spacing: -0.01em; }
.im-title-icon { display: inline-flex; align-items: center; gap: 8px; }
.im-title-icon svg { color: var(--im-primary); flex-shrink: 0; }
.im-card-body { padding: 18px; }

.im-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  font-weight: 500;
  font-size: 13.5px;
  padding: 8px 15px;
  border-radius: 8px;
  border: 1px solid transparent;
  cursor: pointer;
  text-decoration: none;
  transition: var(--im-transition);
}
.im-btn:focus { outline: none; box-shadow: 0 0 0 3px rgba(15, 118, 110, 0.25); }
.im-btn:disabled { opacity: 0.5; cursor: not-allowed; }
.im-btn-primary { background: var(--im-primary); color: #ffffff; }
.im-btn-primary:hover:not(:disabled) { background: var(--im-primary-hover); color: #ffffff; text-decoration: none; }
.im-btn-secondary { background: var(--im-surface); border-color: var(--im-border-strong); color: var(--im-text); }
.im-btn-secondary:hover:not(:disabled) { background: var(--im-surface-subtle); color: var(--im-text); text-decoration: none; }
.im-btn-danger { background: var(--im-danger); color: #ffffff; }
.im-btn-danger:hover:not(:disabled) { background: #b91c1c; color: #ffffff; }
.im-btn-ghost-danger { background: var(--im-danger-soft); color: var(--im-danger); border-color: #fecaca; }
.im-btn-ghost-danger:hover:not(:disabled) { background: #fee2e2; }
.im-btn-sm { padding: 6px 12px; font-size: 12.5px; border-radius: 7px; }
.im-btn-xs { padding: 4px 9px; font-size: 12px; border-radius: 6px; }

.im-pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 2px 9px;
  border-radius: 999px;
  font-size: 11.5px;
  font-weight: 600;
  line-height: 1.5;
  white-space: nowrap;
}
.im-pill-primary { background: var(--im-info-soft); color: var(--im-info); border: 1px solid #bae6fd; }
.im-pill-success { background: var(--im-primary-soft); color: var(--im-primary); border: 1px solid #99f6e4; }
.im-pill-warning { background: var(--im-warning-soft); color: var(--im-warning); border: 1px solid #fde68a; }
.im-pill-danger { background: var(--im-danger-soft); color: var(--im-danger); border: 1px solid #fecaca; }
.im-pill-neutral { background: var(--im-surface-subtle); color: var(--im-text-muted); border: 1px solid var(--im-border); }

.im-alert {
  padding: 12px 15px;
  border-radius: 9px;
  border: 1px solid transparent;
  margin-bottom: 16px;
  font-size: 13.5px;
  line-height: 1.5;
}
.im-alert-danger { background: var(--im-danger-soft); border-color: #fecaca; color: #991b1b; }
.im-alert-success { background: var(--im-primary-soft); border-color: #99f6e4; color: #115e59; }
.im-alert-warning { background: var(--im-warning-soft); border-color: #fde68a; color: #92400e; }
.im-alert-info { background: var(--im-info-soft); border-color: #bae6fd; color: #075985; }

.im-input, .im-wrap .form-control {
  border: 1px solid var(--im-border-strong);
  border-radius: 8px;
  padding: 8px 12px;
  font-size: 13.5px;
  color: var(--im-text);
  background: var(--im-surface);
  box-shadow: none;
  transition: var(--im-transition);
  height: auto;
}
.im-input:focus, .im-wrap .form-control:focus {
  border-color: var(--im-primary);
  box-shadow: 0 0 0 3px rgba(15, 118, 110, 0.16);
  outline: none;
}
.im-wrap .form-control::placeholder,
.im-wrap input::placeholder,
.im-wrap textarea::placeholder {
  color: #94a3b8 !important;
  opacity: 0.72 !important;
  font-weight: 400;
}
.im-wrap .form-control::-webkit-input-placeholder,
.im-wrap input::-webkit-input-placeholder,
.im-wrap textarea::-webkit-input-placeholder {
  color: #94a3b8 !important;
  opacity: 0.72 !important;
  font-weight: 400;
}
.im-wrap .form-control::-moz-placeholder,
.im-wrap input::-moz-placeholder,
.im-wrap textarea::-moz-placeholder {
  color: #94a3b8 !important;
  opacity: 0.72 !important;
  font-weight: 400;
}

.im-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
}
.im-table th {
  text-align: left;
  padding: 10px 16px;
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--im-text-muted);
  background: var(--im-bg);
  border-bottom: 1px solid var(--im-border);
}
.im-table td {
  padding: 11px 16px;
  border-bottom: 1px solid var(--im-border);
  color: var(--im-text);
}
.im-table tr:last-child td { border-bottom: none; }
.im-table tbody tr:hover { background: var(--im-bg); }

.im-empty {
  text-align: center;
  padding: 32px 20px;
  background: var(--im-surface);
  border: 1px dashed var(--im-border-strong);
  border-radius: var(--im-radius);
  color: var(--im-text-muted);
  font-size: 13.5px;
}

.im-grid-2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; align-items: start; }
.im-grid-4 { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 14px; align-items: start; }
@media (max-width: 900px) {
  .im-grid-2, .im-grid-4 { grid-template-columns: 1fr; }
}

/* Shared Academic Editorial Hero Header */
.im-hero-banner {
  position: relative;
  background: linear-gradient(115deg, #ffffff 0%, #f0fdfa 72%, #ccfbf1 100%);
  border: 1px solid var(--im-border);
  border-radius: var(--im-radius-lg);
  box-shadow: var(--im-shadow-sm);
  margin-bottom: 22px;
  overflow: hidden;
}
.im-hero-main {
  position: relative;
  z-index: 2;
  padding: 24px 26px 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
}
.im-hero-copy { max-width: 680px; }
.im-hero-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: #ffffff;
  border: 1px solid #99f6e4;
  color: var(--im-primary);
  font-size: 12px;
  font-weight: 600;
  padding: 3px 10px;
  border-radius: 999px;
  margin-bottom: 10px;
}
.im-hero-banner h2 {
  margin: 0 0 6px;
  font-size: 26px;
  font-weight: 700;
  letter-spacing: -0.025em;
  color: var(--im-text);
}
.im-hero-banner p {
  margin: 0;
  color: var(--im-text-muted);
  font-size: 14px;
  line-height: 1.5;
}
.im-hero-actions {
  margin-top: 14px;
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}
.im-hero-art {
  flex-shrink: 0;
  color: var(--im-primary);
  opacity: 0.9;
}
.im-hero-stats {
  position: relative;
  z-index: 2;
  background: rgba(255, 255, 255, 0.88);
  border-top: 1px solid var(--im-border);
  padding: 13px 26px;
  display: flex;
  align-items: center;
  gap: 32px;
  flex-wrap: wrap;
}
.im-hero-stat {
  display: flex;
  align-items: center;
  gap: 11px;
}
.im-hero-stat-icon {
  width: 34px;
  height: 34px;
  border-radius: 8px;
  background: var(--im-primary-soft);
  border: 1px solid #99f6e4;
  color: var(--im-primary);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.im-hero-stat-val {
  font-size: 18px;
  font-weight: 700;
  color: var(--im-text);
  line-height: 1.15;
}
.im-hero-stat-lbl {
  font-size: 12px;
  color: var(--im-text-muted);
}
@media (max-width: 767px) {
  .im-hero-art { display: none; }
  .im-hero-main { padding: 20px; }
  .im-hero-stats { padding: 12px 20px; gap: 18px; }
}

/* Shared Workspace Tabs, Forms & Modals */
.im-tabs {
  display: flex;
  align-items: center;
  gap: 6px;
  border-bottom: 1px solid var(--im-border);
  margin-bottom: 20px;
  overflow-x: auto;
  padding-bottom: 1px;
}
.im-tab {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 10px 14px;
  font-size: 13.5px;
  font-weight: 500;
  color: var(--im-text-muted);
  background: transparent;
  border: none;
  border-bottom: 2px solid transparent;
  cursor: pointer;
  white-space: nowrap;
  transition: var(--im-transition);
}
.im-tab:hover { color: var(--im-text); }
.im-tab:focus { outline: none; }
.im-tab:focus-visible { outline: 2px solid var(--im-primary); outline-offset: -2px; border-radius: 6px; }
.im-tab.active, .im-tab.is-active {
  color: var(--im-primary);
  font-weight: 600;
  border-bottom-color: var(--im-primary);
}
.im-form-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}
@media (max-width: 767px) { .im-form-grid { grid-template-columns: 1fr; } }
.im-modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.5);
  backdrop-filter: blur(2px);
  z-index: 900;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}
.im-modal {
  width: 100%;
  max-width: 580px;
  max-height: 90vh;
  overflow-y: auto;
  background: var(--im-surface);
  border: 1px solid var(--im-border);
  border-radius: var(--im-radius-lg);
  box-shadow: 0 20px 50px rgba(15, 23, 42, 0.2);
}
.im-modal-head {
  padding: 16px 20px;
  border-bottom: 1px solid var(--im-border);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.im-modal-head h3 { margin: 0; font-size: 16px; font-weight: 700; color: var(--im-text); }
.im-modal-body { padding: 20px; }
.im-modal-foot {
  padding: 14px 20px;
  border-top: 1px solid var(--im-border);
  background: var(--im-bg);
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}
.im-pagination {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 18px;
  border-top: 1px solid var(--im-border);
  background: #fafafa;
  flex-wrap: wrap;
  gap: 10px;
}
`,
})

export const imPortal = ServicePortal({
    $id: Now.ID['im_portal'],
    title: 'InternMatch AI Portal',
    urlSuffix: 'internmatch',
    theme: imPortalTheme,
    homePage: imHomePage,
    loginPage: imLoginPage,
    quickStartConfig: '[]',
})
