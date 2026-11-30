import '@servicenow/sdk/global'
import { UiAction } from '@servicenow/sdk/core'
import { TABLES } from '../constants'

export const uiaAssignAdviserStartReview = UiAction({
    $id: Now.ID['im_uia_assign_adviser'],
    table: TABLES.APPLICATION,
    name: 'Assign Adviser & Start Review',
    actionName: 'im_assign_adviser_start_review',
    active: true,
    showUpdate: true,
    form: { showButton: true },
    condition: "current.state == 'submitted' && gs.hasRole('x_2320703_internma.admin')",
    script: `(function () {
    if (!current.getValue('adviser')) {
        gs.addErrorMessage('Select an Assigned Adviser before starting adviser review.');
        action.setRedirectURL(current);
        return;
    }
    current.setValue('state', 'under_adviser_review');
    if (current.update()) {
        gs.addInfoMessage('Application ' + current.getValue('number') + ' routed to Under Adviser Review.');
    }
    action.setRedirectURL(current);
})();`,
})

export const uiaApproveApplication = UiAction({
    $id: Now.ID['im_uia_approve_app'],
    table: TABLES.APPLICATION,
    name: 'Approve Application',
    actionName: 'im_approve_application',
    active: true,
    showUpdate: true,
    form: { showButton: true },
    condition: "current.state == 'under_adviser_review' && current.getValue('adviser') == gs.getUserID()",
    script: `(function () {
    current.setValue('state', 'approved');
    if (current.update()) {
        gs.addInfoMessage('Application ' + current.getValue('number') + ' approved (institutional endorsement recorded; host acceptance is still required for Placement Confirmed).');
    }
    action.setRedirectURL(current);
})();`,
})

export const uiaRejectApplication = UiAction({
    $id: Now.ID['im_uia_reject_app'],
    table: TABLES.APPLICATION,
    name: 'Reject Application',
    actionName: 'im_reject_application',
    active: true,
    showUpdate: true,
    form: { showButton: true },
    condition: "current.state == 'under_adviser_review' && current.getValue('adviser') == gs.getUserID()",
    script: `(function () {
    if (!String(current.getValue('reason') || '').trim()) {
        gs.addErrorMessage('Enter a Decision / Status Reason before rejecting this application.');
        action.setRedirectURL(current);
        return;
    }
    current.setValue('state', 'rejected');
    if (current.update()) {
        gs.addInfoMessage('Application ' + current.getValue('number') + ' rejected.');
    }
    action.setRedirectURL(current);
})();`,
})

export const uiaRequestInformation = UiAction({
    $id: Now.ID['im_uia_request_info'],
    table: TABLES.APPLICATION,
    name: 'Request Information',
    actionName: 'im_request_information',
    active: true,
    showUpdate: true,
    form: { showButton: true },
    condition: "current.state == 'under_adviser_review' && current.getValue('adviser') == gs.getUserID()",
    script: `(function () {
    if (!String(current.getValue('adviser_request_notes') || '').trim()) {
        gs.addErrorMessage('Enter Adviser Information Request notes specifying what is missing.');
        action.setRedirectURL(current);
        return;
    }
    current.setValue('state', 'awaiting_information');
    if (current.update()) {
        gs.addInfoMessage('Information requested from student for ' + current.getValue('number') + '.');
    }
    action.setRedirectURL(current);
})();`,
})

export const uiaConfirmPlacement = UiAction({
    $id: Now.ID['im_uia_confirm_placement'],
    table: TABLES.APPLICATION,
    name: 'Confirm Placement',
    actionName: 'im_confirm_placement',
    active: true,
    showUpdate: true,
    form: { showButton: true },
    condition: "current.state == 'approved' && (gs.hasRole('x_2320703_internma.admin') || current.getValue('adviser') == gs.getUserID())",
    script: `(function () {
    var hostAccepted = current.getValue('host_accepted') == '1' || current.getValue('host_accepted') === 'true';
    var instVerified = current.getValue('institutional_verified') == '1' || current.getValue('institutional_verified') === 'true';
    var hostRef = String(current.getValue('host_acceptance_ref') || '').trim();

    if (!hostAccepted || !hostRef || !instVerified) {
        gs.addErrorMessage('Host Accepted, Host Acceptance Reference, and Institutional Requirements Verified must all be completed before confirming placement.');
        action.setRedirectURL(current);
        return;
    }

    current.setValue('state', 'placement_confirmed');
    if (current.update()) {
        gs.addInfoMessage('Placement confirmed for ' + current.getValue('number') + '.');
    }
    action.setRedirectURL(current);
})();`,
})

