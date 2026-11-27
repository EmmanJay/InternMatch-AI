import '@servicenow/sdk/global'
import { SPPage, SPWidget } from '@servicenow/sdk/core'

export const imLoginWidget = SPWidget({
    $id: Now.ID['im_widget_login'],
    name: 'InternMatch Custom Login',
    id: 'im-login',
    category: 'custom',
    public: true,
    description: 'Custom public login page widget for InternMatch AI Service Portal with seamless geometric background.',
    htmlTemplate: `
<div class="im-login-stage">
  <div class="im-login-card">
    <div class="im-login-top">
      <div class="im-login-brand">
        <span class="im-brand-mark" aria-hidden="true">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>
          </svg>
        </span>
        <span class="im-login-brand-name">InternMatch</span>
        <span class="im-brand-tag">AI</span>
      </div>
      <div class="im-hero-pill" style="margin-bottom:0;">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
        <span>AY 2026&ndash;2027</span>
      </div>
    </div>

    <h1 class="im-login-title">Sign in to your portal</h1>
    <p class="im-login-sub">Access your internship profile, AI-assisted matches, applications, and adviser review workspace.</p>

    <div class="im-alert im-alert-danger" ng-if="c.errorMsg" role="alert">
      <strong>Sign-in failed:</strong> {{c.errorMsg}}
    </div>

    <form method="POST" action="/login.do" ng-submit="c.onSubmit($event)">
      <input type="hidden" name="sys_action" value="sysverb_login" />
      <input type="hidden" name="sysparm_goto_url" value="/internmatch" />
      <input type="hidden" name="sysparm_login_url" value="/internmatch?id=im_login" />
      <input type="hidden" name="sys_ck" ng-value="c.gck" />

      <div class="im-login-field">
        <label for="im-login-user">Username</label>
        <div class="im-login-input-wrap">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
          <input id="im-login-user" name="user_name" type="text" ng-model="c.username"
                 placeholder="e.g. im_student_a" autocomplete="username" required />
        </div>
      </div>

      <div class="im-login-field">
        <label for="im-login-pass">Password</label>
        <div class="im-login-input-wrap">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
          <input id="im-login-pass" name="user_password" type="password" ng-model="c.password"
                 placeholder="Enter your password" autocomplete="current-password" required />
        </div>
      </div>

      <button type="submit" class="im-btn im-btn-primary im-login-btn" ng-disabled="c.submitting">
        <span>{{c.submitting ? 'Signing in...' : 'Sign in to InternMatch AI'}}</span>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
      </button>
    </form>

    <div class="im-login-foot">
      Use your assigned ServiceNow Student, Adviser, or Administrator credentials.
    </div>
  </div>
</div>`,
    customCss: `
.im-login-stage {
  min-height: calc(100vh - 160px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 36px 16px;
  border-radius: 16px;
  background-color: #f8fafc;
  background-image:
    radial-gradient(#cbd5e1 1.15px, transparent 1.15px),
    radial-gradient(at 85% 15%, rgba(15, 118, 110, 0.1) 0px, transparent 52%),
    radial-gradient(at 15% 85%, rgba(13, 148, 136, 0.08) 0px, transparent 52%);
  background-size: 24px 24px, 100% 100%, 100% 100%;
}
.im-login-card {
  width: 100%;
  max-width: 430px;
  background: #ffffff;
  border: 1px solid var(--im-border);
  border-radius: 16px;
  box-shadow: 0 14px 36px rgba(15, 23, 42, 0.07);
  padding: 30px 28px 24px;
}
.im-login-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
}
.im-login-brand {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}
.im-login-brand-name {
  font-size: 16px;
  font-weight: 700;
  color: var(--im-text);
  letter-spacing: -0.02em;
}
.im-login-title {
  margin: 0 0 6px;
  font-size: 23px;
  font-weight: 700;
  letter-spacing: -0.025em;
  color: var(--im-text);
}
.im-login-sub {
  margin: 0 0 22px;
  font-size: 13.5px;
  color: var(--im-text-muted);
  line-height: 1.5;
}
.im-login-field { margin-bottom: 16px; }
.im-login-field label {
  display: block;
  font-size: 13px;
  font-weight: 600;
  color: var(--im-text);
  margin-bottom: 6px;
}
.im-login-input-wrap {
  display: flex;
  align-items: center;
  gap: 9px;
  border: 1px solid var(--im-border-strong);
  border-radius: 9px;
  padding: 9px 12px;
  background: #ffffff;
  color: var(--im-text-muted);
  transition: var(--im-transition);
}
.im-login-input-wrap:focus-within {
  border-color: var(--im-primary);
  box-shadow: 0 0 0 3px rgba(15, 118, 110, 0.16);
  color: var(--im-primary);
}
.im-login-input-wrap input {
  border: none;
  outline: none;
  width: 100%;
  font-size: 14px;
  color: var(--im-text);
  background: transparent;
}
.im-login-btn {
  width: 100%;
  padding: 10px 16px;
  font-size: 14px;
  font-weight: 600;
  margin-top: 6px;
}
.im-login-foot {
  margin-top: 18px;
  padding-top: 14px;
  border-top: 1px solid var(--im-border);
  font-size: 12px;
  color: var(--im-text-muted);
  text-align: center;
}`,
    clientScript: `api.controller = function($location, $window) {
  var c = this;
  c.username = '';
  c.password = '';
  c.submitting = false;
  c.gck = $window.g_ck || '';

  if (c.data && c.data.loggedIn) {
    $window.location.href = '/internmatch?id=im_home';
    return;
  }

  var q = $location.search() || {};
  if (q.sysparm_error || q.login_failed) {
    c.errorMsg = q.sysparm_error || 'Invalid username or password. Please try again.';
  } else {
    c.errorMsg = '';
  }

  c.onSubmit = function(evt) {
    if (!c.username || !c.password) {
      if (evt) evt.preventDefault();
      c.errorMsg = 'Please enter both username and password.';
      return false;
    }
    c.submitting = true;
    return true;
  };
};`,
    serverScript: `(function() {
  data.loggedIn = gs.isLoggedIn();
})();`,
})

export const imLoginPage = SPPage({
    pageId: 'im_login',
    title: 'InternMatch AI — Sign In',
    category: 'custom',
    public: true,
    containers: [
        {
            $id: Now.ID['im_login_container'],
            width: 'container-fluid',
            rows: [
                {
                    $id: Now.ID['im_login_row'],
                    columns: [
                        {
                            $id: Now.ID['im_login_col'],
                            size: 12,
                            instances: [
                                {
                                    $id: Now.ID['im_login_inst'],
                                    widget: imLoginWidget,
                                },
                            ],
                        },
                    ],
                },
            ],
        },
    ],
})
