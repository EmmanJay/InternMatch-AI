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
      <span class="fa fa-graduation-cap" aria-hidden="true"></span>
      <span>InternMatch AI</span>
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
  background: #1e3a5f;
  color: #ffffff;
  border-bottom: 3px solid #0f766e;
  padding: 0;
}
.im-navbar-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  min-height: 58px;
  gap: 12px;
}
.im-brand {
  color: #ffffff;
  font-size: 18px;
  font-weight: 700;
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  gap: 8px;
}
.im-brand:hover, .im-brand:focus {
  color: #e2e8f0;
  text-decoration: none;
}
.im-nav-toggle {
  display: none;
  background: transparent;
  border: 1px solid rgba(255,255,255,0.35);
  color: #ffffff;
  padding: 6px 10px;
  border-radius: 4px;
}
.im-nav-links {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}
.im-nav-links a {
  color: #e2e8f0;
  padding: 8px 12px;
  border-radius: 4px;
  text-decoration: none;
  font-size: 14px;
  font-weight: 500;
}
.im-nav-links a:hover, .im-nav-links a.active {
  background: rgba(255,255,255,0.16);
  color: #ffffff;
}
.im-user-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
}
.im-role-pill {
  background: #0f766e;
  color: #ffffff;
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 600;
}
.im-logout-link {
  color: #cbd5e1;
  text-decoration: underline;
  margin-left: 4px;
}
@media (max-width: 767px) {
  .im-nav-toggle { display: inline-block; }
  .im-nav-links {
    display: none;
    width: 100%;
    flex-direction: column;
    align-items: stretch;
    padding-bottom: 10px;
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
    <span>InternMatch AI &mdash; Internship Profiling, Matching &amp; Placement Portal</span>
    <span>Scope: x_2320703_internma</span>
  </div>
</footer>`,
    customCss: `
.im-footer {
  background: #f1f5f9;
  border-top: 1px solid #cbd5e1;
  color: #475569;
  padding: 14px 0;
  margin-top: 32px;
  font-size: 13px;
}
.im-footer-inner {
  display: flex;
  justify-content: space-between;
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
    customCss: `
$brand-primary: #1e3a5f;
$brand-success: #0f766e;
$body-bg: #f8fafc;
$text-color: #1e293b;`,
})

export const imPortal = ServicePortal({
    $id: Now.ID['im_portal'],
    title: 'InternMatch AI Portal',
    urlSuffix: 'internmatch',
    theme: imPortalTheme,
    homePage: imHomePage,
    quickStartConfig: '[]',
})
