import '@servicenow/sdk/global'
import { ScheduledScript } from '@servicenow/sdk/core'

export const schedPendingSlaReminder = ScheduledScript({
    $id: Now.ID['im_sched_pending_sla_reminder'],
    name: 'IM - Pending Review & Info SLA Reminder',
    active: true,
    frequency: 'daily',
    executionTime: { hours: 8, minutes: 0, seconds: 0 },
    timeZone: 'floating',
    script: Now.include('../../server/workflow/pending-sla-reminder.js'),
})
