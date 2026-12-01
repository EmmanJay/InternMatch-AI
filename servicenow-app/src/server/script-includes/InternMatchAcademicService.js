var InternMatchAcademicService = Class.create();
InternMatchAcademicService.prototype = {
    initialize: function () {
        this.TBL_PERIOD = 'x_2320703_internma_academic_period';
        this.TBL_SECTION = 'x_2320703_internma_section';
        this.TBL_ENROLLMENT = 'x_2320703_internma_enrollment';
        this.TBL_PROFILE = 'x_2320703_internma_profile';
        this.ROLE_ADMIN = 'x_2320703_internma.admin';
        this.ROLE_ADVISER = 'x_2320703_internma.adviser';
        this.ROLE_STUDENT = 'x_2320703_internma.student';
    },

    _isAdmin: function () {
        return gs.hasRole(this.ROLE_ADMIN) || gs.hasRole('admin');
    },

    _isAdviser: function () {
        return gs.hasRole(this.ROLE_ADVISER);
    },

    _isStudent: function () {
        return gs.hasRole(this.ROLE_STUDENT);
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

    _serializePeriod: function (gr) {
        return {
            sys_id: String(gr.getUniqueValue() || ''),
            name: String(gr.getValue('name') || ''),
            academic_year: String(gr.getValue('academic_year') || ''),
            semester: String(gr.getValue('semester') || ''),
            semester_label: String(gr.getDisplayValue('semester') || ''),
            period_key: String(gr.getValue('period_key') || ''),
            start_date: String(gr.getValue('start_date') || ''),
            end_date: String(gr.getValue('end_date') || ''),
            status: String(gr.getValue('status') || ''),
            status_label: String(gr.getDisplayValue('status') || ''),
            is_current: String(gr.getValue('is_current')) === '1'
        };
    },

    _serializeSection: function (gr) {
        return {
            sys_id: String(gr.getUniqueValue() || ''),
            name: String(gr.getValue('name') || ''),
            academic_period: String(gr.getValue('academic_period') || ''),
            academic_period_name: String(gr.getDisplayValue('academic_period') || ''),
            program: String(gr.getValue('program') || ''),
            year_level: parseInt(String(gr.getValue('year_level') || '0'), 10) || 0,
            primary_adviser: String(gr.getValue('primary_adviser') || ''),
            primary_adviser_name: String(gr.getDisplayValue('primary_adviser') || ''),
            active: String(gr.getValue('active')) === '1',
            section_key: String(gr.getValue('section_key') || '')
        };
    },

    listPeriods: function (filters) {
        if (!this._isAdmin() && !this._isAdviser() && !this._isStudent()) {
            return { ok: false, error: 'Access denied: InternMatch role required.' };
        }
        filters = filters || {};
        var page = Math.max(1, parseInt(filters.page, 10) || 1);
        var pageSize = Math.min(50, Math.max(1, parseInt(filters.pageSize, 10) || 20));
        var offset = (page - 1) * pageSize;

        var gr = new GlideRecord(this.TBL_PERIOD);
        if (!this._isAdmin()) {
            gr.addQuery('status', 'IN', 'active,closed');
        } else if (filters.status) {
            gr.addQuery('status', String(filters.status));
        }
        if (filters.academic_year) {
            gr.addQuery('academic_year', String(filters.academic_year));
        }
        gr.orderByDesc('start_date');
        gr.chooseWindow(offset, offset + pageSize);
        gr.query();

        var items = [];
        while (gr.next()) {
            items.push(this._serializePeriod(gr));
        }

        var ga = new GlideAggregate(this.TBL_PERIOD);
        if (!this._isAdmin()) {
            ga.addQuery('status', 'IN', 'active,closed');
        } else if (filters.status) {
            ga.addQuery('status', String(filters.status));
        }
        if (filters.academic_year) {
            ga.addQuery('academic_year', String(filters.academic_year));
        }
        ga.addAggregate('COUNT');
        ga.query();
        var total = ga.next() ? parseInt(ga.getAggregate('COUNT'), 10) || 0 : 0;

        return {
            ok: true,
            data: {
                items: items,
                total: total,
                page: page,
                pageSize: pageSize,
                totalPages: Math.max(1, Math.ceil(total / pageSize))
            }
        };
    },

    getCurrentPeriod: function () {
        var gr = new GlideRecord(this.TBL_PERIOD);
        gr.addQuery('status', 'active');
        gr.addQuery('is_current', true);
        gr.setLimit(2);
        gr.query();

        var found = [];
        while (gr.next()) {
            found.push(this._serializePeriod(gr));
        }
        if (found.length === 0) {
            return { ok: true, data: null, ambiguous: false };
        }
        if (found.length > 1) {
            return {
                ok: false,
                ambiguous: true,
                error: 'Multiple active academic periods are marked as current; manual administrative resolution required.'
            };
        }
        return { ok: true, data: found[0], ambiguous: false };
    },

    createPeriod: function (dto) {
        if (!this._isAdmin()) {
            return { ok: false, error: 'Access denied: InternMatch administrator role required.' };
        }
        dto = dto || {};
        var gr = new GlideRecord(this.TBL_PERIOD);
        gr.initialize();
        if (dto.name) gr.setValue('name', String(dto.name).trim());
        gr.setValue('academic_year', String(dto.academic_year || '').trim());
        gr.setValue('semester', String(dto.semester || '').trim());
        gr.setValue('start_date', String(dto.start_date || '').trim());
        gr.setValue('end_date', String(dto.end_date || '').trim());
        gr.setValue('status', String(dto.status || 'draft').trim());
        gr.setValue('is_current', dto.is_current === true || dto.is_current === 'true' || dto.is_current === '1');

        var sysId = gr.insert();
        if (!sysId) {
            return { ok: false, error: 'Failed to create Academic Period. Check academic year format, dates, status, and uniqueness.' };
        }
        var created = new GlideRecord(this.TBL_PERIOD);
        created.get(sysId);
        return { ok: true, data: this._serializePeriod(created) };
    },

    updatePeriod: function (periodId, dto) {
        if (!this._isAdmin()) {
            return { ok: false, error: 'Access denied: InternMatch administrator role required.' };
        }
        if (!periodId) {
            return { ok: false, error: 'Academic Period sys_id is required.' };
        }
        dto = dto || {};
        var gr = new GlideRecord(this.TBL_PERIOD);
        if (!gr.get(periodId)) {
            return { ok: false, error: 'Academic Period not found.' };
        }
        if (dto.name !== undefined) gr.setValue('name', String(dto.name).trim());
        if (dto.start_date !== undefined) gr.setValue('start_date', String(dto.start_date).trim());
        if (dto.end_date !== undefined) gr.setValue('end_date', String(dto.end_date).trim());

        var updated = gr.update();
        if (!updated) {
            return { ok: false, error: 'Failed to update Academic Period. Period may be closed or inputs invalid.' };
        }
        var reloaded = new GlideRecord(this.TBL_PERIOD);
        reloaded.get(periodId);
        return { ok: true, data: this._serializePeriod(reloaded) };
    },

    setPeriodStatus: function (periodId, status, isCurrent) {
        if (!this._isAdmin()) {
            return { ok: false, error: 'Access denied: InternMatch administrator role required.' };
        }
        if (!periodId || !status) {
            return { ok: false, error: 'Academic Period sys_id and target status are required.' };
        }
        var targetGr = new GlideRecord(this.TBL_PERIOD);
        if (!targetGr.get(periodId)) {
            return { ok: false, error: 'Academic Period not found.' };
        }

        var wantCurrent = (isCurrent === true || isCurrent === 'true' || isCurrent === '1');
        if (wantCurrent && String(status) !== 'active') {
            return { ok: false, error: 'Only an Active Academic Period may be marked as Current.' };
        }

        // Compensating switch if another period is currently marked is_current = true
        var priorCurrentId = '';
        if (wantCurrent) {
            var priorGr = new GlideRecord(this.TBL_PERIOD);
            priorGr.addQuery('is_current', true);
            priorGr.addQuery('sys_id', '!=', periodId);
            priorGr.setLimit(1);
            priorGr.query();
            if (priorGr.next()) {
                priorCurrentId = String(priorGr.getUniqueValue());
                priorGr.setValue('is_current', false);
                if (!priorGr.update()) {
                    return {
                        ok: false,
                        error: 'Failed to clear previous current Academic Period (' + priorCurrentId + ') before switching.'
                    };
                }
            }
        }

        targetGr.setValue('status', String(status));
        targetGr.setValue('is_current', String(status) === 'closed' ? false : wantCurrent);
        var okUpdate = targetGr.update();
        if (!okUpdate) {
            // Compensating recovery: restore prior current period if we cleared it
            var recoveryNote = '';
            if (priorCurrentId) {
                var restoreGr = new GlideRecord(this.TBL_PERIOD);
                if (restoreGr.get(priorCurrentId)) {
                    restoreGr.setValue('is_current', true);
                    if (restoreGr.update()) {
                        recoveryNote = ' Previous current period (' + priorCurrentId + ') was restored.';
                    } else {
                        recoveryNote = ' WARNING: Compensating restore of previous current period (' + priorCurrentId + ') also failed; manual admin review required.';
                    }
                }
            }
            return {
                ok: false,
                error: 'Failed to update Academic Period status.' + recoveryNote
            };
        }

        var reloaded = new GlideRecord(this.TBL_PERIOD);
        reloaded.get(periodId);
        return { ok: true, data: this._serializePeriod(reloaded) };
    },

    listSections: function (periodId, filters) {
        if (!this._isAdmin() && !this._isAdviser() && !this._isStudent()) {
            return { ok: false, error: 'Access denied: InternMatch role required.' };
        }
        filters = filters || {};
        var page = Math.max(1, parseInt(filters.page, 10) || 1);
        var pageSize = Math.min(50, Math.max(1, parseInt(filters.pageSize, 10) || 20));
        var offset = (page - 1) * pageSize;

        var gr = new GlideRecord(this.TBL_SECTION);
        if (periodId) {
            gr.addQuery('academic_period', String(periodId));
        }
        if (filters.active !== undefined && filters.active !== '') {
            gr.addQuery('active', filters.active === true || filters.active === 'true' || filters.active === '1');
        }
        if (filters.search) {
            gr.addQuery('name', 'CONTAINS', String(filters.search).trim());
        }

        // Strict server-side role scoping
        if (!this._isAdmin()) {
            if (this._isAdviser()) {
                gr.addQuery('primary_adviser', gs.getUserID());
            } else if (this._isStudent()) {
                var profGr = new GlideRecord(this.TBL_PROFILE);
                profGr.addQuery('user', gs.getUserID());
                profGr.setLimit(1);
                profGr.query();
                if (!profGr.next()) {
                    return { ok: true, data: { items: [], total: 0, page: page, pageSize: pageSize, totalPages: 1 } };
                }
                var secIds = [];
                var enrGr = new GlideRecord(this.TBL_ENROLLMENT);
                enrGr.addQuery('student', profGr.getUniqueValue());
                enrGr.query();
                while (enrGr.next()) {
                    secIds.push(String(enrGr.getValue('section')));
                }
                if (secIds.length === 0) {
                    return { ok: true, data: { items: [], total: 0, page: page, pageSize: pageSize, totalPages: 1 } };
                }
                gr.addQuery('sys_id', 'IN', secIds.join(','));
            }
        }

        var encodedQuery = gr.getEncodedQuery();
        gr.orderBy('name');
        gr.chooseWindow(offset, offset + pageSize);
        gr.query();

        var items = [];
        while (gr.next()) {
            items.push(this._serializeSection(gr));
        }

        var ga = new GlideAggregate(this.TBL_SECTION);
        if (encodedQuery) ga.addEncodedQuery(encodedQuery);
        ga.addAggregate('COUNT');
        ga.query();
        var total = ga.next() ? parseInt(ga.getAggregate('COUNT'), 10) || 0 : 0;

        return {
            ok: true,
            data: {
                items: items,
                total: total,
                page: page,
                pageSize: pageSize,
                totalPages: Math.max(1, Math.ceil(total / pageSize))
            }
        };
    },

    createSection: function (dto) {
        if (!this._isAdmin()) {
            return { ok: false, error: 'Access denied: InternMatch administrator role required.' };
        }
        dto = dto || {};
        var gr = new GlideRecord(this.TBL_SECTION);
        gr.initialize();
        gr.setValue('name', String(dto.name || '').trim());
        gr.setValue('academic_period', String(dto.academic_period || '').trim());
        gr.setValue('program', String(dto.program || '').trim());
        gr.setValue('year_level', parseInt(dto.year_level, 10) || 0);
        if (dto.primary_adviser) {
            gr.setValue('primary_adviser', String(dto.primary_adviser).trim());
        }
        gr.setValue('active', dto.active === undefined ? true : (dto.active === true || dto.active === 'true' || dto.active === '1'));

        var sysId = gr.insert();
        if (!sysId) {
            return { ok: false, error: 'Failed to create Academic Section. Check period status, uniqueness, year level, and primary adviser.' };
        }
        var created = new GlideRecord(this.TBL_SECTION);
        created.get(sysId);
        return { ok: true, data: this._serializeSection(created) };
    },

    updateSection: function (sectionId, dto) {
        if (!this._isAdmin()) {
            return { ok: false, error: 'Access denied: InternMatch administrator role required.' };
        }
        if (!sectionId) {
            return { ok: false, error: 'Academic Section sys_id is required.' };
        }
        dto = dto || {};
        var gr = new GlideRecord(this.TBL_SECTION);
        if (!gr.get(sectionId)) {
            return { ok: false, error: 'Academic Section not found.' };
        }
        if (dto.name !== undefined) gr.setValue('name', String(dto.name).trim());
        if (dto.program !== undefined) gr.setValue('program', String(dto.program).trim());
        if (dto.year_level !== undefined) gr.setValue('year_level', parseInt(dto.year_level, 10) || 0);
        if (dto.active !== undefined) gr.setValue('active', dto.active === true || dto.active === 'true' || dto.active === '1');
        if (dto.primary_adviser !== undefined) gr.setValue('primary_adviser', String(dto.primary_adviser || '').trim());

        if (!gr.update()) {
            return { ok: false, error: 'Failed to update Academic Section.' };
        }
        var reloaded = new GlideRecord(this.TBL_SECTION);
        reloaded.get(sectionId);
        return { ok: true, data: this._serializeSection(reloaded) };
    },

    assignPrimaryAdviser: function (sectionId, adviserUserId) {
        if (!this._isAdmin()) {
            return { ok: false, error: 'Access denied: InternMatch administrator role required.' };
        }
        if (!sectionId) {
            return { ok: false, error: 'Academic Section sys_id is required.' };
        }
        if (adviserUserId && !this._isActiveAdviserUser(adviserUserId)) {
            return {
                ok: false,
                error: 'Primary Adviser must be an active user with the active InternMatch Adviser role.'
            };
        }
        var gr = new GlideRecord(this.TBL_SECTION);
        if (!gr.get(sectionId)) {
            return { ok: false, error: 'Academic Section not found.' };
        }
        // NOTE: Changing section primary_adviser NEVER rewrites existing application assignments.
        gr.setValue('primary_adviser', String(adviserUserId || '').trim());
        if (!gr.update()) {
            return { ok: false, error: 'Failed to assign Primary Adviser to section.' };
        }
        var reloaded = new GlideRecord(this.TBL_SECTION);
        reloaded.get(sectionId);
        return { ok: true, data: this._serializeSection(reloaded) };
    },

    type: 'InternMatchAcademicService'
};
