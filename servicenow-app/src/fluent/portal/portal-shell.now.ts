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
    <a class="im-brand" href="?id=im_home">
      <span class="im-brand-mark"><span class="fa fa-graduation-cap" aria-hidden="true"></span></span>
      <span class="im-brand-text">InternMatch <span class="im-brand-ai">AI</span></span>
    </a>
    <button type="button" class="im-nav-toggle" ng-click="c.menuOpen = !c.menuOpen" aria-label="Toggle navigation">
      <span class="fa fa-bars"></span>
    </button>
    <div class="im-nav-links" ng-class="{'open': c.menuOpen}">
      <a href="?id=im_home" ng-class="{'active': c.currentPage === 'im_home'}">Home</a>
      <a ng-if="data.canStudent" href="?id=im_profile" ng-class="{'active': c.currentPage === 'im_profile'}">My Profile</a>
      <a ng-if="data.canBrowse" href="?id=im_placements" ng-class="{'active': c.currentPage === 'im_placements'}">Placements &amp; Matches</a>
      <a ng-if="data.canStudent" href="?id=im_applications" ng-class="{'active': c.currentPage === 'im_applications'}">My Applications</a>
      <a ng-if="data.canAdviser" href="?id=im_adviser" ng-class="{'active': c.currentPage === 'im_adviser'}">Adviser Review</a>
      <a ng-if="data.canAdmin" href="?id=im_admin" ng-class="{'active': c.currentPage === 'im_admin'}">Admin Dashboard</a>
    </div>
    <div class="im-user-meta" ng-if="data.loggedIn">
      <span class="im-user-name">{{::data.userName}}</span>
      <span class="im-role-pill">{{::data.roleLabel}}</span>
      <a class="im-logout-link" href="/logout.do">Sign out</a>
    </div>
  </div>
</nav>`,
    customCss: `
