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
  <div class="im-bg-arc im-bg-arc-tl" aria-hidden="true"></div>
  <div class="im-bg-arc im-bg-arc-br" aria-hidden="true"></div>
  <div class="im-login-card">
    <div class="im-login-top">
      <div class="im-login-brand">
        <span class="im-brand-icon" aria-hidden="true">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>
          </svg>
        </span>
        <span class="im-login-brand-name">InternMatch</span>
        <span class="im-login-brand-ai">AI</span>
      </div>
    </div>

    <h1 class="im-login-title">Welcome Back</h1>
    <p class="im-login-sub">Log in to access your internship portal and workspace.</p>

    <div class="im-alert im-alert-danger" ng-if="c.errorMsg" role="alert">
      <strong>Sign-in failed:</strong> {{c.errorMsg}}
    </div>

    <form method="POST" action="/login.do" ng-submit="c.onSubmit($event)">
      <input type="hidden" name="sys_action" value="sysverb_login" />
      <input type="hidden" name="sysparm_goto_url" value="/internmatch" />
      <input type="hidden" name="sysparm_redirect_url" value="/internmatch" />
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
          <input id="im-login-pass" name="user_password" type="{{c.showPassword ? 'text' : 'password'}}" ng-model="c.password"
                 placeholder="Enter your password" autocomplete="current-password" required />
          <button type="button" class="im-eye-btn" ng-click="c.showPassword = !c.showPassword" aria-label="Toggle password visibility">
            <svg ng-if="!c.showPassword" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
            <svg ng-if="c.showPassword" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
          </button>
        </div>
      </div>

      <button type="submit" class="im-btn im-btn-primary im-login-btn" ng-disabled="c.submitting">
        <span>{{c.submitting ? 'Logging in...' : 'Log in'}}</span>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
      </button>
    </form>

    <div class="im-login-foot">
      Sign in with your assigned InternMatch AI credentials. If prompted to update a temporary password on first login, return to <code>/internmatch</code> after completing the change.
    </div>
  </div>
</div>`,
    customCss: `
.im-login-stage {
  position: fixed;
  inset: 0;
  z-index: 500;
  overflow-y: auto;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 36px 16px;
  background-color: #f3faf9;
  background-image: radial-gradient(#cbe3df 1px, transparent 1px);
  background-size: 22px 22px;
}
.im-bg-arc {
  position: fixed;
  border-radius: 999px;
  pointer-events: none;
  z-index: 0;
}
.im-bg-arc-tl {
  width: 520px;
  height: 520px;
  top: -220px;
  left: -180px;
  background: radial-gradient(circle at center, rgba(15, 118, 110, 0.14) 0%, rgba(20, 184, 166, 0.08) 55%, transparent 72%);
  box-shadow: 0 0 0 70px rgba(15, 118, 110, 0.045);
}
.im-bg-arc-br {
  width: 560px;
  height: 560px;
  bottom: -240px;
  right: -190px;
  background: radial-gradient(circle at center, rgba(15, 118, 110, 0.15) 0%, rgba(20, 184, 166, 0.08) 55%, transparent 72%);
  box-shadow: 0 0 0 80px rgba(15, 118, 110, 0.045);
}
.im-login-card {
  position: relative;
  z-index: 1;
  width: 100%;
  max-width: 420px;
  background: linear-gradient(135deg, rgba(204, 251, 241, 0.38) 0%, #ffffff 28%, #ffffff 74%, rgba(204, 251, 241, 0.34) 100%);
  border: 1px solid #e2ecea;
  border-radius: 18px;
  box-shadow: 0 18px 44px rgba(15, 23, 42, 0.08);
  padding: 34px 30px 26px;
}
.im-login-top {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 16px;
}
.im-login-brand {
  display: inline-flex;
  align-items: center;
  gap: 7px;
}
.im-brand-icon {
  color: var(--im-primary);
  display: inline-flex;
  align-items: center;
}
.im-login-brand-name {
  font-size: 16.5px;
  font-weight: 700;
  color: var(--im-text);
  letter-spacing: -0.02em;
}
.im-login-brand-ai {
  font-size: 16.5px;
  font-weight: 700;
  color: var(--im-primary);
}
.im-eye-btn {
  border: none;
  background: transparent;
  padding: 2px;
  color: var(--im-text-muted);
  cursor: pointer;
  display: inline-flex;
  align-items: center;
}
.im-eye-btn:hover { color: var(--im-text); }
.im-login-title {
  margin: 0 0 6px;
  font-size: 24px;
  font-weight: 700;
  letter-spacing: -0.025em;
  color: var(--im-text);
  text-align: center;
}
.im-login-sub {
  margin: 0 0 22px;
  font-size: 13.5px;
  color: var(--im-text-muted);
  line-height: 1.5;
  text-align: center;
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
  c.showPassword = false;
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
