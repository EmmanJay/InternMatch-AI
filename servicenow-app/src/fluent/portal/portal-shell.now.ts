import '@servicenow/sdk/global'
import { SPHeaderFooter, SPTheme, ServicePortal } from '@servicenow/sdk/core'
import { ROLES } from '../constants'
import { imHomePage } from './home-widget.now'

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
      <div class="im-nav-links" ng-class="{'open': c.menuOpen}">
        <a href="?id=im_home" ng-class="{'active': c.currentPage === 'im_home'}">Overview</a>
        <a ng-if="data.canStudent" href="?id=im_profile" ng-class="{'active': c.currentPage === 'im_profile'}">Profile &amp; Resume</a>
        <a ng-if="data.canBrowse" href="?id=im_placements" ng-class="{'active': c.currentPage === 'im_placements'}">Placements</a>
        <a ng-if="data.canStudent" href="?id=im_applications" ng-class="{'active': c.currentPage === 'im_applications'}">Applications</a>
        <a ng-if="data.canAdviser" href="?id=im_adviser" ng-class="{'active': c.currentPage === 'im_adviser'}">Adviser Queue</a>
        <a ng-if="data.canAdmin" href="?id=im_admin" ng-class="{'active': c.currentPage === 'im_admin'}">Admin</a>
      </div>
    </div>
    <div class="im-nav-right">
      <div class="im-user-meta" ng-if="data.loggedIn">
        <span class="im-role-pill">{{::data.roleLabel}}</span>
        <span class="im-user-name">{{::data.userName}}</span>
        <a class="im-logout-link" href="/logout.do">Sign out</a>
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
}
.im-navbar-inner {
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
  align-items: center;
  gap: 2px;
  flex-wrap: wrap;
}
.im-nav-links a {
  color: var(--im-text-muted);
  padding: 7px 11px;
  border-radius: 7px;
  text-decoration: none;
  font-size: 13.5px;
  font-weight: 500;
  transition: var(--im-transition);
}
.im-nav-links a:hover {
  background: var(--im-surface-subtle);
  color: var(--im-text);
}
.im-nav-links a.active {
  background: var(--im-primary-soft);
  color: var(--im-primary);
  font-weight: 600;
}
.im-user-meta {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 13px;
}
.im-user-name { color: var(--im-text); font-weight: 500; }
.im-role-pill {
  background: var(--im-surface-subtle);
  color: var(--im-text-muted);
  border: 1px solid var(--im-border);
  padding: 2px 9px;
  border-radius: 999px;
  font-size: 11.5px;
  font-weight: 600;
}
.im-logout-link {
  color: var(--im-text-muted);
  text-decoration: none;
  font-size: 12.5px;
  padding: 5px 9px;
  border-radius: 6px;
  border: 1px solid var(--im-border);
  transition: var(--im-transition);
}
.im-logout-link:hover { color: var(--im-text); background: var(--im-surface-subtle); text-decoration: none; }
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
    clientScript: `api.controller = function($location) {
  var c = this;
  c.menuOpen = false;
  c.currentPage = ($location.search() && $location.search().id) ? $location.search().id : 'im_home';
};`,
    serverScript: `(function() {
  data.loggedIn = gs.isLoggedIn();
  data.userName = gs.getUserDisplayName() || gs.getUserName();
  var isAdmin = gs.hasRole('${ROLES.ADMIN}') || gs.hasRole('admin');
  var isAdviser = gs.hasRole('${ROLES.ADVISER}');
  var isStudent = gs.hasRole('${ROLES.STUDENT}');
  data.canAdmin = isAdmin;
  data.canAdviser = isAdviser || isAdmin;
  data.canStudent = isStudent || isAdmin;
  data.canBrowse = isStudent || isAdviser || isAdmin;
  if (isAdmin) data.roleLabel = 'Admin';
  else if (isAdviser) data.roleLabel = 'Adviser';
  else if (isStudent) data.roleLabel = 'Student';
  else data.roleLabel = 'Guest';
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
    <span class="im-footer-meta"><code>x_2320703_internma</code></span>
  </div>
</footer>`,
    customCss: `
.im-footer {
  background: transparent;
  border-top: 1px solid var(--im-border);
  color: var(--im-text-muted);
  padding: 20px 0;
  margin-top: 48px;
  font-size: 12.5px;
}
.im-footer-inner {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}
.im-footer-meta code {
  font-family: var(--im-mono);
  background: var(--im-surface);
  border: 1px solid var(--im-border);
  color: var(--im-text-muted);
  padding: 2px 8px;
  border-radius: 6px;
  font-size: 11.5px;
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
  --im-bg: #f8fafc;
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

body {
  font-family: var(--im-font);
  background-color: var(--im-bg);
  color: var(--im-text);
  -webkit-font-smoothing: antialiased;
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { transition: none !important; animation: none !important; }
}

.im-wrap { padding: 28px 0 16px; }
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

.im-grid-2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; }
.im-grid-4 { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 14px; }
@media (max-width: 900px) {
  .im-grid-2, .im-grid-4 { grid-template-columns: 1fr; }
}
`,
})

export const imPortal = ServicePortal({
    $id: Now.ID['im_portal'],
    title: 'InternMatch AI Portal',
    urlSuffix: 'internmatch',
    theme: imPortalTheme,
    homePage: imHomePage,
    quickStartConfig: '[]',
})
