var InternMatchEnrollmentService = Class.create();
InternMatchEnrollmentService.prototype = {
    initialize: function () {
        this.TBL_ENROLLMENT = 'x_2320703_internma_enrollment';
        this.TBL_SECTION = 'x_2320703_internma_section';
        this.TBL_PERIOD = 'x_2320703_internma_academic_period';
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

    _serializeEnrollment: function (gr) {
        return {
            sys_id: String(gr.getUniqueValue() || ''),
            student: String(gr.getValue('student') || ''),
            student_name: String(gr.getDisplayValue('student') || ''),
            section: String(gr.getValue('section') || ''),
            section_name: String(gr.getDisplayValue('section') || ''),
            academic_period: String(gr.getValue('academic_period') || ''),
            academic_period_name: String(gr.getDisplayValue('academic_period') || ''),
            status: String(gr.getValue('status') || ''),
            status_label: String(gr.getDisplayValue('status') || ''),
            enrolled_at: String(gr.getValue('enrolled_at') || ''),
            enrolled_by: String(gr.getValue('enrolled_by') || ''),
            status_reason: String(gr.getValue('status_reason') || '')
        };
    },

    _syncProfileFromSection: function (profileId, sectionId) {
        var secGr = new GlideRecord(this.TBL_SECTION);
        if (!secGr.get(sectionId)) {
            return { ok: false, error: 'Section not found for profile synchronization.' };
        }
        var profGr = new GlideRecord(this.TBL_PROFILE);
        if (!profGr.get(profileId)) {
            return { ok: false, error: 'Student Profile not found for synchronization.' };
        }
        var officialProgram = String(secGr.getValue('program') || '').trim();
        var officialYear = parseInt(String(secGr.getValue('year_level') || '0'), 10) || 0;
        if (!officialProgram || officialYear < 1 || officialYear > 6) {
            return { ok: false, error: 'Section has invalid program or year level for profile sync.' };
        }
        profGr.setValue('program', officialProgram);
        profGr.setValue('year_level', officialYear);
        if (String(profGr.getValue('latest_match_batch_id') || '')) {
            profGr.setValue('latest_match_status', 'stale');
        }
        profGr.setValue('semantic_cache_json', '');
        if (!profGr.update()) {
            return { ok: false, error: 'Failed to synchronize official program and year_level to Student Profile.' };
        }
        return { ok: true, program: officialProgram, year_level: officialYear };
    },

    listEnrollments: function (filters) {
        if (!this._isAdmin() && !this._isAdviser() && !this._isStudent()) {
            return { ok: false, error: 'Access denied: InternMatch role required.' };
        }
        filters = filters || {};
        var page = Math.max(1, parseInt(filters.page, 10) || 1);
        var pageSize = Math.min(50, Math.max(1, parseInt(filters.pageSize, 10) || 20));
        var offset = (page - 1) * pageSize;

        var gr = new GlideRecord(this.TBL_ENROLLMENT);
        if (filters.academic_period) gr.addQuery('academic_period', String(filters.academic_period));
        if (filters.section) gr.addQuery('section', String(filters.section));
        if (filters.status) gr.addQuery('status', String(filters.status));
        if (filters.student && this._isAdmin()) gr.addQuery('student', String(filters.student));

        if (!this._isAdmin()) {
            if (this._isAdviser()) {
                gr.addQuery('section.primary_adviser', gs.getUserID());
            } else if (this._isStudent()) {
                var profGr = new GlideRecord(this.TBL_PROFILE);
                profGr.addQuery('user', gs.getUserID());
                profGr.setLimit(1);
                profGr.query();
                if (!profGr.next()) {
                    return { ok: true, data: { items: [], total: 0, page: page, pageSize: pageSize, totalPages: 1 } };
                }
                gr.addQuery('student', profGr.getUniqueValue());
            }
        }

        var encodedQuery = gr.getEncodedQuery();
        gr.orderByDesc('enrolled_at');
        gr.chooseWindow(offset, offset + pageSize);
        gr.query();

        var items = [];
        while (gr.next()) {
            items.push(this._serializeEnrollment(gr));
        }

        var ga = new GlideAggregate(this.TBL_ENROLLMENT);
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

    getActiveEnrollmentForStudent: function (profileId, periodId) {
        if (!profileId) {
            return { ok: false, error: 'Student Profile sys_id is required.' };
        }
        // Authorize non-admin callers
        if (!this._isAdmin()) {
            var profGr = new GlideRecord(this.TBL_PROFILE);
            if (!profGr.get(profileId)) {
                return { ok: false, error: 'Student Profile not found.' };
            }
            var isOwner = String(profGr.getValue('user')) === String(gs.getUserID());
            if (!isOwner && !this._isAdviser()) {
                return { ok: false, error: 'Access denied.' };
            }
        }

        var gr = new GlideRecord(this.TBL_ENROLLMENT);
        gr.addQuery('student', profileId);
        gr.addQuery('status', 'active');
        if (periodId) {
            gr.addQuery('academic_period', periodId);
        } else {
            gr.addQuery('academic_period.status', 'active');
            gr.addQuery('academic_period.is_current', true);
        }
        if (!this._isAdmin() && this._isAdviser()) {
            gr.addQuery('section.primary_adviser', gs.getUserID());
        }
        gr.setLimit(2);
        gr.query();

        var found = [];
        while (gr.next()) {
            found.push(this._serializeEnrollment(gr));
        }
        if (found.length === 0) {
            return { ok: true, data: null };
        }
        if (found.length > 1) {
            return { ok: false, error: 'Multiple active enrollments found; manual administrative resolution required.' };
        }
        return { ok: true, data: found[0] };
    },

    enrollStudent: function (profileId, sectionId) {
        if (!this._isAdmin()) {
            return { ok: false, error: 'Access denied: only InternMatch administrators may enroll students.' };
        }
        if (!profileId || !sectionId) {
            return { ok: false, error: 'Both Student Profile and Academic Section are required.' };
        }

        var secGr = new GlideRecord(this.TBL_SECTION);
        if (!secGr.get(sectionId)) {
            return { ok: false, error: 'Academic Section not found.' };
        }
        if (String(secGr.getValue('active')) !== '1') {
            return { ok: false, error: 'Cannot enroll student into an inactive Academic Section.' };
        }
        var periodId = String(secGr.getValue('academic_period') || '');
        var periodGr = new GlideRecord(this.TBL_PERIOD);
        if (!periodGr.get(periodId) || String(periodGr.getValue('status')) !== 'active') {
            return { ok: false, error: 'Cannot enroll student into a Draft or Closed Academic Period.' };
        }

        var enrGr = new GlideRecord(this.TBL_ENROLLMENT);
        enrGr.initialize();
        enrGr.setValue('student', profileId);
        enrGr.setValue('section', sectionId);
        enrGr.setValue('academic_period', periodId);
        enrGr.setValue('status', 'active');

        var sysId = enrGr.insert();
        if (!sysId) {
            return {
                ok: false,
                error: 'Failed to create official enrollment. Student may already have an active enrollment in this period.'
            };
        }

        // Decision 2: Sync official program and year_level from section to student profile
        var syncRes = this._syncProfileFromSection(profileId, sectionId);
        var created = new GlideRecord(this.TBL_ENROLLMENT);
        created.get(sysId);

        if (!syncRes.ok) {
            return {
                ok: true,
                warning: 'Enrollment created (' + sysId + '), but profile synchronization failed: ' + syncRes.error,
                profileSynced: false,
                data: this._serializeEnrollment(created)
            };
        }

        return {
            ok: true,
            profileSynced: true,
            syncedProgram: syncRes.program,
            syncedYearLevel: syncRes.year_level,
            data: this._serializeEnrollment(created)
        };
    },

    transferStudent: function (enrollmentId, newSectionId, reason) {
        if (!this._isAdmin()) {
            return { ok: false, error: 'Access denied: only InternMatch administrators may transfer enrollments.' };
        }
        if (!enrollmentId || !newSectionId) {
            return { ok: false, error: 'Current enrollment sys_id and destination section sys_id are required.' };
        }
        var cleanReason = String(reason || '').trim();
        if (!cleanReason) {
            return { ok: false, error: 'A transfer reason is required.' };
        }

        // 1. Pre-validate current enrollment BEFORE any mutation
        var oldGr = new GlideRecord(this.TBL_ENROLLMENT);
        if (!oldGr.get(enrollmentId)) {
            return { ok: false, error: 'Source enrollment not found.' };
        }
        if (String(oldGr.getValue('status')) !== 'active') {
            return { ok: false, error: 'Only an active enrollment may be transferred.' };
        }
        var studentProfileId = String(oldGr.getValue('student') || '');
        var oldSectionId = String(oldGr.getValue('section') || '');
        var oldPeriodId = String(oldGr.getValue('academic_period') || '');
        if (oldSectionId === String(newSectionId)) {
            return { ok: false, error: 'Destination section must differ from the current section.' };
        }

        // 2. Pre-validate destination section and its academic period BEFORE any mutation
        var newSecGr = new GlideRecord(this.TBL_SECTION);
        if (!newSecGr.get(newSectionId)) {
            return { ok: false, error: 'Destination Academic Section not found.' };
        }
        if (String(newSecGr.getValue('active')) !== '1') {
            return { ok: false, error: 'Destination Academic Section is inactive.' };
        }
        var targetPeriodId = String(newSecGr.getValue('academic_period') || '');
        var targetPeriodGr = new GlideRecord(this.TBL_PERIOD);
        if (!targetPeriodGr.get(targetPeriodId) || String(targetPeriodGr.getValue('status')) !== 'active') {
            return { ok: false, error: 'Destination section does not belong to an Active Academic Period.' };
        }
        if (targetPeriodId !== oldPeriodId) {
            // Check no existing active enrollment in target period
            var dupTarget = new GlideRecord(this.TBL_ENROLLMENT);
            dupTarget.addQuery('student', studentProfileId);
            dupTarget.addQuery('academic_period', targetPeriodId);
            dupTarget.addQuery('status', 'active');
            dupTarget.setLimit(1);
            dupTarget.query();
            if (dupTarget.hasNext()) {
                return { ok: false, error: 'Student already has an active enrollment in the destination academic period.' };
            }
        }

        // 3. Mark old enrollment as transferred (releasing active_enrollment_key)
        var prevStatusReason = String(oldGr.getValue('status_reason') || '');
        oldGr.setValue('status', 'transferred');
        oldGr.setValue('status_reason', cleanReason);
        if (!oldGr.update()) {
            return { ok: false, error: 'Failed to mark previous enrollment as transferred; transfer aborted.' };
        }

        // 4. Insert new active enrollment
        var newGr = new GlideRecord(this.TBL_ENROLLMENT);
        newGr.initialize();
        newGr.setValue('student', studentProfileId);
        newGr.setValue('section', newSectionId);
        newGr.setValue('academic_period', targetPeriodId);
        newGr.setValue('status', 'active');
        newGr.setValue('status_reason', 'Transferred from section ' + oldSectionId + ': ' + cleanReason);
        var newEnrId = newGr.insert();

        if (!newEnrId) {
            // Compensating recovery: restore old enrollment to active
            var restoreGr = new GlideRecord(this.TBL_ENROLLMENT);
            var restored = false;
            if (restoreGr.get(enrollmentId)) {
                restoreGr.setValue('status', 'active');
                restoreGr.setValue('status_reason', prevStatusReason);
                restored = Boolean(restoreGr.update());
            }
            return {
                ok: false,
                compensated: restored,
                error: restored
                    ? 'Failed to create destination enrollment; previous active enrollment was restored.'
                    : 'CRITICAL: Failed to create destination enrollment AND compensating restoration of prior enrollment (' + enrollmentId + ') failed. Manual administrative recovery required.'
            };
        }

        // 5. Sync official program and year_level from new section (existing applications remain untouched)
        var syncRes = this._syncProfileFromSection(studentProfileId, newSectionId);
        var created = new GlideRecord(this.TBL_ENROLLMENT);
        created.get(newEnrId);

        if (!syncRes.ok) {
            return {
                ok: true,
                profileSynced: false,
                warning: 'Transfer completed (' + newEnrId + '), but profile synchronization failed: ' + syncRes.error,
                previousEnrollmentId: enrollmentId,
                data: this._serializeEnrollment(created)
            };
        }

        return {
            ok: true,
            profileSynced: true,
            syncedProgram: syncRes.program,
            syncedYearLevel: syncRes.year_level,
            previousEnrollmentId: enrollmentId,
            data: this._serializeEnrollment(created)
        };
    },

    deactivateEnrollment: function (enrollmentId, targetStatus, reason) {
        if (!this._isAdmin()) {
            return { ok: false, error: 'Access denied: only InternMatch administrators may deactivate enrollments.' };
        }
        if (!enrollmentId) {
            return { ok: false, error: 'Enrollment sys_id is required.' };
        }
        var status = String(targetStatus || 'dropped').trim();
        if (status !== 'dropped' && status !== 'completed') {
            return { ok: false, error: "Target deactivation status must be 'dropped' or 'completed'." };
        }
        var gr = new GlideRecord(this.TBL_ENROLLMENT);
        if (!gr.get(enrollmentId)) {
            return { ok: false, error: 'Enrollment not found.' };
        }
        if (String(gr.getValue('status')) !== 'active') {
            return { ok: false, error: 'Enrollment is already inactive (' + gr.getValue('status') + ').' };
        }
        gr.setValue('status', status);
        gr.setValue('status_reason', String(reason || '').trim());
        if (!gr.update()) {
            return { ok: false, error: 'Failed to deactivate enrollment.' };
        }
        var reloaded = new GlideRecord(this.TBL_ENROLLMENT);
        reloaded.get(enrollmentId);
        return { ok: true, data: this._serializeEnrollment(reloaded) };
    },

    type: 'InternMatchEnrollmentService'
};
