import '@servicenow/sdk/global'
import { EmailNotification } from '@servicenow/sdk/core'
import { TABLES } from '../constants'

// Note (M3-AUD-18): sendToCreator: true (send_self=true) is intentionally retained from Kean's configuration
// so single-operator PDI testing under impersonated/shared identities still logs outbound sys_email records.

export const notifApplicationSubmitted = EmailNotification({
    $id: Now.ID['im_notif_app_submitted'],
    name: 'IM - Application Submitted Confirmation',
    table: TABLES.APPLICATION,
    active: true,
    triggerConditions: {
        generationType: 'engine',
        onRecordInsert: true,
        onRecordUpdate: false,
        condition: 'state!=draft^EQ',
        weight: 0,
    },
    recipientDetails: {
        recipientFields: ['student.user'],
        sendToCreator: true,
    },
    emailContent: {
        contentType: 'text/html',
        subject: 'InternMatch AI: Application ${number} Received',
        messageHtml: `<p>Hello \${student.user.first_name},</p>
<p>Your internship application <strong>\${number}</strong> has been received and routed for faculty adviser review.</p>
<ul>
<li><strong>Internship Position:</strong> \${placement.title}</li>
<li><strong>Host Organization:</strong> \${placement.organization}</li>
<li><strong>Current Status:</strong> \${state}</li>
</ul>
<p>You can track your application and upload any requested supporting documents in the portal: <a href="https://dev488399.service-now.com/internmatch?id=im_applications">My Applications</a></p>`,
    },
})

export const notifAdviserReviewAssigned = EmailNotification({
    $id: Now.ID['im_notif_adviser_assigned'],
    name: 'IM - Adviser Review Assigned',
    table: TABLES.APPLICATION,
    active: true,
    triggerConditions: {
        generationType: 'event',
        eventName: 'x_2320703_internma.adviser_review_assign',
        weight: 0,
    },
    recipientDetails: {
        recipientFields: ['adviser'],
        sendToCreator: true,
    },
    emailContent: {
        contentType: 'text/html',
        subject: 'InternMatch AI: Application ${number} Assigned for Adviser Review',
        messageHtml: `<p>Hello \${adviser.first_name},</p>
<p>Internship application <strong>\${number}</strong> has been assigned to you for adviser review.</p>
<ul>
<li><strong>Placement:</strong> \${placement.title} (\${placement.organization})</li>
<li><strong>Student Program / Year:</strong> \${student.program} &mdash; Year \${student.year_level}</li>
</ul>
<p>Review in the InternMatch Portal: <a href="https://dev488399.service-now.com/internmatch?id=im_adviser">Open Adviser Queue</a></p>
<p>Direct Platform Record: \${URI_REF}</p>`,
    },
})

export const notifApplicationApproved = EmailNotification({
    $id: Now.ID['im_notif_app_approved'],
    name: 'IM - Application Approved',
    table: TABLES.APPLICATION,
    active: true,
    triggerConditions: {
        generationType: 'engine',
        onRecordUpdate: true,
        condition: 'stateCHANGESTOapproved^EQ',
        weight: 0,
    },
    recipientDetails: {
        recipientFields: ['student.user'],
        sendToCreator: true,
    },
    emailContent: {
        contentType: 'text/html',
        subject: 'InternMatch AI: Application ${number} Endorsed by Adviser',
        messageHtml: `<p>Hello \${student.user.first_name},</p>
<p>Your internship application <strong>\${number}</strong> for <strong>\${placement.title}</strong> (\${placement.organization}) has been <strong>Approved</strong> by your assigned adviser.</p>
<p><strong>Important:</strong> Adviser approval records institutional endorsement only. Your placement is not yet confirmed until formal host acceptance, institutional verification, and all mandatory evidence checks are completed.</p>
<p>View status in the portal: <a href="https://dev488399.service-now.com/internmatch?id=im_applications">My Applications</a></p>`,
    },
})

