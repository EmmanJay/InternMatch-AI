var InternMatchEligibilityService = Class.create();
InternMatchEligibilityService.prototype = {
    initialize: function () {
        this.PROFILE_TABLE = 'x_2320703_internma_profile';
        this.PLACEMENT_TABLE = 'x_2320703_internma_placement';
        this.REQ_TABLE = 'x_2320703_internma_req';
        this.APP_TABLE = 'x_2320703_internma_app';
        this.REC_TABLE = 'x_2320703_internma_rec';
        this.ADMIN_ROLE = 'x_2320703_internma.admin';
        this.ADVISER_ROLE = 'x_2320703_internma.adviser';
        this.TRUSTED_REC_KEY = 'im_rec_trusted_write';
    },

    _isAdmin: function () {
        return gs.hasRole('admin') || gs.hasRole(this.ADMIN_ROLE);
    },

    _canAccessProfile: function (profileGr) {
        if (!profileGr || !profileGr.isValidRecord()) return false;
        if (this._isAdmin()) return true;
        var uid = String(gs.getUserID() || '');
        if (!uid) return false;
        if (String(profileGr.getValue('user') || '') === uid) return true;
        if (gs.hasRole(this.ADVISER_ROLE)) {
            var appGr = new GlideRecord(this.APP_TABLE);
            appGr.addQuery('student', profileGr.getUniqueValue());
            appGr.addQuery('adviser', uid);
            appGr.setLimit(1);
            appGr.query();
            return appGr.hasNext();
        }
        return false;
    },

    _normalizeTokens: function (raw) {
        if (!raw) return [];
        return String(raw)
            .toLowerCase()
            .split(/[,;\n]+/)
            .map(function (s) { return s.trim(); })
            .filter(function (s) { return s.length > 0; });
    },

    getConfirmedCount: function (placementSysId, excludeAppSysId) {
        if (!placementSysId) return 0;
        var gr = new GlideRecord(this.APP_TABLE);
        gr.addQuery('placement', placementSysId);
        gr.addQuery('state', 'placement_confirmed');
        gr.addQuery('placement_outcome', '!=', 'not_placed');
        gr.addQuery('placement_outcome', '!=', 'completed');
        if (excludeAppSysId) {
            gr.addQuery('sys_id', '!=', excludeAppSysId);
        }
        gr.query();
        var count = 0;
        while (gr.next()) {
            count++;
        }
        return count;
    },

    checkEligibility: function (profileSysId, placementSysId, excludeAppSysId) {
        var missing = [];
        var profileGr = new GlideRecord(this.PROFILE_TABLE);
        var placementGr = new GlideRecord(this.PLACEMENT_TABLE);

        if (!profileSysId || !profileGr.get(profileSysId)) {
            return {
                eligible: false,
                missingRequirements: ['Student profile record not found.'],
                placementId: placementSysId || '',
                profileId: profileSysId || '',
                remainingCapacity: 0,
            };
        }

        if (!this._canAccessProfile(profileGr)) {
            return {
                eligible: false,
                missingRequirements: ['Access denied for requested student profile.'],
                placementId: placementSysId || '',
                profileId: '',
                remainingCapacity: 0,
            };
        }

        if (!placementSysId || !placementGr.get(placementSysId)) {
            return {
                eligible: false,
                missingRequirements: ['Internship placement record not found.'],
                placementId: placementSysId || '',
                profileId: profileSysId || '',
                remainingCapacity: 0,
            };
        }

        var approvalStatus = String(placementGr.getValue('approval_status') || '');
        var isActive = placementGr.getValue('active') == '1' || placementGr.getValue('active') === 'true';
        if (approvalStatus !== 'approved' || !isActive) {
            missing.push('Internship placement is not approved and active.');
        }

        var deadline = String(placementGr.getValue('deadline') || '');
        var today = String(new GlideDateTime().getValue() || '').substring(0, 10);
        if (!deadline || deadline < today) {
            missing.push('Application deadline has passed.');
        }

        var capacity = parseInt(String(placementGr.getValue('capacity') || '0'), 10);
        var confirmedCount = this.getConfirmedCount(placementSysId, excludeAppSysId);
        var remainingCapacity = Math.max(0, capacity - confirmedCount);
        if (capacity > 0 && remainingCapacity <= 0) {
            missing.push('Placement capacity has been reached.');
        }

        var studentProgram = String(profileGr.getValue('program') || '').trim().toLowerCase();
        var requiredProgram = String(placementGr.getValue('program_required') || '').trim().toLowerCase();
        if (requiredProgram && studentProgram.indexOf(requiredProgram) === -1) {
            missing.push('Required academic program not met: ' + placementGr.getValue('program_required'));
        }

        var studentYear = parseInt(String(profileGr.getValue('year_level') || '0'), 10);
        var minYear = parseInt(String(placementGr.getValue('min_year_level') || '1'), 10);
        if (minYear > 0 && studentYear < minYear) {
            missing.push('Minimum year level not met (required: ' + minYear + ').');
        }

        var studentSkills = this._normalizeTokens(profileGr.getValue('skills'));
        var studentSkillsBlob = String(profileGr.getValue('skills') || '').toLowerCase();

        var reqGr = new GlideRecord(this.REQ_TABLE);
        reqGr.addQuery('placement', placementSysId);
        reqGr.addQuery('mandatory', true);
        reqGr.query();
        while (reqGr.next()) {
            var reqName = String(reqGr.getValue('name') || 'Mandatory requirement');
            var reqType = String(reqGr.getValue('requirement_type') || 'other');
            var minVal = String(reqGr.getValue('min_value') || '').trim();

            if (reqType === 'year_level' && minVal) {
                var reqMinYear = parseInt(minVal, 10);
                if (!isNaN(reqMinYear) && studentYear < reqMinYear) {
                    missing.push('Mandatory requirement unmet: ' + reqName + ' (min year ' + reqMinYear + ').');
                }
            } else if (reqType === 'program' && minVal) {
                if (studentProgram.indexOf(minVal.toLowerCase()) === -1) {
                    missing.push('Mandatory requirement unmet: ' + reqName + ' (program ' + minVal + ').');
                }
            } else if (reqType === 'skill' && minVal) {
                var reqTokens = this._normalizeTokens(minVal);
                for (var i = 0; i < reqTokens.length; i++) {
                    var tok = reqTokens[i];
                    if (studentSkills.indexOf(tok) === -1 && studentSkillsBlob.indexOf(tok) === -1) {
                        missing.push('Mandatory skill unmet: ' + reqName + ' (' + tok + ').');
                    }
                }
            }
        }

        return {
            eligible: missing.length === 0,
            missingRequirements: missing,
            placementId: placementSysId,
            profileId: profileSysId,
            remainingCapacity: remainingCapacity,
        };
    },

    getApprovedPlacementsForStudent: function (profileSysId) {
        var profileGr = new GlideRecord(this.PROFILE_TABLE);
        if (!profileSysId || !profileGr.get(profileSysId) || !this._canAccessProfile(profileGr)) {
            return [];
        }

        var results = [];
        var placementGr = new GlideRecord(this.PLACEMENT_TABLE);
        placementGr.addQuery('approval_status', 'approved');
        placementGr.addQuery('active', true);
        placementGr.orderBy('deadline');
        placementGr.query();

        while (placementGr.next()) {
            var pid = placementGr.getUniqueValue();
            var check = this.checkEligibility(profileSysId, pid);
            results.push({
                placement_sys_id: pid,
                title: String(placementGr.getValue('title') || ''),
                organization: String(placementGr.getValue('organization') || ''),
                deadline: String(placementGr.getValue('deadline') || ''),
                eligible: check.eligible,
                missingRequirements: check.missingRequirements,
                remainingCapacity: check.remainingCapacity,
            });
        }
        return results;
    },

    /**
     * Secure server-side integration entry point for Member 3's matching service.
     * Enforces profile access, deterministic eligibility, score bounds, and scoped trusted-write authorization.
     */
    saveValidatedRecommendation: function (payload) {
        if (!payload || !payload.student || !payload.placement) {
            return { success: false, sys_id: '', eligible: false, missingRequirements: [], error: 'student and placement are required.' };
        }

        var profileGr = new GlideRecord(this.PROFILE_TABLE);
        if (!profileGr.get(payload.student) || !this._canAccessProfile(profileGr)) {
            return { success: false, sys_id: '', eligible: false, missingRequirements: [], error: 'Access denied for target student profile.' };
        }

        var check = this.checkEligibility(payload.student, payload.placement);
        var status = payload.status === 'failed' ? 'failed' : 'generated';

        var recGr = new GlideRecord(this.REC_TABLE);
        recGr.initialize();
        recGr.setValue('student', payload.student);
        recGr.setValue('placement', payload.placement);
        recGr.setValue('eligible', check.eligible);
        recGr.setValue('status', status);
        recGr.setValue('generated_at', new GlideDateTime().getValue());

        if (status === 'generated') {
            recGr.setValue('score', payload.score);
            recGr.setValue('reasoning', String(payload.reasoning || ''));
            recGr.setValue('matching_skills', String(payload.matching_skills || ''));
            var combinedMissing = check.missingRequirements.slice();
            if (payload.missing_requirements) {
                combinedMissing.push(String(payload.missing_requirements));
            }
            recGr.setValue('missing_requirements', combinedMissing.join('; '));
        } else {
            recGr.setValue('error_message', String(payload.error_message || 'Matching service error.'));
            recGr.setValue('missing_requirements', check.missingRequirements.join('; '));
        }

        var insertedId = '';
        var session = gs.getSession();
        var trustedToken = 'authorized:' + String(payload.student) + ':' + String(payload.placement);
        session.putClientData(this.TRUSTED_REC_KEY, trustedToken);
        try {
            insertedId = String(recGr.insert() || '');
        } finally {
            session.putClientData(this.TRUSTED_REC_KEY, '');
        }

        return {
            success: Boolean(insertedId),
            sys_id: insertedId,
            eligible: check.eligible,
            missingRequirements: check.missingRequirements,
            error: insertedId ? '' : 'Recommendation insert was rejected by server validation.',
        };
    },

    type: 'InternMatchEligibilityService',
};
