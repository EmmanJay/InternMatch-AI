import '@servicenow/sdk/global'
import { SPPage, SPWidget } from '@servicenow/sdk/core'
import { ROLES, TABLES } from '../constants'

export const imRoleHomeWidget = SPWidget({
    $id: Now.ID['im_widget_role_home'],
    name: 'InternMatch Role Home',
    id: 'im-role-home',
    category: 'custom',
    description: 'Role-aware landing dashboard and navigation hub for Student, Adviser, and Admin users.',
    htmlTemplate: `
<div class="im-home-wrap">
  <div class="im-hero">
    <h1>Welcome, {{::data.userName}}</h1>
    <p class="im-subtitle">InternMatch AI Service Portal &mdash; Role: <strong>{{::data.primaryRole}}</strong></p>
  </div>

  <div class="alert alert-warning" ng-if="data.noRole">
    <strong>Access Restricted:</strong> Your account does not have an assigned InternMatch AI role (<code>student</code>, <code>adviser</code>, or <code>admin</code>). Please contact an administrator.
  </div>

  <div class="row" ng-if="!data.noRole">
    <div class="col-sm-6 col-md-4" ng-repeat="card in data.cards track by card.page">
      <div class="panel panel-default im-card">
        <div class="panel-body">
          <h3><span class="fa fa-{{::card.icon}}" aria-hidden="true"></span> {{::card.title}}</h3>
          <p class="text-muted">{{::card.description}}</p>
          <p class="im-stat" ng-if="card.stat !== ''">{{::card.stat}}</p>
          <a class="btn btn-primary btn-sm" ng-href="?id={{::card.page}}">{{::card.cta}}</a>
        </div>
      </div>
    </div>
  </div>
</div>`,
    customCss: `
.im-home-wrap { padding: 20px 0; }
.im-hero {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-left: 5px solid #1e3a5f;
  border-radius: 6px;
  padding: 20px 24px;
  margin-bottom: 20px;
}
.im-hero h1 { margin: 0 0 6px; font-size: 24px; color: #0f172a; }
.im-subtitle { margin: 0; color: #475569; }
.im-card {
  border-radius: 6px;
  min-height: 185px;
  display: flex;
  flex-direction: column;
}
.im-card h3 { margin-top: 0; font-size: 17px; color: #1e3a5f; }
.im-stat { font-weight: 600; color: #0f766e; margin: 10px 0; }`,
    serverScript: `(function() {
  data.userName = gs.getUserDisplayName() || gs.getUserName();
  var isAdmin = gs.hasRole('${ROLES.ADMIN}') || gs.hasRole('admin');
  var isAdviser = gs.hasRole('${ROLES.ADVISER}');
  var isStudent = gs.hasRole('${ROLES.STUDENT}');
  data.cards = [];
  data.noRole = !isAdmin && !isAdviser && !isStudent;

  if (isAdmin) data.primaryRole = 'InternMatch Admin';
  else if (isAdviser) data.primaryRole = 'Faculty Adviser';
  else if (isStudent) data.primaryRole = 'Student';
  else data.primaryRole = 'Unassigned';

  if (isStudent || isAdmin) {
    var profGr = new GlideRecordSecure('${TABLES.PROFILE}');
    profGr.addQuery('user', gs.getUserID());
    profGr.setLimit(1);
    profGr.query();
    var profStatus = profGr.next() ? (profGr.getDisplayValue('profile_status') || 'Saved') : 'Not Created';

    var appGr = new GlideRecordSecure('${TABLES.APPLICATION}');
    appGr.query();
    var appCount = 0;
    while (appGr.next()) appCount++;

    data.cards.push({
      title: 'My Student Profile',
      description: 'Complete your academic details, technical skills, and upload your PDF resume.',
      stat: 'Profile Status: ' + profStatus,
      page: 'im_profile',
      cta: 'Open Profile',
      icon: 'user'
    });
    data.cards.push({
      title: 'Placements & Recommendations',
      description: 'Browse approved internship opportunities, eligibility checks, and match previews.',
      stat: '',
      page: 'im_placements',
      cta: 'Browse Placements',
      icon: 'briefcase'
    });
    data.cards.push({
      title: 'My Applications',
      description: 'Track application states, respond to information requests, or withdraw eligible requests.',
      stat: 'Visible Applications: ' + appCount,
      page: 'im_applications',
      cta: 'View Applications',
      icon: 'file-text-o'
    });
  }

  if (isAdviser || isAdmin) {
    var revGr = new GlideRecordSecure('${TABLES.APPLICATION}');
    revGr.addQuery('state', 'under_adviser_review');
    revGr.query();
    var revCount = 0;
    while (revGr.next()) revCount++;

    data.cards.push({
      title: 'Adviser Review Queue',
      description: 'Review assigned student applications, evidence, and confirmation readiness.',
      stat: 'Pending Review: ' + revCount,
      page: 'im_adviser',
      cta: 'Open Review Queue',
      icon: 'check-square-o'
    });
  }

  if (isAdmin) {
    data.cards.push({
      title: 'Admin Supervision Dashboard',
      description: 'Monitor profiles, approved placements, application pipeline, and AI status.',
      stat: 'Scoped Admin Access',
      page: 'im_admin',
      cta: 'Open Dashboard',
      icon: 'bar-chart'
    });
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
