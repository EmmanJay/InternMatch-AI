import '@servicenow/sdk/global'
import { SPPage, SPWidget } from '@servicenow/sdk/core'
import { ROLES, TABLES } from '../constants'

export const imStudentApplicationsWidget = SPWidget({
    $id: Now.ID['im_widget_student_applications'],
    name: 'InternMatch Student Applications',
    id: 'im-student-applications',
    category: 'custom',
    description: 'View own applications, distinct Approved vs Placement Confirmed status, resubmit awaiting-info, and withdraw eligible apps.',
    htmlTemplate: `
<div class="im-wrap">
  <div class="im-hero-banner">
    <div class="im-hero-main">
      <div class="im-hero-copy">
        <div class="im-hero-pill">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
          <span>{{data.periodLabel}}</span>
        </div>
        <h2>My Applications &amp; Outcomes</h2>
        <p>Track adviser review states separately from final host placement confirmation and outcomes.</p>
      </div>
      <div class="im-hero-art" aria-hidden="true">
        <svg width="92" height="92" viewBox="0 0 96 96" fill="none">
          <circle cx="48" cy="48" r="44" fill="#ccfbf1" fill-opacity="0.55"/>
          <rect x="24" y="20" width="42" height="54" rx="6" fill="#ffffff" stroke="#0f766e" stroke-width="2.5"/>
          <line x1="33" y1="34" x2="57" y2="34" stroke="#0f766e" stroke-width="2.5" stroke-linecap="round"/>
          <line x1="33" y1="44" x2="57" y2="44" stroke="#94a3b8" stroke-width="2.5" stroke-linecap="round"/>
          <line x1="33" y1="54" x2="47" y2="54" stroke="#cbd5e1" stroke-width="2.5" stroke-linecap="round"/>
          <circle cx="66" cy="64" r="12" fill="#0f766e"/>
          <path d="M61 64L64.5 67.5L71.5 60.5" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </div>
    </div>
    <div class="im-hero-stats" ng-if="!data.errorMsg">
      <div class="im-hero-stat">
        <div class="im-hero-stat-icon"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg></div>
        <div><div class="im-hero-stat-val im-mono">{{data.counts.all || 0}}</div><div class="im-hero-stat-lbl">Total Applications</div></div>
      </div>
      <div class="im-hero-stat">
        <div class="im-hero-stat-icon"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg></div>
        <div><div class="im-hero-stat-val im-mono">{{data.counts.active || 0}}</div><div class="im-hero-stat-lbl">Active / In Review</div></div>
      </div>
      <div class="im-hero-stat">
        <div class="im-hero-stat-icon"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg></div>
        <div><div class="im-hero-stat-val im-mono">{{data.counts.placement_confirmed || 0}}</div><div class="im-hero-stat-lbl">Confirmed Placements</div></div>
      </div>
    </div>
  </div>

  <div class="im-alert im-alert-danger" ng-if="data.errorMsg" role="alert">{{data.errorMsg}}</div>
  <div class="im-alert im-alert-success" ng-if="c.successMsg" role="status">
    <span class="fa fa-check-circle" aria-hidden="true"></span> {{c.successMsg}}
  </div>

  <div class="im-empty" ng-if="(data.counts.all || 0) === 0 && !data.errorMsg && !c.loadingList">
    You have not submitted any applications yet. Visit <a href="?id=im_placements">Placements &amp; Matches</a> to apply.
  </div>

  <div class="im-card" ng-if="(data.counts.all || 0) > 0">
    <div class="im-card-header">
      <div>
        <h3 class="im-card-title im-title-icon">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
          <span>Your Applications</span>
        </h3>
        <div class="im-card-sub">View the status, outcomes, and details of your internship applications.</div>
      </div>
      <div class="im-tab-bar">
        <button type="button" class="im-tab-btn" ng-class="{'active': c.statusFilter === 'all'}" ng-disabled="c.loadingList" ng-click="c.setFilter('all')">All ({{data.counts.all || 0}})</button>
        <button type="button" class="im-tab-btn" ng-class="{'active': c.statusFilter === 'active'}" ng-disabled="c.loadingList" ng-click="c.setFilter('active')">Active ({{data.counts.active || 0}})</button>
        <button type="button" class="im-tab-btn" ng-class="{'active': c.statusFilter === 'approved'}" ng-disabled="c.loadingList" ng-click="c.setFilter('approved')">Approved ({{data.counts.approved || 0}})</button>
        <button type="button" class="im-tab-btn" ng-class="{'active': c.statusFilter === 'placement_confirmed'}" ng-disabled="c.loadingList" ng-click="c.setFilter('placement_confirmed')">Placement Confirmed ({{data.counts.placement_confirmed || 0}})</button>
        <button type="button" class="im-tab-btn" ng-class="{'active': c.statusFilter === 'closed'}" ng-disabled="c.loadingList" ng-click="c.setFilter('closed')">Closed ({{data.counts.closed || 0}})</button>
      </div>
    </div>

    <div class="im-card-body" style="padding:0;">
      <div class="im-empty" style="border:none;" ng-if="c.loadingList">Loading applications...</div>
      <div class="im-empty" style="border:none;" ng-if="!c.loadingList && data.applications.length === 0">No applications match the selected filter.</div>
      <div class="im-app-row-wrap" ng-if="!c.loadingList" ng-repeat="app in data.applications track by app.sys_id">
        <div class="im-app-row">
          <div class="im-row-left">
            <div class="im-org-badge im-mono">IM</div>
            <div>
              <div class="im-row-title">{{::app.placement_title}}</div>
              <div class="im-row-org">Adviser: {{::app.adviser_name || 'Pending assignment'}} &middot; Evidence: {{app.evidence_count || 0}}</div>
            </div>
          </div>
          <div>
            <span class="im-meta-lbl">Application ID</span><br />
            <strong class="im-mono">{{::app.number}}</strong>
          </div>
          <div>
            <span class="im-meta-lbl">Submitted On</span><br />
            <span class="im-mono" style="font-size:12.5px;">{{::app.submitted_at || 'Not yet submitted'}}</span>
          </div>
          <div style="display:flex; flex-direction:column; gap:4px; align-items:flex-start;">
            <span class="im-pill" ng-class="app.effective_pill_class">{{app.effective_status_display}}</span>
          </div>
          <div style="text-align:right;">
            <button type="button" class="im-btn im-btn-secondary im-btn-xs" ng-click="c.toggleDetails(app)">
              <span>{{app._expanded ? 'Hide Details' : 'View Details'}}</span>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6"/></svg>
            </button>
          </div>
        </div>

        <div class="im-app-drawer" ng-if="app._expanded || app.state === 'awaiting_information'">
          <div class="im-tabs" role="tablist" style="margin-bottom:12px;">
            <button type="button" class="im-tab" ng-class="{'is-active': (app._tab || 'overview') === 'overview'}" ng-click="app._tab = 'overview'">Overview</button>
            <button type="button" class="im-tab" ng-class="{'is-active': app._tab === 'documents'}" ng-click="app._tab = 'documents'">
              Documents &amp; Requirements ({{app._detailsLoaded ? (app.requirement_cards || []).length : (app.evidence_count || 0)}})
            </button>
            <button type="button" class="im-tab" ng-class="{'is-active': app._tab === 'activity'}" ng-click="app._tab = 'activity'">Activity &amp; History</button>
          </div>

          <!-- TAB 1: OVERVIEW -->
          <div ng-if="(app._tab || 'overview') === 'overview'">
            <div class="im-subpanel" style="margin-top:0;">
              <div class="im-grid-2" style="margin-bottom:8px;">
                <div>
                  <p style="margin:0 0 6px;"><strong>Assigned Adviser:</strong> {{app.adviser_name || 'Pending Assignment'}}</p>
                  <p style="margin:0 0 6px;"><strong>Submitted On:</strong> {{::app.submitted_at || 'Not yet submitted'}}</p>
                  <p style="margin:0 0 6px;" ng-if="app.resubmitted_at"><strong>Resubmitted On:</strong> {{::app.resubmitted_at}}</p>
                  <p style="margin:0;" ng-if="app.confirmed_at"><strong>Confirmed On:</strong> {{::app.confirmed_at}}</p>
                </div>
                <div>
                  <p style="margin:0 0 6px;"><strong>Host Accepted:</strong> {{app.host_accepted ? 'Yes' : 'No'}} <span ng-if="app.host_acceptance_ref">({{::app.host_acceptance_ref}})</span></p>
                  <p style="margin:0 0 6px;"><strong>Institutional Verified:</strong> {{app.institutional_verified ? 'Yes' : 'No'}}</p>
                  <p style="margin:0 0 6px;" ng-if="app.reason"><strong>Decision / Status Reason:</strong> {{app.reason}}</p>
                  <p style="margin:0;" ng-if="app.withdrawal_reason"><strong>Withdrawal Reason:</strong> {{app.withdrawal_reason}}</p>
                </div>
              </div>
              <div class="small" style="margin-top:8px; padding:8px 10px; background:var(--im-bg); border:1px solid var(--im-border); border-radius:8px;" ng-if="app.student_resubmission_notes">
                <strong>Your Resubmission Response:</strong> {{app.student_resubmission_notes}}
              </div>
            </div>

            <div class="im-alert im-alert-warning" ng-if="app.state === 'approved' && app.outcome !== 'placement_confirmed'" style="margin-top:10px; padding:10px 12px; font-size:12.5px;">
              <strong>Approved (Endorsed):</strong> Adviser approval is institutional endorsement only &mdash; your placement is <strong>not yet Placement Confirmed</strong> until host acceptance and requirements are verified.
            </div>

            <!-- Phase 8: Withdrawal Panel -->
            <div class="im-subpanel" ng-if="app.can_withdraw">
              <div ng-if="!app._showWithdraw">
                <button type="button" class="im-btn im-btn-ghost-danger im-btn-xs" ng-click="app._showWithdraw = true">Withdraw Application</button>
              </div>
              <div ng-if="app._showWithdraw">
                <div class="form-group">
                  <label>Withdrawal Reason <span class="text-danger">*</span></label>
                  <input type="text" class="form-control" ng-model="app._withdrawReason" placeholder="Provide reason for withdrawing..." />
                </div>
                <button type="button" class="im-btn im-btn-danger im-btn-sm" ng-click="c.withdrawApp(app)" ng-disabled="c.busyId === app.sys_id">Confirm Withdrawal</button>
                <button type="button" class="im-btn im-btn-secondary im-btn-sm" ng-click="app._showWithdraw = false">Cancel</button>
              </div>
            </div>
          </div>

          <!-- TAB 2: DOCUMENTS & REQUIREMENTS -->
          <div ng-if="app._tab === 'documents'">
            <div class="im-subpanel" style="margin-top:0;">
              <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:4px;">
                <h4 style="margin:0; font-size:14.5px; font-weight:600;">Application Supporting Documents &amp; Requirements ({{app._detailsLoaded ? (app.requirement_cards || []).length : (app.evidence_count || 0)}})</h4>
                <span class="im-pill" ng-class="app.can_edit_evidence ? 'im-pill-primary' : 'im-pill-neutral'">
                  {{app.can_edit_evidence ? 'Editable (' + app.state_display + ')' : 'Read-Only (' + app.state_display + ')'}}
                </span>
              </div>
              <p class="small text-muted" style="margin:0 0 10px;">Supporting documents submitted here apply only to this application and are separate from your active Profile r&eacute;sum&eacute;.</p>

              <div class="small text-muted" ng-if="app._loadingDetails" style="padding:8px 0;">Loading requirements and supporting documents...</div>
              <div class="im-alert im-alert-danger" ng-if="app._detailError && !app._loadingDetails" style="padding:8px 12px; font-size:12.5px;">
                {{app._detailError}}
                <button type="button" class="im-btn im-btn-secondary im-btn-xs" style="margin-left:8px;" ng-click="c.loadDetails(app, true)">Retry</button>
              </div>

              <div ng-if="app._detailsLoaded && !app._loadingDetails">
                <p class="small text-muted" ng-if="(app.requirement_cards || []).length === 0">No specific supporting document requirements are configured for this placement.</p>

                <div ng-repeat="card in app.requirement_cards track by card.key" class="im-ev-card">
                  <div style="display:flex; justify-content:space-between; align-items:flex-start; flex-wrap:wrap; gap:8px;">
                    <div>
                      <strong>{{::card.requirement_name}}</strong>
                      <span class="im-pill" style="margin-left:6px;" ng-class="card.mandatory ? 'im-pill-warning' : 'im-pill-neutral'">{{card.mandatory ? 'Mandatory' : 'Optional'}}</span>
                      <span class="small text-muted" style="margin-left:6px;" ng-if="card.type_display">{{::card.type_display}}</span>
                    </div>
                    <span class="im-pill" ng-class="card.status_pill_class">{{card.status_label}}</span>
                  </div>
                  <p class="small text-muted" style="margin:4px 0 0;" ng-if="card.description">{{::card.description}}</p>
                  <p class="small text-muted" style="margin:6px 0 0;" ng-if="card.reviewer_notes"><strong>Adviser Notes:</strong> {{card.reviewer_notes}}</p>

                  <!-- Attachments List -->
                  <div style="margin-top:8px;">
                    <div ng-repeat="att in card.attachments track by att.sys_id" class="im-ev-att-row">
                      <a ng-href="/sys_attachment.do?sys_id={{::att.sys_id}}" target="_blank" rel="noopener" style="font-weight:500;">
                        {{::att.file_name}} <span class="text-muted">({{::att.size_display}})</span>
                      </a>
                      <button type="button" class="im-btn im-btn-ghost-danger im-btn-xs"
                              ng-if="app.can_edit_evidence && !card.verified"
                              ng-click="c.removeEvidenceAttachment(app, card, att)"
                              ng-disabled="c.busyId === att.sys_id || c.uploadingMap[card.key]">
                        {{c.busyId === att.sys_id ? 'Removing...' : 'Remove'}}
                      </button>
                    </div>

                    <!-- Single-Step Auto-Upload Control -->
                    <div ng-if="app.can_edit_evidence && !card.verified" style="margin-top:8px; display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
                      <label class="im-btn im-btn-secondary im-btn-xs im-upload-btn" ng-class="{'is-disabled': c.uploadingMap[card.key]}" style="margin:0;">
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
                        <span>{{c.uploadingMap[card.key] ? 'Uploading...' : ((card.attachments || []).length > 0 ? 'Add Another Document' : 'Upload Document')}}</span>
                        <input type="file" class="im-sr-file" accept=".pdf,.png,.jpg,.jpeg,application/pdf,image/png,image/jpeg"
                               ng-disabled="c.uploadingMap[card.key]"
                               onchange="angular.element(this).scope().c.onRequirementFileSelected(angular.element(this).scope().app, angular.element(this).scope().card, this)" />
                      </label>
                      <span class="small text-muted">PDF, PNG, or JPG &middot; max 5 MB &middot; uploads automatically</span>
                    </div>
                    <div class="small text-success" style="margin-top:5px;" ng-if="c.uploadSuccessMap[card.key]">{{c.uploadSuccessMap[card.key]}}</div>
                    <div class="small text-danger" style="margin-top:5px;" ng-if="c.uploadErrorMap[card.key]">{{c.uploadErrorMap[card.key]}}</div>
                  </div>

                  <!-- Optional Inline Student Notes -->
                  <div ng-if="app.can_edit_evidence && !card.verified" style="margin-top:8px; padding-top:8px; border-top:1px dashed var(--im-border); display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
                    <input type="text" class="form-control" style="flex:1; min-width:200px; height:30px; font-size:12.5px;"
                           ng-model="card._draftNotes" placeholder="Optional note for adviser (e.g. document reference or explanation)..." />
                    <button type="button" class="im-btn im-btn-secondary im-btn-xs"
                            ng-click="c.saveCardNotes(app, card)"
                            ng-disabled="c.busyId === card.key || c.uploadingMap[card.key]">
                      {{c.busyId === card.key ? 'Saving...' : 'Save Note'}}
                    </button>
                  </div>
                  <p class="small" style="margin:6px 0 0;" ng-if="(!app.can_edit_evidence || card.verified) && card.submitted_notes"><strong>Your Note:</strong> {{card.submitted_notes}}</p>
                </div>
              </div>
            </div>

            <!-- Resubmission Panel -->
            <div class="im-subpanel" ng-if="app.state === 'awaiting_information'">
              <h4 style="margin-top:0; font-size:14.5px; font-weight:600;">Action Required: Supply Missing Information</h4>
              <p class="text-danger" ng-if="app.adviser_request_notes"><strong>Adviser Request:</strong> {{::app.adviser_request_notes}}</p>
              <div class="form-group">
                <label>Your Resubmission Response <span class="text-danger">*</span></label>
                <textarea rows="2" class="form-control" ng-model="app._resubmissionNotes" placeholder="Describe the updated information or documents provided..."></textarea>
              </div>
              <div class="small text-warning" style="margin-bottom:8px; color:#b45309;" ng-if="app._detailsLoaded && c.hasMissingMandatoryDocs(app)">
                Upload all mandatory supporting documents above before resubmitting your application.
              </div>
              <button type="button" class="im-btn im-btn-primary im-btn-sm" ng-click="c.submitResubmission(app)"
                      ng-disabled="c.busyId === app.sys_id || c.hasActiveUploads(app) || (app._detailsLoaded && c.hasMissingMandatoryDocs(app))">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
                <span>{{c.hasActiveUploads(app) ? 'Wait for Upload to Finish...' : 'Resubmit Application'}}</span>
              </button>
              <span class="small text-muted" style="margin-left:8px;">Resubmitting returns your application to your faculty adviser for review.</span>
            </div>
          </div>

          <!-- TAB 3: ACTIVITY & HISTORY -->
          <div ng-if="app._tab === 'activity'">
            <div class="im-subpanel" style="margin-top:0;">
              <h4 style="margin:0 0 8px; font-size:14.5px; font-weight:600;">Application Lifecycle Timeline</h4>
              <ul class="list-unstyled small" style="margin:0;">
                <li style="padding:4px 0;"><strong>Submitted:</strong> {{::app.submitted_at || 'N/A'}}</li>
                <li style="padding:4px 0;" ng-if="app.resubmitted_at"><strong>Resubmitted:</strong> {{::app.resubmitted_at}}</li>
                <li style="padding:4px 0;" ng-if="app.decision_at"><strong>Adviser Decision:</strong> {{::app.decision_at}}</li>
                <li style="padding:4px 0;" ng-if="app.confirmed_at"><strong>Placement Confirmed:</strong> {{::app.confirmed_at}}</li>
                <li style="padding:4px 0;" ng-if="app.student_resubmission_notes"><strong>Resubmission Response:</strong> {{app.student_resubmission_notes}}</li>
                <li style="padding:4px 0;" ng-if="app.adviser_request_notes"><strong>Adviser Request:</strong> {{app.adviser_request_notes}}</li>
              </ul>
            </div>
            <div class="im-subpanel">
              <h4 style="margin:0 0 8px; font-size:14.5px; font-weight:600;">Adviser Assignment History</h4>
              <div class="small text-muted" ng-if="app._loadingDetails">Loading assignment history...</div>
              <div class="small text-muted" ng-if="app._detailsLoaded && (!app.assignment_history || app.assignment_history.length === 0)">No adviser assignment records yet.</div>
              <ul class="list-unstyled small" style="margin:0;" ng-if="app._detailsLoaded && app.assignment_history && app.assignment_history.length > 0">
                <li ng-repeat="h in app.assignment_history" style="padding:7px 10px; border:1px solid var(--im-border); border-radius:6px; margin-bottom:6px; background:var(--im-bg);">
                  <strong>{{h.action_label || h.action_type}}</strong> &bull; {{h.acted_at}}<br/>
                  <span ng-if="h.previous_adviser_name">From: {{h.previous_adviser_name}} &rarr; </span>To: {{h.new_adviser_name || 'Unassigned'}}
                  <div class="text-muted" ng-if="h.reason">Reason: {{h.reason}}</div>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="im-pager" ng-if="data.pagination && data.pagination.totalPages > 1" style="display:flex; justify-content:space-between; align-items:center; padding:12px 18px; border-top:1px solid var(--im-border); background:#fafafa; flex-wrap:wrap; gap:10px;">
      <div class="small text-muted">
        Page <strong class="im-mono">{{data.pagination.page}}</strong> of <strong class="im-mono">{{data.pagination.totalPages}}</strong>
        (<span class="im-mono">{{data.pagination.totalItems}}</span> matching)
      </div>
      <div style="display:flex; gap:8px;">
        <button type="button" class="im-btn im-btn-secondary im-btn-xs" ng-disabled="!data.pagination.hasPrev || c.loadingList" ng-click="c.goToPage(data.pagination.page - 1)">Previous</button>
        <button type="button" class="im-btn im-btn-secondary im-btn-xs" ng-disabled="!data.pagination.hasNext || c.loadingList" ng-click="c.goToPage(data.pagination.page + 1)">Next</button>
      </div>
    </div>
  </div>
</div>`,
    customCss: `
.im-title-icon { display: inline-flex; align-items: center; gap: 8px; }
.im-title-icon svg { color: var(--im-primary); flex-shrink: 0; }
.im-card-sub { font-size: 12.5px; color: var(--im-text-muted); margin-top: 2px; }
.im-kpi-strip {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
  margin-bottom: 18px;
}
@media (max-width: 767px) { .im-kpi-strip { grid-template-columns: 1fr; } }
.im-kpi-mini {
  background: var(--im-surface);
  border: 1px solid var(--im-border);
  border-radius: var(--im-radius);
  padding: 14px 18px;
  display: flex;
  align-items: center;
  gap: 14px;
}
.im-kpi-mini-icon {
  width: 38px;
  height: 38px;
  border-radius: 9px;
  background: var(--im-primary-soft);
  color: var(--im-primary);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.im-kpi-mini-val { font-size: 20px; font-weight: 700; color: var(--im-text); line-height: 1.2; }
.im-kpi-mini-lbl { font-size: 12.5px; color: var(--im-text-muted); }
.im-tab-bar { display: flex; gap: 6px; flex-wrap: wrap; }
.im-tab-btn {
  border: 1px solid var(--im-border);
  background: var(--im-surface);
  color: var(--im-text-muted);
  font-size: 12px;
  font-weight: 600;
  padding: 5px 11px;
  border-radius: 999px;
  cursor: pointer;
  transition: var(--im-transition);
}
.im-tab-btn:hover { background: var(--im-surface-subtle); color: var(--im-text); }
.im-tab-btn.active { background: var(--im-primary); border-color: var(--im-primary); color: #ffffff; }
.im-app-row-wrap { border-bottom: 1px solid var(--im-border); }
.im-app-row-wrap:last-child { border-bottom: none; }
.im-app-row {
  display: grid;
  grid-template-columns: minmax(200px, 1.5fr) 130px 160px 180px auto;
  align-items: center;
  gap: 14px;
  padding: 15px 18px;
  transition: var(--im-transition);
}
.im-app-row:hover { background: #f8fafc; }
@media (max-width: 900px) { .im-app-row { grid-template-columns: 1fr; align-items: start; } }
.im-row-left { display: flex; align-items: center; gap: 12px; }
.im-org-badge {
  width: 38px;
  height: 38px;
  border-radius: 9px;
  background: var(--im-surface-subtle);
  border: 1px solid var(--im-border);
  color: var(--im-primary);
  font-weight: 700;
  font-size: 12px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.im-row-title { font-weight: 600; font-size: 14.5px; color: var(--im-text); }
.im-row-org { font-size: 12.5px; color: var(--im-text-muted); margin-top: 2px; }
.im-meta-lbl { font-size: 10.5px; text-transform: uppercase; letter-spacing: 0.04em; color: var(--im-text-muted); font-weight: 600; }
.im-app-drawer {
  padding: 14px 18px 18px;
  background: #fafafa;
  border-top: 1px dashed var(--im-border);
  font-size: 13px;
}
.im-subpanel {
  margin-top: 12px;
  padding: 14px 16px;
  background: var(--im-surface);
  border: 1px solid var(--im-border);
  border-radius: 10px;
}
.im-ev-card {
  padding: 10px 12px;
  border: 1px solid var(--im-border);
  border-radius: 8px;
  background: var(--im-bg);
  margin-bottom: 8px;
}
.im-ev-att-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  padding: 4px 0;
  font-size: 12.5px;
}
.im-upload-btn {
  position: relative;
  overflow: hidden;
  cursor: pointer;
}
.im-upload-btn.is-disabled {
  opacity: 0.6;
  pointer-events: none;
}
.im-sr-file {
  position: absolute;
  width: 1px;
  height: 1px;
  opacity: 0;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
}`,
    clientScript: `api.controller = function($scope) {
  var c = this;
  c.busyId = '';
  c.loadingList = false;
  c.successMsg = '';
  c.uploadingMap = {};
  c.uploadErrorMap = {};
  c.uploadSuccessMap = {};
  c.statusFilter = (c.data && c.data.statusFilter) || 'all';
  c.page = (c.data && c.data.pagination && c.data.pagination.page) || 1;
  var listSeq = 0;
  var detailSeqMap = {};

  c.hasActiveUploads = function(app) {
    if (!app || !app.requirement_cards) return false;
    for (var i = 0; i < app.requirement_cards.length; i++) {
      if (c.uploadingMap[app.requirement_cards[i].key]) return true;
    }
    return false;
  };

  c.hasMissingMandatoryDocs = function(app) {
    if (!app || !app.requirement_cards) return false;
    for (var i = 0; i < app.requirement_cards.length; i++) {
      var card = app.requirement_cards[i];
      if (card.mandatory && card.requirement_type === 'document' && (!card.attachments || card.attachments.length === 0)) {
        return true;
      }
    }
    return false;
  };

  function applyDetailPayload(app, detail) {
    if (!app || !detail) return;
    app.placement_requirements = detail.placement_requirements || [];
    app.evidence = detail.evidence || [];
    app.requirement_cards = detail.requirement_cards || [];
    app.assignment_history = detail.assignment_history || [];
    for (var ci = 0; ci < app.requirement_cards.length; ci++) {
      app.requirement_cards[ci]._draftNotes = app.requirement_cards[ci].submitted_notes || '';
    }
    app.evidence_count = app.evidence.length;
    app._detailsLoaded = true;
    app._detailError = '';
  }

  c.loadDetails = function(app, force) {
    if (!app || !app.sys_id) return;
    if (app._detailsLoaded && !force) return;
    var seq = (detailSeqMap[app.sys_id] || 0) + 1;
    detailSeqMap[app.sys_id] = seq;
    app._loadingDetails = true;
    app._detailError = '';

    c.server.get({
      action: 'loadAppDetails',
      appId: app.sys_id
    }).then(function(resp) {
      if (detailSeqMap[app.sys_id] !== seq) return;
      app._loadingDetails = false;
      var d = resp && resp.data;
      if (!d || d.detailError) {
        app._detailError = (d && d.detailError) || 'Unable to load application details.';
        return;
      }
      applyDetailPayload(app, d.detailData);
    }, function() {
      if (detailSeqMap[app.sys_id] !== seq) return;
      app._loadingDetails = false;
      app._detailError = 'Network error while loading application details. Please retry.';
    });
  };

  function autoLoadAwaitingOnPage() {
    var list = (c.data && c.data.applications) || [];
    for (var i = 0; i < list.length; i++) {
      if (list[i].state === 'awaiting_information' && !list[i]._detailsLoaded) {
        list[i]._expanded = true;
        list[i]._tab = 'documents';
        c.loadDetails(list[i], false);
      }
    }
  }
  autoLoadAwaitingOnPage();

  c.toggleDetails = function(app) {
    app._expanded = !app._expanded;
    if (app._expanded) {
      if (!app._tab) app._tab = (app.state === 'awaiting_information') ? 'documents' : 'overview';
      if (!app._detailsLoaded) c.loadDetails(app, false);
    }
  };

  c.fetchPage = function(targetPage, targetFilter) {
    var reqId = ++listSeq;
    c.loadingList = true;
    c.data.errorMsg = '';
    c.server.get({
      action: 'loadPage',
      page: targetPage || 1,
      pageSize: 10,
      statusFilter: targetFilter || c.statusFilter
    }).then(function(resp) {
      if (reqId !== listSeq) return;
      c.loadingList = false;
      if (resp && resp.data) {
        c.data = resp.data;
        c.statusFilter = c.data.statusFilter || 'all';
        c.page = (c.data.pagination && c.data.pagination.page) || 1;
        autoLoadAwaitingOnPage();
      }
    }, function() {
      if (reqId !== listSeq) return;
      c.loadingList = false;
      c.data.errorMsg = 'Unable to load applications right now. Please try again.';
    });
  };

  c.setFilter = function(kind) {
    if (c.statusFilter === kind && !c.data.errorMsg) return;
    c.statusFilter = kind;
    c.page = 1;
    c.fetchPage(1, kind);
  };

  c.goToPage = function(p) {
    if (!c.data.pagination || p < 1 || p > c.data.pagination.totalPages) return;
    c.page = p;
    c.fetchPage(p, c.statusFilter);
  };

  c.saveCardNotes = function(app, card) {
    if (!app || !card || !card.requirement_id) return;
    c.data.errorMsg = '';
    c.successMsg = '';
    delete c.uploadErrorMap[card.key];
    delete c.uploadSuccessMap[card.key];
    c.busyId = card.key;
    c.server.get({
      action: 'saveEvidence',
      appId: app.sys_id,
      requirementId: card.requirement_id,
      submittedNotes: card._draftNotes || ''
    }).then(function(resp) {
      c.busyId = '';
      var d = resp && resp.data;
      if (!d) return;
      if (d.errorMsg) {
        c.uploadErrorMap[card.key] = d.errorMsg;
      } else {
        c.uploadSuccessMap[card.key] = 'Note saved.';
        if (d.detailData) applyDetailPayload(app, d.detailData);
      }
    }, function() {
      c.busyId = '';
      c.uploadErrorMap[card.key] = 'Network error while saving note. Please retry.';
    });
  };

  c.onRequirementFileSelected = function(app, card, inputEl) {
    if (!app || !card || !inputEl) return;
    var key = card.key;
    c.data.errorMsg = '';
    c.successMsg = '';
    delete c.uploadErrorMap[key];
    delete c.uploadSuccessMap[key];

    // Duplicate-upload guard
    if (c.uploadingMap[key]) {
      try { inputEl.value = ''; } catch (_e) {}
      return;
    }

    var file = inputEl.files && inputEl.files[0];
    try { inputEl.value = ''; } catch (_e2) {}
    if (!file) return;

    var lower = String(file.name || '').toLowerCase();
    var okExt = lower.slice(-4) === '.pdf' || lower.slice(-4) === '.png' || lower.slice(-4) === '.jpg' || lower.slice(-5) === '.jpeg';
    if (!okExt) {
      c.uploadErrorMap[key] = 'Only PDF, PNG, JPG, or JPEG supporting documents are allowed.';
      $scope.$applyAsync();
      return;
    }
    if (file.size <= 0) {
      c.uploadErrorMap[key] = 'Selected file is empty.';
      $scope.$applyAsync();
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      c.uploadErrorMap[key] = 'Supporting document must be 5 MB or smaller.';
      $scope.$applyAsync();
      return;
    }

    c.uploadingMap[key] = true;
    $scope.$applyAsync();

    var reader = new FileReader();
    reader.onerror = function() {
      delete c.uploadingMap[key];
      c.uploadErrorMap[key] = 'Unable to read the selected file. Please try again.';
      $scope.$applyAsync();
    };
    reader.onload = function(evt) {
      var dataUrl = String((evt && evt.target && evt.target.result) || '');
      var idx = dataUrl.indexOf('base64,');
      var b64 = idx !== -1 ? dataUrl.substring(idx + 7) : dataUrl;
      c.server.get({
        action: 'uploadEvidenceFile',
        evidenceId: card.evidence_id || '',
        appId: app.sys_id,
        requirementId: card.requirement_id || '',
        fileName: file.name,
        base64Data: b64
      }).then(function(resp) {
        delete c.uploadingMap[key];
        var d = resp && resp.data;
        if (!d) return;
        if (d.errorMsg) {
          c.uploadErrorMap[key] = d.errorMsg;
        } else {
          c.uploadSuccessMap[key] = 'Uploaded ' + file.name + ' successfully.';
          if (d.detailData) applyDetailPayload(app, d.detailData);
        }
      }, function() {
        delete c.uploadingMap[key];
        c.uploadErrorMap[key] = 'Network error while uploading ' + file.name + '. Please retry.';
      });
    };
    reader.readAsDataURL(file);
  };

  c.removeEvidenceAttachment = function(app, card, att) {
    var evId = card && (card.evidence_id || card.sys_id);
    if (!evId || !att || !att.sys_id) return;
    c.data.errorMsg = '';
    c.successMsg = '';
    delete c.uploadErrorMap[card.key];
    delete c.uploadSuccessMap[card.key];
    c.busyId = att.sys_id;
    c.server.get({
      action: 'removeEvidenceAttachment',
      evidenceId: evId,
      attachmentId: att.sys_id
    }).then(function(resp) {
      c.busyId = '';
      var d = resp && resp.data;
      if (!d) return;
      if (d.errorMsg) {
        c.uploadErrorMap[card.key] = d.errorMsg;
      } else {
        c.uploadSuccessMap[card.key] = 'Removed ' + att.file_name + '.';
        if (d.detailData && app) applyDetailPayload(app, d.detailData);
      }
    }, function() {
      c.busyId = '';
      c.uploadErrorMap[card.key] = 'Network error while removing attachment. Please retry.';
    });
  };

  c.submitResubmission = function(app) {
    c.data.errorMsg = '';
    c.successMsg = '';
    if (!app._resubmissionNotes || !String(app._resubmissionNotes).trim()) {
      c.data.errorMsg = 'Please enter resubmission notes before submitting.';
      return;
    }
    c.busyId = app.sys_id;
    c.server.get({
      action: 'resubmit',
      appId: app.sys_id,
      notes: app._resubmissionNotes,
      page: c.page,
      pageSize: 10,
      statusFilter: c.statusFilter
    }).then(function(resp) {
      c.busyId = '';
      if (resp && resp.data) {
        var targetId = app.sys_id;
        c.data = resp.data;
        if (!c.data.errorMsg) {
          c.successMsg = 'Application ' + app.number + ' resubmitted and returned to Under Adviser Review.';
          var list = c.data.applications || [];
          for (var ri = 0; ri < list.length; ri++) {
            if (list[ri].sys_id === targetId) {
              list[ri]._expanded = true;
              list[ri]._tab = 'documents';
              c.loadDetails(list[ri], true);
              break;
            }
          }
        }
        autoLoadAwaitingOnPage();
      }
    }, function() {
      c.busyId = '';
      c.data.errorMsg = 'Network error while saving resubmission response. Please retry.';
    });
  };

  c.withdrawApp = function(app) {
    c.data.errorMsg = '';
    c.successMsg = '';
    if (!app._withdrawReason || !String(app._withdrawReason).trim()) {
      c.data.errorMsg = 'Withdrawal reason is required.';
      return;
    }
    c.busyId = app.sys_id;
    c.server.get({
      action: 'withdraw',
      appId: app.sys_id,
      reason: app._withdrawReason,
      page: c.page,
      pageSize: 10,
      statusFilter: c.statusFilter
    }).then(function(resp) {
      c.busyId = '';
      if (resp && resp.data) {
        c.data = resp.data;
        if (!c.data.errorMsg) c.successMsg = 'Application ' + app.number + ' withdrawn.';
        autoLoadAwaitingOnPage();
      }
    }, function() {
      c.busyId = '';
      c.data.errorMsg = 'Network error while withdrawing application. Please retry.';
    });
  };
};`,
    serverScript: `(function() {
  var isStudent = gs.hasRole('${ROLES.STUDENT}');
  var isAdmin = gs.hasRole('${ROLES.ADMIN}') || gs.hasRole('admin');
  data.applications = [];
  data.errorMsg = '';
  data.successMsg = '';
  data.periodLabel = 'Academic Period';
  try {
    var acadSvc = new InternMatchAcademicService();
    var curPeriod = acadSvc.getCurrentPeriod();
    if (curPeriod && curPeriod.ok && curPeriod.data) {
      data.periodLabel = String(curPeriod.data.name || curPeriod.data.academic_year || 'Academic Period');
    }
  } catch (e) {}

  if (!isStudent && !isAdmin) {
    data.errorMsg = 'Access denied.';
    return;
  }

  var uid = gs.getUserID();
  var utils = new InternMatchUtils();
  var stateGuard = new InternMatchStateGuard();
  var prof = utils.getProfileForUser(uid);
  var profileId = prof ? prof.sys_id : '';
  var EDITABLE_STATES = { draft: true, submitted: true, awaiting_information: true };

  function isEvidenceUnverified(evGr) {
    var v = String(evGr.getValue('verified') || '');
    return v === '0' || v === 'false';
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

  function validateEvidenceUpload(rawName, rawB64) {
    var MAX_BYTES = 5 * 1024 * 1024;
    var fileName = String(rawName || '').trim().replace(/[\\\\/]+/g, '_');
    var b64 = String(rawB64 || '').replace(/\\s+/g, '');
    if (!fileName || fileName.indexOf('..') !== -1) {
      return { ok: false, error: 'Invalid file name.' };
    }
    var lower = fileName.toLowerCase();
    var contentType = '';
    var expectedType = '';
    if (lower.slice(-4) === '.pdf') { contentType = 'application/pdf'; expectedType = 'pdf'; }
    else if (lower.slice(-4) === '.png') { contentType = 'image/png'; expectedType = 'png'; }
    else if (lower.slice(-4) === '.jpg' || lower.slice(-5) === '.jpeg') { contentType = 'image/jpeg'; expectedType = 'jpeg'; }
    else {
      return { ok: false, error: 'Only PDF, PNG, JPG, or JPEG supporting documents are allowed.' };
    }
    if (!b64 || b64.length < 8 || b64.length % 4 !== 0 || !/^[A-Za-z0-9+/]+={0,2}$/.test(b64)) {
      return { ok: false, error: 'Upload rejected: empty or malformed base64 file payload.' };
    }
    var padding = b64.slice(-2) === '==' ? 2 : (b64.slice(-1) === '=' ? 1 : 0);
    var byteLen = (b64.length * 3) / 4 - padding;
    if (byteLen <= 0) return { ok: false, error: 'Upload rejected: file is empty.' };
    if (byteLen > MAX_BYTES) return { ok: false, error: 'Upload rejected: file exceeds the 5 MB server-side limit.' };

    var hdr = decodePrefixBytes(b64.substring(0, 12), 5);
    var sigOk = false;
    if (expectedType === 'pdf') {
      sigOk = hdr.length >= 5 && hdr[0] === 37 && hdr[1] === 80 && hdr[2] === 68 && hdr[3] === 70 && hdr[4] === 45;
    } else if (expectedType === 'png') {
      sigOk = hdr.length >= 4 && hdr[0] === 137 && hdr[1] === 80 && hdr[2] === 78 && hdr[3] === 71;
    } else if (expectedType === 'jpeg') {
      sigOk = hdr.length >= 3 && hdr[0] === 255 && hdr[1] === 216 && hdr[2] === 255;
    }
    if (!sigOk) {
      return { ok: false, error: 'Upload rejected: file content header does not match its declared ' + expectedType.toUpperCase() + ' format.' };
    }
    return { ok: true, fileName: fileName, contentType: contentType, b64: b64 };
  }

  function filterHumanReviewerNotes(rawNotes) {
    var txt = String(rawNotes || '');
    if (!txt) return '';
    var lines = txt.split(/\\r?\\n/);
    var kept = [];
    for (var li = 0; li < lines.length; li++) {
      var line = lines[li].trim();
      if (!line) continue;
      if (/^\\[Unverified by [^\\]]+\\]$/.test(line)) continue;
      kept.push(line);
    }
    return kept.join('\\n');
  }

  function loadAuthorizedAppDetails(targetAppId) {
    var cleanId = String(targetAppId || '').trim();
    if (!cleanId) return { ok: false, error: 'Application ID is required.' };
    var dApp = new GlideRecordSecure('${TABLES.APPLICATION}');
    if (!dApp.get(cleanId) || (!isAdmin && String(dApp.getValue('student') || '') !== String(profileId))) {
      return { ok: false, error: 'Application not found or access denied.' };
    }
    var placementId = String(dApp.getValue('placement') || '');
    var reqList = [];
    if (placementId) {
      var reqGr = new GlideRecordSecure('${TABLES.REQUIREMENT}');
      reqGr.addQuery('placement', placementId);
      reqGr.orderBy('name');
      reqGr.query();
      while (reqGr.next()) {
        reqList.push({
          sys_id: reqGr.getUniqueValue(),
          name: String(reqGr.getValue('name') || ''),
          requirement_type: String(reqGr.getValue('requirement_type') || ''),
          type_display: String(reqGr.getDisplayValue('requirement_type') || ''),
          description: String(reqGr.getValue('description') || ''),
          mandatory: reqGr.getValue('mandatory') == '1' || reqGr.getValue('mandatory') === 'true'
        });
      }
    }

    var evRows = [];
    var evIds = [];
    var evByReqId = {};
    var evGr = new GlideRecordSecure('${TABLES.EVIDENCE}');
    evGr.addQuery('application', cleanId);
    evGr.orderBy('sys_created_on');
    evGr.query();
    while (evGr.next()) {
      var evId = evGr.getUniqueValue();
      var rId = String(evGr.getValue('requirement') || '');
      evIds.push(evId);
      var evObj = {
        sys_id: evId,
        requirement_id: rId,
        requirement_name: String(evGr.getDisplayValue('requirement') || 'Requirement'),
        submitted_notes: String(evGr.getValue('submitted_notes') || ''),
        verified: evGr.getValue('verified') == '1' || evGr.getValue('verified') === 'true',
        reviewer_notes: filterHumanReviewerNotes(evGr.getValue('notes')),
        attachments: []
      };
      evRows.push(evObj);
      if (rId) evByReqId[rId] = evObj;
    }

    // Batch-fetch attachments for all evidence records of this single application
    if (evIds.length > 0) {
      var attByEv = {};
      var attGr = new GlideRecord('sys_attachment');
      attGr.addQuery('table_name', '${TABLES.EVIDENCE}');
      attGr.addQuery('table_sys_id', 'IN', evIds.join(','));
      attGr.orderByDesc('sys_created_on');
      attGr.query();
      while (attGr.next()) {
        var tid = String(attGr.getValue('table_sys_id') || '');
        var szRaw = String(attGr.getValue('size_bytes') || '0');
        if (!attByEv[tid]) attByEv[tid] = [];
        attByEv[tid].push({
          sys_id: attGr.getUniqueValue(),
          file_name: String(attGr.getValue('file_name') || ''),
          size_bytes: szRaw,
          size_display: utils.formatFileSize(szRaw)
        });
      }
      for (var ei = 0; ei < evRows.length; ei++) {
        evRows[ei].attachments = attByEv[evRows[ei].sys_id] || [];
      }
    }

    // Build unified requirement cards (one per placement requirement + any orphan evidence)
    function buildCardStatus(isVerified, attCount, hasNotes, reqType) {
      if (isVerified) return { label: 'Verified (Locked)', pill: 'im-pill-success' };
      if (attCount > 0) return { label: 'Uploaded — Pending Review', pill: 'im-pill-primary' };
      if (reqType === 'document') return { label: 'Missing Document', pill: 'im-pill-warning' };
      if (hasNotes) return { label: 'Submitted — Pending Review', pill: 'im-pill-primary' };
      return { label: 'Not Yet Submitted', pill: 'im-pill-neutral' };
    }
    var reqCards = [];
    var usedEvIds = {};
    for (var ri = 0; ri < reqList.length; ri++) {
      var rq = reqList[ri];
      var linkedEv = evByReqId[rq.sys_id] || null;
      if (linkedEv) usedEvIds[linkedEv.sys_id] = true;
      var atts = linkedEv ? (linkedEv.attachments || []) : [];
      var stInfo = buildCardStatus(linkedEv ? linkedEv.verified : false, atts.length, linkedEv ? !!linkedEv.submitted_notes : false, rq.requirement_type);
      reqCards.push({
        key: 'req_' + rq.sys_id,
        requirement_id: rq.sys_id,
        requirement_name: rq.name,
        requirement_type: rq.requirement_type,
        type_display: rq.type_display,
        description: rq.description,
        mandatory: rq.mandatory,
        evidence_id: linkedEv ? linkedEv.sys_id : '',
        submitted_notes: linkedEv ? linkedEv.submitted_notes : '',
        reviewer_notes: linkedEv ? linkedEv.reviewer_notes : '',
        verified: linkedEv ? linkedEv.verified : false,
        attachments: atts,
        status_label: stInfo.label,
        status_pill_class: stInfo.pill
      });
    }
    for (var oi = 0; oi < evRows.length; oi++) {
      var oEv = evRows[oi];
      if (usedEvIds[oEv.sys_id]) continue;
      var oSt = buildCardStatus(oEv.verified, (oEv.attachments || []).length, !!oEv.submitted_notes, 'document');
      reqCards.push({
        key: 'ev_' + oEv.sys_id,
        requirement_id: oEv.requirement_id,
        requirement_name: oEv.requirement_name,
        requirement_type: 'document',
        type_display: 'Supporting Document',
        description: '',
        mandatory: false,
        evidence_id: oEv.sys_id,
        submitted_notes: oEv.submitted_notes,
        reviewer_notes: oEv.reviewer_notes,
        verified: oEv.verified,
        attachments: oEv.attachments || [],
        status_label: oSt.label,
        status_pill_class: oSt.pill
      });
    }

    var assignHist = [];
    try {
      var assignSvc = new InternMatchAssignmentService();
      var hs = assignSvc.getAssignmentHistory(cleanId);
      if (hs && hs.ok && hs.data) {
        for (var hi = 0; hi < hs.data.length; hi++) {
          var hItem = hs.data[hi];
          hItem.action_label = utils.formatAssignmentAction(hItem.action_type);
          if (hItem.acted_at) hItem.acted_at = utils.formatPht(hItem.acted_at);
          assignHist.push(hItem);
        }
      }
    } catch (_eh) {}

    return {
      ok: true,
      detailData: {
        placement_requirements: reqList,
        evidence: evRows,
        requirement_cards: reqCards,
        assignment_history: assignHist
      }
    };
  }

  // On-demand detail endpoint (returns early without reloading list)
  if (input && input.action === 'loadAppDetails') {
    var det = loadAuthorizedAppDetails(input.appId);
    if (!det.ok) {
      data.detailError = det.error;
    } else {
      data.detailAppId = String(input.appId || '').trim();
      data.detailData = det.detailData;
    }
    return;
  }

  if (input && input.action === 'saveEvidence' && input.appId && input.requirementId) {
    if (input.verified !== undefined || input.reviewer !== undefined || input.verified_at !== undefined || input.notes !== undefined) {
      data.errorMsg = 'Rejected: students cannot submit privileged verification or reviewer fields.';
    } else {
      var evAppGr = new GlideRecordSecure('${TABLES.APPLICATION}');
      var targetAppId = String(input.appId || '').trim();
      var targetReqId = String(input.requirementId || '').trim();
      var notesText = String(input.submittedNotes || '').trim();

      if (!evAppGr.get(targetAppId) || (!isAdmin && String(evAppGr.getValue('student') || '') !== String(profileId))) {
        data.errorMsg = 'Application not found or access denied.';
      } else if (!EDITABLE_STATES[String(evAppGr.getValue('state') || '')]) {
        data.errorMsg = 'Evidence cannot be submitted or updated in the current application state.';
      } else {
        var reqCheck = new GlideRecordSecure('${TABLES.REQUIREMENT}');
        if (!reqCheck.get(targetReqId) || String(reqCheck.getValue('placement') || '') !== String(evAppGr.getValue('placement') || '')) {
          data.errorMsg = 'Selected requirement does not belong to this application placement.';
        } else {
          // Prevent duplicate evidence records per (application, requirement)
          var existingEv = new GlideRecordSecure('${TABLES.EVIDENCE}');
          existingEv.addQuery('application', targetAppId);
          existingEv.addQuery('requirement', targetReqId);
          existingEv.setLimit(1);
          existingEv.query();

          if (existingEv.next()) {
            if (!isEvidenceUnverified(existingEv) || !existingEv.canWrite()) {
              data.errorMsg = 'Verified or read-only evidence cannot be modified.';
            } else {
              existingEv.setValue('submitted_notes', notesText);
              if (!existingEv.update()) {
                data.errorMsg = 'Failed to update evidence record.';
              } else {
                data.successMsg = 'Application evidence updated.';
              }
            }
          } else {
            var newEv = new GlideRecordSecure('${TABLES.EVIDENCE}');
            newEv.initialize();
            newEv.setValue('application', targetAppId);
            newEv.setValue('requirement', targetReqId);
            newEv.setValue('submitted_notes', notesText);
            if (!newEv.canCreate() || !newEv.insert()) {
              data.errorMsg = 'Failed to create application evidence record.';
            } else {
              data.successMsg = 'Application evidence record created.';
            }
          }
        }
      }
    }
    if (!data.errorMsg) {
      var ref1 = loadAuthorizedAppDetails(input.appId);
      if (ref1.ok) data.detailData = ref1.detailData;
    }
    return;
  }

  if (input && input.action === 'uploadEvidenceFile' && (input.evidenceId || (input.appId && input.requirementId))) {
    var upEvId = String(input.evidenceId || '').trim();
    var upEv = new GlideRecordSecure('${TABLES.EVIDENCE}');
    var upTargetAppId = String(input.appId || '').trim();
    var upReqId = String(input.requirementId || '').trim();
    var readyEv = false;

    if (upEvId) {
      if (!upEv.get(upEvId) || !upEv.canWrite() || !isEvidenceUnverified(upEv)) {
        data.errorMsg = 'Evidence record not found, verified/locked, or access denied.';
      } else {
        upTargetAppId = String(upEv.getValue('application') || '');
        readyEv = true;
      }
    } else if (upTargetAppId && upReqId) {
      // Auto-retrieve or auto-create evidence record for (appId, requirementId)
      var autoApp = new GlideRecordSecure('${TABLES.APPLICATION}');
      if (!autoApp.get(upTargetAppId) || (!isAdmin && String(autoApp.getValue('student') || '') !== String(profileId))) {
        data.errorMsg = 'Application not found or access denied.';
      } else if (!EDITABLE_STATES[String(autoApp.getValue('state') || '')]) {
        data.errorMsg = 'Supporting documents cannot be uploaded in the current application state.';
      } else {
        var autoReq = new GlideRecordSecure('${TABLES.REQUIREMENT}');
        if (!autoReq.get(upReqId) || String(autoReq.getValue('placement') || '') !== String(autoApp.getValue('placement') || '')) {
          data.errorMsg = 'Selected requirement does not belong to this application placement.';
        } else {
          var findEv = new GlideRecordSecure('${TABLES.EVIDENCE}');
          findEv.addQuery('application', upTargetAppId);
          findEv.addQuery('requirement', upReqId);
          findEv.setLimit(1);
          findEv.query();
          if (findEv.next()) {
            if (!findEv.canWrite() || !isEvidenceUnverified(findEv)) {
              data.errorMsg = 'Evidence record is verified/locked or access denied.';
            } else {
              upEv = findEv;
              readyEv = true;
            }
          } else {
            var createEv = new GlideRecordSecure('${TABLES.EVIDENCE}');
            createEv.initialize();
            createEv.setValue('application', upTargetAppId);
            createEv.setValue('requirement', upReqId);
            var createdId = createEv.canCreate() ? createEv.insert() : '';
            if (!createdId || !upEv.get(createdId)) {
              data.errorMsg = 'Failed to create evidence record for supporting document upload.';
            } else {
              readyEv = true;
            }
          }
        }
      }
    }

    if (readyEv && !data.errorMsg) {
      var upApp = new GlideRecordSecure('${TABLES.APPLICATION}');
      if (!upApp.get(upTargetAppId) || (!isAdmin && String(upApp.getValue('student') || '') !== String(profileId)) || !EDITABLE_STATES[String(upApp.getValue('state') || '')]) {
        data.errorMsg = 'Supporting documents cannot be uploaded for this application state or owner.';
      } else {
        var check = validateEvidenceUpload(input.fileName, input.base64Data);
        if (!check.ok) {
          data.errorMsg = check.error;
        } else {
          var gsa = new GlideSysAttachment();
          var newAttId = typeof gsa.writeBase64 === 'function'
            ? gsa.writeBase64(upEv, check.fileName, check.contentType, check.b64)
            : gsa.write(upEv, check.fileName, check.contentType, GlideStringUtil.base64DecodeAsBytes(check.b64));
          if (!newAttId) {
            data.errorMsg = 'Failed to store supporting document attachment.';
          } else {
            data.successMsg = 'Supporting document attached to evidence record.';
          }
        }
      }
    }
    if (!data.errorMsg && upTargetAppId) {
      var ref2 = loadAuthorizedAppDetails(upTargetAppId);
      if (ref2.ok) data.detailData = ref2.detailData;
    }
    return;
  }

  if (input && input.action === 'removeEvidenceAttachment' && input.evidenceId && input.attachmentId) {
    var rmEvId = String(input.evidenceId || '').trim();
    var rmAttId = String(input.attachmentId || '').trim();
    var rmEv = new GlideRecordSecure('${TABLES.EVIDENCE}');
    var rmTargetAppId = '';
    if (!rmEv.get(rmEvId) || !rmEv.canWrite() || !isEvidenceUnverified(rmEv)) {
      data.errorMsg = 'Cannot remove attachment: evidence is verified/locked or access denied.';
    } else {
      var rmApp = new GlideRecordSecure('${TABLES.APPLICATION}');
      rmTargetAppId = String(rmEv.getValue('application') || '');
      if (!rmApp.get(rmTargetAppId) || (!isAdmin && String(rmApp.getValue('student') || '') !== String(profileId)) || !EDITABLE_STATES[String(rmApp.getValue('state') || '')]) {
        data.errorMsg = 'Cannot remove attachment in the current application state.';
      } else {
        var targetAtt = new GlideRecord('sys_attachment');
        if (!targetAtt.get(rmAttId) ||
            String(targetAtt.getValue('table_name') || '') !== '${TABLES.EVIDENCE}' ||
            String(targetAtt.getValue('table_sys_id') || '') !== rmEvId) {
          data.errorMsg = 'Attachment not found on this evidence record or access denied.';
        } else {
          new GlideSysAttachment().deleteAttachment(rmAttId);
          data.successMsg = 'Supporting document removed.';
        }
      }
    }
    if (!data.errorMsg && rmTargetAppId) {
      var ref3 = loadAuthorizedAppDetails(rmTargetAppId);
      if (ref3.ok) data.detailData = ref3.detailData;
    }
    return;
  }

  if (input && input.action === 'resubmit' && input.appId) {
    var resGr = new GlideRecordSecure('${TABLES.APPLICATION}');
    if (!resGr.get(String(input.appId)) || !resGr.canWrite()) {
      data.errorMsg = 'Application not found or access denied.';
    } else if (String(resGr.getValue('state') || '') !== 'awaiting_information') {
      data.errorMsg = 'Resubmission is only allowed when state is Awaiting Information.';
    } else {
      var missingDocs = [];
      var docReqGr = new GlideRecordSecure('${TABLES.REQUIREMENT}');
      docReqGr.addQuery('placement', resGr.getValue('placement'));
      docReqGr.addQuery('mandatory', true);
      docReqGr.addQuery('requirement_type', 'document');
      docReqGr.query();
      while (docReqGr.next()) {
        var drId = docReqGr.getUniqueValue();
        var drName = String(docReqGr.getValue('name') || drId);
        var drEv = new GlideRecordSecure('${TABLES.EVIDENCE}');
        drEv.addQuery('application', resGr.getUniqueValue());
        drEv.addQuery('requirement', drId);
        drEv.setLimit(1);
        drEv.query();
        if (!drEv.next()) {
          missingDocs.push(drName);
        } else {
          var drAtt = new GlideRecord('sys_attachment');
          drAtt.addQuery('table_name', '${TABLES.EVIDENCE}');
          drAtt.addQuery('table_sys_id', drEv.getUniqueValue());
          drAtt.setLimit(1);
          drAtt.query();
          if (!drAtt.hasNext()) {
            missingDocs.push(drName);
          }
        }
      }
      if (missingDocs.length > 0) {
        data.errorMsg = 'Resubmission blocked: upload supporting document attachment(s) for mandatory requirement(s): ' + missingDocs.join(', ') + '.';
      } else {
        resGr.setValue('student_resubmission_notes', String(input.notes || '').trim());
        resGr.setValue('resubmitted_at', new GlideDateTime().getValue());
        if (!resGr.update()) {
          data.errorMsg = 'Failed to save resubmission response.';
        }
      }
    }
  }

  if (input && input.action === 'withdraw' && input.appId) {
    var wGr = new GlideRecordSecure('${TABLES.APPLICATION}');
    if (!wGr.get(String(input.appId)) || !wGr.canWrite()) {
      data.errorMsg = 'Application not found or access denied.';
    } else if (!stateGuard.canWithdrawFromState(String(wGr.getValue('state') || ''))) {
      data.errorMsg = 'Application cannot be withdrawn from its current state.';
    } else {
      wGr.setValue('withdrawal_reason', String(input.reason || '').trim());
      wGr.setValue('state', 'withdrawn');
      if (!wGr.update()) {
        data.errorMsg = 'Withdrawal failed server validation.';
      }
    }
  }

  // Validate pagination & status filter parameters server-side
  var rawFilter = String((input && input.statusFilter) || 'all');
  var statusFilter = (rawFilter === 'active' || rawFilter === 'approved' || rawFilter === 'placement_confirmed' || rawFilter === 'closed') ? rawFilter : 'all';
  var reqPage = parseInt(String((input && input.page) || '1'), 10);
  if (isNaN(reqPage) || reqPage < 1) reqPage = 1;
  var pageSize = parseInt(String((input && input.pageSize) || '10'), 10);
  if (isNaN(pageSize) || pageSize < 1) pageSize = 10;
  if (pageSize > 25) pageSize = 25;

  data.statusFilter = statusFilter;
  data.counts = { all: 0, active: 0, approved: 0, placement_confirmed: 0, closed: 0 };

  // Compute outcome-aware tab counts via GlideAggregate (scoped strictly to own profileId for non-admins)
  if (isAdmin || profileId) {
    var cntGa = new GlideAggregate('${TABLES.APPLICATION}');
    if (!isAdmin) {
      cntGa.addQuery('student', profileId);
    }
    cntGa.addAggregate('COUNT');
    cntGa.groupBy('state');
    cntGa.groupBy('placement_outcome');
    cntGa.query();
    while (cntGa.next()) {
      var s = String(cntGa.getValue('state') || '');
      var o = String(cntGa.getValue('placement_outcome') || 'none');
      var n = parseInt(String(cntGa.getAggregate('COUNT') || '0'), 10) || 0;
      data.counts.all += n;
      if (s === 'withdrawn' || s === 'rejected' || o === 'not_placed') {
        data.counts.closed += n;
      } else if (s === 'placement_confirmed') {
        data.counts.placement_confirmed += n;
      } else if (s === 'approved') {
        data.counts.approved += n;
      } else if (s === 'draft' || s === 'submitted' || s === 'under_adviser_review' || s === 'awaiting_information') {
        data.counts.active += n;
      }
    }
  }

  var totalItems = data.counts[statusFilter] || 0;
  var totalPages = totalItems > 0 ? Math.ceil(totalItems / pageSize) : 1;
  if (reqPage > totalPages) reqPage = totalPages;
  var startRow = (reqPage - 1) * pageSize;
  var endRow = startRow + pageSize;

  data.pagination = {
    page: reqPage,
    pageSize: pageSize,
    totalItems: totalItems,
    totalPages: totalPages,
    hasPrev: reqPage > 1,
    hasNext: reqPage < totalPages
  };

  if (totalItems === 0 || (!isAdmin && !profileId)) {
    return;
  }

  // Paginated lightweight summary query with deterministic ordering (sys_created_on DESC, sys_id DESC)
  var appGr = new GlideRecordSecure('${TABLES.APPLICATION}');
  if (!isAdmin) {
    appGr.addQuery('student', profileId);
  }
  if (statusFilter === 'active') {
    appGr.addQuery('state', 'IN', 'draft,submitted,under_adviser_review,awaiting_information');
    appGr.addQuery('placement_outcome', '!=', 'not_placed');
  } else if (statusFilter === 'approved') {
    appGr.addQuery('state', 'approved');
    appGr.addQuery('placement_outcome', '!=', 'not_placed');
  } else if (statusFilter === 'placement_confirmed') {
    appGr.addQuery('state', 'placement_confirmed');
    appGr.addQuery('placement_outcome', '!=', 'not_placed');
  } else if (statusFilter === 'closed') {
    var qcStuClosed = appGr.addQuery('state', 'IN', 'withdrawn,rejected');
    qcStuClosed.addOrCondition('placement_outcome', 'not_placed');
  }
  appGr.orderByDesc('sys_created_on');
  appGr.orderByDesc('sys_id');
  appGr.chooseWindow(startRow, endRow);
  appGr.query();

  function computeEffectiveStatus(st, stDisplay, out) {
    if (out === 'not_placed') return { key: 'not_placed', label: 'Not Placed', pill: 'im-pill-warning' };
    if (st === 'placement_confirmed') return { key: 'placement_confirmed', label: 'Placement Confirmed', pill: 'im-pill-success' };
    if (st === 'rejected' || st === 'withdrawn') return { key: st, label: stDisplay || st, pill: 'im-pill-neutral' };
    if (st === 'awaiting_information') return { key: st, label: stDisplay || 'Awaiting Information', pill: 'im-pill-warning' };
    return { key: st, label: stDisplay || st, pill: 'im-pill-primary' };
  }

  var pageAppIds = [];
  while (appGr.next()) {
    var appSysId = appGr.getUniqueValue();
    var st = String(appGr.getValue('state') || '');
    var stDisp = String(appGr.getDisplayValue('state') || st);
    var out = String(appGr.getValue('placement_outcome') || 'none');
    var eff = computeEffectiveStatus(st, stDisp, out);
    pageAppIds.push(appSysId);
    data.applications.push({
      sys_id: appSysId,
      number: String(appGr.getValue('number') || ''),
      placement_title: String(appGr.getDisplayValue('placement') || ''),
      adviser_name: String(appGr.getDisplayValue('adviser') || ''),
      state: st,
      state_display: stDisp,
      outcome: out,
      outcome_display: String(appGr.getDisplayValue('placement_outcome') || out),
      effective_status: eff.key,
      effective_status_display: eff.label,
      effective_pill_class: eff.pill,
      reason: String(appGr.getValue('reason') || ''),
      adviser_request_notes: String(appGr.getValue('adviser_request_notes') || ''),
      student_resubmission_notes: String(appGr.getValue('student_resubmission_notes') || ''),
      withdrawal_reason: String(appGr.getValue('withdrawal_reason') || ''),
      submitted_at: utils.formatPht(appGr.getValue('submitted_at') || appGr.getValue('sys_created_on')),
      resubmitted_at: utils.formatPht(appGr.getValue('resubmitted_at')),
      decision_at: utils.formatPht(appGr.getValue('decision_at')),
      confirmed_at: utils.formatPht(appGr.getValue('confirmed_at')),
      host_accepted: appGr.getValue('host_accepted') == '1' || appGr.getValue('host_accepted') === 'true',
      host_acceptance_ref: String(appGr.getValue('host_acceptance_ref') || ''),
      institutional_verified: appGr.getValue('institutional_verified') == '1' || appGr.getValue('institutional_verified') === 'true',
      can_withdraw: stateGuard.canWithdrawFromState(st) && out === 'none',
      can_edit_evidence: Boolean(EDITABLE_STATES[st]),
      evidence_count: 0
    });
  }

  // Batch evidence counts for ONLY the current page's applications (1 aggregate query)
  if (pageAppIds.length > 0) {
    var evCountMap = {};
    var evGa = new GlideAggregate('${TABLES.EVIDENCE}');
    evGa.addQuery('application', 'IN', pageAppIds.join(','));
    evGa.addAggregate('COUNT');
    evGa.groupBy('application');
    evGa.query();
    while (evGa.next()) {
      var aid = String(evGa.getValue('application') || '');
      if (aid) evCountMap[aid] = parseInt(String(evGa.getAggregate('COUNT') || '0'), 10) || 0;
    }
    for (var k = 0; k < data.applications.length; k++) {
      data.applications[k].evidence_count = evCountMap[data.applications[k].sys_id] || 0;
    }
  }
})();`,
})

export const imApplicationsPage = SPPage({
    pageId: 'im_applications',
    title: 'InternMatch AI — My Applications',
    category: 'custom',
    roles: [ROLES.STUDENT, ROLES.ADMIN],
    containers: [
        {
            $id: Now.ID['im_applications_container'],
            width: 'container',
            rows: [
                {
                    $id: Now.ID['im_applications_row'],
                    columns: [
                        {
                            $id: Now.ID['im_applications_col'],
                            size: 12,
                            instances: [
                                {
                                    $id: Now.ID['im_applications_inst'],
                                    widget: imStudentApplicationsWidget,
                                },
                            ],
                        },
                    ],
                },
            ],
        },
    ],
})
