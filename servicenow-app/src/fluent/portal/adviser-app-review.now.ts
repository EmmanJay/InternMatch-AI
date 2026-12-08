import '@servicenow/sdk/global'
import { SPPage, SPWidget } from '@servicenow/sdk/core'
import { ROLES, TABLES } from '../constants'

export const imAdviserAppReviewWidget = SPWidget({
    $id: Now.ID['im_widget_adviser_app_review'],
    name: 'InternMatch Dedicated Application Review',
    id: 'im-adviser-app-review',
    category: 'custom',
    description: 'Dedicated four-section adviser and admin application review screen with authorized active résumé access, hybrid AI analysis, evidence verification, and decision controls.',
    htmlTemplate: `
<div class="im-wrap">
  <div style="margin-bottom:12px; display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:10px;">
    <a href="?id=im_adviser" class="im-btn im-btn-secondary im-btn-xs">&larr; Back to Review Queue</a>
    <span class="im-pill im-pill-neutral">{{data.periodLabel || 'Academic Period'}}</span>
  </div>

  <div class="im-alert im-alert-danger" ng-if="data.errorMsg" role="alert">{{data.errorMsg}}</div>
  <div class="im-alert im-alert-danger" ng-if="c.errorMsg" role="alert">{{c.errorMsg}}</div>
  <div class="im-alert im-alert-success" ng-if="c.successMsg" role="status">{{c.successMsg}}</div>

  <div ng-if="data.authorized && data.app && data.app.sys_id">
    <!-- Hero Header -->
    <div class="im-hero-banner" style="margin-bottom:16px;">
      <div class="im-hero-main">
        <div class="im-hero-copy">
          <div class="im-hero-pill">
            <span>{{data.app.number}}</span>
            <span ng-if="data.enrollment && data.enrollment.section_name">&nbsp;&bull;&nbsp;{{data.enrollment.section_name}}</span>
          </div>
          <h2>{{data.app.student_name}} &mdash; {{data.app.placement_title}}</h2>
          <p>{{data.app.placement_org}} &middot; {{data.app.placement_location || 'Unspecified'}}<span ng-if="data.app.placement_work_setup"> &middot; {{data.app.placement_work_setup}}</span></p>
        </div>
        <div style="display:flex; flex-direction:column; align-items:flex-end; gap:8px;">
          <span class="im-pill" ng-class="data.app.effective_pill_class">{{data.app.effective_status_display}}</span>
          <span class="small text-muted" ng-if="data.app.adviser_name">Adviser: <strong>{{data.app.adviser_name}}</strong></span>
        </div>
      </div>
    </div>

    <!-- Persistent Responsive Decision Bar across all review tabs (MA-15) -->
    <div class="im-card" style="margin-bottom:14px; background:#f8fafc;"
         ng-if="(data.app.state === 'submitted' || data.app.state === 'under_adviser_review' || data.app.state === 'awaiting_information' || data.app.state === 'approved') && data.app.placement_outcome === 'none'">
      <div style="padding:10px 16px; display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:10px;">
        <span class="small" style="font-weight:600; color:var(--im-text);">Review Actions:</span>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button type="button" class="im-btn im-btn-primary im-btn-xs" ng-if="data.app.state === 'submitted' || data.app.state === 'under_adviser_review'" ng-click="c.openModal('approve')">Approve</button>
          <button type="button" class="im-btn im-btn-secondary im-btn-xs" ng-if="data.app.state === 'submitted' || data.app.state === 'under_adviser_review' || data.app.state === 'approved'" ng-click="c.openModal('requestInfo')">Request Information</button>
          <button type="button" class="im-btn im-btn-danger im-btn-xs" ng-if="data.app.state === 'submitted' || data.app.state === 'under_adviser_review' || data.app.state === 'awaiting_information'" ng-click="c.openModal('reject')">Reject</button>
          <button type="button" class="im-btn im-btn-primary im-btn-xs" ng-if="data.app.state === 'approved'" ng-click="c.openModal('confirmPlacement')">Confirm Placement</button>
          <button type="button" class="im-btn im-btn-secondary im-btn-xs" ng-if="data.app.state === 'approved'" ng-click="c.openModal('markNotPlaced')">Mark Not Placed</button>
        </div>
      </div>
    </div>

    <!-- Three Unnumbered Review Tabs (MA-14, MA-18) -->
    <div class="im-tabs" role="tablist" style="margin-bottom:16px;">
      <button type="button" class="im-tab" ng-class="{'is-active': c.section === 'review'}" ng-click="c.section = 'review'">Application Review</button>
      <button type="button" class="im-tab" ng-class="{'is-active': c.section === 'documents'}" ng-click="c.section = 'documents'">Documents &amp; Evidence ({{(data.evidence || []).length}})</button>
      <button type="button" class="im-tab" ng-class="{'is-active': c.section === 'history'}" ng-click="c.section = 'history'">Activity &amp; History</button>
    </div>

    <!-- TAB 1: APPLICATION REVIEW (Merged Overview + Qualifications & AI Analysis) -->
    <div ng-if="c.section === 'review'">
      <div class="im-grid-2">
        <div class="im-card">
          <div class="im-card-header"><h3 class="im-card-title">Student &amp; Official Enrollment</h3></div>
          <div class="im-card-body">
            <p><strong>Student:</strong> {{data.app.student_name}}</p>
            <p><strong>Academic Program:</strong> {{data.profile.program}} (Year {{data.profile.year_level}})</p>
            <p><strong>Availability:</strong> {{data.profile.availability || 'Unspecified'}}</p>
            <p ng-if="data.enrollment && data.enrollment.enrolled">
              <strong>Official Section:</strong> {{data.enrollment.section_name}} ({{data.enrollment.period_name}})
              <span ng-if="data.enrollment.adviser_name"> &bull; Primary Adviser: {{data.enrollment.adviser_name}}</span>
            </p>
            <p ng-if="!data.enrollment || !data.enrollment.enrolled" class="text-muted small">No active official enrollment recorded for the current period.</p>
          </div>
        </div>
        <div class="im-card">
          <div class="im-card-header"><h3 class="im-card-title">Internship &amp; Application Status</h3></div>
          <div class="im-card-body">
            <p><strong>Position:</strong> {{data.app.placement_title}}</p>
            <p><strong>Host Organization:</strong> {{data.app.placement_org}}</p>
            <p><strong>Location &amp; Setup:</strong> {{data.app.placement_location || 'Unspecified'}}<span ng-if="data.app.placement_work_setup"> &middot; {{data.app.placement_work_setup}}</span></p>
            <p><strong>Deadline:</strong> <span class="im-mono">{{data.app.placement_deadline || 'N/A'}}</span></p>
            <p><strong>Host Accepted:</strong> {{data.app.host_accepted ? 'Yes' : 'No'}} &nbsp;|&nbsp; <strong>Institutional Verified:</strong> {{data.app.institutional_verified ? 'Yes' : 'No'}}</p>
            <p ng-if="data.app.student_resubmission_notes"><strong>Student Resubmission Notes:</strong> {{data.app.student_resubmission_notes}}</p>
          </div>
        </div>
      </div>

      <div class="im-alert im-alert-info" style="margin:14px 0;">
        <strong>Advisory Notice:</strong> Suitability analysis is advisory only and reflects the student's <em>current</em> qualifications against this internship (separate from historical submission data). Mandatory eligibility is verified independently.
      </div>

      <div class="im-grid-2">
        <div class="im-card">
          <div class="im-card-header"><h3 class="im-card-title">Student Qualifications</h3></div>
          <div class="im-card-body">
            <div style="margin-bottom:10px;">
              <div class="small" style="font-weight:600; margin-bottom:4px;">Manual Technical Skills</div>
              <div class="im-chip-row" ng-if="data.profile.skillList && data.profile.skillList.length > 0">
                <span class="im-chip" ng-repeat="sk in data.profile.skillList track by $index">{{sk}}</span>
              </div>
              <span class="small text-muted" ng-if="!data.profile.skillList || data.profile.skillList.length === 0">None listed</span>
            </div>
            <p class="small"><strong>Interests:</strong> {{data.profile.interests || 'None'}}</p>
            <p class="small" ng-if="data.profile.preferred_industry"><strong>Preferred Industry:</strong> {{data.profile.preferred_industry}}</p>
            <p class="small" ng-if="data.profile.preferred_location"><strong>Preferred Location:</strong> {{data.profile.preferred_location}}</p>
            <hr style="border-color:var(--im-border); margin:12px 0;" />
            <div ng-if="data.extractedView && data.extractedView.available">
              <div class="small" style="font-weight:600; margin-bottom:6px;">Consented Résumé Highlights <span class="text-muted" style="font-weight:400;">(student exclusions applied)</span></div>
              <div class="im-chip-row" style="margin-bottom:8px;" ng-if="data.extractedView.skills.length > 0">
                <span class="im-chip" ng-repeat="esk in data.extractedView.skills track by $index">{{esk}}</span>
              </div>
              <p class="small" ng-if="data.extractedView.interests.length > 0"><strong>Interests:</strong> {{data.extractedView.interests.join(', ')}}</p>
              <p class="small" ng-if="data.extractedView.certifications"><strong>Certifications:</strong> {{data.extractedView.certifications}}</p>
              <p class="small" ng-if="data.extractedView.experience_summary"><strong>Experience:</strong> {{data.extractedView.experience_summary}}</p>
              <p class="small" ng-if="data.extractedView.education_summary"><strong>Education:</strong> {{data.extractedView.education_summary}}</p>
            </div>
            <p class="small text-muted" ng-if="!data.extractedView || !data.extractedView.available">
              No consented extracted résumé qualifications available.
            </p>
          </div>
        </div>

        <div class="im-card">
          <div class="im-card-header">
            <h3 class="im-card-title">Suitability &amp; Eligibility</h3>
            <span class="im-pill" ng-class="data.analysis.eligible ? 'im-pill-success' : 'im-pill-danger'">
              {{data.analysis.eligible ? 'Eligible' : 'Ineligible'}}
            </span>
          </div>
          <div class="im-card-body" ng-if="data.analysis">
            <div style="display:flex; align-items:baseline; justify-content:space-between; margin-bottom:8px; flex-wrap:wrap; gap:8px;">
              <div>
                <span class="im-mono" style="font-size:28px; font-weight:700; color:var(--im-primary);">{{data.analysis.score_display}}</span>
                <span class="small text-muted" style="margin-left:6px;">Weighted Suitability</span>
              </div>
              <span class="im-pill im-pill-neutral">{{data.analysis.provenance_label}}</span>
            </div>
            <p class="small text-muted" ng-if="data.analysis.generated_at">Last updated: {{data.analysis.generated_at}}</p>
            <p class="small text-muted" ng-if="data.analysis.computed_on_demand">Calculated using standard weighted suitability (no live AI request issued).</p>
            <p ng-if="data.analysis.reasoning">{{data.analysis.reasoning}}</p>
            <p class="small" ng-if="data.analysis.matching_skills"><strong>Matching Skills:</strong> {{data.analysis.matching_skills}}</p>
            <div class="im-gap-box" ng-if="data.analysis.missing_requirements">
              <strong>Mandatory Eligibility Gaps:</strong> {{data.analysis.missing_requirements}}
            </div>
            <div class="small text-muted" style="margin-top:6px;" ng-if="data.analysis.ai_skill_gaps">
              <strong>Suggested Skill Gaps:</strong> {{data.analysis.ai_skill_gaps}}
            </div>

            <div style="margin-top:10px;" ng-if="data.analysis.breakdown && data.analysis.breakdown.components">
              <button type="button" class="im-btn im-btn-secondary im-btn-xs" ng-click="c.showBreakdown = !c.showBreakdown">
                {{c.showBreakdown ? 'Hide Score Breakdown' : 'View Score Breakdown'}}
              </button>
              <table class="im-table" style="margin-top:8px;" ng-if="c.showBreakdown">
                <thead><tr><th>Component</th><th>Weight</th><th class="text-right">Score</th></tr></thead>
                <tbody>
                  <tr><td>Technical Skills</td><td class="im-mono">40%</td><td class="text-right im-mono">{{data.analysis.breakdown.components.skills.score}}%</td></tr>
                  <tr><td>Interests</td><td class="im-mono">25%</td><td class="text-right im-mono">{{data.analysis.breakdown.components.interests.score}}%</td></tr>
                  <tr><td>Academic Alignment</td><td class="im-mono">20%</td><td class="text-right im-mono">{{data.analysis.breakdown.components.academic.score}}%</td></tr>
                  <tr><td>Location Preference</td><td class="im-mono">15%</td><td class="text-right im-mono">{{data.analysis.breakdown.components.location.score}}%</td></tr>
                </tbody>
              </table>
            </div>
          </div>
          <div class="im-card-body small text-muted" ng-if="!data.analysis">
            Suitability analysis is currently unavailable for this application.
          </div>
        </div>
      </div>
    </div>

    <!-- SECTION 3: DOCUMENTS & EVIDENCE -->
    <div ng-if="c.section === 'documents'">
      <div class="im-card" style="margin-bottom:16px;">
        <div class="im-card-header">
          <h3 class="im-card-title">Student Active PDF Résumé (Profile Document)</h3>
          <span class="im-pill" ng-class="data.activeResume ? 'im-pill-success' : 'im-pill-warning'">{{data.activeResume ? 'Available' : 'Missing'}}</span>
        </div>
        <div class="im-card-body">
          <div ng-if="data.activeResume" style="display:flex; align-items:center; justify-content:space-between; gap:12px; flex-wrap:wrap;">
            <div>
              <strong>{{data.activeResume.file_name}}</strong>
              <div class="small text-muted">{{data.activeResume.size_display}} &middot; Uploaded {{data.activeResume.sys_created_on}}</div>
            </div>
            <button type="button" class="im-btn im-btn-primary im-btn-xs" ng-click="c.downloadActiveResume()" ng-disabled="c.downloadingResume">
              {{c.downloadingResume ? 'Preparing PDF...' : 'Download / View Active Résumé (PDF)'}}
            </button>
          </div>
          <p class="small text-muted" ng-if="!data.activeResume">No active PDF résumé is currently attached to this student's profile.</p>
        </div>
      </div>

      <div class="im-card">
        <div class="im-card-header"><h3 class="im-card-title">Application Evidence &amp; Verification</h3></div>
        <div class="im-card-body">
          <p class="small text-muted" ng-if="!data.evidence || data.evidence.length === 0">No evidence records linked to this application yet.</p>
          <ul class="list-unstyled small" ng-if="data.evidence && data.evidence.length > 0">
            <li ng-repeat="ev in data.evidence track by ev.sys_id" style="margin-bottom:10px; padding:10px 12px; border:1px solid var(--im-border); border-radius:8px; background:var(--im-bg);">
              <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
                <div>
                  <strong>{{ev.requirement}}</strong>
                  <span class="im-pill" style="margin-left:6px;" ng-class="ev.verified ? 'im-pill-success' : 'im-pill-warning'">{{ev.verified ? 'Verified' : 'Unverified'}}</span>
                </div>
                <div>
                  <button type="button" class="im-btn im-btn-primary im-btn-xs"
                          ng-if="!ev.verified && (data.app.state === 'submitted' || data.app.state === 'under_adviser_review' || data.app.state === 'awaiting_information' || data.app.state === 'approved')"
                          ng-disabled="c.busyId === ev.sys_id || (ev.requirement_type === 'document' && (!ev.attachments || ev.attachments.length === 0))"
                          ng-click="c.setEvidenceVerified(ev, true)">Verify Evidence</button>
                  <button type="button" class="im-btn im-btn-secondary im-btn-xs"
                          ng-if="ev.verified && (data.app.state === 'submitted' || data.app.state === 'under_adviser_review' || data.app.state === 'awaiting_information' || data.app.state === 'approved')"
                          ng-disabled="c.busyId === ev.sys_id"
                          ng-click="c.setEvidenceVerified(ev, false)">Unverify</button>
                </div>
              </div>
              <div class="text-danger" ng-if="!ev.verified && ev.requirement_type === 'document' && (!ev.attachments || ev.attachments.length === 0)" style="margin-top:4px;">Supporting document attachment required before verification.</div>
              <div class="text-muted" ng-if="ev.submitted_notes" style="margin-top:4px;">Student Notes: {{ev.submitted_notes}}</div>
              <div class="text-muted" ng-if="ev.attachments && ev.attachments.length > 0" style="margin-top:4px;">
                Files ({{ev.attachments.length}}):
                <span ng-repeat="att in ev.attachments track by att.sys_id">
                  <a ng-href="/sys_attachment.do?sys_id={{att.sys_id}}" target="_blank" rel="noopener">{{att.file_name}}</a><span ng-if="!$last">, </span>
                </span>
              </div>
            </li>
          </ul>
        </div>
      </div>
    </div>

    <!-- SECTION 4: HISTORY -->
    <div ng-if="c.section === 'history'">
      <div class="im-grid-2">
        <div class="im-card">
          <div class="im-card-header"><h3 class="im-card-title">Application Timeline &amp; Notes</h3></div>
          <div class="im-card-body small">
            <p><strong>Submitted:</strong> {{data.app.submitted_at || 'N/A'}}</p>
            <p ng-if="data.app.resubmitted_at"><strong>Resubmitted:</strong> {{data.app.resubmitted_at}}</p>
            <p ng-if="data.app.decision_at"><strong>Last Decision:</strong> {{data.app.decision_at}}</p>
            <p ng-if="data.app.confirmed_at"><strong>Placement Confirmed:</strong> {{data.app.confirmed_at}}</p>
            <p ng-if="data.app.adviser_request_notes"><strong>Adviser Request Notes:</strong> {{data.app.adviser_request_notes}}</p>
            <p ng-if="data.app.reason"><strong>Decision / Outcome Reason:</strong> {{data.app.reason}}</p>
          </div>
        </div>
        <div class="im-card">
          <div class="im-card-header"><h3 class="im-card-title">Adviser Assignment History</h3></div>
          <div class="im-card-body small">
            <p class="text-muted" ng-if="!data.assignmentHistory || data.assignmentHistory.length === 0">No assignment audit entries recorded.</p>
            <ul class="list-unstyled" ng-if="data.assignmentHistory && data.assignmentHistory.length > 0">
              <li ng-repeat="h in data.assignmentHistory" style="padding:8px; border:1px solid var(--im-border); border-radius:6px; margin-bottom:6px;">
                <strong>{{h.action_label || h.action_type}}</strong> &bull; {{h.acted_at}}<br/>
                <span ng-if="h.previous_adviser_name">From: {{h.previous_adviser_name}} &rarr; </span>To: {{h.new_adviser_name || 'Unassigned'}}<br/>
                <span class="text-muted" ng-if="h.reason">Reason: {{h.reason}}</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- Decision Modal -->
  <div class="im-modal-backdrop" ng-if="c.modal.open" role="dialog" aria-modal="true">
    <div class="im-modal">
      <div class="im-modal-head">
        <h4>{{c.modal.title}}</h4>
        <button type="button" class="im-btn im-btn-secondary im-btn-xs" ng-click="c.modal.open = false">Close</button>
      </div>
      <div class="im-modal-body">
        <div class="im-alert im-alert-danger" ng-if="c.modal.error">{{c.modal.error}}</div>
        <div ng-if="c.modal.mode === 'approve'">
          <p class="small text-muted">Approve application <strong class="im-mono">{{data.app.number}}</strong>? All mandatory requirements must be verified.</p>
          <textarea rows="3" class="form-control" ng-model="c.modal.notes" placeholder="Optional review comments..."></textarea>
        </div>
        <div ng-if="c.modal.mode === 'requestInfo'">
          <p class="small text-muted">Specify what additional information the student must provide:</p>
          <textarea rows="3" class="form-control" ng-model="c.modal.notes" placeholder="Required notes for student..."></textarea>
        </div>
        <div ng-if="c.modal.mode === 'reject'">
          <p class="small text-muted">Provide a clear rejection reason:</p>
          <textarea rows="3" class="form-control" ng-model="c.modal.reason" placeholder="Rejection reason..."></textarea>
        </div>
        <div ng-if="c.modal.mode === 'confirmPlacement'">
          <p class="small text-muted">Confirm placement for <strong class="im-mono">{{data.app.number}}</strong>. Both acknowledgments are required before confirmation.</p>
          <div class="checkbox"><label><input type="checkbox" ng-model="c.modal.host_accepted" /> Host organization acceptance received</label></div>
          <div class="checkbox"><label><input type="checkbox" ng-model="c.modal.institutional_verified" /> Institutional placement requirements verified</label></div>
        </div>
        <div ng-if="c.modal.mode === 'markNotPlaced'">
          <p class="small text-muted">Provide a reason why placement did not proceed:</p>
          <textarea rows="3" class="form-control" ng-model="c.modal.reason" placeholder="Reason..."></textarea>
        </div>
      </div>
      <div class="im-modal-foot">
        <button type="button" class="im-btn im-btn-secondary im-btn-sm" ng-click="c.modal.open = false">Cancel</button>
        <button type="button" class="im-btn im-btn-primary im-btn-sm"
                ng-disabled="c.modal.submitting || (c.modal.mode === 'confirmPlacement' && (!c.modal.host_accepted || !c.modal.institutional_verified))"
                ng-click="c.submitDecision()">{{c.modal.submitting ? 'Saving...' : 'Confirm'}}</button>
      </div>
    </div>
  </div>
</div>`,
    customCss: ``,
    clientScript: `api.controller = function() {
  var c = this;
  c.section = 'review';
  c.showBreakdown = false;
  c.busyId = '';
  c.downloadingResume = false;
  c.errorMsg = '';
  c.successMsg = '';
  c.modal = { open: false, mode: '', title: '', notes: '', reason: '', host_accepted: false, institutional_verified: false, error: '', submitting: false };

  c.openModal = function(mode) {
    var titles = { approve: 'Approve Application', requestInfo: 'Request Additional Information', reject: 'Reject Application', confirmPlacement: 'Confirm Placement', markNotPlaced: 'Mark Not Placed' };
    c.modal = { open: true, mode: mode, title: titles[mode] || 'Confirm Action', notes: '', reason: '', host_accepted: false, institutional_verified: false, error: '', submitting: false };
  };

  c.submitDecision = function() {
    c.modal.error = '';
    c.modal.submitting = true;
    c.server.get({
      action: c.modal.mode,
      appId: c.data.app.sys_id,
      notes: c.modal.notes,
      reason: c.modal.reason,
      host_accepted: c.modal.host_accepted,
      institutional_verified: c.modal.institutional_verified
    }).then(function(resp) {
      c.modal.submitting = false;
      var d = resp && resp.data;
      if (!d || d.errorMsg) { c.modal.error = (d && d.errorMsg) || 'Action failed.'; return; }
      c.modal.open = false;
      c.data = d;
      c.successMsg = d.actionSuccess || 'Application updated.';
    }, function() {
      c.modal.submitting = false;
      c.modal.error = 'Network error while updating application.';
    });
  };

  c.setEvidenceVerified = function(ev, targetVal) {
    c.busyId = ev.sys_id;
    c.errorMsg = '';
    c.successMsg = '';
    c.server.get({
      action: targetVal ? 'verifyEvidence' : 'unverifyEvidence',
      appId: c.data.app.sys_id,
      evidenceId: ev.sys_id
    }).then(function(resp) {
      c.busyId = '';
      var d = resp && resp.data;
      if (!d || d.errorMsg) { c.errorMsg = (d && d.errorMsg) || 'Failed to update evidence.'; return; }
      c.data = d;
      c.successMsg = d.actionSuccess || 'Evidence updated.';
    }, function() {
      c.busyId = '';
      c.errorMsg = 'Network error while updating evidence.';
    });
  };

  c.downloadActiveResume = function() {
    if (!c.data.activeResume || c.downloadingResume) return;
    c.downloadingResume = true;
    c.errorMsg = '';
    c.server.get({
      action: 'downloadResume',
      appId: c.data.app.sys_id,
      attachmentId: c.data.activeResume.sys_id
    }).then(function(resp) {
      c.downloadingResume = false;
      var d = resp && resp.data;
      if (!d || d.errorMsg || !d.resumeDownload) {
        c.errorMsg = (d && d.errorMsg) || 'Unable to download student résumé.';
        return;
      }
      var binStr = atob(d.resumeDownload.base64);
      var bytes = new Uint8Array(binStr.length);
      for (var i = 0; i < binStr.length; i++) bytes[i] = binStr.charCodeAt(i);
      var blob = new Blob([bytes], { type: 'application/pdf' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = d.resumeDownload.file_name || 'student_resume.pdf';
      a.target = '_blank';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }, function() {
      c.downloadingResume = false;
      c.errorMsg = 'Network error while retrieving student résumé.';
    });
  };
};`,
    serverScript: `(function() {
  var uid = gs.getUserID();
  var isAdmin = gs.hasRole('${ROLES.ADMIN}') || gs.hasRole('admin');
  var isAdviser = gs.hasRole('${ROLES.ADVISER}');
  data.authorized = isAdmin || isAdviser;
  data.errorMsg = '';
  data.actionSuccess = '';
  data.periodLabel = 'Academic Period';
  data.app = null;
  data.profile = {};
  data.enrollment = { enrolled: false };
  data.extractedView = { available: false };
  data.activeResume = null;
  data.analysis = null;
  data.evidence = [];
  data.assignmentHistory = [];

  try {
    var acadSvc = new InternMatchAcademicService();
    var curPeriod = acadSvc.getCurrentPeriod();
    if (curPeriod && curPeriod.ok && curPeriod.data) {
      data.periodLabel = String(curPeriod.data.name || curPeriod.data.academic_year || 'Academic Period');
    }
  } catch (_eP) {}

  if (!data.authorized) {
    data.errorMsg = 'Access denied. Assigned Adviser or Administrator role is required.';
    return;
  }

  var appId = String((input && input.appId) || ($sp && $sp.getParameter('app_id')) || '').trim();
  if (!appId) {
    data.errorMsg = 'Application ID is required. Please open an application from the Adviser Review Queue.';
    return;
  }

  function loadAuthorizedApp(targetId) {
    var gr = new GlideRecordSecure('${TABLES.APPLICATION}');
    if (!gr.get(targetId)) return null;
    if (!isAdmin && String(gr.getValue('adviser') || '') !== String(uid)) return null;
    return gr;
  }

  var utils = new InternMatchUtils();
  function resolveActiveResume(profGr) {
    var profId = profGr.getUniqueValue();
    var activeId = String(profGr.getValue('active_resume_attachment') || '');
    var attGr = new GlideRecord('sys_attachment');
    attGr.addQuery('table_name', '${TABLES.PROFILE}');
    attGr.addQuery('table_sys_id', profId);
    attGr.orderByDesc('sys_created_on');
    attGr.query();
    var first = null;
    while (attGr.next()) {
      var sz = parseInt(String(attGr.getValue('size_bytes') || '0'), 10) || 0;
      var row = {
        sys_id: attGr.getUniqueValue(),
        file_name: String(attGr.getValue('file_name') || ''),
        size_bytes: sz,
        size_display: utils.formatFileSize(sz),
        sys_created_on: utils.formatPht(attGr.getValue('sys_created_on'))
      };
      if (!first) first = row;
      if (activeId && row.sys_id === activeId) return row;
    }
    return first;
  }

  // Authorized PDF download endpoint (assigned adviser / admin ONLY; verifies attachment belongs to that application's student)
  if (input && input.action === 'downloadResume') {
    var dlApp = loadAuthorizedApp(appId);
    if (!dlApp) {
      data.errorMsg = 'Access denied: you are not authorized to access this application or student résumé.';
      return;
    }
    var dlProf = new GlideRecord('${TABLES.PROFILE}');
    if (!dlProf.get(String(dlApp.getValue('student') || ''))) {
      data.errorMsg = 'Student profile not found.';
      return;
    }
    var activeRes = resolveActiveResume(dlProf);
    var reqAttId = String(input.attachmentId || (activeRes && activeRes.sys_id) || '').trim();
    if (!activeRes || !reqAttId || reqAttId !== activeRes.sys_id) {
      data.errorMsg = 'Requested attachment does not match the student active résumé or access denied.';
      return;
    }
    var attRec = new GlideRecord('sys_attachment');
    if (!attRec.get(reqAttId) || String(attRec.getValue('table_name') || '') !== '${TABLES.PROFILE}' || String(attRec.getValue('table_sys_id') || '') !== dlProf.getUniqueValue()) {
      data.errorMsg = 'Attachment ownership check failed.';
      return;
    }
    var aiCli = new InternMatchAiClient();
    var b64Res = aiCli.readAttachmentBase64(attRec);
    if (!b64Res || !b64Res.ok) {
      data.errorMsg = (b64Res && b64Res.error) || 'Unable to read PDF résumé attachment.';
      return;
    }
    data.resumeDownload = {
      file_name: activeRes.file_name,
      content_type: 'application/pdf',
      base64: b64Res.base64
    };
    return;
  }

  // Evidence verification mutation
  if (input && (input.action === 'verifyEvidence' || input.action === 'unverifyEvidence')) {
    var evApp = loadAuthorizedApp(appId);
    if (!evApp) { data.errorMsg = 'Access denied.'; return; }
    var evId = String(input.evidenceId || '').trim();
    var evGr = new GlideRecordSecure('${TABLES.EVIDENCE}');
    if (!evGr.get(evId) || String(evGr.getValue('application') || '') !== evApp.getUniqueValue()) {
      data.errorMsg = 'Evidence record not found or does not belong to this application.';
      return;
    }
    var targetVer = input.action === 'verifyEvidence';
    if (targetVer && String(evGr.requirement.requirement_type || '') === 'document') {
      var chkAtt = new GlideRecord('sys_attachment');
      chkAtt.addQuery('table_name', '${TABLES.EVIDENCE}');
      chkAtt.addQuery('table_sys_id', evId);
      chkAtt.setLimit(1);
      chkAtt.query();
      if (!chkAtt.hasNext()) {
        data.errorMsg = 'Cannot verify document requirement without a supporting file attachment.';
        return;
      }
    }
    evGr.setValue('verified', targetVer);
    if (!evGr.update()) {
      data.errorMsg = gs.getErrorMessages().join(' ') || 'Unable to update evidence verification.';
      return;
    }
    data.actionSuccess = targetVer ? 'Evidence verified.' : 'Evidence marked unverified.';
  }

  // Decision mutations
  var MUTATIONS = { approve: true, requestInfo: true, reject: true, confirmPlacement: true, markNotPlaced: true };
  if (input && MUTATIONS[input.action]) {
    var mApp = loadAuthorizedApp(appId);
    if (!mApp || !mApp.canWrite()) { data.errorMsg = 'Application not found or access denied.'; return; }
    var act = String(input.action);
    var curSt = String(mApp.getValue('state') || '');
    var curOut = String(mApp.getValue('placement_outcome') || 'none');
    if (act === 'approve') {
      if (curSt !== 'submitted' && curSt !== 'under_adviser_review') { data.errorMsg = 'Cannot approve from state: ' + curSt; return; }
      mApp.setValue('state', 'approved');
      if (input.notes) mApp.setValue('adviser_notes', String(input.notes).trim());
    } else if (act === 'requestInfo') {
      if (!String(input.notes || '').trim()) { data.errorMsg = 'Notes are required when requesting information.'; return; }
      mApp.setValue('adviser_request_notes', String(input.notes).trim());
      mApp.setValue('state', 'awaiting_information');
    } else if (act === 'reject') {
      if (!String(input.reason || '').trim()) { data.errorMsg = 'Rejection reason is required.'; return; }
      mApp.setValue('rejection_reason', String(input.reason).trim());
      mApp.setValue('state', 'rejected');
    } else if (act === 'confirmPlacement') {
      if (!input.host_accepted || !input.institutional_verified) { data.errorMsg = 'Both host acceptance and institutional verification are required.'; return; }
      mApp.setValue('host_accepted', true);
      mApp.setValue('institutional_verified', true);
      mApp.setValue('state', 'placement_confirmed');
    } else if (act === 'markNotPlaced') {
      if (curSt !== 'approved' || curOut !== 'none') { data.errorMsg = 'Mark Not Placed is only available for unconfirmed approved applications.'; return; }
      if (!String(input.reason || '').trim()) { data.errorMsg = 'A reason is required when marking Not Placed.'; return; }
      mApp.setValue('reason', String(input.reason).trim());
      mApp.setValue('placement_outcome', 'not_placed');
    }
    if (!mApp.update()) {
      data.errorMsg = gs.getErrorMessages().join(' ') || 'Update rejected by server validation.';
      return;
    }
    var numStr = String(mApp.getValue('number') || '');
    var successMap = {
      approve: 'Application ' + numStr + ' approved and endorsed.',
      requestInfo: 'Additional information requested for ' + numStr + '.',
      reject: 'Application ' + numStr + ' rejected.',
      confirmPlacement: 'Placement confirmed for ' + numStr + '.',
      markNotPlaced: 'Application ' + numStr + ' marked as Not Placed.'
    };
    data.actionSuccess = successMap[act] || ('Application ' + numStr + ' updated.');
  }

  // Load full authorized 4-section detail payload
  var appGr = loadAuthorizedApp(appId);
  if (!appGr) {
    data.errorMsg = 'Application not found or access denied.';
    return;
  }

  var stVal = String(appGr.getValue('state') || '');
  var stDisp = String(appGr.getDisplayValue('state') || stVal);
  var outVal = String(appGr.getValue('placement_outcome') || 'none');
  var eff = outVal === 'not_placed'
    ? { label: 'Not Placed', pill: 'im-pill-warning' }
    : (stVal === 'placement_confirmed'
      ? { label: 'Placement Confirmed', pill: 'im-pill-success' }
      : (stVal === 'rejected' || stVal === 'withdrawn'
        ? { label: stDisp, pill: 'im-pill-neutral' }
        : (stVal === 'awaiting_information' ? { label: stDisp, pill: 'im-pill-warning' } : { label: stDisp, pill: 'im-pill-primary' })));

  var profId = String(appGr.getValue('student') || '');
  var plcId = String(appGr.getValue('placement') || '');
  var plcGr = new GlideRecordSecure('${TABLES.PLACEMENT}');
  var hasPlc = plcId && plcGr.get(plcId);

  data.app = {
    sys_id: appGr.getUniqueValue(),
    number: String(appGr.getValue('number') || ''),
    state: stVal,
    state_display: stDisp,
    placement_outcome: outVal,
    effective_status_display: eff.label,
    effective_pill_class: eff.pill,
    adviser_name: String(appGr.getDisplayValue('adviser') || ''),
    student_name: String(appGr.getDisplayValue('student') || ''),
    placement_title: hasPlc ? String(plcGr.getValue('title') || '') : String(appGr.getDisplayValue('placement') || ''),
    placement_org: hasPlc ? String(plcGr.getValue('organization') || '') : '',
    placement_location: hasPlc ? String(plcGr.getValue('location') || '') : '',
    placement_work_setup: hasPlc ? String(plcGr.getDisplayValue('work_setup') || '') : '',
    placement_deadline: hasPlc ? String(plcGr.getDisplayValue('deadline') || '') : '',
    host_accepted: appGr.getValue('host_accepted') == '1' || appGr.getValue('host_accepted') === 'true',
    institutional_verified: appGr.getValue('institutional_verified') == '1' || appGr.getValue('institutional_verified') === 'true',
    submitted_at: utils.formatPht(appGr.getValue('submitted_at') || appGr.getValue('sys_created_on')),
    resubmitted_at: utils.formatPht(appGr.getValue('resubmitted_at')),
    decision_at: utils.formatPht(appGr.getValue('decision_at')),
    confirmed_at: utils.formatPht(appGr.getValue('confirmed_at')),
    adviser_request_notes: String(appGr.getValue('adviser_request_notes') || ''),
    student_resubmission_notes: String(appGr.getValue('student_resubmission_notes') || ''),
    reason: String(appGr.getValue('reason') || appGr.getValue('rejection_reason') || '')
  };

  var profGr = new GlideRecordSecure('${TABLES.PROFILE}');
  if (profId && profGr.get(profId)) {
    data.app.student_name = String(profGr.getDisplayValue('user') || data.app.student_name);
    var rawSkillStr = String(profGr.getValue('skills') || '');
    var skillChips = [];
    var sp = rawSkillStr.split(/[,;\\n]+/);
    for (var si = 0; si < sp.length; si++) {
      var st = String(sp[si] || '').trim();
      if (st) skillChips.push(st);
    }
    data.profile = {
      sys_id: profId,
      program: String(profGr.getValue('program') || ''),
      year_level: String(profGr.getValue('year_level') || ''),
      skills: rawSkillStr,
      skillList: skillChips,
      interests: String(profGr.getValue('interests') || ''),
      preferred_industry: String(profGr.getValue('preferred_industry') || ''),
      preferred_location: String(profGr.getValue('preferred_location') || ''),
      availability: String(profGr.getValue('availability') || '')
    };
    data.activeResume = resolveActiveResume(profGr);

    var matchSvc = new InternMatchMatchingService();
    var qual = matchSvc.buildEffectiveQualifications(profGr);
    data.extractedView = {
      available: qual.extracted_used,
      skills: qual.extracted_skills || [],
      interests: qual.extracted_interests || [],
      certifications: qual.extracted_certifications || '',
      experience_summary: qual.extracted_experience || '',
      education_summary: qual.extracted_education || ''
    };

    // Load latest persisted recommendation for this student+placement, OR compute standard weighted analysis (0 Gemini calls!)
    var recGr = new GlideRecordSecure('${TABLES.RECOMMENDATION}');
    recGr.addQuery('student', profId);
    recGr.addQuery('placement', plcId);
    recGr.addQuery('status', 'generated');
    var latestBatch = String(profGr.getValue('latest_match_batch_id') || '');
    if (latestBatch) recGr.addQuery('generation_batch_id', latestBatch);
    recGr.orderByDesc('generated_at');
    recGr.orderByDesc('sys_created_on');
    recGr.setLimit(1);
    recGr.query();
    if (recGr.next()) {
      var prov = String(recGr.getValue('provenance') || 'hybrid_gemini');
      var provLabels = { hybrid_gemini: 'Hybrid AI', deterministic_standard: 'Standard Weighted', deterministic_fallback: 'Deterministic Fallback' };
      var bd = null;
      try { bd = JSON.parse(String(recGr.getValue('breakdown_json') || 'null')); } catch (_eBd) {}
      var numSc = parseFloat(String(recGr.getValue('score') || '0'));
      data.analysis = {
        score: isNaN(numSc) ? 0 : numSc,
        score_display: (isNaN(numSc) ? 0 : Math.round(numSc)) + '%',
        eligible: recGr.getValue('eligible') == '1' || recGr.getValue('eligible') === 'true',
        reasoning: String(recGr.getValue('reasoning') || ''),
        matching_skills: String(recGr.getValue('matching_skills') || ''),
        missing_requirements: String(recGr.getValue('missing_requirements') || ''),
        ai_skill_gaps: bd && bd.ai_skill_gaps ? String(bd.ai_skill_gaps) : '',
        provenance: prov,
        provenance_label: provLabels[prov] || prov,
        generated_at: utils.formatPht(recGr.getValue('generated_at') || recGr.getValue('sys_created_on')),
        breakdown: bd,
        computed_on_demand: false
      };
    } else {
      var onDemand = matchSvc.computeStandardAnalysisForPlacement(profId, plcId);
      if (onDemand) {
        onDemand.provenance_label = 'Standard Weighted (On-Demand)';
        data.analysis = onDemand;
      }
    }

    try {
      var enrRes = new InternMatchEnrollmentService().getActiveEnrollmentForStudent(profId);
      if (enrRes && enrRes.ok && enrRes.data) {
        var advN = '';
        if (enrRes.data.section) {
          var sGr = new GlideRecordSecure('${TABLES.SECTION}');
          if (sGr.get(enrRes.data.section)) advN = String(sGr.getDisplayValue('primary_adviser') || '');
        }
        data.enrollment = {
          enrolled: true,
          period_name: enrRes.data.academic_period_name,
          section_name: enrRes.data.section_name,
          adviser_name: advN
        };
      }
    } catch (_eEnr) {}
  }

  // Load evidence & attachments
  var evList = [];
  var evIds = [];
  var eGr = new GlideRecordSecure('${TABLES.EVIDENCE}');
  eGr.addQuery('application', appId);
  eGr.orderBy('sys_created_on');
  eGr.query();
  while (eGr.next()) {
    var eid = eGr.getUniqueValue();
    evIds.push(eid);
    evList.push({
      sys_id: eid,
      requirement: String(eGr.getDisplayValue('requirement') || 'Evidence'),
      requirement_type: String(eGr.requirement.requirement_type || ''),
      submitted_notes: String(eGr.getValue('submitted_notes') || ''),
      verified: eGr.getValue('verified') == '1' || eGr.getValue('verified') === 'true',
      attachments: []
    });
  }
  if (evIds.length > 0) {
    var attByEv = {};
    var eaGr = new GlideRecord('sys_attachment');
    eaGr.addQuery('table_name', '${TABLES.EVIDENCE}');
    eaGr.addQuery('table_sys_id', 'IN', evIds.join(','));
    eaGr.orderByDesc('sys_created_on');
    eaGr.query();
    while (eaGr.next()) {
      var tid = String(eaGr.getValue('table_sys_id') || '');
      if (!attByEv[tid]) attByEv[tid] = [];
      attByEv[tid].push({ sys_id: eaGr.getUniqueValue(), file_name: String(eaGr.getValue('file_name') || '') });
    }
    for (var j = 0; j < evList.length; j++) evList[j].attachments = attByEv[evList[j].sys_id] || [];
  }
  data.evidence = evList;

  try {
    var histRes = new InternMatchAssignmentService().getAssignmentHistory(appId);
    if (histRes && histRes.ok && histRes.data) {
      var actLabels = {
        auto_assigned: 'Automatically Assigned',
        manual_assigned: 'Manually Assigned',
        manual_fallback: 'Manual Assignment Required',
        reassigned: 'Adviser Reassigned',
        fallback_queued: 'Manual Assignment Required'
      };
      var mappedHist = [];
      for (var hi = 0; hi < histRes.data.length; hi++) {
        var hItem = histRes.data[hi];
        hItem.action_label = utils.formatAssignmentAction(hItem.action_type);
        if (hItem.acted_at) hItem.acted_at = utils.formatPht(hItem.acted_at);
        mappedHist.push(hItem);
      }
      data.assignmentHistory = mappedHist;
    }
  } catch (_eHist) {}
})();`,
})

export const imAppReviewPage = SPPage({
    pageId: 'im_app_review',
    title: 'InternMatch AI — Application Review',
    category: 'custom',
    roles: [ROLES.ADVISER, ROLES.ADMIN],
    containers: [
        {
            $id: Now.ID['im_app_review_container'],
            width: 'container',
            rows: [
                {
                    $id: Now.ID['im_app_review_row'],
                    columns: [
                        {
                            $id: Now.ID['im_app_review_col'],
                            size: 12,
                            instances: [
                                {
                                    $id: Now.ID['im_app_review_inst'],
                                    widget: imAdviserAppReviewWidget,
                                },
                            ],
                        },
                    ],
                },
            ],
        },
    ],
})
