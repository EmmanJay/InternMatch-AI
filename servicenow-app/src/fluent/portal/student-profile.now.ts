import '@servicenow/sdk/global'
import { SPPage, SPWidget } from '@servicenow/sdk/core'
import { ROLES, TABLES } from '../constants'

export const imStudentProfileWidget = SPWidget({
  $id: Now.ID['im_widget_student_profile'],
  name: 'InternMatch Student Profile',
  id: 'im-student-profile',
  category: 'custom',
  description: 'Authenticated student profile form, single active PDF resume management, readable AI extraction, and student correction controls.',
  htmlTemplate: `
<div class="im-wrap">
  <div class="im-hero-banner">
    <div class="im-hero-main">
      <div class="im-hero-copy">
        <div class="im-hero-pill">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
          <span>{{data.periodLabel || 'Academic Period'}}</span>
        </div>
        <h2>My Student Profile &amp; Resume</h2>
        <p>Maintain your academic profile and a single active PDF resume so you are ready for review and internship matching.</p>
      </div>
      <div class="im-hero-art" aria-hidden="true">
        <svg width="92" height="92" viewBox="0 0 96 96" fill="none">
          <circle cx="48" cy="48" r="44" fill="#ccfbf1" fill-opacity="0.55"/>
          <rect x="26" y="20" width="44" height="56" rx="6" fill="#ffffff" stroke="#0f766e" stroke-width="2.5"/>
          <circle cx="48" cy="36" r="7" fill="#0f766e"/>
          <path d="M35 54C35 48.5 40.8 45 48 45C55.2 45 61 48.5 61 54" stroke="#0f766e" stroke-width="2.5" stroke-linecap="round"/>
          <line x1="35" y1="62" x2="61" y2="62" stroke="#94a3b8" stroke-width="2.5" stroke-linecap="round"/>
          <line x1="35" y1="68" x2="53" y2="68" stroke="#cbd5e1" stroke-width="2.5" stroke-linecap="round"/>
        </svg>
      </div>
    </div>
    <div class="im-hero-stats" ng-if="data.authorized">
      <div class="im-hero-stat">
        <div class="im-hero-stat-icon"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg></div>
        <div><div class="im-hero-stat-val">{{data.profile.sys_id ? (data.profile.profile_status_display || 'Saved') : 'New'}}</div><div class="im-hero-stat-lbl">Profile Status</div></div>
      </div>
      <div class="im-hero-stat">
        <div class="im-hero-stat-icon"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg></div>
        <div><div class="im-hero-stat-val">{{data.activeResume ? 'Active' : 'Missing'}}</div><div class="im-hero-stat-lbl">Active PDF Resume</div></div>
      </div>
      <div class="im-hero-stat">
        <div class="im-hero-stat-icon"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg></div>
        <div><div class="im-hero-stat-val">{{data.profile.consent_given ? (data.profile.extraction_status_display || 'Not Started') : 'Disabled'}}</div><div class="im-hero-stat-lbl">AI Extraction</div></div>
      </div>
    </div>
  </div>

  <div class="im-alert im-alert-danger" ng-if="data.errorMsg" role="alert">
    <strong>Error:</strong> {{data.errorMsg}}
  </div>
  <div class="im-alert im-alert-danger" ng-if="c.validationError" role="alert">
    <strong>Validation Error:</strong> {{c.validationError}}
  </div>
  <div class="im-alert im-alert-success" ng-if="c.successMsg" role="status">
    <span class="fa fa-check-circle" aria-hidden="true"></span> {{c.successMsg}}
  </div>

  <div class="row" ng-if="data.authorized && c.viewMode === 'profile'">
    <div class="col-md-7">
      <div class="im-card">
        <div class="im-card-header">
          <h3 class="im-card-title im-title-icon">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
            <span>Profile Details</span>
          </h3>
          <span class="im-pill im-pill-primary" ng-if="data.profile.sys_id">Status: {{data.profile.profile_status_display || data.profile.profile_status}}</span>
          <span class="im-pill im-pill-neutral" ng-if="!data.profile.sys_id">New Profile</span>
        </div>
        <div class="im-card-body">
          <form name="profileForm" ng-submit="c.saveProfile()" novalidate>
            <div class="im-alert im-alert-info" ng-if="data.enrollment && data.enrollment.enrolled" style="margin-bottom:14px;">
              <strong>Official Enrollment:</strong> {{data.enrollment.period_name}} &bull; Section <strong>{{data.enrollment.section_name}}</strong>
              <span ng-if="data.enrollment.adviser_name"> &bull; Primary Adviser: <strong>{{data.enrollment.adviser_name}}</strong></span>
              ({{data.enrollment.enrollment_status_display || data.enrollment.enrollment_status}}). Program and Year Level are locked to your official enrollment.
            </div>
            <div class="form-group">
              <label for="im-program">Academic Program <span class="text-danger">*</span></label>
              <input id="im-program" type="text" class="form-control" ng-model="c.form.program"
                     ng-disabled="data.enrollment && data.enrollment.enrolled"
                     placeholder="e.g. BS Computer Science, BS Information Technology" required />
              <small class="help-block text-info" ng-if="c.programHint">{{c.programHint}}</small>
            </div>

            <div class="row">
              <div class="col-sm-4">
                <div class="form-group">
                  <label for="im-year">Year Level (1&ndash;6) <span class="text-danger">*</span></label>
                  <input id="im-year" type="number" min="1" max="6" class="form-control" ng-model="c.form.year_level"
                         ng-disabled="data.enrollment && data.enrollment.enrolled" required />
                </div>
              </div>
              <div class="col-sm-8">
                <div class="form-group">
                  <label for="im-availability">Availability <span class="text-danger">*</span></label>
                  <input id="im-availability" type="text" class="form-control" ng-model="c.form.availability"
                         placeholder="e.g. Full-time May-Aug" required />
                </div>
              </div>
            </div>

            <div class="form-group">
              <label for="im-skills">Technical Skills <span class="text-danger">*</span></label>
              <textarea id="im-skills" rows="3" class="form-control" ng-model="c.form.skills"
                        placeholder="Comma-separated skills, e.g. ServiceNow, JavaScript, SQL" required></textarea>
            </div>

            <div class="form-group">
              <label for="im-interests">Interests <span class="text-danger">*</span></label>
              <textarea id="im-interests" rows="2" class="form-control" ng-model="c.form.interests"
                        placeholder="e.g. Backend Engineering, Cloud Automation" required></textarea>
            </div>

            <div class="row">
              <div class="col-sm-6">
                <div class="form-group">
                  <label for="im-industry">Preferred Internship Field / Industry</label>
                  <input id="im-industry" type="text" class="form-control" ng-model="c.form.preferred_industry"
                         placeholder="e.g. Enterprise Software" />
                </div>
              </div>
              <div class="col-sm-6">
                <div class="form-group">
                  <label for="im-location">Preferred Location</label>
                  <input id="im-location" type="text" class="form-control" ng-model="c.form.preferred_location"
                         placeholder="e.g. Cebu IT Park / Remote" />
                </div>
              </div>
            </div>

            <div class="im-consent-box">
              <label class="im-consent-label">
                <input type="checkbox" ng-model="c.form.consent_given" />
                <span>I consent to automated AI résumé parsing and skill extraction. <em>Disclosure:</em> When enabled, your uploaded PDF résumé is transmitted securely to the configured external AI service (Google Gemini) to extract structured qualifications. You can revoke consent at any time; manual profile entry and applications remain fully available without AI extraction.</span>
              </label>
            </div>

            <button type="submit" class="im-btn im-btn-primary" ng-disabled="c.saving">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>
              <span>{{c.saving ? 'Saving...' : 'Save Profile'}}</span>
            </button>
          </form>
        </div>
      </div>
    </div>

    <div class="col-md-5">
      <!-- Single Active Resume Card -->
      <div class="im-card">
        <div class="im-card-header">
          <h3 class="im-card-title im-title-icon">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
            <span>Active PDF Resume</span>
          </h3>
          <span class="im-pill" ng-class="data.activeResume ? 'im-pill-success' : 'im-pill-warning'">
            {{data.activeResume ? 'Active' : 'Required to Apply'}}
          </span>
        </div>
        <div class="im-card-body">
          <div class="im-empty" style="padding:18px;" ng-if="!data.profile.sys_id">
            <span class="fa fa-lock" aria-hidden="true"></span>
            Save your profile first before uploading your PDF resume.
          </div>
          <div ng-if="data.profile.sys_id">
            <div class="im-att-item" ng-if="data.activeResume" style="margin-bottom:14px;">
              <div class="im-att-info">
                <span class="fa fa-file-pdf-o text-danger" aria-hidden="true"></span>
                <div>
                  <div class="im-att-name">{{data.activeResume.file_name}}</div>
                  <div class="im-att-meta">{{data.activeResume.size_display}} &middot; Uploaded {{data.activeResume.sys_created_on}}</div>
                </div>
              </div>
              <button type="button" class="im-btn im-btn-ghost-danger im-btn-xs"
                      ng-click="c.removeAttachment(data.activeResume)" ng-disabled="c.removingId === data.activeResume.sys_id">
                {{c.removingId === data.activeResume.sys_id ? 'Removing...' : 'Remove'}}
              </button>
            </div>
            <p class="text-muted small" ng-if="!data.activeResume" style="margin-bottom:12px;">
              No active PDF résumé uploaded yet. One active PDF résumé is required before submitting internship applications.
            </p>

            <div class="form-group">
              <label for="im-resume-file">{{data.activeResume ? 'Replace Active PDF Resume (max 5 MB)' : 'Upload PDF Resume (max 5 MB)'}}</label>
              <input id="im-resume-file" type="file" accept=".pdf,application/pdf" class="form-control"
                     onchange="angular.element(this).scope().c.onFileSelected(this)" />
            </div>
            <button type="button" class="im-btn im-btn-secondary im-btn-sm" ng-click="c.uploadResume()" ng-disabled="!c.selectedFile || c.uploading">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
              <span>{{c.uploading ? 'Uploading &amp; Processing...' : (data.activeResume ? 'Replace Active Resume' : 'Upload PDF Resume')}}</span>
            </button>
            <p class="small text-muted" style="margin-top:8px;" ng-if="data.retiredResumeCount > 0">
              {{data.retiredResumeCount}} superseded résumé file(s) retained per institutional audit policy (not used for matching or adviser review).
            </p>
          </div>
        </div>
      </div>

      <!-- Compact AI Qualifications Summary Card (MA-01) -->
      <div class="im-card">
        <div class="im-card-header">
          <h3 class="im-card-title im-title-icon">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
            <span>AI Résumé Qualifications</span>
          </h3>
          <span class="im-pill" ng-class="data.profile.consent_given ? (data.profile.extraction_status === 'completed' || data.profile.extraction_status === 'verified' ? 'im-pill-success' : (data.profile.extraction_status === 'failed' ? 'im-pill-danger' : 'im-pill-neutral')) : 'im-pill-neutral'">
            {{data.profile.consent_given ? (data.profile.extraction_status_display || data.profile.extraction_status || 'Not Started') : 'Consent Disabled'}}
          </span>
        </div>
        <div class="im-card-body">
          <div class="im-alert im-alert-warning" ng-if="!data.profile.consent_given" style="margin-bottom:10px;">
            Automated résumé extraction is off. Your manual profile details remain active for matching and applications.
          </div>
          <div class="im-alert im-alert-info" ng-if="data.profile.consent_given && data.profile.extraction_status === 'processing'">
            Processing your active PDF résumé. Your manual profile remains usable in the meantime.
          </div>
          <div class="im-alert im-alert-danger" ng-if="data.profile.consent_given && data.profile.extraction_status === 'failed' && data.profile.extraction_error" role="alert">
            <strong>Extraction unavailable:</strong> {{data.profile.extraction_error}} You can still save your profile and apply normally.
          </div>

          <div ng-if="data.profile.consent_given && data.extractedView && data.extractedView.available">
            <p class="small text-muted" style="margin-bottom:10px;">
              Extracted highlights from your active résumé are included in internship matching unless excluded.
            </p>
            <div style="display:grid; grid-template-columns:repeat(3, minmax(0,1fr)); gap:8px; margin-bottom:12px;">
              <div style="padding:8px; border:1px solid var(--im-border); border-radius:8px; background:var(--im-bg); text-align:center;">
                <div class="im-mono" style="font-weight:700; font-size:15px;">{{c.includedSkillsCount()}} / {{data.extractedView.skills.length}}</div>
                <div style="font-size:11px; color:var(--im-text-muted);">Skills Active</div>
              </div>
              <div style="padding:8px; border:1px solid var(--im-border); border-radius:8px; background:var(--im-bg); text-align:center;">
                <div class="im-mono" style="font-weight:700; font-size:15px;">{{c.includedInterestsCount()}} / {{data.extractedView.interests.length}}</div>
                <div style="font-size:11px; color:var(--im-text-muted);">Interests Active</div>
              </div>
              <div style="padding:8px; border:1px solid var(--im-border); border-radius:8px; background:var(--im-bg); text-align:center;">
                <div class="im-mono" style="font-weight:700; font-size:15px;">{{c.activeSummaryCount()}}</div>
                <div style="font-size:11px; color:var(--im-text-muted);">Summaries</div>
              </div>
            </div>
            <button type="button" class="im-btn im-btn-primary im-btn-sm" style="width:100%;" ng-click="c.openAiQualifications()">
              Review AI Qualifications &rarr;
            </button>
          </div>

          <p class="small text-muted" ng-if="data.profile.consent_given && (!data.extractedView || !data.extractedView.available) && data.profile.extraction_status !== 'failed' && data.profile.extraction_status !== 'processing'">
            Upload a PDF résumé with consent enabled to extract readable skills, interests, experience, and certifications.
          </p>
        </div>
      </div>
    </div>
  </div>

  <!-- Dedicated AI Qualifications Review Screen (MA-01, MA-04, MA-05) -->
  <div ng-if="data.authorized && c.viewMode === 'ai_qualifications'">
    <div style="margin-bottom:14px; display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:10px;">
      <button type="button" class="im-btn im-btn-secondary im-btn-xs" ng-click="c.closeAiQualifications()">&larr; Back to Profile</button>
      <div style="display:flex; align-items:center; gap:8px;">
        <span class="im-pill im-pill-warning" ng-if="c.overrideState === 'saving'">Saving changes&hellip;</span>
        <span class="im-pill im-pill-success" ng-if="c.overrideState === 'saved'">All adjustments saved</span>
        <span class="im-pill im-pill-danger" ng-if="c.overrideState === 'error'">Save failed</span>
        <button type="button" class="im-btn im-btn-secondary im-btn-xs" ng-if="c.overrideState === 'error'" ng-click="c.retryOverrideSave()">Retry</button>
      </div>
    </div>

    <div class="im-card">
      <div class="im-card-header">
        <div>
          <h3 class="im-card-title">Review Extracted Résumé Qualifications</h3>
          <div class="small text-muted">Changes save automatically in the background without altering your manual profile or official academic record.</div>
        </div>
        <span class="im-pill im-pill-success">{{c.includedSkillsCount()}} skills &middot; {{c.includedInterestsCount()}} interests active</span>
      </div>
      <div class="im-card-body">
        <div class="im-alert im-alert-danger" ng-if="c.overrideError" role="alert">{{c.overrideError}}</div>

        <div class="im-ext-section" ng-if="data.extractedView.skills.length > 0">
          <div class="im-ext-label">Extracted Technical Skills <span class="text-muted" style="font-weight:400;">(click &minus; to exclude, + to restore)</span></div>
          <div class="im-chip-wrap">
            <button type="button" class="im-chip-toggle"
                    ng-repeat="sk in data.extractedView.skills track by $index"
                    ng-class="{'is-excluded': c.isSkillExcluded(sk)}"
                    ng-click="c.toggleExcludeSkill(sk)">
              <span>{{sk}}</span>
              <span aria-hidden="true">{{c.isSkillExcluded(sk) ? ' +' : ' &minus;'}}</span>
            </button>
          </div>
        </div>

        <div class="im-ext-section" ng-if="data.extractedView.interests.length > 0">
          <div class="im-ext-label">Extracted Career Interests <span class="text-muted" style="font-weight:400;">(click &minus; to exclude, + to restore)</span></div>
          <div class="im-chip-wrap">
            <button type="button" class="im-chip-toggle"
                    ng-repeat="it in data.extractedView.interests track by $index"
                    ng-class="{'is-excluded': c.isInterestExcluded(it)}"
                    ng-click="c.toggleExcludeInterest(it)">
              <span>{{it}}</span>
              <span aria-hidden="true">{{c.isInterestExcluded(it) ? ' +' : ' &minus;'}}</span>
            </button>
          </div>
        </div>

        <div class="im-ext-section">
          <label class="im-ext-label" for="im-custom-ext-skills">Supplemental Résumé Skills (optional)</label>
          <p class="small text-muted" style="margin:0 0 6px;">Add skills from your résumé that AI missed. These supplement your extracted résumé highlights for matching without altering your manual profile skills.</p>
          <input id="im-custom-ext-skills" type="text" class="form-control input-sm" ng-model="c.overrides.custom_skills"
                 ng-change="c.scheduleOverrideSave()"
                 placeholder="e.g. Docker, TypeScript, Figma" />
        </div>

        <div class="im-grid-2" style="margin-top:12px;">
          <div class="im-card" style="margin-bottom:0;" ng-if="data.extractedView.certifications">
            <div class="im-card-header">
              <h4 class="im-card-title" style="font-size:13.5px;">Certifications</h4>
              <button type="button" class="im-btn im-btn-xs" ng-class="c.overrides.hide_certifications ? 'im-btn-secondary' : 'im-btn-primary'" ng-click="c.toggleCardFlag('hide_certifications')">
                {{c.overrides.hide_certifications ? 'Excluded (Include)' : 'Included (Exclude)'}}
              </button>
            </div>
            <div class="im-card-body small" ng-class="{'text-muted': c.overrides.hide_certifications}">{{data.extractedView.certifications}}</div>
          </div>

          <div class="im-card" style="margin-bottom:0;" ng-if="data.extractedView.education_summary">
            <div class="im-card-header">
              <h4 class="im-card-title" style="font-size:13.5px;">Education Summary</h4>
              <button type="button" class="im-btn im-btn-xs" ng-class="c.overrides.hide_education ? 'im-btn-secondary' : 'im-btn-primary'" ng-click="c.toggleCardFlag('hide_education')">
                {{c.overrides.hide_education ? 'Excluded (Include)' : 'Included (Exclude)'}}
              </button>
            </div>
            <div class="im-card-body small" ng-class="{'text-muted': c.overrides.hide_education}">{{data.extractedView.education_summary}}</div>
          </div>
        </div>

        <div class="im-card" style="margin-top:12px; margin-bottom:0;" ng-if="data.extractedView.experience_summary">
          <div class="im-card-header">
            <h4 class="im-card-title" style="font-size:13.5px;">Experience Summary</h4>
            <button type="button" class="im-btn im-btn-xs" ng-class="c.overrides.hide_experience ? 'im-btn-secondary' : 'im-btn-primary'" ng-click="c.toggleCardFlag('hide_experience')">
              {{c.overrides.hide_experience ? 'Excluded (Include)' : 'Included (Exclude)'}}
            </button>
          </div>
          <div class="im-card-body small" ng-class="{'text-muted': c.overrides.hide_experience}">{{data.extractedView.experience_summary}}</div>
        </div>
      </div>
    </div>
  </div>
</div>`,
  customCss: `
.im-consent-box {
  background: var(--im-surface-subtle);
  border: 1px solid var(--im-border);
  border-radius: 8px;
  padding: 12px 14px;
  margin: 16px 0 20px;
}
.im-consent-label {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  font-weight: 500;
  font-size: 13px;
  margin: 0;
  cursor: pointer;
}
.im-att-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 12px;
  border: 1px solid var(--im-border);
  border-radius: 8px;
  background: var(--im-bg);
}
.im-att-info { display: flex; align-items: center; gap: 10px; min-width: 0; }
.im-att-name { font-weight: 600; font-size: 13px; word-break: break-word; }
.im-att-meta { font-size: 11.5px; color: var(--im-text-muted); }
.im-ext-section { margin-bottom: 12px; padding-bottom: 10px; border-bottom: 1px solid var(--im-border); }
.im-ext-section:last-of-type { border-bottom: none; padding-bottom: 0; }
.im-ext-head { display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap; }
.im-ext-label { font-size: 12px; font-weight: 600; color: var(--im-text); margin-bottom: 5px; display: block; }
.im-chip-wrap { display: flex; flex-wrap: wrap; gap: 6px; }
.im-chip-toggle {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3px 9px;
  border-radius: 999px;
  border: 1px solid #99f6e4;
  background: var(--im-primary-soft);
  color: var(--im-primary);
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
}
.im-chip-toggle.is-excluded {
  border-color: var(--im-border-strong);
  background: var(--im-surface-subtle);
  color: var(--im-text-muted);
  text-decoration: line-through;
}`,
  clientScript: `api.controller = function($scope, $timeout) {
  var c = this;
  c.viewMode = 'profile';
  c.saving = false;
  c.savingOverrides = false;
  c.overrideState = 'idle';
  c.overrideError = '';
  var overrideTimer = null;
  var pendingFlush = false;
  c.uploading = false;
  c.removingId = '';
  c.validationError = '';
  c.successMsg = '';
  c.selectedFile = null;

  c.openAiQualifications = function() {
    c.viewMode = 'ai_qualifications';
    c.overrideError = '';
  };
  c.closeAiQualifications = function() {
    c.viewMode = 'profile';
  };
  c.includedSkillsCount = function() {
    var list = (c.data.extractedView && c.data.extractedView.skills) || [];
    var n = 0;
    for (var i = 0; i < list.length; i++) if (!c.isSkillExcluded(list[i])) n++;
    return n;
  };
  c.includedInterestsCount = function() {
    var list = (c.data.extractedView && c.data.extractedView.interests) || [];
    var n = 0;
    for (var i = 0; i < list.length; i++) if (!c.isInterestExcluded(list[i])) n++;
    return n;
  };
  c.activeSummaryCount = function() {
    var v = c.data.extractedView || {};
    var n = 0;
    if (v.certifications && !c.overrides.hide_certifications) n++;
    if (v.experience_summary && !c.overrides.hide_experience) n++;
    if (v.education_summary && !c.overrides.hide_education) n++;
    return n;
  };

  function syncForm() {
    var p = c.data.profile || {};
    c.form = {
      program: p.program || '',
      year_level: p.year_level ? parseInt(p.year_level, 10) : '',
      skills: p.skills || '',
      interests: p.interests || '',
      preferred_industry: p.preferred_industry || '',
      preferred_location: p.preferred_location || '',
      availability: p.availability || '',
      consent_given: p.consent_given === true || p.consent_given === 'true' || p.consent_given === '1'
    };
    var ov = c.data.extractedOverrides || {};
    c.overrides = {
      excluded_skills: angular.isArray(ov.excluded_skills) ? ov.excluded_skills.slice() : [],
      excluded_interests: angular.isArray(ov.excluded_interests) ? ov.excluded_interests.slice() : [],
      custom_skills: ov.custom_skills || '',
      custom_interests: ov.custom_interests || '',
      hide_experience: Boolean(ov.hide_experience),
      hide_education: Boolean(ov.hide_education),
      hide_certifications: Boolean(ov.hide_certifications)
    };
  }
  syncForm();

  c.isSkillExcluded = function(sk) {
    var low = String(sk || '').trim().toLowerCase();
    return (c.overrides.excluded_skills || []).indexOf(low) !== -1;
  };
  c.toggleExcludeSkill = function(sk) {
    var low = String(sk || '').trim().toLowerCase();
    var idx = c.overrides.excluded_skills.indexOf(low);
    if (idx === -1) c.overrides.excluded_skills.push(low);
    else c.overrides.excluded_skills.splice(idx, 1);
    c.scheduleOverrideSave();
  };
  c.isInterestExcluded = function(it) {
    var low = String(it || '').trim().toLowerCase();
    return (c.overrides.excluded_interests || []).indexOf(low) !== -1;
  };
  c.toggleExcludeInterest = function(it) {
    var low = String(it || '').trim().toLowerCase();
    var idx = c.overrides.excluded_interests.indexOf(low);
    if (idx === -1) c.overrides.excluded_interests.push(low);
    else c.overrides.excluded_interests.splice(idx, 1);
    c.scheduleOverrideSave();
  };
  c.toggleCardFlag = function(key) {
    c.overrides[key] = !c.overrides[key];
    c.scheduleOverrideSave();
  };
  c.scheduleOverrideSave = function() {
    c.overrideState = 'saving';
    c.overrideError = '';
    if (overrideTimer) $timeout.cancel(overrideTimer);
    overrideTimer = $timeout(function() {
      c.flushOverrideSave();
    }, 350);
  };
  c.retryOverrideSave = function() {
    c.flushOverrideSave();
  };
  c.flushOverrideSave = function() {
    if (c.savingOverrides) {
      pendingFlush = true;
      return;
    }
    c.savingOverrides = true;
    c.overrideState = 'saving';
    c.overrideError = '';
    var snapshot = angular.copy(c.overrides);
    var expectedVer = (c.data.profile && c.data.profile.overrides_version) || 0;
    c.server.get({
      action: 'saveExtractionOverrides',
      overrides: snapshot,
      expectedVersion: expectedVer
    }).then(function(resp) {
      c.savingOverrides = false;
      var d = resp && resp.data;
      if (!d || d.errorMsg) {
        c.overrideState = 'error';
        c.overrideError = (d && d.errorMsg) || 'Could not save adjustments.';
        return;
      }
      if (d.profile) c.data.profile.overrides_version = d.profile.overrides_version;
      if (pendingFlush) {
        pendingFlush = false;
        c.flushOverrideSave();
      } else {
        c.overrideState = 'saved';
      }
    }, function() {
      c.savingOverrides = false;
      c.overrideState = 'error';
      c.overrideError = 'Network error while saving adjustments. Click Retry to save.';
    });
  };

  $scope.$watch(function() { return c.form && c.form.program; }, function(val) {
    var v = String(val || '').toLowerCase();
    if (v.indexOf('computer science') !== -1) {
      c.programHint = 'Suggested CS skills: Data Structures, JavaScript, Python, SQL, ServiceNow.';
    } else if (v.indexOf('information technology') !== -1 || v.indexOf('it') !== -1) {
      c.programHint = 'Suggested IT skills: Networking, Systems Admin, Cloud, SQL, ServiceNow.';
    } else if (v.trim()) {
      c.programHint = 'Include technical tools, languages, and coursework relevant to your program.';
    } else {
      c.programHint = '';
    }
  });

  c.saveProfile = function() {
    c.validationError = '';
    c.successMsg = '';
    c.data.errorMsg = '';

    var f = c.form || {};
    if (!f.program || !String(f.program).trim()) {
      c.validationError = 'Academic Program is required.';
      return;
    }
    var yr = parseInt(f.year_level, 10);
    if (isNaN(yr) || yr < 1 || yr > 6) {
      c.validationError = 'Year Level must be a number between 1 and 6.';
      return;
    }
    if (!f.availability || !String(f.availability).trim()) {
      c.validationError = 'Availability is required.';
      return;
    }
    if (!f.skills || !String(f.skills).trim()) {
      c.validationError = 'Technical Skills are required.';
      return;
    }
    if (!f.interests || !String(f.interests).trim()) {
      c.validationError = 'Interests are required.';
      return;
    }

    c.saving = true;
    c.server.get({
      action: 'saveProfile',
      form: f
    }).then(function(resp) {
      c.saving = false;
      if (resp && resp.data) {
        c.data = resp.data;
        c.validationError = '';
        if (!c.data.errorMsg) {
          syncForm();
          c.successMsg = c.data.successMsg || 'Profile saved successfully.';
        }
      }
    }, function() {
      c.saving = false;
      c.data.errorMsg = 'Network error while saving profile. Please try again.';
    });
  };

  c.saveExtractionOverrides = function() {
    c.validationError = '';
    c.successMsg = '';
    c.data.errorMsg = '';
    c.savingOverrides = true;
    c.server.get({
      action: 'saveExtractionOverrides',
      overrides: c.overrides
    }).then(function(resp) {
      c.savingOverrides = false;
      if (resp && resp.data) {
        c.data = resp.data;
        if (!c.data.errorMsg) {
          syncForm();
          c.successMsg = c.data.successMsg || 'Extraction adjustments saved and matches refreshed.';
        }
      }
    }, function() {
      c.savingOverrides = false;
      c.data.errorMsg = 'Network error while saving extraction adjustments.';
    });
  };

  c.onFileSelected = function(inputEl) {
    c.validationError = '';
    c.successMsg = '';
    var file = inputEl && inputEl.files && inputEl.files[0];
    if (!file) {
      c.selectedFile = null;
      $scope.$applyAsync();
      return;
    }
    if (file.name.toLowerCase().slice(-4) !== '.pdf') {
      c.validationError = 'Only PDF (.pdf) resume files are allowed.';
      c.selectedFile = null;
      inputEl.value = '';
      $scope.$applyAsync();
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      c.validationError = 'Resume file must be 5 MB or smaller.';
      c.selectedFile = null;
      inputEl.value = '';
      $scope.$applyAsync();
      return;
    }
    c.selectedFile = file;
    $scope.$applyAsync();
  };

  c.uploadResume = function() {
    if (!c.selectedFile) return;
    c.validationError = '';
    c.successMsg = '';
    c.uploading = true;

    var reader = new FileReader();
    reader.onerror = function() {
      c.uploading = false;
      c.data.errorMsg = 'Unable to read the selected PDF file.';
      $scope.$applyAsync();
    };
    reader.onload = function(evt) {
      var dataUrl = String(evt.target.result || '');
      var idx = dataUrl.indexOf('base64,');
      var b64 = idx !== -1 ? dataUrl.substring(idx + 7) : dataUrl;
      c.server.get({
        action: 'uploadResume',
        fileName: c.selectedFile.name,
        contentType: 'application/pdf',
        base64Data: b64
      }).then(function(resp) {
        c.uploading = false;
        if (resp && resp.data) {
          c.data = resp.data;
          c.validationError = '';
          if (!c.data.errorMsg) {
            c.selectedFile = null;
            var el = document.getElementById('im-resume-file');
            if (el) el.value = '';
            syncForm();
            c.successMsg = c.data.successMsg || 'Active PDF resume updated.';
          }
        }
      }, function() {
        c.uploading = false;
        c.data.errorMsg = 'Network error while uploading resume PDF. Please try again.';
      });
    };
    reader.readAsDataURL(c.selectedFile);
  };

  c.removeAttachment = function(att) {
    if (!att || !att.sys_id) return;
    c.validationError = '';
    c.successMsg = '';
    c.removingId = att.sys_id;
    c.server.get({
      action: 'removeAttachment',
      attachmentId: att.sys_id
    }).then(function(resp) {
      c.removingId = '';
      if (resp && resp.data) {
        c.data = resp.data;
        c.validationError = '';
        if (!c.data.errorMsg) {
          syncForm();
          c.successMsg = c.data.successMsg || 'Active resume removed.';
        }
      }
    }, function() {
      c.removingId = '';
      c.data.errorMsg = 'Network error while removing attachment. Please try again.';
    });
  };
};`,
  serverScript: `(function() {
  var uid = gs.getUserID();
  var TRUSTED_PROFILE_KEY = 'im_profile_trusted_write';
  function hasExplicitRole(userId, roleName) {
    var rGr = new GlideRecord('sys_user_has_role');
    rGr.addQuery('user', userId);
    rGr.addQuery('role.name', roleName);
    rGr.addQuery('state', 'active');
    rGr.setLimit(1);
    rGr.query();
    return rGr.hasNext();
  }
  var isStudent = hasExplicitRole(uid, '${ROLES.STUDENT}');
  data.authorized = isStudent;
  data.profile = {};
  data.attachments = [];
  data.activeResume = null;
  data.retiredResumeCount = 0;
  data.extractedView = { available: false };
  data.extractedOverrides = {};
  data.enrollment = { enrolled: false };
  data.periodLabel = 'Academic Period';
  data.errorMsg = '';
  data.successMsg = '';

  try {
    var acadSvc = new InternMatchAcademicService();
    var curPeriod = acadSvc.getCurrentPeriod();
    if (curPeriod && curPeriod.ok && curPeriod.data) {
      data.periodLabel = String(curPeriod.data.name || curPeriod.data.academic_year || 'Academic Period');
    }
  } catch (e) {}

  if (!data.authorized) {
    data.errorMsg = 'Access denied. Student role is required to manage a Student Profile.';
    return;
  }

  function trustedUpdateProfileFields(profileSysId, fieldsObj) {
    var pGr = new GlideRecord('${TABLES.PROFILE}');
    if (!pGr.get(String(profileSysId))) return false;
    var ks = Object.keys(fieldsObj || {});
    for (var i = 0; i < ks.length; i++) pGr.setValue(ks[i], fieldsObj[ks[i]]);
    var sess = gs.getSession();
    if (sess) sess.putClientData(TRUSTED_PROFILE_KEY, 'authorized:' + String(profileSysId));
    try {
      return Boolean(pGr.update());
    } finally {
      try { if (sess) sess.putClientData(TRUSTED_PROFILE_KEY, ''); } catch (_e) {}
    }
  }

  function formatBytes(n) {
    var num = parseInt(String(n || '0'), 10) || 0;
    if (num >= 1024 * 1024) return (Math.round((num / (1024 * 1024)) * 10) / 10) + ' MB';
    if (num >= 1024) return Math.round(num / 1024) + ' KB';
    return num + ' B';
  }

  function splitCsvDisplay(raw) {
    var s = String(raw || '').trim();
    if (!s) return [];
    var parts = s.split(/[,;\\n]+/);
    var out = [];
    var seen = {};
    for (var i = 0; i < parts.length; i++) {
      var item = String(parts[i] || '').trim();
      var low = item.toLowerCase();
      if (item && !seen[low]) {
        seen[low] = true;
        out.push(item);
      }
    }
    return out;
  }

  function loadOwnProfile() {
    var gr = new GlideRecordSecure('${TABLES.PROFILE}');
    gr.addQuery('user', uid);
    gr.setLimit(1);
    gr.query();
    if (!gr.next()) return null;
    return gr;
  }

  function populateResponse(gr) {
    if (!gr) {
      data.profile = {};
      data.attachments = [];
      data.activeResume = null;
      data.retiredResumeCount = 0;
      data.extractedView = { available: false };
      data.extractedOverrides = {};
      return;
    }
    var utils = new InternMatchUtils();
    var profId = gr.getUniqueValue();
    var consentGiven = gr.getValue('consent_given') == '1' || gr.getValue('consent_given') === 'true';
    var extStatus = String(gr.getValue('extraction_status') || '');
    var activeAttId = String(gr.getValue('active_resume_attachment') || '');
    var extAttId = String(gr.getValue('extracted_attachment_id') || '');

    var attGr = new GlideRecord('sys_attachment');
    attGr.addQuery('table_name', '${TABLES.PROFILE}');
    attGr.addQuery('table_sys_id', profId);
    attGr.orderByDesc('sys_created_on');
    attGr.query();
    var allAtts = [];
    var activeRow = null;
    while (attGr.next()) {
      var row = {
        sys_id: attGr.getUniqueValue(),
        file_name: String(attGr.getValue('file_name') || ''),
        size_bytes: String(attGr.getValue('size_bytes') || '0'),
        size_display: formatBytes(attGr.getValue('size_bytes')),
        sys_created_on: utils.formatPht(attGr.getValue('sys_created_on'))
      };
      allAtts.push(row);
      if (activeAttId && row.sys_id === activeAttId) {
        activeRow = row;
      }
    }
    // Safe legacy migration: if no active_resume_attachment set yet, use newest PDF attachment
    if (!activeRow && allAtts.length > 0) {
      activeRow = allAtts[0];
      activeAttId = activeRow.sys_id;
    }

    data.activeResume = activeRow;
    data.attachments = activeRow ? [activeRow] : [];
    data.retiredResumeCount = activeRow ? Math.max(0, allAtts.length - 1) : allAtts.length;

    data.profile = {
      sys_id: profId,
      program: String(gr.getValue('program') || ''),
      year_level: String(gr.getValue('year_level') || ''),
      skills: String(gr.getValue('skills') || ''),
      interests: String(gr.getValue('interests') || ''),
      preferred_industry: String(gr.getValue('preferred_industry') || ''),
      preferred_location: String(gr.getValue('preferred_location') || ''),
      availability: String(gr.getValue('availability') || ''),
      profile_status: String(gr.getValue('profile_status') || ''),
      profile_status_display: String(gr.getDisplayValue('profile_status') || ''),
      consent_given: consentGiven,
      consent_timestamp: utils.formatPht(gr.getValue('consent_timestamp')),
      extraction_status: extStatus,
      extraction_status_display: String(gr.getDisplayValue('extraction_status') || ''),
      last_extracted_at: utils.formatPht(gr.getValue('last_extracted_at')),
      extraction_error: String(gr.getValue('extraction_error') || ''),
      overrides_version: parseInt(String(gr.getValue('extracted_overrides_version') || '0'), 10) || 0
    };

    function cleanSubstantiveText(raw) {
      var s = String(raw || '').trim();
      if (!s) return '';
      var low = s.toLowerCase();
      var absencePatterns = ['none', 'n/a', 'not specified', 'not mentioned', 'not provided', 'no certifications', 'no experience', 'no education', 'none listed', 'none found'];
      for (var p = 0; p < absencePatterns.length; p++) {
        if (low === absencePatterns[p] || (s.length < 65 && low.indexOf(absencePatterns[p]) === 0)) return '';
      }
      return s;
    }

    // Parse readable extracted view (keep raw JSON internal, filter generic absence placeholders)
    var extView = { available: false, emptyExtraction: false, skills: [], interests: [], certifications: '', experience_summary: '', education_summary: '', source: '' };
    var attMatches = !activeAttId || !extAttId || activeAttId === extAttId;
    if (consentGiven && (extStatus === 'completed' || extStatus === 'verified') && attMatches) {
      try {
        var parsed = JSON.parse(String(gr.getValue('extracted_data_json') || '{}'));
        if (parsed && typeof parsed === 'object') {
          extView.skills = splitCsvDisplay(parsed.skills);
          extView.interests = splitCsvDisplay(parsed.interests);
          extView.certifications = cleanSubstantiveText(parsed.certifications);
          extView.experience_summary = cleanSubstantiveText(parsed.experience_summary);
          extView.education_summary = cleanSubstantiveText(parsed.education_summary);
          extView.source = parsed.source === 'gemini' ? 'Gemini AI' : String(parsed.source || '');
          extView.available = Boolean(
            extView.skills.length || extView.interests.length || extView.certifications || extView.experience_summary || extView.education_summary
          );
          if (!extView.available) extView.emptyExtraction = true;
        }
      } catch (_eParse) {}
    }
    data.extractedView = extView;

    var ovObj = {};
    try {
      ovObj = JSON.parse(String(gr.getValue('extracted_overrides_json') || '{}')) || {};
    } catch (_eOv) {}
    data.extractedOverrides = ovObj;

    data.enrollment = { enrolled: false };
    try {
      var enrSvc = new InternMatchEnrollmentService();
      var enrRes = enrSvc.getActiveEnrollmentForStudent(profId);
      if (enrRes && enrRes.ok && enrRes.data) {
        var advName = '';
        if (enrRes.data.section) {
          var sGr = new GlideRecordSecure('${TABLES.SECTION}');
          if (sGr.get(enrRes.data.section)) {
            advName = String(sGr.getDisplayValue('primary_adviser') || '');
          }
        }
        data.enrollment = {
          enrolled: true,
          period_name: enrRes.data.academic_period_name,
          section_name: enrRes.data.section_name,
          adviser_name: advName,
          enrollment_status: enrRes.data.status,
          enrollment_status_display: enrRes.data.status_label
        };
      }
    } catch (e2) {}
  }

  if (input && input.action === 'saveProfile' && input.form) {
    var f = input.form;
    var program = String(f.program || '').trim();
    var yearLevel = parseInt(f.year_level, 10);
    var skills = String(f.skills || '').trim();
    var interests = String(f.interests || '').trim();
    var prefInd = String(f.preferred_industry || '').trim();
    var prefLoc = String(f.preferred_location || '').trim();
    var availability = String(f.availability || '').trim();
    var consentBool = Boolean(f.consent_given);

    if (!program || isNaN(yearLevel) || yearLevel < 1 || yearLevel > 6 || !skills || !interests || !availability) {
      data.errorMsg = 'All required fields (Program, Year Level 1-6, Skills, Interests, Availability) must be valid.';
      populateResponse(loadOwnProfile());
      return;
    }

    var gr = loadOwnProfile();
    var isNew = false;
    var meaningfulChange = false;
    var consentChanged = false;
    if (!gr) {
      gr = new GlideRecordSecure('${TABLES.PROFILE}');
      gr.initialize();
      gr.setValue('user', uid);
      isNew = true;
      meaningfulChange = true;
    } else {
      try {
        var lockSvc = new InternMatchEnrollmentService();
        var lockCheck = lockSvc.getActiveEnrollmentForStudent(gr.getUniqueValue());
        if (lockCheck && lockCheck.ok && lockCheck.data) {
          program = String(gr.getValue('program') || program);
          yearLevel = parseInt(String(gr.getValue('year_level') || yearLevel), 10);
        }
      } catch (e3) {}
      var prevConsent = gr.getValue('consent_given') == '1' || gr.getValue('consent_given') === 'true';
      consentChanged = prevConsent !== consentBool;
      meaningfulChange =
        consentChanged ||
        String(gr.getValue('program') || '') !== program ||
        String(gr.getValue('year_level') || '') !== String(yearLevel) ||
        String(gr.getValue('skills') || '') !== skills ||
        String(gr.getValue('interests') || '') !== interests ||
        String(gr.getValue('preferred_industry') || '') !== prefInd ||
        String(gr.getValue('preferred_location') || '') !== prefLoc ||
        String(gr.getValue('availability') || '') !== availability;
    }

    if (isNew ? !gr.canCreate() : !gr.canWrite()) {
      data.errorMsg = 'You are not authorized to modify this profile.';
      populateResponse(loadOwnProfile());
      return;
    }

    gr.setValue('program', program);
    gr.setValue('year_level', yearLevel);
    gr.setValue('skills', skills);
    gr.setValue('interests', interests);
    gr.setValue('preferred_industry', prefInd);
    gr.setValue('preferred_location', prefLoc);
    gr.setValue('availability', availability);
    gr.setValue('consent_given', consentBool);

    var savedId = isNew ? gr.insert() : gr.update();
    if (!savedId) {
      data.errorMsg = 'Profile save was rejected by server validation.';
    } else {
      var targetProfId = isNew ? String(savedId) : gr.getUniqueValue();
      if (meaningfulChange) {
        try {
          var matchSvc = new InternMatchMatchingService();
          // Coalesced auto-refresh: skips if input fingerprint unchanged; deterministic fallback if AI disabled/revoked
          matchSvc.generateRecommendations(targetProfId, { auto: true, skipGemini: !consentBool && consentChanged });
          data.successMsg = 'Profile saved and internship recommendations updated.';
        } catch (_mErr) {
          data.successMsg = 'Profile saved and validated.';
        }
      } else {
        data.successMsg = 'Profile saved (no changes detected; recommendations unchanged).';
      }
    }
    populateResponse(loadOwnProfile());
    return;
  }

  if (input && input.action === 'saveExtractionOverrides' && input.overrides) {
    var ovProf = loadOwnProfile();
    if (!ovProf || !ovProf.canWrite() || String(ovProf.getValue('user') || '') !== String(uid)) {
      data.errorMsg = 'Profile not found or you do not have permission to update extraction adjustments.';
      populateResponse(ovProf);
      return;
    }
    var rawOv = input.overrides || {};
    var cleanOv = {
      excluded_skills: Array.isArray(rawOv.excluded_skills) ? rawOv.excluded_skills.slice(0, 50) : [],
      excluded_interests: Array.isArray(rawOv.excluded_interests) ? rawOv.excluded_interests.slice(0, 50) : [],
      custom_skills: String(rawOv.custom_skills || '').trim().substring(0, 500),
      custom_interests: String(rawOv.custom_interests || '').trim().substring(0, 500),
      hide_experience: Boolean(rawOv.hide_experience),
      hide_education: Boolean(rawOv.hide_education),
      hide_certifications: Boolean(rawOv.hide_certifications)
    };
    var curVer = parseInt(String(ovProf.getValue('extracted_overrides_version') || '0'), 10) || 0;
    var nextVer = curVer + 1;
    ovProf.setValue('extracted_overrides_json', JSON.stringify(cleanOv));
    ovProf.setValue('extracted_overrides_version', nextVer);
    if (!ovProf.update()) {
      data.errorMsg = 'Unable to save extraction adjustments.';
    } else {
      // Non-blocking: invalidate cache & mark matches stale immediately without blocking on a synchronous Gemini call (MA-04)
      trustedUpdateProfileFields(ovProf.getUniqueValue(), {
        semantic_cache_json: '',
        latest_match_status: 'stale'
      });
      data.successMsg = 'Extraction adjustments saved.';
      data.profile = { overrides_version: nextVer };
      return;
    }
    populateResponse(loadOwnProfile());
    return;
  }

  if (input && input.action === 'uploadResume') {
    var profGr = loadOwnProfile();
    if (!profGr || !profGr.canWrite() || String(profGr.getValue('user') || '') !== String(uid)) {
      data.errorMsg = 'Profile not found or you do not have permission to attach a resume.';
      populateResponse(profGr);
      return;
    }

    var MAX_BYTES = 5 * 1024 * 1024;
    var rawName = String(input.fileName || '').trim();
    var fileName = rawName.replace(/[\\\\/]+/g, '_');
    var b64 = String(input.base64Data || '').replace(/\\s+/g, '');

    if (!fileName || fileName.indexOf('..') !== -1 || fileName.toLowerCase().slice(-4) !== '.pdf') {
      data.errorMsg = 'Invalid file name: only PDF (.pdf) resume files are permitted. Your previous active résumé was preserved.';
      populateResponse(profGr);
      return;
    }
    if (!b64 || b64.length < 8 || b64.length % 4 !== 0 || !/^[A-Za-z0-9+/]+={0,2}$/.test(b64)) {
      data.errorMsg = 'Upload rejected: empty or malformed base64 file payload. Your previous active résumé was preserved.';
      populateResponse(profGr);
      return;
    }

    var padding = b64.slice(-2) === '==' ? 2 : (b64.slice(-1) === '=' ? 1 : 0);
    var byteLen = (b64.length * 3) / 4 - padding;
    if (byteLen <= 0 || byteLen > MAX_BYTES) {
      data.errorMsg = byteLen <= 0
        ? 'Upload rejected: resume file is empty. Your previous active résumé was preserved.'
        : 'Upload rejected: resume file exceeds the 5 MB server-side size limit. Your previous active résumé was preserved.';
      populateResponse(profGr);
      return;
    }

    function decodePrefixBytes(b64Str, count) {
      var alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
      var out = [];
      for (var i = 0; i < b64Str.length && out.length < count; i += 4) {
        var c0 = alphabet.indexOf(b64Str.charAt(i));
        var c1 = alphabet.indexOf(b64Str.charAt(i + 1));
        var c2 = alphabet.indexOf(b64Str.charAt(i + 2));
        var c3 = alphabet.indexOf(b64Str.charAt(i + 3));
        if (c0 < 0 || c1 < 0) break;
        out.push((c0 << 2) | (c1 >> 4));
        if (c2 >= 0 && out.length < count) out.push(((c1 & 15) << 4) | (c2 >> 2));
        if (c3 >= 0 && out.length < count) out.push(((c2 & 3) << 6) | c3);
      }
      return out;
    }

    var hdr = decodePrefixBytes(b64.substring(0, 12), 5);
    var isPdfSig = hdr.length >= 5 && hdr[0] === 37 && hdr[1] === 80 && hdr[2] === 68 && hdr[3] === 70 && hdr[4] === 45;
    if (!isPdfSig) {
      data.errorMsg = 'Upload rejected: file content does not begin with a valid PDF (%PDF-) header signature. Your previous active résumé was preserved.';
      populateResponse(profGr);
      return;
    }

    // Stage new attachment first; only activate if write succeeds (prior active resume preserved on failure)
    var gsa = new GlideSysAttachment();
    var attId = '';
    if (typeof gsa.writeBase64 === 'function') {
      attId = String(gsa.writeBase64(profGr, fileName, 'application/pdf', b64) || '');
    } else {
      var bytes = GlideStringUtil.base64DecodeAsBytes(b64);
      attId = String(gsa.write(profGr, fileName, 'application/pdf', bytes) || '');
    }
    if (!attId) {
      data.errorMsg = 'Failed to store PDF attachment. Your previous active résumé was preserved.';
      populateResponse(profGr);
      return;
    }

    // Activate new resume & invalidate stale extraction/cache (superseded files retained per retention policy)
    var pId = profGr.getUniqueValue();
    trustedUpdateProfileFields(pId, {
      active_resume_attachment: attId,
      extraction_status: 'not_started',
      extraction_error: '',
      extracted_attachment_id: '',
      semantic_cache_json: '',
      latest_match_status: 'stale'
    });

    var hasConsent = profGr.getValue('consent_given') == '1' || profGr.getValue('consent_given') === 'true';
    if (hasConsent) {
      try {
        var docProc = new InternMatchDocumentProcessor();
        var extRes = docProc.processResume(pId, attId);
        if (extRes && extRes.success) {
          data.successMsg = 'Active PDF résumé updated, qualifications extracted, and internship recommendations refreshed.';
        } else {
          data.successMsg = 'Active PDF résumé uploaded. Automatic extraction was unavailable, so your manual profile remains active.';
        }
      } catch (_exErr) {
        data.successMsg = 'Active PDF résumé uploaded. Extraction will be retried later.';
      }
    } else {
      data.successMsg = 'Active PDF résumé uploaded (AI extraction is disabled without consent).';
    }
    populateResponse(loadOwnProfile());
    return;
  }

  if (input && input.action === 'removeAttachment' && input.attachmentId) {
    var ownerProf = loadOwnProfile();
    if (!ownerProf || !ownerProf.canWrite() || String(ownerProf.getValue('user') || '') !== String(uid)) {
      data.errorMsg = 'Profile not found or you do not have permission to remove attachments.';
      populateResponse(ownerProf);
      return;
    }
    var targetAttId = String(input.attachmentId || '').trim();
    var targetAtt = new GlideRecord('sys_attachment');
    if (!targetAtt.get(targetAttId) ||
        String(targetAtt.getValue('table_name') || '') !== '${TABLES.PROFILE}' ||
        String(targetAtt.getValue('table_sys_id') || '') !== String(ownerProf.getUniqueValue())) {
      data.errorMsg = 'Attachment not found on your profile or access denied.';
      populateResponse(ownerProf);
      return;
    }
    new GlideSysAttachment().deleteAttachment(targetAttId);
    var ownPid = ownerProf.getUniqueValue();
    trustedUpdateProfileFields(ownPid, {
      active_resume_attachment: '',
      extraction_status: 'not_started',
      extraction_error: '',
      extracted_attachment_id: '',
      extracted_data_json: '',
      semantic_cache_json: '',
      latest_match_status: 'stale'
    });
    try {
      new InternMatchMatchingService().generateRecommendations(ownPid, { auto: true, skipGemini: true });
    } catch (_rmErr) {}
    data.successMsg = 'Active résumé removed and extracted qualifications cleared. Upload a new PDF résumé before applying.';
    populateResponse(loadOwnProfile());
    return;
  }

  populateResponse(loadOwnProfile());
})();`,
})

export const imProfilePage = SPPage({
  pageId: 'im_profile',
  title: 'InternMatch AI — My Profile',
  category: 'custom',
  roles: [ROLES.STUDENT, ROLES.ADMIN],
  containers: [
    {
      $id: Now.ID['im_profile_container'],
      width: 'container',
      rows: [
        {
          $id: Now.ID['im_profile_row'],
          columns: [
            {
              $id: Now.ID['im_profile_col'],
              size: 12,
              instances: [
                {
                  $id: Now.ID['im_profile_inst'],
                  widget: imStudentProfileWidget,
                },
              ],
            },
          ],
        },
      ],
    },
  ],
})
