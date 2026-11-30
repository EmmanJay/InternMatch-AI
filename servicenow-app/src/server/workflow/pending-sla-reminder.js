(function () {
    var MAX_REMINDERS = 3;
    var STALE_DAYS = 2;
    var COOLDOWN_HOURS = 24;

    var pendingSvc = new InternMatchPendingService();
    var candidates = []
        .concat(pendingSvc.getPendingAdviserReviewApplications(STALE_DAYS, COOLDOWN_HOURS) || [])
        .concat(pendingSvc.getAwaitingInformationApplications(STALE_DAYS, COOLDOWN_HOURS) || []);

    var sent = 0;
    for (var i = 0; i < candidates.length; i++) {
        var item = candidates[i];
        if (!item || !item.sys_id) continue;
        if ((parseInt(String(item.reminder_count || '0'), 10) || 0) >= MAX_REMINDERS) continue;

        var gr = new GlideRecord('x_2320703_internma_app');
        if (!gr.get(item.sys_id)) continue;

        var state = String(gr.getValue('state') || '');
        var outcome = String(gr.getValue('placement_outcome') || 'none');
        if (outcome !== 'none') continue;
        if (state === 'under_adviser_review' && !gr.getValue('adviser')) continue;

        if (pendingSvc.recordReminderSent(item.sys_id)) {
            var nextCount = (parseInt(String(item.reminder_count || '0'), 10) || 0) + 1;
            gs.eventQueue('x_2320703_internma.review_reminder', gr, String(nextCount), state);
            sent++;
        }
    }

    gs.info('[IM-SLA-REMINDER] Evaluated=' + candidates.length + ' Queued=' + sent);
})();