export const notifApplicationRejected = EmailNotification({
    $id: Now.ID['im_notif_app_rejected'],
    name: 'IM - Application Rejected',
    table: TABLES.APPLICATION,
    active: true,
    triggerConditions: {
        generationType: 'engine',
        onRecordUpdate: true,
        condition: 'stateCHANGESTOrejected^EQ',
        weight: 0,
    },
    recipientDetails: {
        recipientFields: ['student.user'],
        sendToCreator: true,
    },
    emailContent: {
        contentType: 'text/html',
        subject: 'InternMatch AI: Application ${number} Decision Update',
        messageHtml: `<p>Hello \${student.user.first_name},</p>
<p>Your internship application <strong>\${number}</strong> for <strong>\${placement.title}</strong> (\${placement.organization}) was <strong>Rejected</strong>.</p>
<p><strong>Decision Reason:</strong> \${reason}</p>
<p>View details in the portal: <a href="https://dev488399.service-now.com/internmatch?id=im_applications">My Applications</a></p>`,
    },
})

export const notifInfoRequested = EmailNotification({
    $id: Now.ID['im_notif_info_requested'],
    name: 'IM - Application Information Requested',
    table: TABLES.APPLICATION,
    active: true,
    triggerConditions: {
        generationType: 'engine',
        onRecordUpdate: true,
        condition: 'stateCHANGESTOawaiting_information^EQ',
        weight: 0,
    },
    recipientDetails: {
        recipientFields: ['student.user'],
        sendToCreator: true,
    },
    emailContent: {
        contentType: 'text/html',
        subject: 'InternMatch AI: Action Required for Application ${number}',
        messageHtml: `<p>Hello \${student.user.first_name},</p>
<p>Your assigned adviser has requested additional information or supporting evidence for application <strong>\${number}</strong> (\${placement.title}).</p>
<p><strong>Adviser Request Notes:</strong> \${adviser_request_notes}</p>
<p>Please update your application and submit your response in the portal: <a href="https://dev488399.service-now.com/internmatch?id=im_applications">My Applications</a></p>`,
    },
})

export const notifStudentResubmitted = EmailNotification({
    $id: Now.ID['im_notif_student_resubmitted'],
    name: 'IM - Student Resubmitted Information',
    table: TABLES.APPLICATION,
    active: true,
    triggerConditions: {
        generationType: 'event',
        eventName: 'x_2320703_internma.student_resubmitted',
        weight: 0,
    },
    recipientDetails: {
        recipientFields: ['adviser'],
        sendToCreator: true,
    },
    emailContent: {
        contentType: 'text/html',
        subject: 'InternMatch AI: Student Resubmitted Information for ${number}',
        messageHtml: `<p>Hello \${adviser.first_name},</p>
<p>The student has submitted a response for application <strong>\${number}</strong> (\${placement.title}), and the application has returned to <strong>Under Adviser Review</strong>.</p>
<p><strong>Student Response:</strong> \${student_resubmission_notes}</p>
<p>Review updated details and evidence in the portal: <a href="https://dev488399.service-now.com/internmatch?id=im_adviser">Open Adviser Queue</a></p>
<p>Direct Platform Record: \${URI_REF}</p>`,
    },
})

export const notifPlacementConfirmed = EmailNotification({
    $id: Now.ID['im_notif_placement_confirmed'],
    name: 'IM - Placement Confirmed',
    table: TABLES.APPLICATION,
    active: true,
    triggerConditions: {
        generationType: 'engine',
        onRecordUpdate: true,
        condition: 'stateCHANGESTOplacement_confirmed^EQ',
        weight: 0,
    },
    recipientDetails: {
        recipientFields: ['student.user'],
        sendToCreator: true,
    },
    emailContent: {
        contentType: 'text/html',
        subject: 'InternMatch AI: Placement Confirmed for Application ${number}',
        messageHtml: `<p>Hello \${student.user.first_name},</p>
<p>Congratulations! Your internship placement for <strong>\${placement.title}</strong> (\${placement.organization}) under application <strong>\${number}</strong> is now officially <strong>Placement Confirmed</strong>.</p>
<ul>
<li><strong>Host Acceptance Reference:</strong> \${host_acceptance_ref}</li>
<li><strong>Confirmed At:</strong> \${confirmed_at}</li>
</ul>
<p>View your confirmed placement details in the portal: <a href="https://dev488399.service-now.com/internmatch?id=im_applications">My Applications</a></p>`,
    },
})

