import '@servicenow/sdk/global'
import { SPPage, SPWidget } from '@servicenow/sdk/core'
import { ROLES, TABLES } from '../constants'

export const imAdviserReviewWidget = SPWidget({
    $id: Now.ID['im_widget_adviser_review'],
    name: 'InternMatch Adviser Review Queue',
    id: 'im-adviser-review',
    category: 'custom',
    description: 'Assigned adviser application review queue showing student qualifications, evidence, and confirmation readiness.',
    htmlTemplate: `
<div class="im-wrap">
  <div class="im-hero-banner">
    <div class="im-hero-main">
      <div class="im-hero-copy">
        <div class="im-hero-pill">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
          <span>{{data.periodLabel || 'Academic Period'}}</span>
        </div>
        <h2>Adviser Review Queue</h2>
        <p>Only applications explicitly assigned to you (or all applications for Scoped Admin) are displayed via server-side ACLs.</p>
      </div>
      <div class="im-hero-art" aria-hidden="true">
        <svg width="92" height="92" viewBox="0 0 96 96" fill="none">
          <circle cx="48" cy="48" r="44" fill="#ccfbf1" fill-opacity="0.55"/>
          <rect x="24" y="22" width="48" height="52" rx="8" fill="#ffffff" stroke="#0f766e" stroke-width="2.5"/>
          <path d="M36 42L44 50L60 34" stroke="#0f766e" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
          <line x1="34" y1="60" x2="62" y2="60" stroke="#cbd5e1" stroke-width="2.5" stroke-linecap="round"/>
        </svg>
      </div>
    </div>
    <div class="im-hero-stats" ng-if="data.authorized">
      <div class="im-hero-stat">
        <div class="im-hero-stat-icon"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg></div>
        <div><div class="im-hero-stat-val im-mono">{{data.totalAssigned || 0}}</div><div class="im-hero-stat-lbl">Assigned Applications</div></div>
      </div>
      <div style="margin-top:12px; padding-top:12px; border-top:1px solid var(--im-border); display:flex; gap:8px; flex-wrap:wrap; align-items:center;"
           ng-if="(app.state === 'submitted' || app.state === 'under_adviser_review' || app.state === 'awaiting_information' || app.state === 'approved') && app.placement_outcome === 'none'">
        <button type="button" class="im-btn im-btn-primary im-btn-xs"
                ng-if="app.state === 'submitted' || app.state === 'under_adviser_review'"
                ng-disabled="c.busyId === app.sys_id"
                ng-click="c.openActionModal('approve', app)">Approve</button>
        <button type="button" class="im-btn im-btn-secondary im-btn-xs"
                ng-if="app.state === 'submitted' || app.state === 'under_adviser_review' || (app.state === 'approved' && app.placement_outcome === 'none')"
                ng-disabled="c.busyId === app.sys_id"
                ng-click="c.openActionModal('requestInfo', app)">Request Info</button>
        <button type="button" class="im-btn im-btn-danger im-btn-xs"
                ng-if="app.state === 'submitted' || app.state === 'under_adviser_review' || app.state === 'awaiting_information'"
                ng-disabled="c.busyId === app.sys_id"
                ng-click="c.openActionModal('reject', app)">Reject</button>
        <button type="button" class="im-btn im-btn-primary im-btn-xs"
                ng-if="app.state === 'approved' && app.placement_outcome === 'none'"
                ng-disabled="c.busyId === app.sys_id"
                ng-click="c.openActionModal('confirmPlacement', app)">Confirm Placement</button>
        <button type="button" class="im-btn im-btn-secondary im-btn-xs"
                ng-if="app.state === 'approved' && app.placement_outcome === 'none'"
                ng-disabled="c.busyId === app.sys_id"
                ng-click="c.openActionModal('markNotPlaced', app)">Mark Not Placed</button>
      </div>
    </div>
  </div>

  <div class="im-modal-backdrop" ng-if="c.modal.open" role="dialog" aria-modal="true">
    <div class="im-modal">
      <div class="im-modal-head">
        <h4>{{c.modal.title}}</h4>
        <button type="button" class="im-btn im-btn-secondary im-btn-xs" ng-click="c.closeModal()">Close</button>
      </div>
      <div class="im-modal-body">
        <div class="im-alert im-alert-danger" ng-if="c.modal.error">{{c.modal.error}}</div>
        <div ng-if="c.modal.mode === 'approve'">
          <p class="small text-muted">Approve application <strong class="im-mono">{{c.modal.app.number}}</strong> for {{c.modal.app.student_name}}?</p>
          <p class="small text-muted"><em>Approving records institutional endorsement and requires all mandatory requirements (including supporting document attachments) to be verified.</em></p>
          <div class="form-group">
            <label for="im-adv-approve-notes">Adviser Notes (optional)</label>
            <textarea id="im-adv-approve-notes" rows="3" class="form-control" ng-model="c.modal.notes" placeholder="Optional review comments..."></textarea>
          </div>
        </div>
        <div ng-if="c.modal.mode === 'requestInfo'">
          <p class="small text-muted">Request additional information or corrections for <strong class="im-mono">{{c.modal.app.number}}</strong>.</p>
          <div class="form-group">
            <label for="im-adv-req-notes">Required Notes for Student <span class="text-danger">*</span></label>
            <textarea id="im-adv-req-notes" rows="3" class="form-control" ng-model="c.modal.notes" placeholder="Specify what the student needs to provide..."></textarea>
          </div>
        </div>
        <div ng-if="c.modal.mode === 'reject'">
          <p class="small text-muted">Reject application <strong class="im-mono">{{c.modal.app.number}}</strong>. A rejection reason is required.</p>
          <div class="form-group">
            <label for="im-adv-rej-reason">Rejection Reason <span class="text-danger">*</span></label>
            <textarea id="im-adv-rej-reason" rows="3" class="form-control" ng-model="c.modal.reason" placeholder="Enter clear rejection reason..."></textarea>
          </div>
        </div>
        <div ng-if="c.modal.mode === 'confirmPlacement'">
          <p class="small text-muted">Confirm placement for <strong class="im-mono">{{c.modal.app.number}}</strong>. Both host acceptance and institutional verification are required.</p>
          <div class="checkbox">
            <label><input type="checkbox" ng-model="c.modal.host_accepted" /> Host organization acceptance received</label>
          </div>
          <div class="checkbox">
            <label><input type="checkbox" ng-model="c.modal.institutional_verified" /> Institutional placement requirements verified</label>
          </div>
        </div>
        <div ng-if="c.modal.mode === 'markNotPlaced'">
          <p class="small text-muted">Mark application <strong class="im-mono">{{c.modal.app.number}}</strong> as Not Placed. Provide a clear reason (e.g., host company did not extend an offer or opportunity closed).</p>
          <div class="form-group">
            <label for="im-adv-np-reason">Reason <span class="text-danger">*</span></label>
            <textarea id="im-adv-np-reason" rows="3" class="form-control" ng-model="c.modal.reason" placeholder="Explain why the placement did not proceed..."></textarea>
          </div>
        </div>
        <div ng-if="c.modal.mode === 'history'">
          <p class="small text-muted">Assignment audit history for <strong class="im-mono">{{c.modal.app.number}}</strong>:</p>
          <div class="small text-muted" ng-if="c.modal.loading">Loading history...</div>
          <div class="small text-muted" ng-if="!c.modal.loading && (!c.modal.history || c.modal.history.length === 0)">No assignment history entries found.</div>
          <ul class="list-unstyled small" ng-if="!c.modal.loading && c.modal.history && c.modal.history.length > 0">
            <li ng-repeat="h in c.modal.history" style="padding:8px; border:1px solid var(--im-border); border-radius:6px; margin-bottom:6px;">
              <strong>{{h.action_type}}</strong> &bull; {{h.acted_at}}<br/>
              <span ng-if="h.previous_adviser_name">From: {{h.previous_adviser_name}} &rarr; </span>To: {{h.new_adviser_name || 'Unassigned'}}<br/>
              <span class="text-muted" ng-if="h.reason">Reason: {{h.reason}}</span>
            </li>
          </ul>
        </div>
      </div>
      <div class="im-modal-foot">
        <button type="button" class="im-btn im-btn-secondary im-btn-sm" ng-click="c.closeModal()">Cancel</button>
        <button type="button" class="im-btn im-btn-primary im-btn-sm" ng-if="c.modal.mode !== 'history'" ng-disabled="c.modal.submitting" ng-click="c.submitModal()">
          {{c.modal.submitting ? 'Saving...' : 'Confirm'}}
        </button>
      </div>
    </div>
  </div>

  <div class="im-alert im-alert-danger" ng-if="data.errorMsg" role="alert">{{data.errorMsg}}</div>
  <div class="im-alert im-alert-success" ng-if="c.successMsg" role="status">{{c.successMsg}}</div>

  <div class="im-card" ng-if="data.authorized && data.assignedSections && data.assignedSections.length > 0" style="margin-bottom:14px;">
    <div style="padding:12px 16px; display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:10px;">
      <div>
        <strong style="font-size:13px;">My Assigned Sections:</strong>
        <span class="im-pill im-pill-primary" ng-repeat="sec in data.assignedSections track by sec.sys_id" style="margin-left:6px;">
          {{::sec.name}} ({{::sec.program}} Y{{::sec.year_level}}) &bull; {{::sec.period_name}}
        </span>
      </div>
    </div>
  </div>

  <div class="im-card" ng-if="data.authorized" style="margin-bottom:16px;">
    <div style="padding:12px 16px; display:flex; align-items:center; justify-content:space-between; gap:12px; flex-wrap:wrap; background:#fafafa;">
      <input type="text" class="form-control" style="max-width:300px;" ng-model="c.searchText" ng-change="c.onSearchChange()" placeholder="Search by number, placement, or student..." />
      <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
        <select class="form-control" style="width:auto;" ng-model="c.stateFilter" ng-change="c.onFilterChange()">
          <option value="active">Active Applications</option>
          <option value="all">All Applications</option>
          <option value="submitted">Submitted</option>
          <option value="under_adviser_review">Under Adviser Review</option>
          <option value="awaiting_information">Awaiting Information</option>
          <option value="approved">Approved</option>
          <option value="placement_confirmed">Placement Confirmed</option>
          <option value="not_placed">Not Placed</option>
          <option value="rejected">Rejected</option>
          <option value="withdrawn">Withdrawn</option>
        </select>
        <span class="im-pill im-pill-neutral im-mono">{{data.pagination ? data.pagination.totalItems : data.applications.length}} matching</span>
      </div>
      <div style="margin-top:12px; padding-top:12px; border-top:1px solid var(--im-border); display:flex; gap:8px; flex-wrap:wrap; align-items:center;"
           ng-if="(app.state === 'submitted' || app.state === 'under_adviser_review' || app.state === 'awaiting_information' || app.state === 'approved') && app.placement_outcome === 'none'">
        <button type="button" class="im-btn im-btn-primary im-btn-xs"
                ng-if="app.state === 'submitted' || app.state === 'under_adviser_review'"
                ng-disabled="c.busyId === app.sys_id"
                ng-click="c.openActionModal('approve', app)">Approve</button>
        <button type="button" class="im-btn im-btn-secondary im-btn-xs"
                ng-if="app.state === 'submitted' || app.state === 'under_adviser_review' || (app.state === 'approved' && app.placement_outcome === 'none')"
                ng-disabled="c.busyId === app.sys_id"
                ng-click="c.openActionModal('requestInfo', app)">Request Info</button>
        <button type="button" class="im-btn im-btn-danger im-btn-xs"
                ng-if="app.state === 'submitted' || app.state === 'under_adviser_review' || app.state === 'awaiting_information'"
                ng-disabled="c.busyId === app.sys_id"
                ng-click="c.openActionModal('reject', app)">Reject</button>
        <button type="button" class="im-btn im-btn-primary im-btn-xs"
                ng-if="app.state === 'approved' && app.placement_outcome === 'none'"
                ng-disabled="c.busyId === app.sys_id"
                ng-click="c.openActionModal('confirmPlacement', app)">Confirm Placement</button>
        <button type="button" class="im-btn im-btn-secondary im-btn-xs"
                ng-if="app.state === 'approved' && app.placement_outcome === 'none'"
                ng-disabled="c.busyId === app.sys_id"
                ng-click="c.openActionModal('markNotPlaced', app)">Mark Not Placed</button>
      </div>
    </div>
  </div>

  <div class="im-modal-backdrop" ng-if="c.modal.open" role="dialog" aria-modal="true">
    <div class="im-modal">
      <div class="im-modal-head">
        <h4>{{c.modal.title}}</h4>
        <button type="button" class="im-btn im-btn-secondary im-btn-xs" ng-click="c.closeModal()">Close</button>
      </div>
      <div class="im-modal-body">
        <div class="im-alert im-alert-danger" ng-if="c.modal.error">{{c.modal.error}}</div>
        <div ng-if="c.modal.mode === 'approve'">
          <p class="small text-muted">Approve application <strong class="im-mono">{{c.modal.app.number}}</strong> for {{c.modal.app.student_name}}?</p>
          <p class="small text-muted"><em>Approving records institutional endorsement and requires all mandatory requirements (including supporting document attachments) to be verified.</em></p>
          <div class="form-group">
            <label for="im-adv-approve-notes">Adviser Notes (optional)</label>
            <textarea id="im-adv-approve-notes" rows="3" class="form-control" ng-model="c.modal.notes" placeholder="Optional review comments..."></textarea>
          </div>
        </div>
        <div ng-if="c.modal.mode === 'requestInfo'">
          <p class="small text-muted">Request additional information or corrections for <strong class="im-mono">{{c.modal.app.number}}</strong>.</p>
          <div class="form-group">
            <label for="im-adv-req-notes">Required Notes for Student <span class="text-danger">*</span></label>
            <textarea id="im-adv-req-notes" rows="3" class="form-control" ng-model="c.modal.notes" placeholder="Specify what the student needs to provide..."></textarea>
          </div>
        </div>
        <div ng-if="c.modal.mode === 'reject'">
          <p class="small text-muted">Reject application <strong class="im-mono">{{c.modal.app.number}}</strong>. A rejection reason is required.</p>
          <div class="form-group">
            <label for="im-adv-rej-reason">Rejection Reason <span class="text-danger">*</span></label>
            <textarea id="im-adv-rej-reason" rows="3" class="form-control" ng-model="c.modal.reason" placeholder="Enter clear rejection reason..."></textarea>
          </div>
        </div>
        <div ng-if="c.modal.mode === 'confirmPlacement'">
          <p class="small text-muted">Confirm placement for <strong class="im-mono">{{c.modal.app.number}}</strong>. Both host acceptance and institutional verification are required.</p>
          <div class="checkbox">
            <label><input type="checkbox" ng-model="c.modal.host_accepted" /> Host organization acceptance received</label>
          </div>
          <div class="checkbox">
            <label><input type="checkbox" ng-model="c.modal.institutional_verified" /> Institutional placement requirements verified</label>
          </div>
        </div>
        <div ng-if="c.modal.mode === 'markNotPlaced'">
          <p class="small text-muted">Mark application <strong class="im-mono">{{c.modal.app.number}}</strong> as Not Placed. Provide a clear reason (e.g., host company did not extend an offer or opportunity closed).</p>
          <div class="form-group">
            <label for="im-adv-np-reason">Reason <span class="text-danger">*</span></label>
            <textarea id="im-adv-np-reason" rows="3" class="form-control" ng-model="c.modal.reason" placeholder="Explain why the placement did not proceed..."></textarea>
          </div>
        </div>
        <div ng-if="c.modal.mode === 'history'">
          <p class="small text-muted">Assignment audit history for <strong class="im-mono">{{c.modal.app.number}}</strong>:</p>
          <div class="small text-muted" ng-if="c.modal.loading">Loading history...</div>
          <div class="small text-muted" ng-if="!c.modal.loading && (!c.modal.history || c.modal.history.length === 0)">No assignment history entries found.</div>
          <ul class="list-unstyled small" ng-if="!c.modal.loading && c.modal.history && c.modal.history.length > 0">
            <li ng-repeat="h in c.modal.history" style="padding:8px; border:1px solid var(--im-border); border-radius:6px; margin-bottom:6px;">
              <strong>{{h.action_type}}</strong> &bull; {{h.acted_at}}<br/>
              <span ng-if="h.previous_adviser_name">From: {{h.previous_adviser_name}} &rarr; </span>To: {{h.new_adviser_name || 'Unassigned'}}<br/>
              <span class="text-muted" ng-if="h.reason">Reason: {{h.reason}}</span>
            </li>
          </ul>
        </div>
      </div>
      <div class="im-modal-foot">
        <button type="button" class="im-btn im-btn-secondary im-btn-sm" ng-click="c.closeModal()">Cancel</button>
        <button type="button" class="im-btn im-btn-primary im-btn-sm" ng-if="c.modal.mode !== 'history'" ng-disabled="c.modal.submitting" ng-click="c.submitModal()">
          {{c.modal.submitting ? 'Saving...' : 'Confirm'}}
        </button>
      </div>
    </div>
  </div>

  <div class="im-empty" ng-if="data.authorized && c.loadingList">Loading assigned applications...</div>

  <div class="im-empty" ng-if="data.authorized && !c.loadingList && data.applications.length === 0">
    <span class="fa fa-inbox" aria-hidden="true"></span>
    No applications match your current review queue filters.
  </div>

  <div class="im-card" ng-if="data.authorized && !c.loadingList" ng-repeat="app in data.applications track by app.sys_id">
    <div class="im-card-header">
      <h3 class="im-card-title im-title-icon">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>
        <span class="im-mono">{{::app.number}}</span>
        <span>&mdash; {{::app.student_name}} <span class="text-muted" style="font-weight:400;">({{::app.placement_title}})</span></span>
      </h3>
      <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
        <span class="im-pill" ng-class="app.effective_pill_class">{{::app.effective_status_display}}</span>
        <button type="button" class="im-btn im-btn-secondary im-btn-xs" ng-click="c.openHistory(app)">History</button>
        <button type="button" class="im-btn im-btn-secondary im-btn-xs" ng-click="c.toggleDetails(app)">
          {{app._expanded ? 'Hide Evidence' : 'View Evidence (' + (app.evidence_count || 0) + ')'}}
        </button>
      </div>
    </div>
    <div class="im-card-body">
      <div class="row">
        <div class="col-md-6">
          <p><strong>Academic Program:</strong> {{::app.student_program}} (Year {{::app.student_year}})</p>
          <p><strong>Skills:</strong> {{::app.student_skills}}</p>
          <p><strong>Availability:</strong> {{::app.student_availability}}</p>
          <p ng-if="app.student_resubmission_notes"><strong>Student Resubmission Notes:</strong> {{::app.student_resubmission_notes}}</p>
        </div>
        <div class="col-md-6">
          <p><strong>Host Accepted:</strong> {{app.host_accepted ? 'Yes' : 'No'}}</p>
          <p><strong>Institutional Verified:</strong> {{app.institutional_verified ? 'Yes' : 'No'}}</p>
          <p><strong>Evidence Items:</strong> <span class="im-mono">{{app._detailsLoaded ? (app.evidence || []).length : (app.evidence_count || 0)}}</span></p>

          <div ng-if="app._expanded">
            <div class="small text-muted" ng-if="app._loadingDetails" style="padding:6px 0;">Loading evidence and attachments...</div>
            <div class="im-alert im-alert-danger" ng-if="app._detailError && !app._loadingDetails" style="padding:8px 10px; font-size:12.5px;">
              {{app._detailError}}
              <button type="button" class="im-btn im-btn-secondary im-btn-xs" style="margin-left:8px;" ng-click="c.loadDetails(app, true)">Retry</button>
            </div>
            <div ng-if="app._detailsLoaded && !app._loadingDetails">
              <ul class="list-unstyled small" ng-if="(app.evidence || []).length > 0">
                <li ng-repeat="ev in app.evidence track by ev.sys_id" style="margin-bottom:8px; padding:6px 8px; border:1px solid var(--im-border); border-radius:6px; background:var(--im-bg);">
                  <div>
                    <strong>{{::ev.requirement}}</strong> &mdash;
                    <span class="im-pill" ng-class="ev.verified ? 'im-pill-success' : 'im-pill-warning'">
                      {{ev.verified ? 'Verified' : 'Unverified'}}
                    </span>
                    <button type="button" class="im-btn im-btn-primary im-btn-xs" style="margin-left:8px;"
                            ng-if="!ev.verified && (app.state === 'submitted' || app.state === 'under_adviser_review' || app.state === 'awaiting_information' || app.state === 'approved')"
                            ng-disabled="c.busyId === ev.sys_id || (ev.requirement_type === 'document' && (!ev.attachments || ev.attachments.length === 0))"
                            ng-click="c.verifyEvidence(app, ev)">
                      {{c.busyId === ev.sys_id ? 'Verifying...' : 'Verify Evidence'}}
                    </button>
                    <button type="button" class="im-btn im-btn-secondary im-btn-xs" style="margin-left:8px;"
                            ng-if="ev.verified && (app.state === 'submitted' || app.state === 'under_adviser_review' || app.state === 'awaiting_information' || app.state === 'approved')"
                            ng-disabled="c.busyId === ev.sys_id"
                            ng-click="c.unverifyEvidence(app, ev)">
                      {{c.busyId === ev.sys_id ? 'Updating...' : 'Unverify'}}
                    </button>
                  </div>
                  <div class="text-danger" ng-if="!ev.verified && ev.requirement_type === 'document' && (!ev.attachments || ev.attachments.length === 0)" style="margin-top:3px;">
                    Supporting document attachment required before verification.
                  </div>
                  <div class="text-muted" ng-if="ev.submitted_notes" style="margin-top:3px;">Notes: {{::ev.submitted_notes}}</div>
                  <div class="text-muted" ng-if="ev.notes" style="margin-top:3px;">Reviewer Notes: {{ev.notes}}</div>
                  <div class="text-muted" ng-if="ev.attachments && ev.attachments.length > 0" style="margin-top:3px;">
                    Files ({{ev.attachments.length}}):
                    <span ng-repeat="att in ev.attachments track by att.sys_id">
                      <a ng-href="/sys_attachment.do?sys_id={{::att.sys_id}}" target="_blank" rel="noopener">{{::att.file_name}}</a><span ng-if="!$last">, </span>
                    </span>
                  </div>
                  <div class="text-muted" ng-if="!ev.attachments || ev.attachments.length === 0" style="margin-top:3px;">No files attached.</div>
                </li>
              </ul>
              <p class="small text-muted" ng-if="(app.evidence || []).length === 0">No evidence records linked yet.</p>
            </div>
          </div>
        </div>
      </div>
      <div style="margin-top:12px; padding-top:12px; border-top:1px solid var(--im-border); display:flex; gap:8px; flex-wrap:wrap; align-items:center;"
           ng-if="(app.state === 'submitted' || app.state === 'under_adviser_review' || app.state === 'awaiting_information' || app.state === 'approved') && app.placement_outcome === 'none'">
        <button type="button" class="im-btn im-btn-primary im-btn-xs"
                ng-if="app.state === 'submitted' || app.state === 'under_adviser_review'"
                ng-disabled="c.busyId === app.sys_id"
                ng-click="c.openActionModal('approve', app)">Approve</button>
        <button type="button" class="im-btn im-btn-secondary im-btn-xs"
                ng-if="app.state === 'submitted' || app.state === 'under_adviser_review' || (app.state === 'approved' && app.placement_outcome === 'none')"
                ng-disabled="c.busyId === app.sys_id"
                ng-click="c.openActionModal('requestInfo', app)">Request Info</button>
        <button type="button" class="im-btn im-btn-danger im-btn-xs"
                ng-if="app.state === 'submitted' || app.state === 'under_adviser_review' || app.state === 'awaiting_information'"
                ng-disabled="c.busyId === app.sys_id"
                ng-click="c.openActionModal('reject', app)">Reject</button>
        <button type="button" class="im-btn im-btn-primary im-btn-xs"
                ng-if="app.state === 'approved' && app.placement_outcome === 'none'"
                ng-disabled="c.busyId === app.sys_id"
                ng-click="c.openActionModal('confirmPlacement', app)">Confirm Placement</button>
        <button type="button" class="im-btn im-btn-secondary im-btn-xs"
                ng-if="app.state === 'approved' && app.placement_outcome === 'none'"
                ng-disabled="c.busyId === app.sys_id"
                ng-click="c.openActionModal('markNotPlaced', app)">Mark Not Placed</button>
      </div>
    </div>
  </div>

  <div class="im-modal-backdrop" ng-if="c.modal.open" role="dialog" aria-modal="true">
    <div class="im-modal">
      <div class="im-modal-head">
        <h4>{{c.modal.title}}</h4>
        <button type="button" class="im-btn im-btn-secondary im-btn-xs" ng-click="c.closeModal()">Close</button>
      </div>
      <div class="im-modal-body">
        <div class="im-alert im-alert-danger" ng-if="c.modal.error">{{c.modal.error}}</div>
        <div ng-if="c.modal.mode === 'approve'">
          <p class="small text-muted">Approve application <strong class="im-mono">{{c.modal.app.number}}</strong> for {{c.modal.app.student_name}}?</p>
          <p class="small text-muted"><em>Approving records institutional endorsement and requires all mandatory requirements (including supporting document attachments) to be verified.</em></p>
          <div class="form-group">
            <label for="im-adv-approve-notes">Adviser Notes (optional)</label>
            <textarea id="im-adv-approve-notes" rows="3" class="form-control" ng-model="c.modal.notes" placeholder="Optional review comments..."></textarea>
          </div>
        </div>
        <div ng-if="c.modal.mode === 'requestInfo'">
          <p class="small text-muted">Request additional information or corrections for <strong class="im-mono">{{c.modal.app.number}}</strong>.</p>
          <div class="form-group">
            <label for="im-adv-req-notes">Required Notes for Student <span class="text-danger">*</span></label>
            <textarea id="im-adv-req-notes" rows="3" class="form-control" ng-model="c.modal.notes" placeholder="Specify what the student needs to provide..."></textarea>
          </div>
        </div>
        <div ng-if="c.modal.mode === 'reject'">
          <p class="small text-muted">Reject application <strong class="im-mono">{{c.modal.app.number}}</strong>. A rejection reason is required.</p>
          <div class="form-group">
            <label for="im-adv-rej-reason">Rejection Reason <span class="text-danger">*</span></label>
            <textarea id="im-adv-rej-reason" rows="3" class="form-control" ng-model="c.modal.reason" placeholder="Enter clear rejection reason..."></textarea>
          </div>
        </div>
        <div ng-if="c.modal.mode === 'confirmPlacement'">
          <p class="small text-muted">Confirm placement for <strong class="im-mono">{{c.modal.app.number}}</strong>. Both host acceptance and institutional verification are required.</p>
          <div class="checkbox">
            <label><input type="checkbox" ng-model="c.modal.host_accepted" /> Host organization acceptance received</label>
          </div>
          <div class="checkbox">
            <label><input type="checkbox" ng-model="c.modal.institutional_verified" /> Institutional placement requirements verified</label>
          </div>
        </div>
        <div ng-if="c.modal.mode === 'markNotPlaced'">
          <p class="small text-muted">Mark application <strong class="im-mono">{{c.modal.app.number}}</strong> as Not Placed. Provide a clear reason (e.g., host company did not extend an offer or opportunity closed).</p>
          <div class="form-group">
            <label for="im-adv-np-reason">Reason <span class="text-danger">*</span></label>
            <textarea id="im-adv-np-reason" rows="3" class="form-control" ng-model="c.modal.reason" placeholder="Explain why the placement did not proceed..."></textarea>
          </div>
        </div>
        <div ng-if="c.modal.mode === 'history'">
          <p class="small text-muted">Assignment audit history for <strong class="im-mono">{{c.modal.app.number}}</strong>:</p>
          <div class="small text-muted" ng-if="c.modal.loading">Loading history...</div>
          <div class="small text-muted" ng-if="!c.modal.loading && (!c.modal.history || c.modal.history.length === 0)">No assignment history entries found.</div>
          <ul class="list-unstyled small" ng-if="!c.modal.loading && c.modal.history && c.modal.history.length > 0">
            <li ng-repeat="h in c.modal.history" style="padding:8px; border:1px solid var(--im-border); border-radius:6px; margin-bottom:6px;">
              <strong>{{h.action_type}}</strong> &bull; {{h.acted_at}}<br/>
              <span ng-if="h.previous_adviser_name">From: {{h.previous_adviser_name}} &rarr; </span>To: {{h.new_adviser_name || 'Unassigned'}}<br/>
              <span class="text-muted" ng-if="h.reason">Reason: {{h.reason}}</span>
            </li>
          </ul>
        </div>
      </div>
      <div class="im-modal-foot">
        <button type="button" class="im-btn im-btn-secondary im-btn-sm" ng-click="c.closeModal()">Cancel</button>
        <button type="button" class="im-btn im-btn-primary im-btn-sm" ng-if="c.modal.mode !== 'history'" ng-disabled="c.modal.submitting" ng-click="c.submitModal()">
          {{c.modal.submitting ? 'Saving...' : 'Confirm'}}
        </button>
      </div>
    </div>
  </div>

  <div class="im-card" ng-if="data.authorized && data.pagination && data.pagination.totalPages > 1">
    <div style="display:flex; justify-content:space-between; align-items:center; padding:12px 18px; background:#fafafa; flex-wrap:wrap; gap:10px;">
      <div class="small text-muted">
        Page <strong class="im-mono">{{data.pagination.page}}</strong> of <strong class="im-mono">{{data.pagination.totalPages}}</strong>
        (<span class="im-mono">{{data.pagination.totalItems}}</span> matching)
      </div>
      <div style="display:flex; gap:8px;">
        <button type="button" class="im-btn im-btn-secondary im-btn-xs" ng-disabled="!data.pagination.hasPrev || c.loadingList" ng-click="c.goToPage(data.pagination.page - 1)">Previous</button>
        <button type="button" class="im-btn im-btn-secondary im-btn-xs" ng-disabled="!data.pagination.hasNext || c.loadingList" ng-click="c.goToPage(data.pagination.page + 1)">Next</button>
      </div>
      <div style="margin-top:12px; padding-top:12px; border-top:1px solid var(--im-border); display:flex; gap:8px; flex-wrap:wrap; align-items:center;"
           ng-if="(app.state === 'submitted' || app.state === 'under_adviser_review' || app.state === 'awaiting_information' || app.state === 'approved') && app.placement_outcome === 'none'">
        <button type="button" class="im-btn im-btn-primary im-btn-xs"
                ng-if="app.state === 'submitted' || app.state === 'under_adviser_review'"
                ng-disabled="c.busyId === app.sys_id"
                ng-click="c.openActionModal('approve', app)">Approve</button>
        <button type="button" class="im-btn im-btn-secondary im-btn-xs"
                ng-if="app.state === 'submitted' || app.state === 'under_adviser_review' || (app.state === 'approved' && app.placement_outcome === 'none')"
                ng-disabled="c.busyId === app.sys_id"
                ng-click="c.openActionModal('requestInfo', app)">Request Info</button>
        <button type="button" class="im-btn im-btn-danger im-btn-xs"
                ng-if="app.state === 'submitted' || app.state === 'under_adviser_review' || app.state === 'awaiting_information'"
                ng-disabled="c.busyId === app.sys_id"
                ng-click="c.openActionModal('reject', app)">Reject</button>
        <button type="button" class="im-btn im-btn-primary im-btn-xs"
                ng-if="app.state === 'approved' && app.placement_outcome === 'none'"
                ng-disabled="c.busyId === app.sys_id"
                ng-click="c.openActionModal('confirmPlacement', app)">Confirm Placement</button>
        <button type="button" class="im-btn im-btn-secondary im-btn-xs"
                ng-if="app.state === 'approved' && app.placement_outcome === 'none'"
                ng-disabled="c.busyId === app.sys_id"
                ng-click="c.openActionModal('markNotPlaced', app)">Mark Not Placed</button>
      </div>
    </div>
  </div>

  <div class="im-modal-backdrop" ng-if="c.modal.open" role="dialog" aria-modal="true">
    <div class="im-modal">
      <div class="im-modal-head">
        <h4>{{c.modal.title}}</h4>
        <button type="button" class="im-btn im-btn-secondary im-btn-xs" ng-click="c.closeModal()">Close</button>
      </div>
      <div class="im-modal-body">
        <div class="im-alert im-alert-danger" ng-if="c.modal.error">{{c.modal.error}}</div>
        <div ng-if="c.modal.mode === 'approve'">
          <p class="small text-muted">Approve application <strong class="im-mono">{{c.modal.app.number}}</strong> for {{c.modal.app.student_name}}?</p>
          <p class="small text-muted"><em>Approving records institutional endorsement and requires all mandatory requirements (including supporting document attachments) to be verified.</em></p>
          <div class="form-group">
            <label for="im-adv-approve-notes">Adviser Notes (optional)</label>
            <textarea id="im-adv-approve-notes" rows="3" class="form-control" ng-model="c.modal.notes" placeholder="Optional review comments..."></textarea>
          </div>
        </div>
        <div ng-if="c.modal.mode === 'requestInfo'">
          <p class="small text-muted">Request additional information or corrections for <strong class="im-mono">{{c.modal.app.number}}</strong>.</p>
          <div class="form-group">
            <label for="im-adv-req-notes">Required Notes for Student <span class="text-danger">*</span></label>
            <textarea id="im-adv-req-notes" rows="3" class="form-control" ng-model="c.modal.notes" placeholder="Specify what the student needs to provide..."></textarea>
          </div>
        </div>
        <div ng-if="c.modal.mode === 'reject'">
          <p class="small text-muted">Reject application <strong class="im-mono">{{c.modal.app.number}}</strong>. A rejection reason is required.</p>
          <div class="form-group">
            <label for="im-adv-rej-reason">Rejection Reason <span class="text-danger">*</span></label>
            <textarea id="im-adv-rej-reason" rows="3" class="form-control" ng-model="c.modal.reason" placeholder="Enter clear rejection reason..."></textarea>
          </div>
        </div>
        <div ng-if="c.modal.mode === 'confirmPlacement'">
          <p class="small text-muted">Confirm placement for <strong class="im-mono">{{c.modal.app.number}}</strong>. Both host acceptance and institutional verification are required.</p>
          <div class="checkbox">
            <label><input type="checkbox" ng-model="c.modal.host_accepted" /> Host organization acceptance received</label>
          </div>
          <div class="checkbox">
            <label><input type="checkbox" ng-model="c.modal.institutional_verified" /> Institutional placement requirements verified</label>
          </div>
        </div>
        <div ng-if="c.modal.mode === 'markNotPlaced'">
          <p class="small text-muted">Mark application <strong class="im-mono">{{c.modal.app.number}}</strong> as Not Placed. Provide a clear reason (e.g., host company did not extend an offer or opportunity closed).</p>
          <div class="form-group">
            <label for="im-adv-np-reason">Reason <span class="text-danger">*</span></label>
            <textarea id="im-adv-np-reason" rows="3" class="form-control" ng-model="c.modal.reason" placeholder="Explain why the placement did not proceed..."></textarea>
          </div>
        </div>
        <div ng-if="c.modal.mode === 'history'">
          <p class="small text-muted">Assignment audit history for <strong class="im-mono">{{c.modal.app.number}}</strong>:</p>
          <div class="small text-muted" ng-if="c.modal.loading">Loading history...</div>
          <div class="small text-muted" ng-if="!c.modal.loading && (!c.modal.history || c.modal.history.length === 0)">No assignment history entries found.</div>
          <ul class="list-unstyled small" ng-if="!c.modal.loading && c.modal.history && c.modal.history.length > 0">
            <li ng-repeat="h in c.modal.history" style="padding:8px; border:1px solid var(--im-border); border-radius:6px; margin-bottom:6px;">
              <strong>{{h.action_type}}</strong> &bull; {{h.acted_at}}<br/>
              <span ng-if="h.previous_adviser_name">From: {{h.previous_adviser_name}} &rarr; </span>To: {{h.new_adviser_name || 'Unassigned'}}<br/>
              <span class="text-muted" ng-if="h.reason">Reason: {{h.reason}}</span>
            </li>
          </ul>
        </div>
      </div>
      <div class="im-modal-foot">
        <button type="button" class="im-btn im-btn-secondary im-btn-sm" ng-click="c.closeModal()">Cancel</button>
        <button type="button" class="im-btn im-btn-primary im-btn-sm" ng-if="c.modal.mode !== 'history'" ng-disabled="c.modal.submitting" ng-click="c.submitModal()">
          {{c.modal.submitting ? 'Saving...' : 'Confirm'}}
        </button>
      </div>
    </div>
  </div>
</div>`,
    customCss: `.im-title-icon { display: inline-flex; align-items: center; gap: 8px; } .im-title-icon svg { color: var(--im-primary); flex-shrink: 0; }`,
    clientScript: `api.controller = function($timeout) {
  var c = this;
  c.searchText = (c.data && c.data.searchText) || '';
  c.stateFilter = (c.data && c.data.stateFilter) || 'all';
  c.loadingList = false;
  c.busyId = '';
  c.successMsg = '';
  c.modal = { open: false, mode: '', title: '', app: null, notes: '', reason: '', host_accepted: true, institutional_verified: true, host_acceptance_ref: '', error: '', submitting: false, loading: false, history: [] };
  var searchTimer = null;
  var listSeq = 0;
  var detailSeqMap = {};

  c.fetchQueue = function(targetPage) {
    var reqId = ++listSeq;
    c.loadingList = true;
    c.data.errorMsg = '';
    c.server.get({
      action: 'loadQueue',
      page: targetPage || 1,
      pageSize: 10,
      stateFilter: c.stateFilter || 'all',
      searchText: c.searchText || ''
    }).then(function(resp) {
      if (reqId !== listSeq) return;
      c.loadingList = false;
      if (resp && resp.data) {
        c.data.applications = resp.data.applications || [];
        c.data.pagination = resp.data.pagination;
        c.data.totalAssigned = resp.data.totalAssigned;
        c.data.errorMsg = resp.data.errorMsg || '';
      }
    }, function() {
      if (reqId !== listSeq) return;
      c.loadingList = false;
      c.data.errorMsg = 'Unable to load adviser review queue. Please try again.';
    });
  };

  c.onSearchChange = function() {
    if (searchTimer) $timeout.cancel(searchTimer);
    searchTimer = $timeout(function() {
      c.fetchQueue(1);
    }, 300);
  };

  c.onFilterChange = function() {
    c.fetchQueue(1);
  };

  c.goToPage = function(p) {
    if (!c.data.pagination || p < 1 || p > c.data.pagination.totalPages) return;
    c.fetchQueue(p);
  };

  c.loadDetails = function(app, force) {
    if (!app || !app.sys_id) return;
    if (app._detailsLoaded && !force) return;
    var seq = (detailSeqMap[app.sys_id] || 0) + 1;
    detailSeqMap[app.sys_id] = seq;
    app._loadingDetails = true;
    app._detailError = '';

    c.server.get({
      action: 'loadReviewDetails',
      appId: app.sys_id
    }).then(function(resp) {
      if (detailSeqMap[app.sys_id] !== seq) return;
      app._loadingDetails = false;
      var d = resp && resp.data;
      if (!d || d.detailError) {
        app._detailError = (d && d.detailError) || 'Unable to load evidence details.';
        return;
      }
      app.evidence = (d.detailData && d.detailData.evidence) || [];
      app.evidence_count = app.evidence.length;
      app._detailsLoaded = true;
    }, function() {
      if (detailSeqMap[app.sys_id] !== seq) return;
      app._loadingDetails = false;
      app._detailError = 'Network error while loading evidence details. Please retry.';
    });
  };

  c.toggleDetails = function(app) {
    app._expanded = !app._expanded;
    if (app._expanded && !app._detailsLoaded) {
      c.loadDetails(app, false);
    }
  };

  c.closeModal = function() {
    c.modal.open = false;
  };

  c.openActionModal = function(mode, app) {
    c.successMsg = '';
    c.data.errorMsg = '';
    var titles = {
      approve: 'Approve Application',
      requestInfo: 'Request Student Information',
      reject: 'Reject Application',
      confirmPlacement: 'Confirm Placement',
      markNotPlaced: 'Mark Application Not Placed'
    };
    c.modal = {
      open: true,
      mode: mode,
      title: titles[mode] || 'Adviser Action',
      app: app,
      notes: '',
      reason: '',
      host_accepted: false,
      institutional_verified: false,
      host_acceptance_ref: app.host_acceptance_ref || '',
      error: '',
      submitting: false,
      loading: false,
      history: []
    };
  };

  c.submitModal = function() {
    if (!c.modal.app) return;
    c.modal.error = '';
    var payload = { action: c.modal.mode, appId: c.modal.app.sys_id };
    if (c.modal.mode === 'approve') {
      payload.notes = c.modal.notes || '';
    } else if (c.modal.mode === 'requestInfo') {
      if (!String(c.modal.notes || '').trim()) {
        c.modal.error = 'Notes are required when requesting information.';
        return;
      }
      payload.notes = c.modal.notes;
    } else if (c.modal.mode === 'reject') {
      if (!String(c.modal.reason || '').trim()) {
        c.modal.error = 'Rejection reason is required.';
        return;
      }
      payload.reason = c.modal.reason;
    } else if (c.modal.mode === 'confirmPlacement') {
      if (!c.modal.host_accepted || !c.modal.institutional_verified) {
        c.modal.error = 'Host organization acceptance and institutional verification must both be confirmed.';
        return;
      }
      payload.host_accepted = true;
      payload.institutional_verified = true;
    } else if (c.modal.mode === 'markNotPlaced') {
      if (!String(c.modal.reason || '').trim()) {
        c.modal.error = 'A reason is required when marking an application Not Placed.';
        return;
      }
      payload.reason = c.modal.reason;
    }
    c.modal.submitting = true;
    c.server.get(payload).then(function(resp) {
      c.modal.submitting = false;
      var d = resp && resp.data;
      if (!d || d.errorMsg) {
        c.modal.error = (d && d.errorMsg) || 'Action failed.';
        return;
      }
      c.successMsg = d.actionSuccess || 'Application updated.';
      c.modal.open = false;
      var curPage = (c.data.pagination && c.data.pagination.page) || 1;
      c.fetchQueue(curPage);
    }, function() {
      c.modal.submitting = false;
      c.modal.error = 'Network error while saving action. Please retry.';
    });
  };

  c.runDirectAction = function(actionName, app) {
    c.successMsg = '';
    c.data.errorMsg = '';
    c.busyId = app.sys_id;
    c.server.get({ action: actionName, appId: app.sys_id }).then(function(resp) {
      c.busyId = '';
      var d = resp && resp.data;
      if (!d || d.errorMsg) {
        c.data.errorMsg = (d && d.errorMsg) || 'Action failed.';
        return;
      }
      c.successMsg = d.actionSuccess || 'Outcome updated.';
      var curPage = (c.data.pagination && c.data.pagination.page) || 1;
      c.fetchQueue(curPage);
    }, function() {
      c.busyId = '';
      c.data.errorMsg = 'Network error while updating outcome.';
    });
  };

  c.verifyEvidence = function(app, ev) {
    c.successMsg = '';
    c.data.errorMsg = '';
    c.busyId = ev.sys_id;
    c.server.get({ action: 'verifyEvidence', appId: app.sys_id, evidenceId: ev.sys_id }).then(function(resp) {
      c.busyId = '';
      var d = resp && resp.data;
      if (!d || d.errorMsg) {
        c.data.errorMsg = (d && d.errorMsg) || 'Evidence verification failed.';
        return;
      }
      ev.verified = true;
      c.successMsg = d.actionSuccess || 'Evidence verified.';
    }, function() {
      c.busyId = '';
      c.data.errorMsg = 'Network error while verifying evidence.';
    });
  };

  c.unverifyEvidence = function(app, ev) {
    c.successMsg = '';
    c.data.errorMsg = '';
    c.busyId = ev.sys_id;
    c.server.get({ action: 'unverifyEvidence', appId: app.sys_id, evidenceId: ev.sys_id }).then(function(resp) {
      c.busyId = '';
      var d = resp && resp.data;
      if (!d || d.errorMsg) {
        c.data.errorMsg = (d && d.errorMsg) || 'Evidence verification reversal failed.';
        return;
      }
      ev.verified = false;
      if (d.updatedNotes !== undefined) ev.notes = d.updatedNotes;
      c.successMsg = d.actionSuccess || 'Evidence marked unverified for correction.';
    }, function() {
      c.busyId = '';
      c.data.errorMsg = 'Network error while reversing evidence verification.';
    });
  };

  c.openHistory = function(app) {
    c.modal = {
      open: true,
      mode: 'history',
      title: 'Assignment History',
      app: app,
      loading: true,
      error: '',
      history: []
    };
    c.server.get({ action: 'loadAssignmentHistory', appId: app.sys_id }).then(function(resp) {
      c.modal.loading = false;
      var d = resp && resp.data;
      if (!d || d.errorMsg) {
        c.modal.error = (d && d.errorMsg) || 'Unable to load assignment history.';
        return;
      }
      c.modal.history = d.history || [];
    }, function() {
      c.modal.loading = false;
      c.modal.error = 'Network error while loading assignment history.';
    });
  };
};`,
    serverScript: `(function() {
  var isAdviser = gs.hasRole('${ROLES.ADVISER}');
  var isAdmin = gs.hasRole('${ROLES.ADMIN}') || gs.hasRole('admin');
  data.authorized = isAdviser || isAdmin;
  data.applications = [];
  data.assignedSections = [];
  data.totalAssigned = 0;
  data.errorMsg = '';
  data.actionSuccess = '';
  data.periodLabel = 'Academic Period';

  try {
    var acadSvc = new InternMatchAcademicService();
    var curPeriod = acadSvc.getCurrentPeriod();
    if (curPeriod && curPeriod.ok && curPeriod.data) {
      data.periodLabel = String(curPeriod.data.name || curPeriod.data.academic_year || 'Academic Period');
    }
  } catch (e) {}

  if (!data.authorized) {
    data.errorMsg = 'Access denied. Adviser or Admin role is required.';
    return;
  }

  var uid = gs.getUserID();

  // Load assigned sections for adviser (or active sections for admin)
  var secGr = new GlideRecordSecure('${TABLES.SECTION}');
  secGr.addQuery('active', true);
  if (!isAdmin) secGr.addQuery('primary_adviser', uid);
  secGr.orderBy('name');
  secGr.setLimit(20);
  secGr.query();
  while (secGr.next()) {
    data.assignedSections.push({
      sys_id: secGr.getUniqueValue(),
      name: String(secGr.getValue('name') || ''),
      program: String(secGr.getValue('program') || ''),
      year_level: String(secGr.getValue('year_level') || ''),
      period_name: String(secGr.getDisplayValue('academic_period') || '')
    });
  }

  function loadAuthorizedApp(appId) {
    var cleanId = String(appId || '').trim();
    if (!cleanId) return null;
    var gr = new GlideRecordSecure('${TABLES.APPLICATION}');
    if (!gr.get(cleanId)) return null;
    if (!isAdmin && String(gr.getValue('adviser') || '') !== String(uid)) return null;
    return gr;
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

  if (input && (input.action === 'verifyEvidence' || input.action === 'unverifyEvidence')) {
    var evApp = loadAuthorizedApp(input.appId);
    var evId = String(input.evidenceId || '').trim();
    if (!evApp || !evId) {
      data.errorMsg = 'Application or evidence not found, or access denied.';
      return;
    }
    var evVerifyGr = new GlideRecordSecure('${TABLES.EVIDENCE}');
    if (!evVerifyGr.get(evId) || String(evVerifyGr.getValue('application') || '') !== evApp.getUniqueValue()) {
      data.errorMsg = 'Evidence record not found for this application.';
      return;
    }
    if (!evVerifyGr.canWrite()) {
      data.errorMsg = 'You are not authorized to update verification for this evidence.';
      return;
    }
    var evAppState = String(evApp.getValue('state') || '');
    var evAppOutcome = String(evApp.getValue('placement_outcome') || 'none');
    var EV_ALLOWED_STATES = { submitted: true, under_adviser_review: true, awaiting_information: true, approved: true };
    if (!EV_ALLOWED_STATES[evAppState] || evAppOutcome === 'completed' || evAppOutcome === 'not_placed') {
      data.errorMsg = "Evidence verification status cannot be changed while the application is in '" + evAppState + "' state or has a finalized outcome.";
      return;
    }
    var targetVerified = input.action === 'verifyEvidence';
    if (targetVerified) {
      var evReqType = String(evVerifyGr.requirement.requirement_type || '');
      if (evReqType === 'document') {
        var docAtt = new GlideRecord('sys_attachment');
        docAtt.addQuery('table_name', '${TABLES.EVIDENCE}');
        docAtt.addQuery('table_sys_id', evVerifyGr.getUniqueValue());
        docAtt.setLimit(1);
        docAtt.query();
        if (!docAtt.hasNext()) {
          data.errorMsg = 'Supporting document verification requires at least one uploaded attachment for document-type requirements.';
          return;
        }
      }
    } else {
      var revReason = String(input.reason || '').trim();
      if (revReason) {
        var curNotes = String(evVerifyGr.getValue('notes') || '').trim();
        evVerifyGr.setValue('notes', curNotes ? (curNotes + '\\nReversal reason: ' + revReason) : ('Reversal reason: ' + revReason));
      }
    }
    evVerifyGr.setValue('verified', targetVerified);
    if (!evVerifyGr.update()) {
      data.errorMsg = (typeof evVerifyGr.getLastErrorMessage === 'function' && evVerifyGr.getLastErrorMessage()) || (targetVerified ? 'Evidence verification failed.' : 'Evidence verification reversal failed.');
    } else {
      data.updatedNotes = filterHumanReviewerNotes(evVerifyGr.getValue('notes'));
      data.actionSuccess = targetVerified ? 'Evidence verified.' : 'Evidence marked unverified for correction.';
    }
    return;
  }

  if (input && input.action === 'loadAssignmentHistory') {
    var histApp = loadAuthorizedApp(input.appId);
    if (!histApp) {
      data.errorMsg = 'Application not found or access denied.';
      return;
    }
    try {
      var assignSvc = new InternMatchAssignmentService();
      var histRes = assignSvc.getAssignmentHistory(histApp.getUniqueValue());
      if (histRes && histRes.ok === false) {
        data.errorMsg = histRes.error || 'Unable to load assignment history.';
      } else {
        data.history = (histRes && histRes.data) || [];
      }
    } catch (eHist) {
      data.errorMsg = 'Unable to load assignment history.';
    }
    return;
  }

  function findIncompleteMandatoryEvidence(appSysId, placementSysId) {
    var missing = [];
    var mReqGr = new GlideRecordSecure('${TABLES.REQUIREMENT}');
    mReqGr.addQuery('placement', placementSysId);
    mReqGr.addQuery('mandatory', true);
    mReqGr.addQuery('requirement_type', 'IN', 'document,other');
    mReqGr.query();
    while (mReqGr.next()) {
      var mReqId = mReqGr.getUniqueValue();
      var mReqName = String(mReqGr.getValue('name') || mReqId);
      var mReqType = String(mReqGr.getValue('requirement_type') || '');
      var mEvGr = new GlideRecordSecure('${TABLES.EVIDENCE}');
      mEvGr.addQuery('application', appSysId);
      mEvGr.addQuery('requirement', mReqId);
      mEvGr.addQuery('verified', true);
      mEvGr.setLimit(1);
      mEvGr.query();
      if (!mEvGr.next()) {
        missing.push(mReqName + ' (unverified)');
      } else if (mReqType === 'document') {
        var mAttGr = new GlideRecord('sys_attachment');
        mAttGr.addQuery('table_name', '${TABLES.EVIDENCE}');
        mAttGr.addQuery('table_sys_id', mEvGr.getUniqueValue());
        mAttGr.setLimit(1);
        mAttGr.query();
        if (!mAttGr.hasNext()) {
          missing.push(mReqName + ' (missing supporting attachment)');
        }
      }
    }
    return missing;
  }

  var MUTATION_ACTIONS = {
    approve: true, requestInfo: true, reject: true,
    confirmPlacement: true, markCompleted: true, markNotPlaced: true
  };
  if (input && MUTATION_ACTIONS[input.action]) {
    var mutApp = loadAuthorizedApp(input.appId);
    if (!mutApp || !mutApp.canWrite()) {
      data.errorMsg = 'Application not found or you do not have permission to update it.';
      return;
    }
    var curState = String(mutApp.getValue('state') || '');
    var curOutcome = String(mutApp.getValue('placement_outcome') || 'none');
    var act = String(input.action);

    if (act === 'approve') {
      if (curState !== 'submitted' && curState !== 'under_adviser_review') {
        data.errorMsg = 'Application cannot be approved from state: ' + curState;
        return;
      }
      var missingForApprove = findIncompleteMandatoryEvidence(mutApp.getUniqueValue(), mutApp.getValue('placement'));
      if (missingForApprove.length > 0) {
        data.errorMsg = 'Adviser approval blocked: mandatory requirement(s) must be complete and verified before approval: ' + missingForApprove.join(', ') + '. Request additional information if evidence is incomplete.';
        return;
      }
      mutApp.setValue('state', 'approved');
      var appNotes = String(input.notes || '').trim();
      if (appNotes) mutApp.setValue('adviser_notes', appNotes);
    } else if (act === 'requestInfo') {
      if (curState !== 'submitted' && curState !== 'under_adviser_review' && curState !== 'approved') {
        data.errorMsg = 'Information can only be requested for submitted, under-review, or unconfirmed approved applications.';
        return;
      }
      if (curOutcome !== 'none') {
        data.errorMsg = 'Cannot request information after a placement outcome has been recorded.';
        return;
      }
      var reqNotes = String(input.notes || '').trim();
      if (!reqNotes) {
        data.errorMsg = 'Notes are required when requesting information.';
        return;
      }
      mutApp.setValue('adviser_request_notes', reqNotes);
      mutApp.setValue('state', 'awaiting_information');
    } else if (act === 'reject') {
      if (curState !== 'submitted' && curState !== 'under_adviser_review' && curState !== 'awaiting_information') {
        data.errorMsg = 'Application cannot be rejected from state: ' + curState;
        return;
      }
      var rejReason = String(input.reason || '').trim();
      if (!rejReason) {
        data.errorMsg = 'Rejection reason is required.';
        return;
      }
      mutApp.setValue('rejection_reason', rejReason);
      mutApp.setValue('state', 'rejected');
    } else if (act === 'confirmPlacement') {
      if (curState !== 'approved') {
        data.errorMsg = 'Only approved applications can be confirmed for placement.';
        return;
      }
      if (!input.host_accepted || !input.institutional_verified) {
        data.errorMsg = 'Host organization acceptance and institutional verification are required.';
        return;
      }
      var missingReqs = findIncompleteMandatoryEvidence(mutApp.getUniqueValue(), mutApp.getValue('placement'));
      if (missingReqs.length > 0) {
        data.errorMsg = 'Placement confirmation blocked: mandatory requirement(s) incomplete: ' + missingReqs.join(', ') + '.';
        return;
      }
      mutApp.setValue('host_accepted', true);
      mutApp.setValue('institutional_verified', true);
      var optHostRef = String(input.host_acceptance_ref || '').trim();
      if (optHostRef) mutApp.setValue('host_acceptance_ref', optHostRef);
      mutApp.setValue('state', 'placement_confirmed');
    } else if (act === 'markCompleted') {
      data.errorMsg = 'Post-confirmation completion tracking is retired; Placement Confirmed is the final successful state.';
      return;
    } else if (act === 'markNotPlaced') {
      if (curState === 'placement_confirmed') {
        data.errorMsg = 'Placement Confirmed is the final application state; post-confirmation outcome changes are not permitted.';
        return;
      }
      if (curState !== 'approved' || curOutcome !== 'none') {
        data.errorMsg = 'Mark Not Placed is only available for unconfirmed approved applications without a recorded outcome.';
        return;
      }
      var npReason = String(input.reason || '').trim();
      if (!npReason) {
        data.errorMsg = 'A reason is required when marking an application Not Placed.';
        return;
      }
      mutApp.setValue('reason', npReason);
      mutApp.setValue('placement_outcome', 'not_placed');
    }

    if (!mutApp.update()) {
      data.errorMsg = gs.getErrorMessages().join(' ') || 'Update rejected by server business rule.';
    } else {
      data.actionSuccess = 'Application ' + String(mutApp.getValue('number') || '') + ' updated.';
    }
    return;
  }

  // On-demand detail endpoint enforcing assigned-adviser / admin authorization via GlideRecordSecure
  if (input && input.action === 'loadReviewDetails') {
    var cleanAppId = String(input.appId || '').trim();
    if (!cleanAppId) {
      data.detailError = 'Application ID is required.';
      return;
    }
    var checkApp = new GlideRecordSecure('${TABLES.APPLICATION}');
    if (!checkApp.get(cleanAppId) || (!isAdmin && String(checkApp.getValue('adviser') || '') !== String(uid))) {
      data.detailError = 'Application not found or access denied.';
      return;
    }

    var evList = [];
    var evIds = [];
    var evGr = new GlideRecordSecure('${TABLES.EVIDENCE}');
    evGr.addQuery('application', cleanAppId);
    evGr.orderBy('sys_created_on');
    evGr.query();
    while (evGr.next()) {
      var evId = evGr.getUniqueValue();
      evIds.push(evId);
      evList.push({
        sys_id: evId,
        requirement: String(evGr.getDisplayValue('requirement') || 'Evidence'),
        requirement_type: String(evGr.requirement.requirement_type || ''),
        mandatory: evGr.requirement.mandatory == '1' || evGr.requirement.mandatory === 'true',
        submitted_notes: String(evGr.getValue('submitted_notes') || ''),
        notes: filterHumanReviewerNotes(evGr.getValue('notes')),
        verified: evGr.getValue('verified') == '1' || evGr.getValue('verified') === 'true',
        attachments: []
      });
    }

    if (evIds.length > 0) {
      var attByEv = {};
      var attGr = new GlideRecord('sys_attachment');
      attGr.addQuery('table_name', '${TABLES.EVIDENCE}');
      attGr.addQuery('table_sys_id', 'IN', evIds.join(','));
      attGr.orderByDesc('sys_created_on');
      attGr.query();
      while (attGr.next()) {
        var tid = String(attGr.getValue('table_sys_id') || '');
        if (!attByEv[tid]) attByEv[tid] = [];
        attByEv[tid].push({
          sys_id: attGr.getUniqueValue(),
          file_name: String(attGr.getValue('file_name') || ''),
          size_bytes: String(attGr.getValue('size_bytes') || '0')
        });
      }
      for (var ei = 0; ei < evList.length; ei++) {
        evList[ei].attachments = attByEv[evList[ei].sys_id] || [];
      }
    }

    data.detailAppId = cleanAppId;
    data.detailData = { evidence: evList };
    return;
  }

  // Validate pagination, state filter, and search inputs server-side
  var VALID_STATES = {
    active: true, all: true, submitted: true, under_adviser_review: true, awaiting_information: true,
    approved: true, placement_confirmed: true, not_placed: true, rejected: true, withdrawn: true
  };
  var rawState = String((input && input.stateFilter) || 'active');
  var stateFilter = VALID_STATES[rawState] ? rawState : 'active';
  var searchText = String((input && input.searchText) || '').trim().substring(0, 100);
  var reqPage = parseInt(String((input && input.page) || '1'), 10);
  if (isNaN(reqPage) || reqPage < 1) reqPage = 1;
  var pageSize = parseInt(String((input && input.pageSize) || '10'), 10);
  if (isNaN(pageSize) || pageSize < 1) pageSize = 10;
  if (pageSize > 25) pageSize = 25;

  data.stateFilter = stateFilter;
  data.searchText = searchText;

  function applyBaseFilters(gr, includeFilters) {
    if (!isAdmin) {
      gr.addQuery('adviser', uid);
    }
    if (includeFilters) {
      if (stateFilter === 'active') {
        gr.addQuery('state', 'IN', 'submitted,under_adviser_review,awaiting_information,approved');
        gr.addQuery('placement_outcome', '!=', 'not_placed');
      } else if (stateFilter === 'approved') {
        gr.addQuery('state', 'approved');
        gr.addQuery('placement_outcome', '!=', 'not_placed');
      } else if (stateFilter === 'placement_confirmed') {
        gr.addQuery('state', 'placement_confirmed');
        gr.addQuery('placement_outcome', '!=', 'not_placed');
      } else if (stateFilter === 'not_placed') {
        gr.addQuery('placement_outcome', 'not_placed');
      } else if (stateFilter !== 'all') {
        gr.addQuery('state', stateFilter);
        gr.addQuery('placement_outcome', '!=', 'not_placed');
      }
      if (searchText) {
        var q = gr.addQuery('number', 'CONTAINS', searchText);
        q.addOrCondition('placement.title', 'CONTAINS', searchText);
        q.addOrCondition('student.user.name', 'CONTAINS', searchText);
      }
    }
  }

  // Total assigned count via GlideAggregate (scoped strictly by adviser=uid for non-admins)
  var totGa = new GlideAggregate('${TABLES.APPLICATION}');
  applyBaseFilters(totGa, false);
  totGa.addAggregate('COUNT');
  totGa.query();
  data.totalAssigned = totGa.next() ? (parseInt(String(totGa.getAggregate('COUNT') || '0'), 10) || 0) : 0;

  // Filtered total count via GlideAggregate
  var totalItems = data.totalAssigned;
  if (stateFilter !== 'all' || searchText) {
    var fltGa = new GlideAggregate('${TABLES.APPLICATION}');
    applyBaseFilters(fltGa, true);
    fltGa.addAggregate('COUNT');
    fltGa.query();
    totalItems = fltGa.next() ? (parseInt(String(fltGa.getAggregate('COUNT') || '0'), 10) || 0) : 0;
  }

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

  if (totalItems === 0) return;

  // Paginated application query with deterministic ordering (sys_updated_on DESC, sys_id DESC)
  var appGr = new GlideRecordSecure('${TABLES.APPLICATION}');
  applyBaseFilters(appGr, true);
  appGr.orderByDesc('sys_updated_on');
  appGr.orderByDesc('sys_id');
  appGr.chooseWindow(startRow, endRow);
  appGr.query();

  var pageApps = [];
  var pageAppIds = [];
  var profIdMap = {};
  var profIds = [];
  while (appGr.next()) {
    var appId = appGr.getUniqueValue();
    var profId = String(appGr.getValue('student') || '');
    pageAppIds.push(appId);
    if (profId && !profIdMap[profId]) {
      profIdMap[profId] = true;
      profIds.push(profId);
    }
    pageApps.push({
      sys_id: appId,
      prof_id: profId,
      number: String(appGr.getValue('number') || ''),
      placement_title: String(appGr.getDisplayValue('placement') || ''),
      state: String(appGr.getValue('state') || ''),
      state_display: String(appGr.getDisplayValue('state') || ''),
      placement_outcome: String(appGr.getValue('placement_outcome') || 'none'),
      outcome_display: String(appGr.getDisplayValue('placement_outcome') || ''),
      host_acceptance_ref: String(appGr.getValue('host_acceptance_ref') || ''),
      student_resubmission_notes: String(appGr.getValue('student_resubmission_notes') || ''),
      host_accepted: appGr.getValue('host_accepted') == '1' || appGr.getValue('host_accepted') === 'true',
      institutional_verified: appGr.getValue('institutional_verified') == '1' || appGr.getValue('institutional_verified') === 'true'
    });
  }

  // Batch-fetch student profiles for ONLY the current page (1 query instead of N)
  var profilesById = {};
  if (profIds.length > 0) {
    var profGr = new GlideRecordSecure('${TABLES.PROFILE}');
    profGr.addQuery('sys_id', 'IN', profIds.join(','));
    profGr.query();
    while (profGr.next()) {
      profilesById[profGr.getUniqueValue()] = {
        name: String(profGr.getDisplayValue('user') || ''),
        program: String(profGr.getValue('program') || ''),
        year: String(profGr.getValue('year_level') || ''),
        skills: String(profGr.getValue('skills') || ''),
        availability: String(profGr.getValue('availability') || '')
      };
    }
  }

  // Batch evidence counts for ONLY the current page (1 aggregate query)
  var evCountMap = {};
  if (pageAppIds.length > 0) {
    var evGa = new GlideAggregate('${TABLES.EVIDENCE}');
    evGa.addQuery('application', 'IN', pageAppIds.join(','));
    evGa.addAggregate('COUNT');
    evGa.groupBy('application');
    evGa.query();
    while (evGa.next()) {
      var aid = String(evGa.getValue('application') || '');
      if (aid) evCountMap[aid] = parseInt(String(evGa.getAggregate('COUNT') || '0'), 10) || 0;
    }
  }

  function computeEffectiveStatus(st, stDisplay, out) {
    if (out === 'not_placed') return { key: 'not_placed', label: 'Not Placed', pill: 'im-pill-warning' };
    if (st === 'placement_confirmed') return { key: 'placement_confirmed', label: 'Placement Confirmed', pill: 'im-pill-success' };
    if (st === 'rejected' || st === 'withdrawn') return { key: st, label: stDisplay || st, pill: 'im-pill-neutral' };
    if (st === 'awaiting_information') return { key: st, label: stDisplay || 'Awaiting Information', pill: 'im-pill-warning' };
    return { key: st, label: stDisplay || st, pill: 'im-pill-primary' };
  }

  for (var i = 0; i < pageApps.length; i++) {
    var a = pageApps[i];
    var p = profilesById[a.prof_id] || { name: '', program: '', year: '', skills: '', availability: '' };
    var eff = computeEffectiveStatus(a.state, a.state_display, a.placement_outcome);
    data.applications.push({
      sys_id: a.sys_id,
      number: a.number,
      placement_title: a.placement_title,
      state: a.state,
      state_display: a.state_display,
      placement_outcome: a.placement_outcome,
      outcome_display: a.outcome_display,
      effective_status: eff.key,
      effective_status_display: eff.label,
      effective_pill_class: eff.pill,
      host_acceptance_ref: a.host_acceptance_ref,
      student_name: p.name,
      student_program: p.program,
      student_year: p.year,
      student_skills: p.skills,
      student_availability: p.availability,
      student_resubmission_notes: a.student_resubmission_notes,
      host_accepted: a.host_accepted,
      institutional_verified: a.institutional_verified,
      evidence_count: evCountMap[a.sys_id] || 0
    });
  }
})();`,
})

export const imAdviserPage = SPPage({
    pageId: 'im_adviser',
    title: 'InternMatch AI — Adviser Review',
    category: 'custom',
    roles: [ROLES.ADVISER, ROLES.ADMIN],
    containers: [
        {
            $id: Now.ID['im_adviser_container'],
            width: 'container',
            rows: [
                {
                    $id: Now.ID['im_adviser_row'],
                    columns: [
                        {
                            $id: Now.ID['im_adviser_col'],
                            size: 12,
                            instances: [
                                {
                                    $id: Now.ID['im_adviser_inst'],
                                    widget: imAdviserReviewWidget,
                                },
                            ],
                        },
                    ],
                },
            ],
        },
    ],
})
