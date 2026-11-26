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
<div class="im-wrap">
  <div class="im-hero">
    <div class="im-hero-badge"><span class="fa fa-sparkles" aria-hidden="true"></span> {{::data.primaryRole}}</div>
    <h1>Welcome back, {{::data.userName}}</h1>
    <p class="im-subtitle">Manage your internship profile, eligibility checks, applications, and review workflows from one place.</p>
  </div>

  <div class="im-alert im-alert-warning" ng-if="data.noRole">
    <strong>Access Restricted:</strong> Your account does not have an assigned InternMatch AI role (<code>student</code>, <code>adviser</code>, or <code>admin</code>). Please contact an administrator.
  </div>

  <div class="row" ng-if="!data.noRole">
    <div class="col-sm-6 col-md-4" ng-repeat="card in data.cards track by card.page">
      <div class="im-card im-card-hover im-home-card">
        <div class="im-card-body im-home-card-body">
          <div class="im-icon-box"><span class="fa fa-{{::card.icon}}" aria-hidden="true"></span></div>
          <h3>{{::card.title}}</h3>
          <p class="im-home-desc">{{::card.description}}</p>
          <div class="im-home-footer">
            <span class="im-pill im-pill-success" ng-if="card.stat !== ''">{{::card.stat}}</span>
            <a class="im-btn im-btn-primary im-btn-sm" ng-href="?id={{::card.page}}">
              {{::card.cta}} <span class="fa fa-arrow-right" aria-hidden="true"></span>
            </a>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>`,
    customCss: `
.im-hero {
  background: linear-gradient(135deg, #0f172a 0%, #1e3a8a 100%);
  color: #ffffff;
  border-radius: var(--im-radius-lg);
  padding: 28px 30px;
  margin-bottom: 26px;
  box-shadow: var(--im-shadow);
}
.im-hero-badge {
  display: inline-block;
  background: rgba(255, 255, 255, 0.14);
  border: 1px solid rgba(255, 255, 255, 0.2);
  color: #e0f2fe;
  font-size: 12px;
  font-weight: 600;
  padding: 4px 11px;
  border-radius: 999px;
  margin-bottom: 12px;
}
.im-hero h1 { margin: 0 0 8px; font-size: 28px; font-weight: 700; letter-spacing: -0.025em; }
.im-subtitle { margin: 0; color: #cbd5e1; font-size: 14.5px; max-width: 640px; }
.im-home-card { min-height: 225px; display: flex; flex-direction: column; }
.im-home-card-body { display: flex; flex-direction: column; flex: 1; }
.im-icon-box {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  background: var(--im-primary-soft);
  color: var(--im-primary);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 17px;
  margin-bottom: 14px;
}
.im-home-card h3 { margin: 0 0 8px; font-size: 17px; font-weight: 600; color: var(--im-text); }
.im-home-desc { color: var(--im-text-muted); font-size: 13.5px; line-height: 1.5; flex: 1; margin-bottom: 16px; }
.im-home-footer { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; }`,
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