export const notifApplicationWithdrawn = EmailNotification({
    $id: Now.ID['im_notif_app_withdrawn'],
    name: 'IM - Application Withdrawn',
    table: TABLES.APPLICATION,
    active: true,
    triggerConditions: {
        generationType: 'engine',
        onRecordUpdate: true,
        condition: 'stateCHANGESTOwithdrawn^adviserISNOTEMPTY^EQ',
        weight: 0,
    },
    recipientDetails: {
        recipientFields: ['adviser'],
        sendToCreator: true,
    },
    emailContent: {
        contentType: 'text/html',
        subject: 'InternMatch AI: Application ${number} Withdrawn by Student',
        messageHtml: `<p>Hello \${adviser.first_name},</p>
<p>Student <strong>\${student.user.name}</strong> has withdrawn internship application <strong>\${number}</strong> (\${placement.title}).</p>
<p><strong>Withdrawal Reason:</strong> \${withdrawal_reason}</p>
<p>Direct Platform Record: \${URI_REF}</p>`,
    },
})

export const notifOutcomeRecorded = EmailNotification({
    $id: Now.ID['im_notif_outcome_recorded'],
    name: 'IM - Placement Outcome Recorded',
    table: TABLES.APPLICATION,
    active: true,
    triggerConditions: {
        generationType: 'engine',
        onRecordUpdate: true,
        condition: 'placement_outcomeCHANGESTOcompleted^ORplacement_outcomeCHANGESTOnot_placed^EQ',
        weight: 0,
    },
    recipientDetails: {
        recipientFields: ['student.user'],
        sendToCreator: true,
    },
    emailContent: {
        contentType: 'text/html',
        subject: 'InternMatch AI: Final Placement Outcome Recorded for ${number}',
        messageHtml: `<p>Hello \${student.user.first_name},</p>
<p>A final placement outcome of <strong>\${placement_outcome}</strong> has been recorded for your internship application <strong>\${number}</strong> (\${placement.title}).</p>
<p>View your application summary in the portal: <a href="https://dev488399.service-now.com/internmatch?id=im_applications">My Applications</a></p>`,
    },
})

export const notifPendingAdviserReminder = EmailNotification({
    $id: Now.ID['im_notif_reminder_adviser'],
    name: 'IM - Pending Adviser Review Reminder',
    table: TABLES.APPLICATION,
    active: true,
    triggerConditions: {
        generationType: 'event',
        eventName: 'x_2320703_internma.review_reminder',
        condition: 'state=under_adviser_review^EQ',
        weight: 0,
    },
    recipientDetails: {
        recipientFields: ['adviser'],
        sendToCreator: true,
    },
    emailContent: {
        contentType: 'text/html',
        subject: 'InternMatch AI Reminder (#${reminder_count}): Application ${number} Pending Adviser Review',
        messageHtml: `<p>Hello \${adviser.first_name},</p>
<p>This is an automated follow-up reminder (Reminder #\${reminder_count}) that internship application <strong>\${number}</strong> from <strong>\${student.user.name}</strong> for <strong>\${placement.title}</strong> is still <strong>Under Adviser Review</strong>.</p>
<p>Please review and take action directly in the platform: \${URI_REF}</p>`,
    },
})

export const notifAwaitingInfoReminder = EmailNotification({
    $id: Now.ID['im_notif_reminder_student'],
    name: 'IM - Student Awaiting Information Remind',
    table: TABLES.APPLICATION,
    active: true,
    triggerConditions: {
        generationType: 'event',
        eventName: 'x_2320703_internma.review_reminder',
        condition: 'state=awaiting_information^EQ',
        weight: 0,
    },
    recipientDetails: {
        recipientFields: ['student.user'],
        sendToCreator: true,
    },
    emailContent: {
        contentType: 'text/html',
        subject: 'InternMatch AI Reminder (#${reminder_count}): Action Still Required for ${number}',
        messageHtml: `<p>Hello \${student.user.first_name},</p>
<p>This is a friendly follow-up reminder (Reminder #\${reminder_count}) that your application <strong>\${number}</strong> for <strong>\${placement.title}</strong> is still in <strong>Awaiting Information</strong>.</p>
<p><strong>Adviser Request:</strong> \${adviser_request_notes}</p>
<p>Submit your response in the portal: <a href="https://dev488399.service-now.com/internmatch?id=im_applications">My Applications</a></p>`,
    },
})
