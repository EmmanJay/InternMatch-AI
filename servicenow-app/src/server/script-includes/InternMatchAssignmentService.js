var InternMatchAssignmentService = Class.create();
InternMatchAssignmentService.prototype = {
    initialize: function () {
        this.TBL_APP = 'x_2320703_internma_app';
        this.TBL_ENROLLMENT = 'x_2320703_internma_enrollment';
        this.TBL_SECTION = 'x_2320703_internma_section';
        this.TBL_PERIOD = 'x_2320703_internma_academic_period';
        this.TBL_ASSIGN_LOG = 'x_2320703_internma_assignment_log';
        this.ROLE_ADMIN = 'x_2320703_internma.admin';
        this.ROLE_ADVISER = 'x_2320703_internma.adviser';
        this.EVT_ADVISER_ASSIGN = 'x_2320703_internma.adviser_review_assign';
        this.REASSIGNABLE_STATES = {
            under_adviser_review: true,
            awaiting_information: true,
            approved: true
        };
        this.TERMINAL_OUTCOMES = {
            not_placed: true,
            completed: true
        };
    },

    _isAdmin: function () {
        return gs.hasRole(this.ROLE_ADMIN) || gs.hasRole('admin');
    },

    _isAdviser: function () {
        return gs.hasRole(this.ROLE_ADVISER);
    },

    _nowUtc: function () {
        return new GlideDateTime().getValue();
    },

    _isActiveAdviserUser: function (userId) {
        if (!userId) return false;
        var u = new GlideRecord('sys_user');
        if (!u.get(userId) || String(u.getValue('active')) !== '1') {
            return false;
        }
        var r = new GlideRecord('sys_user_has_role');
        r.addQuery('user', userId);
        r.addQuery('role.name', this.ROLE_ADVISER);
        r.addQuery('state', 'active');
        r.setLimit(1);
        r.query();
        return r.next();
    },

    _writeAuditLog: function (entry) {
        var session = gs.getSession();
        if (session) {
            session.putClientData(
                'im_assign_log_ctx',
                JSON.stringify({
                    appId: String(entry.application),
                    actionType: String(entry.action_type)
                })
            );
        }
        try {
            var logGr = new GlideRecord(this.TBL_ASSIGN_LOG);
            logGr.initialize();
            logGr.setValue('application', String(entry.application));
            logGr.setValue('action_type', String(entry.action_type));
            if (entry.previous_adviser) logGr.setValue('previous_adviser', String(entry.previous_adviser));
            if (entry.new_adviser) logGr.setValue('new_adviser', String(entry.new_adviser));
            if (entry.section) logGr.setValue('section', String(entry.section));
            if (entry.academic_period) logGr.setValue('academic_period', String(entry.academic_period));
            logGr.setValue('acted_by', String(entry.acted_by || gs.getUserID()));
            logGr.setValue('acted_at', String(entry.acted_at || this._nowUtc()));
            logGr.setValue('reason', String(entry.reason || '').substring(0, 1000));
            return String(logGr.insert() || '');
        } finally {
            if (session) session.putClientData('im_assign_log_ctx', '');
        }
    },

    _routeToManualFallback: function (appGr, appId, studentProfileId, reason, sectionId, periodId) {
        var session = gs.getSession();
        var nonce = GlideSecureRandomUtil.getSecureRandomString(16);
        if (session) {
            session.putClientData(
                'im_auto_fallback_ctx',
                JSON.stringify({
                    appId: appId,
                    studentProfileId: studentProfileId,
                    actorUserId: String(gs.getUserID() || ''),
                    expectedPrevState: 'submitted',
                    nonce: nonce
                })
            );
        }
        var updated = false;
        try {
            appGr.setValue('assignment_mode', 'manual_fallback');
            appGr.setValue('assignment_exception_reason', String(reason).substring(0, 500));
            if (periodId) appGr.setValue('academic_period', periodId);
            if (sectionId) appGr.setValue('section', sectionId);
            updated = Boolean(appGr.update());
        } finally {
            if (session) session.putClientData('im_auto_fallback_ctx', '');
        }

        if (updated) {
            this._writeAuditLog({
                application: appId,
                action_type: 'manual_fallback',
                section: sectionId || '',
                academic_period: periodId || '',
                reason: reason
            });
        }

        return {
            ok: updated,
            mode: 'manual_fallback',
            reason: reason
        };
    },

    autoAssignOnSubmit: function (appId) {
        if (!appId) {
            return { ok: false, error: 'Application sys_id is required.' };
        }
        var appGr = new GlideRecord(this.TBL_APP);
        if (!appGr.get(appId)) {
            return { ok: false, error: 'Placement Application not found.' };
        }

        // Strict idempotency guard: only run on unassigned 'submitted' apps with assignment_mode == 'none'
        var state = String(appGr.getValue('state') || '');
        var existingAdviser = String(appGr.getValue('adviser') || '');
        var existingMode = String(appGr.getValue('assignment_mode') || 'none');
        if (state !== 'submitted' || existingAdviser || existingMode !== 'none') {
            return { ok: true, skipped: true, mode: existingMode };
        }

        var studentProfileId = String(appGr.getValue('student') || '');

        // 1. Resolve single current active academic period
        var periodGr = new GlideRecord(this.TBL_PERIOD);
        periodGr.addQuery('status', 'active');
        periodGr.addQuery('is_current', true);
        periodGr.setLimit(2);
        periodGr.query();

        var periods = [];
        while (periodGr.next()) {
            periods.push(String(periodGr.getUniqueValue()));
        }
        if (periods.length === 0) {
            return this._routeToManualFallback(
                appGr,
                appId,
                studentProfileId,
                'No current active academic period is configured.',
                '',
                ''
            );
        }
        if (periods.length > 1) {
            return this._routeToManualFallback(
                appGr,
                appId,
                studentProfileId,
                'Multiple current active academic periods detected; manual administrative assignment required.',
                '',
                ''
            );
        }
        var currentPeriodId = periods[0];

        // 2. Resolve single active official enrollment for student in current active period
        var enrGr = new GlideRecord(this.TBL_ENROLLMENT);
        enrGr.addQuery('student', studentProfileId);
        enrGr.addQuery('academic_period', currentPeriodId);
        enrGr.addQuery('status', 'active');
        enrGr.setLimit(2);
        enrGr.query();

        var enrollments = [];
        while (enrGr.next()) {
            enrollments.push({
                id: String(enrGr.getUniqueValue()),
                section: String(enrGr.getValue('section') || '')
            });
        }
        if (enrollments.length === 0) {
            return this._routeToManualFallback(
                appGr,
                appId,
                studentProfileId,
                'No active official section enrollment found for the current academic period.',
                '',
                currentPeriodId
            );
        }
        if (enrollments.length > 1) {
            return this._routeToManualFallback(
                appGr,
                appId,
                studentProfileId,
                'Multiple conflicting active enrollments found for the current academic period.',
                '',
                currentPeriodId
            );
        }

        var sectionId = enrollments[0].section;

        // 3. Resolve active section and valid active primary adviser
        var secGr = new GlideRecord(this.TBL_SECTION);
        if (!secGr.get(sectionId) || String(secGr.getValue('active')) !== '1') {
            return this._routeToManualFallback(
                appGr,
                appId,
                studentProfileId,
                'Enrolled academic section is missing or inactive.',
                sectionId,
                currentPeriodId
            );
        }

        var primaryAdviserId = String(secGr.getValue('primary_adviser') || '');
        if (!primaryAdviserId) {
            return this._routeToManualFallback(
                appGr,
                appId,
                studentProfileId,
                'Assigned academic section has no Primary Adviser configured.',
                sectionId,
                currentPeriodId
            );
        }

        if (!this._isActiveAdviserUser(primaryAdviserId)) {
            return this._routeToManualFallback(
                appGr,
                appId,
                studentProfileId,
                'Section Primary Adviser is inactive or lacks the active InternMatch Adviser role.',
                sectionId,
                currentPeriodId
            );
        }

        // 4. Controlled trusted update: submitted -> under_adviser_review (triggers existing Approval Flow once)
        var session = gs.getSession();
        var nonce = GlideSecureRandomUtil.getSecureRandomString(16);
        var nowTs = this._nowUtc();
        if (session) {
            session.putClientData(
                'im_auto_assign_ctx',
                JSON.stringify({
                    appId: appId,
                    studentProfileId: studentProfileId,
                    sectionId: sectionId,
                    periodId: currentPeriodId,
                    adviserId: primaryAdviserId,
                    actorUserId: String(gs.getUserID() || ''),
                    expectedPrevState: 'submitted',
                    targetState: 'under_adviser_review',
                    nonce: nonce
                })
            );
            session.putClientData('im_assign_logged_app', appId);
        }

        var updated = false;
        try {
            appGr.setValue('adviser', primaryAdviserId);
            appGr.setValue('section', sectionId);
            appGr.setValue('academic_period', currentPeriodId);
            appGr.setValue('assignment_mode', 'automatic');
            appGr.setValue('assignment_exception_reason', '');
            appGr.setValue('assigned_at', nowTs);
            appGr.setValue('state', 'under_adviser_review');
            updated = Boolean(appGr.update());
        } finally {
            if (session) {
                session.putClientData('im_auto_assign_ctx', '');
                session.putClientData('im_assign_logged_app', '');
            }
        }

        if (!updated) {
            return this._routeToManualFallback(
                appGr,
                appId,
                studentProfileId,
                'Controlled automatic assignment transition was rejected; routed to manual fallback.',
                sectionId,
                currentPeriodId
            );
        }

        var logId = this._writeAuditLog({
            application: appId,
            action_type: 'auto_assigned',
            new_adviser: primaryAdviserId,
            section: sectionId,
            academic_period: currentPeriodId,
            acted_at: nowTs,
            reason: 'Automatically routed to official section primary adviser.'
        });

        return {
            ok: true,
            mode: 'automatic',
            adviser: primaryAdviserId,
            section: sectionId,
            academic_period: currentPeriodId,
            logId: logId
        };
    },

    manualAssignAdviser: function (appId, adviserId, reason) {
        if (!this._isAdmin()) {
            return { ok: false, error: 'Access denied: only InternMatch administrators may manually assign an adviser.' };
        }
        if (!appId || !adviserId) {
            return { ok: false, error: 'Application sys_id and Adviser sys_id are required.' };
        }
        if (!this._isActiveAdviserUser(adviserId)) {
            return {
                ok: false,
                error: 'Target adviser must be an active user with the active InternMatch Adviser role.'
            };
        }

        var appGr = new GlideRecord(this.TBL_APP);
        if (!appGr.get(appId)) {
            return { ok: false, error: 'Placement Application not found.' };
        }
        if (String(appGr.getValue('state')) !== 'submitted') {
            return {
                ok: false,
                error: "Manual fallback assignment is only permitted for applications in 'submitted' state (current: " + appGr.getValue('state') + ').'
            };
        }

        var nowTs = this._nowUtc();
        var session = gs.getSession();
        if (session) session.putClientData('im_assign_logged_app', appId);

        var updated = false;
        try {
            appGr.setValue('adviser', adviserId);
            appGr.setValue('assignment_mode', 'manual');
            appGr.setValue('assignment_exception_reason', '');
            appGr.setValue('assigned_at', nowTs);
            appGr.setValue('state', 'under_adviser_review');
            updated = Boolean(appGr.update());
        } finally {
            if (session) session.putClientData('im_assign_logged_app', '');
        }

        if (!updated) {
            return { ok: false, error: 'Failed to manually assign adviser to application.' };
        }

        var logId = this._writeAuditLog({
            application: appId,
            action_type: 'manual_assigned',
            new_adviser: adviserId,
            section: String(appGr.getValue('section') || ''),
            academic_period: String(appGr.getValue('academic_period') || ''),
            acted_at: nowTs,
            reason: String(reason || 'Manual fallback assignment by institutional administrator.').trim()
        });

        return {
            ok: true,
            mode: 'manual',
            adviser: String(adviserId),
            state: 'under_adviser_review',
            logId: logId
        };
    },

    reassignAdviser: function (appId, newAdviserId, reason) {
        if (!this._isAdmin()) {
            return { ok: false, error: 'Access denied: only InternMatch administrators may reassign an adviser.' };
        }
        if (!appId || !newAdviserId) {
            return { ok: false, error: 'Application sys_id and new Adviser sys_id are required.' };
        }
        var cleanReason = String(reason || '').trim();
        if (!cleanReason) {
            return { ok: false, error: 'A mandatory reassignment reason is required.' };
        }
        if (!this._isActiveAdviserUser(newAdviserId)) {
            return {
                ok: false,
                error: 'New adviser must be an active user with the active InternMatch Adviser role.'
            };
        }

        var appGr = new GlideRecord(this.TBL_APP);
        if (!appGr.get(appId)) {
            return { ok: false, error: 'Placement Application not found.' };
        }

        var state = String(appGr.getValue('state') || '');
        var outcome = String(appGr.getValue('placement_outcome') || 'none');
        if (!this.REASSIGNABLE_STATES[state] || this.TERMINAL_OUTCOMES[outcome]) {
            return {
                ok: false,
                error: "Exceptional reassignment is blocked for state '" + state + "' / outcome '" + outcome + "'."
            };
        }

        var prevAdviserId = String(appGr.getValue('adviser') || '');
        if (prevAdviserId === String(newAdviserId)) {
            return { ok: false, error: 'New adviser must differ from the currently assigned adviser.' };
        }

        var nowTs = this._nowUtc();
        var session = gs.getSession();
        if (session) session.putClientData('im_assign_logged_app', appId);

        var updated = false;
        try {
            appGr.setValue('adviser', newAdviserId);
            appGr.setValue('assignment_mode', 'reassigned');
            appGr.setValue('assigned_at', nowTs);
            updated = Boolean(appGr.update());
        } finally {
            if (session) session.putClientData('im_assign_logged_app', '');
        }

        if (!updated) {
            return { ok: false, error: 'Failed to reassign adviser on application.' };
        }

        var logId = this._writeAuditLog({
            application: appId,
            action_type: 'reassigned',
            previous_adviser: prevAdviserId,
            new_adviser: newAdviserId,
            section: String(appGr.getValue('section') || ''),
            academic_period: String(appGr.getValue('academic_period') || ''),
            acted_at: nowTs,
            reason: cleanReason
        });

        // Emit single targeted notification event for the NEW adviser (Approval Flow does not fire because state did not change from submitted)
        var reloaded = new GlideRecord(this.TBL_APP);
        if (reloaded.get(appId)) {
            gs.eventQueue(this.EVT_ADVISER_ASSIGN, reloaded, String(newAdviserId), String(gs.getUserID() || ''));
        }

        return {
            ok: true,
            mode: 'reassigned',
            previousAdviser: prevAdviserId,
            newAdviser: String(newAdviserId),
            state: state,
            logId: logId
        };
    },

    listExceptionQueue: function (page, pageSize) {
        if (!this._isAdmin()) {
            return { ok: false, error: 'Access denied: InternMatch administrator role required.' };
        }
        var p = Math.max(1, parseInt(page, 10) || 1);
        var ps = Math.min(50, Math.max(1, parseInt(pageSize, 10) || 20));
        var offset = (p - 1) * ps;

        var gr = new GlideRecord(this.TBL_APP);
        gr.addQuery('state', 'submitted');
        gr.addQuery('assignment_mode', 'manual_fallback');
        gr.orderByDesc('submitted_at');
        gr.chooseWindow(offset, offset + ps);
        gr.query();

        var items = [];
        while (gr.next()) {
            items.push({
                sys_id: String(gr.getUniqueValue() || ''),
                number: String(gr.getValue('number') || ''),
                student: String(gr.getValue('student') || ''),
                student_name: String(gr.getDisplayValue('student') || ''),
                placement: String(gr.getValue('placement') || ''),
                placement_title: String(gr.getDisplayValue('placement') || ''),
                submitted_at: String(gr.getValue('submitted_at') || ''),
                assignment_mode: String(gr.getValue('assignment_mode') || ''),
                assignment_exception_reason: String(gr.getValue('assignment_exception_reason') || '')
            });
        }

        var ga = new GlideAggregate(this.TBL_APP);
        ga.addQuery('state', 'submitted');
        ga.addQuery('assignment_mode', 'manual_fallback');
        ga.addAggregate('COUNT');
        ga.query();
        var total = ga.next() ? parseInt(ga.getAggregate('COUNT'), 10) || 0 : 0;

        return {
            ok: true,
            data: {
                items: items,
                total: total,
                page: p,
                pageSize: ps,
                totalPages: Math.max(1, Math.ceil(total / ps))
            }
        };
    },

    getAssignmentHistory: function (appId) {
        if (!appId) {
            return { ok: false, error: 'Application sys_id is required.' };
        }
        if (!this._isAdmin()) {
            if (!this._isAdviser()) {
                return { ok: false, error: 'Access denied.' };
            }
            var appGr = new GlideRecord(this.TBL_APP);
            if (!appGr.get(appId) || String(appGr.getValue('adviser')) !== String(gs.getUserID())) {
                return { ok: false, error: 'Access denied: advisers may view assignment history only for assigned applications.' };
            }
        }

        var gr = new GlideRecord(this.TBL_ASSIGN_LOG);
        gr.addQuery('application', appId);
        gr.orderByDesc('acted_at');
        gr.query();

        var items = [];
        while (gr.next()) {
            items.push({
                sys_id: String(gr.getUniqueValue() || ''),
                action_type: String(gr.getValue('action_type') || ''),
                previous_adviser: String(gr.getValue('previous_adviser') || ''),
                previous_adviser_name: String(gr.getDisplayValue('previous_adviser') || ''),
                new_adviser: String(gr.getValue('new_adviser') || ''),
                new_adviser_name: String(gr.getDisplayValue('new_adviser') || ''),
                section: String(gr.getValue('section') || ''),
                academic_period: String(gr.getValue('academic_period') || ''),
                acted_by: String(gr.getValue('acted_by') || ''),
                acted_by_name: String(gr.getDisplayValue('acted_by') || ''),
                acted_at: String(gr.getValue('acted_at') || ''),
                reason: String(gr.getValue('reason') || '')
            });
        }
        return { ok: true, data: items };
    },

    type: 'InternMatchAssignmentService'
};