// M3-AUD-07 Remediation: Removed 'draft' from permitted withdrawal states to match Member 1 WITHDRAWABLE_STATES
export const uiaWithdrawApplication = UiAction({
    $id: Now.ID['im_uia_withdraw_app'],
    table: TABLES.APPLICATION,
    name: 'Withdraw Application',
    actionName: 'im_withdraw_application',
    active: true,
    showUpdate: true,
    form: { showButton: true },
    condition: "(current.state == 'submitted' || current.state == 'under_adviser_review' || current.state == 'awaiting_information') && current.student.user == gs.getUserID()",
    script: `(function () {
    if (!String(current.getValue('withdrawal_reason') || '').trim()) {
        gs.addErrorMessage('Enter a Withdrawal Reason before withdrawing this application.');
        action.setRedirectURL(current);
        return;
    }
    current.setValue('state', 'withdrawn');
    if (current.update()) {
        gs.addInfoMessage('Application ' + current.getValue('number') + ' withdrawn.');
    }
    action.setRedirectURL(current);
})();`,
})

// M3-AUD-06 Remediation: Added explicit assigned-adviser/admin actor check and explicit state comparisons (replaced fragile indexOf)
export const uiaMarkNotPlaced = UiAction({
    $id: Now.ID['im_uia_mark_not_placed'],
    table: TABLES.APPLICATION,
    name: 'Mark Not Placed',
    actionName: 'im_mark_not_placed',
    active: true,
    showUpdate: true,
    form: { showButton: true },
    condition: "(gs.hasRole('x_2320703_internma.admin') || current.getValue('adviser') == gs.getUserID()) && (current.state == 'under_adviser_review' || current.state == 'approved' || current.state == 'rejected' || current.state == 'placement_confirmed') && (current.placement_outcome == 'none' || current.placement_outcome == 'placement_confirmed')",
    script: `(function () {
    if (!gs.hasRole('x_2320703_internma.admin') && String(current.getValue('adviser') || '') !== String(gs.getUserID() || '')) {
        gs.addErrorMessage('Only an InternMatch administrator or the explicitly assigned adviser may record Not Placed.');
        action.setRedirectURL(current);
        return;
    }
    if (!String(current.getValue('reason') || '').trim()) {
        gs.addErrorMessage('Enter a Decision / Status Reason before recording Not Placed.');
        action.setRedirectURL(current);
        return;
    }
    current.setValue('placement_outcome', 'not_placed');
    if (current.update()) {
        gs.addInfoMessage('Placement outcome recorded as Not Placed for ' + current.getValue('number') + '.');
    }
    action.setRedirectURL(current);
})();`,
})

export const uiaMarkPlacementCompleted = UiAction({
    $id: Now.ID['im_uia_mark_completed'],
    table: TABLES.APPLICATION,
    name: 'Mark Placement Completed',
    actionName: 'im_mark_completed',
    active: true,
    showUpdate: true,
    form: { showButton: true },
    condition: "current.state == 'placement_confirmed' && current.placement_outcome == 'placement_confirmed' && (gs.hasRole('x_2320703_internma.admin') || current.getValue('adviser') == gs.getUserID())",
    script: `(function () {
    current.setValue('placement_outcome', 'completed');
    if (current.update()) {
        gs.addInfoMessage('Placement outcome recorded as Completed for ' + current.getValue('number') + '.');
    }
    action.setRedirectURL(current);
})();`,
})