.im-navbar {
  background: rgba(15, 23, 42, 0.96);
  backdrop-filter: blur(10px);
  color: #ffffff;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  box-shadow: 0 2px 10px rgba(15, 23, 42, 0.12);
}
.im-navbar-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  min-height: 64px;
  gap: 14px;
}
.im-brand {
  color: #ffffff;
  font-size: 17px;
  font-weight: 700;
  letter-spacing: -0.02em;
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  gap: 10px;
}
.im-brand-mark {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  background: linear-gradient(135deg, #2563eb, #0d9488);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 15px;
}
.im-brand-ai { color: #38bdf8; }
.im-brand:hover, .im-brand:focus { color: #f8fafc; text-decoration: none; }
.im-nav-toggle {
  display: none;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.18);
  color: #ffffff;
  padding: 7px 11px;
  border-radius: 8px;
}
.im-nav-links {
  display: flex;
  align-items: center;
  gap: 4px;
  flex-wrap: wrap;
}
.im-nav-links a {
  color: #cbd5e1;
  padding: 7px 13px;
  border-radius: 8px;
  text-decoration: none;
  font-size: 13.5px;
  font-weight: 500;
  transition: var(--im-transition);
}
.im-nav-links a:hover {
  background: rgba(255, 255, 255, 0.08);
  color: #ffffff;
}
.im-nav-links a.active {
  background: rgba(37, 99, 235, 0.25);
  color: #ffffff;
  box-shadow: inset 0 0 0 1px rgba(96, 165, 250, 0.35);
}
.im-user-meta {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 13px;
}
.im-user-name { color: #e2e8f0; font-weight: 500; }
.im-role-pill {
  background: rgba(13, 148, 136, 0.22);
  color: #5eead4;
  border: 1px solid rgba(45, 212, 191, 0.35);
  padding: 2px 10px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.02em;
}
.im-logout-link {
  color: #94a3b8;
  text-decoration: none;
  font-size: 12.5px;
  padding: 4px 8px;
  border-radius: 6px;
  transition: var(--im-transition);
}
.im-logout-link:hover { color: #ffffff; background: rgba(255, 255, 255, 0.08); text-decoration: none; }
@media (max-width: 767px) {
  .im-nav-toggle { display: inline-block; }
  .im-nav-links {
    display: none;
    width: 100%;
    flex-direction: column;
    align-items: stretch;
    padding-bottom: 12px;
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
    <span><strong>InternMatch AI</strong> &mdash; Internship Profiling, Matching &amp; Placement Portal</span>
    <span class="im-footer-meta">Scoped App &middot; <code>x_2320703_internma</code></span>
  </div>
</footer>`,
    customCss: `
.im-footer {
  background: var(--im-surface);
  border-top: 1px solid var(--im-border);
  color: var(--im-text-muted);
  padding: 18px 0;
  margin-top: 48px;
  font-size: 13px;
}
.im-footer-inner {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}
.im-footer-meta code {
  background: var(--im-surface-subtle);
  color: var(--im-text);
  padding: 2px 7px;
  border-radius: 6px;
  font-size: 12px;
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
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

:root {
  --im-bg: #f8fafc;
  --im-surface: #ffffff;
  --im-surface-subtle: #f1f5f9;
  --im-border: #e2e8f0;
  --im-border-strong: #cbd5e1;
  --im-text: #0f172a;
  --im-text-muted: #64748b;
  --im-primary: #2563eb;
  --im-primary-hover: #1d4ed8;
  --im-primary-soft: #eff6ff;
  --im-accent: #0d9488;
  --im-accent-soft: #f0fdfa;
  --im-danger: #dc2626;
  --im-danger-soft: #fef2f2;
  --im-warning: #d97706;
  --im-warning-soft: #fffbeb;
  --im-radius-sm: 6px;
  --im-radius: 12px;
  --im-radius-lg: 16px;
  --im-shadow-sm: 0 1px 2px rgba(15, 23, 42, 0.04);
  --im-shadow: 0 4px 16px rgba(15, 23, 42, 0.06);
  --im-shadow-hover: 0 10px 26px rgba(15, 23, 42, 0.09);
  --im-transition: all 0.18s cubic-bezier(0.4, 0, 0.2, 1);
}

body {
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  background-color: var(--im-bg);
  color: var(--im-text);
  -webkit-font-smoothing: antialiased;
}

.im-wrap { padding: 28px 0 16px; }
.im-page-header { margin-bottom: 24px; }
.im-page-header h2 {
  margin: 0 0 6px;
  font-size: 26px;
  font-weight: 700;
  letter-spacing: -0.025em;
  color: var(--im-text);
}
.im-page-header p { margin: 0; color: var(--im-text-muted); font-size: 14.5px; }

.im-card {
  background: var(--im-surface);
  border: 1px solid var(--im-border);
  border-radius: var(--im-radius);
  box-shadow: var(--im-shadow-sm);
  margin-bottom: 20px;
  overflow: hidden;
  transition: var(--im-transition);
}
.im-card-hover:hover {
  box-shadow: var(--im-shadow-hover);
  border-color: var(--im-border-strong);
  transform: translateY(-2px);
}
.im-card-header {
  padding: 15px 20px;
  border-bottom: 1px solid var(--im-border);
  background: var(--im-surface);
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px;
}
.im-card-title { font-size: 15.5px; font-weight: 600; color: var(--im-text); margin: 0; }
.im-card-body { padding: 20px; }

.im-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  font-weight: 500;
  font-size: 13.5px;
  padding: 9px 16px;
  border-radius: 8px;
  border: 1px solid transparent;
  cursor: pointer;
  text-decoration: none;
  transition: var(--im-transition);
}
.im-btn:focus { outline: none; box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.25); }
.im-btn:disabled { opacity: 0.55; cursor: not-allowed; }
.im-btn-primary { background: var(--im-primary); color: #ffffff; }
.im-btn-primary:hover:not(:disabled) { background: var(--im-primary-hover); color: #ffffff; text-decoration: none; }
.im-btn-secondary { background: var(--im-surface); border-color: var(--im-border-strong); color: var(--im-text); }
.im-btn-secondary:hover:not(:disabled) { background: var(--im-surface-subtle); color: var(--im-text); text-decoration: none; }
.im-btn-danger { background: var(--im-danger); color: #ffffff; }
.im-btn-danger:hover:not(:disabled) { background: #b91c1c; color: #ffffff; }
.im-btn-ghost-danger { background: var(--im-danger-soft); color: var(--im-danger); border-color: #fecaca; }
.im-btn-ghost-danger:hover:not(:disabled) { background: #fee2e2; }
.im-btn-sm { padding: 6px 12px; font-size: 12.5px; border-radius: 7px; }
.im-btn-xs { padding: 4px 10px; font-size: 12px; border-radius: 6px; }

.im-pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 10px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
  line-height: 1.4;
}
.im-pill-primary { background: var(--im-primary-soft); color: var(--im-primary); }
.im-pill-success { background: var(--im-accent-soft); color: var(--im-accent); }
.im-pill-warning { background: var(--im-warning-soft); color: var(--im-warning); }
.im-pill-danger { background: var(--im-danger-soft); color: var(--im-danger); }
.im-pill-neutral { background: var(--im-surface-subtle); color: var(--im-text-muted); }

.im-alert {
  padding: 13px 16px;
  border-radius: 10px;
  border: 1px solid transparent;
  margin-bottom: 18px;
  font-size: 13.5px;
  line-height: 1.5;
}
.im-alert-danger { background: var(--im-danger-soft); border-color: #fecaca; color: #991b1b; }
.im-alert-success { background: var(--im-accent-soft); border-color: #99f6e4; color: #115e59; }
.im-alert-warning { background: var(--im-warning-soft); border-color: #fde68a; color: #92400e; }
.im-alert-info { background: var(--im-primary-soft); border-color: #bfdbfe; color: #1e40af; }

.im-input, .im-wrap .form-control {
  border: 1px solid var(--im-border-strong);
  border-radius: 8px;
  padding: 9px 12px;
  font-size: 14px;
  color: var(--im-text);
  background: var(--im-surface);
  box-shadow: none;
  transition: var(--im-transition);
  height: auto;
}
.im-input:focus, .im-wrap .form-control:focus {
  border-color: var(--im-primary);
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.15);
  outline: none;
}

.im-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13.5px;
}
.im-table th {
  text-align: left;
  padding: 11px 16px;
  font-size: 11.5px;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--im-text-muted);
  background: var(--im-surface-subtle);
  border-bottom: 1px solid var(--im-border);
}
.im-table td {
  padding: 12px 16px;
  border-bottom: 1px solid var(--im-border);
  color: var(--im-text);
}
.im-table tr:last-child td { border-bottom: none; }
.im-table tbody tr:hover { background: #f8fafc; }

.im-empty {
  text-align: center;
  padding: 36px 20px;
  background: var(--im-surface);
  border: 1px dashed var(--im-border-strong);
  border-radius: var(--im-radius);
  color: var(--im-text-muted);
}
.im-empty .fa { font-size: 28px; margin-bottom: 10px; color: #94a3b8; display: block; }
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
