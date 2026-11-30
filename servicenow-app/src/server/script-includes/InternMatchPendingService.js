var InternMatchPendingService = Class.create();
InternMatchPendingService.prototype = {
    initialize: function () {
        this.APP_TABLE = 'x_2320703_internma_app';
        this.ADMIN_ROLE = 'x_2320703_internma.admin';
    },

    _isAuthorizedSchedulerOrAdmin: function () {
        // Allow non-interactive scheduled/flow execution or explicit admin roles only
        if (!gs.isInteractive()) return true;
        return gs.hasRole('admin') || gs.hasRole(this.ADMIN_ROLE);
    },

    getPendingAdviserReviewApplications: function (staleDays, reminderCooldownHours) {
        if (!this._isAuthorizedSchedulerOrAdmin()) return [];
        return this._queryPendingByState('under_adviser_review', staleDays || 3, reminderCooldownHours || 24);
    },

    getAwaitingInformationApplications: function (staleDays, reminderCooldownHours) {
        if (!this._isAuthorizedSchedulerOrAdmin()) return [];
        return this._queryPendingByState('awaiting_information', staleDays || 3, reminderCooldownHours || 24);
    },

    _queryPendingByState: function (stateValue, staleDays, cooldownHours) {
        var cutoffGdt = new GlideDateTime();
        cutoffGdt.addDaysUTC(-Math.abs(parseInt(staleDays, 10) || 3));

        var cooldownGdt = new GlideDateTime();
        cooldownGdt.addSeconds(-Math.abs(parseInt(cooldownHours, 10) || 24) * 3600);

        var gr = new GlideRecord(this.APP_TABLE);
        gr.addQuery('state', stateValue);
        gr.addQuery('sys_updated_on', '<=', cutoffGdt.getValue());
        gr.query();

        var due = [];
        while (gr.next()) {
            var lastReminder = String(gr.getValue('last_reminder_at') || '');
            if (lastReminder && lastReminder > cooldownGdt.getValue()) {
                continue;
            }
            due.push({
                sys_id: gr.getUniqueValue(),
                number: String(gr.getValue('number') || ''),
                student: String(gr.getValue('student') || ''),
                adviser: String(gr.getValue('adviser') || ''),
                placement: String(gr.getValue('placement') || ''),
                state: stateValue,
                last_reminder_at: lastReminder,
                reminder_count: parseInt(String(gr.getValue('reminder_count') || '0'), 10),
            });
        }
        return due;
    },

    recordReminderSent: function (appSysId) {
        if (!this._isAuthorizedSchedulerOrAdmin()) return false;
        if (!appSysId) return false;
        var gr = new GlideRecord(this.APP_TABLE);
        if (!gr.get(appSysId)) return false;
        var currentCount = parseInt(String(gr.getValue('reminder_count') || '0'), 10) || 0;
        gr.setValue('last_reminder_at', new GlideDateTime().getValue());
        gr.setValue('reminder_count', currentCount + 1);
        gr.autoSysFields(false);
        return Boolean(gr.update());
    },

    type: 'InternMatchPendingService',
};
