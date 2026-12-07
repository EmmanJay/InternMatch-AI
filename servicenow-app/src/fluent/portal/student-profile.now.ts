import '@servicenow/sdk/global'
import { SPPage, SPWidget } from '@servicenow/sdk/core'
import { ROLES, TABLES } from '../constants'

export const imStudentProfileWidget = SPWidget({
  $id: Now.ID['im_widget_student_profile'],
  name: 'InternMatch Student Profile',
  id: 'im-student-profile',
  category: 'custom',
  description: 'Authenticated student profile form, client/server validation, and PDF resume upload surface.',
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
        <p>Complete your academic profile and upload your PDF resume so you are ready for review and placement matching.</p>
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
        <div><div class="im-hero-stat-val im-mono">{{data.attachments.length}}</div><div class="im-hero-stat-lbl">PDF Attachments</div></div>
      </div>
      <div class="im-hero-stat">
        <div class="im-hero-stat-icon"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg></div>
        <div><div class="im-hero-stat-val">{{data.profile.extraction_status_display || 'Not Started'}}</div><div class="im-hero-stat-lbl">AI Extraction</div></div>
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

  <div class="row" ng-if="data.authorized">
    <div class="col-md-8">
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
                         placeholder="e.g. Cebu / Remote" />
                </div>
              </div>
            </div>

            <div class="im-consent-box">
              <label class="im-consent-label">
                <input type="checkbox" ng-model="c.form.consent_given" />
                <span>I consent to automated resume parsing and skill extraction (when AI extraction is enabled).</span>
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

    <div class="col-md-4">
      <div class="im-card">
        <div class="im-card-header">
          <h3 class="im-card-title im-title-icon">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
            <span>Resume &amp; Documents (PDF)</span>
          </h3>
        </div>
        <div class="im-card-body">
          <div class="im-empty" style="padding:18px;" ng-if="!data.profile.sys_id">
            <span class="fa fa-lock" aria-hidden="true"></span>
            Save your profile first before uploading your PDF resume.
          </div>
          <div ng-if="data.profile.sys_id">
            <div class="form-group">
              <label for="im-resume-file">Select PDF Resume (max 5 MB)</label>
              <input id="im-resume-file" type="file" accept=".pdf,application/pdf" class="form-control"
                     onchange="angular.element(this).scope().c.onFileSelected(this)" />
            </div>
            <button type="button" class="im-btn im-btn-secondary im-btn-sm" ng-click="c.uploadResume()" ng-disabled="!c.selectedFile || c.uploading">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
              <span>{{c.uploading ? 'Uploading...' : 'Upload PDF Resume'}}</span>
            </button>

            <hr style="border-color: var(--im-border); margin: 18px 0;" />
            <h5 style="font-weight:600; margin-bottom:10px;">Uploaded Attachments ({{data.attachments.length}})</h5>
            <p class="text-muted small" ng-if="data.attachments.length === 0">No resume attachments uploaded yet.</p>
            <div class="im-att-list" ng-if="data.attachments.length > 0">
              <div class="im-att-item" ng-repeat="att in data.attachments track by att.sys_id">
                <div class="im-att-info">
                  <span class="fa fa-file-pdf-o text-danger" aria-hidden="true"></span>
                  <div>
                    <div class="im-att-name">{{::att.file_name}}</div>
                    <div class="im-att-meta">{{::att.size_bytes}} bytes &middot; {{::att.sys_created_on}}</div>
                  </div>
                </div>
                <button type="button" class="im-btn im-btn-ghost-danger im-btn-xs"
                        ng-click="c.removeAttachment(att)" ng-disabled="c.removingId === att.sys_id">
                  {{c.removingId === att.sys_id ? 'Removing...' : 'Remove'}}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="im-card">
        <div class="im-card-header">
          <h3 class="im-card-title im-title-icon">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
            <span>AI Extraction Status</span>
          </h3>
          <span class="im-pill im-pill-neutral">{{data.profile.extraction_status_display || data.profile.extraction_status || 'Not Started'}}</span>
        </div>
        <div class="im-card-body">
          <p class="small text-muted" ng-if="data.profile.consent_timestamp">Consent recorded: {{::data.profile.consent_timestamp}}</p>
          <div class="im-alert im-alert-danger" ng-if="data.profile.extraction_status === 'failed' && data.profile.extraction_error" role="alert">
            <strong>Extraction failed:</strong> {{data.profile.extraction_error}}
          </div>
          <div class="im-extracted-box" ng-if="data.profile.extracted_data_json && data.profile.extraction_status === 'completed'">
            <strong>Latest AI extraction (review before applying extracted values manually):</strong>
            <pre class="im-extracted-json im-mono">{{data.profile.extracted_data_json}}</pre>
          </div>
          <p class="small text-muted" style="margin-top:8px;" ng-if="data.profile.consent_given">
            After you upload a PDF résumé with consent enabled, the IM Extract Student Resume flow runs automatically and updates extraction status on this profile.
          </p>
        </div>
      </div>
    </div>
  </div>
</div>`,
  customCss: `
.im-extracted-box {
  margin-top: 10px;
  font-size: 12.5px;
}
.im-extracted-json {
  margin-top: 6px;
  max-height: 180px;
  overflow: auto;
  font-size: 11px;
  background: var(--im-surface-subtle);
  border: 1px solid var(--im-border);
  border-radius: 8px;
  padding: 8px;
  white-space: pre-wrap;
}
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
  font-size: 13.5px;
  margin: 0;
  cursor: pointer;
}
.im-att-list { display: flex; flex-direction: column; gap: 8px; }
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
.im-att-meta { font-size: 11.5px; color: var(--im-text-muted); }`,
  clientScript: `api.controller = function($scope) {
  var c = this;
  c.saving = false;
  c.uploading = false;
  c.removingId = '';
  c.validationError = '';
  c.successMsg = '';
  c.selectedFile = null;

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
  }
  syncForm();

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
            c.successMsg = c.data.successMsg || 'Resume PDF uploaded and linked to your profile.';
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
          c.successMsg = c.data.successMsg || 'Attachment removed.';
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

  function loadOwnProfile() {
    var gr = new GlideRecordSecure('${TABLES.PROFILE}');
    gr.addQuery('user', uid);
    gr.setLimit(1);
    gr.query();
    if (!gr.next()) {
      return null;
    }
    return gr;
  }

  function populateResponse(gr) {
    if (!gr) {
      data.profile = {};
      data.attachments = [];
      return;
    }
    data.profile = {
      sys_id: gr.getUniqueValue(),
      program: String(gr.getValue('program') || ''),
      year_level: String(gr.getValue('year_level') || ''),
      skills: String(gr.getValue('skills') || ''),
      interests: String(gr.getValue('interests') || ''),
      preferred_industry: String(gr.getValue('preferred_industry') || ''),
      preferred_location: String(gr.getValue('preferred_location') || ''),
      availability: String(gr.getValue('availability') || ''),
      profile_status: String(gr.getValue('profile_status') || ''),
      profile_status_display: String(gr.getDisplayValue('profile_status') || ''),
      consent_given: gr.getValue('consent_given') == '1' || gr.getValue('consent_given') === 'true',
      consent_timestamp: String(gr.getDisplayValue('consent_timestamp') || ''),
      extraction_status: String(gr.getValue('extraction_status') || ''),
      extraction_status_display: String(gr.getDisplayValue('extraction_status') || ''),
      extracted_data_json: String(gr.getValue('extracted_data_json') || ''),
      extraction_error: String(gr.getValue('extraction_error') || '')
    };

    var attGr = new GlideRecord('sys_attachment');
    attGr.addQuery('table_name', '${TABLES.PROFILE}');
    attGr.addQuery('table_sys_id', gr.getUniqueValue());
    attGr.orderByDesc('sys_created_on');
    attGr.query();
    var list = [];
    while (attGr.next()) {
      list.push({
        sys_id: attGr.getUniqueValue(),
        file_name: String(attGr.getValue('file_name') || ''),
        size_bytes: String(attGr.getValue('size_bytes') || '0'),
        sys_created_on: String(attGr.getDisplayValue('sys_created_on') || '')
      });
    }
    data.attachments = list;
    data.enrollment = { enrolled: false };
    try {
      var enrSvc = new InternMatchEnrollmentService();
      var enrRes = enrSvc.getActiveEnrollmentForStudent(gr.getUniqueValue());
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
    var availability = String(f.availability || '').trim();

    if (!program || isNaN(yearLevel) || yearLevel < 1 || yearLevel > 6 || !skills || !interests || !availability) {
      data.errorMsg = 'All required fields (Program, Year Level 1-6, Skills, Interests, Availability) must be valid.';
      populateResponse(loadOwnProfile());
      return;
    }

    var gr = loadOwnProfile();
    var isNew = false;
    if (!gr) {
      gr = new GlideRecordSecure('${TABLES.PROFILE}');
      gr.initialize();
      gr.setValue('user', uid);
      isNew = true;
    } else {
      try {
        var lockSvc = new InternMatchEnrollmentService();
        var lockCheck = lockSvc.getActiveEnrollmentForStudent(gr.getUniqueValue());
        if (lockCheck && lockCheck.ok && lockCheck.data) {
          program = String(gr.getValue('program') || program);
          yearLevel = parseInt(String(gr.getValue('year_level') || yearLevel), 10);
        }
      } catch (e3) {}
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
    gr.setValue('preferred_industry', String(f.preferred_industry || '').trim());
    gr.setValue('preferred_location', String(f.preferred_location || '').trim());
    gr.setValue('availability', availability);
    gr.setValue('consent_given', f.consent_given ? true : false);

    var savedId = isNew ? gr.insert() : gr.update();
    if (!savedId) {
      data.errorMsg = 'Profile save was rejected by server validation.';
    } else {
      data.successMsg = 'Profile saved and validated.';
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
      data.errorMsg = 'Invalid file name: only PDF (.pdf) resume files are permitted.';
      populateResponse(profGr);
      return;
    }
    if (!b64 || b64.length < 8 || b64.length % 4 !== 0 || !/^[A-Za-z0-9+/]+={0,2}$/.test(b64)) {
      data.errorMsg = 'Upload rejected: empty or malformed base64 file payload.';
      populateResponse(profGr);
      return;
    }

    var padding = b64.slice(-2) === '==' ? 2 : (b64.slice(-1) === '=' ? 1 : 0);
    var byteLen = (b64.length * 3) / 4 - padding;
    if (byteLen <= 0) {
      data.errorMsg = 'Upload rejected: resume file is empty.';
      populateResponse(profGr);
      return;
    }
    if (byteLen > MAX_BYTES) {
      data.errorMsg = 'Upload rejected: resume file exceeds the 5 MB server-side size limit.';
      populateResponse(profGr);
      return;
    }

    // Pure scoped base64 header check for PDF magic signature (%PDF- = 0x25 0x50 0x44 0x46 0x2D)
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
      data.errorMsg = 'Upload rejected: file content does not begin with a valid PDF (%PDF-) header signature.';
      populateResponse(profGr);
      return;
    }

    var gsa = new GlideSysAttachment();
    var attId = '';
    if (typeof gsa.writeBase64 === 'function') {
      attId = gsa.writeBase64(profGr, fileName, 'application/pdf', b64);
    } else {
      var bytes = GlideStringUtil.base64DecodeAsBytes(b64);
      attId = gsa.write(profGr, fileName, 'application/pdf', bytes);
    }
    if (!attId) {
      data.errorMsg = 'Failed to store PDF attachment on your profile.';
    } else {
      data.successMsg = 'PDF resume uploaded and linked to your profile.';
    }
    populateResponse(profGr);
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
    data.successMsg = 'Attachment removed from your profile.';
    populateResponse(ownerProf);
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
