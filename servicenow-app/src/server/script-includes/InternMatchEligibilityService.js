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
        var ga = new GlideAggregate(this.APP_TABLE);
        ga.addQuery('placement', placementSysId);
        ga.addQuery('state', 'placement_confirmed');
        ga.addQuery('placement_outcome', '!=', 'not_placed');
        ga.addQuery('placement_outcome', '!=', 'completed');
        if (excludeAppSysId) {
            ga.addQuery('sys_id', '!=', excludeAppSysId);
        }
        ga.addAggregate('COUNT');
        ga.query();
        return ga.next() ? (parseInt(String(ga.getAggregate('COUNT') || '0'), 10) || 0) : 0;
    },

    _getConfirmedCountMap: function (placementSysIds, excludeAppSysId) {
        var counts = {};
        if (!placementSysIds || placementSysIds.length === 0) return counts;
        var ga = new GlideAggregate(this.APP_TABLE);
        ga.addQuery('placement', 'IN', placementSysIds.join(','));
        ga.addQuery('state', 'placement_confirmed');
        ga.addQuery('placement_outcome', '!=', 'not_placed');
        ga.addQuery('placement_outcome', '!=', 'completed');
        if (excludeAppSysId) {
            ga.addQuery('sys_id', '!=', excludeAppSysId);
        }
        ga.addAggregate('COUNT');
        ga.groupBy('placement');
        ga.query();
        while (ga.next()) {
            var pid = String(ga.getValue('placement') || '');
            if (pid) {
                counts[pid] = parseInt(String(ga.getAggregate('COUNT') || '0'), 10) || 0;
            }
        }
        return counts;
    },

    _evaluateOneWithContext: function (profileCtx, placementData, confirmedCount, mandatoryReqs, today) {
        var missing = [];
        if (placementData.approvalStatus !== 'approved' || !placementData.isActive) {
            missing.push('Internship placement is not approved and active.');
        }

        if (!placementData.deadline || placementData.deadline < today) {
            missing.push('Application deadline has passed.');
        }

        var remainingCapacity = Math.max(0, placementData.capacity - confirmedCount);
        if (placementData.capacity > 0 && remainingCapacity <= 0) {
            missing.push('Placement capacity has been reached.');
        }

        if (placementData.requiredProgramLower && profileCtx.studentProgram.indexOf(placementData.requiredProgramLower) === -1) {
            missing.push('Required academic program not met: ' + placementData.requiredProgramRaw);
        }

        if (placementData.minYear > 0 && profileCtx.studentYear < placementData.minYear) {
            missing.push('Minimum year level not met (required: ' + placementData.minYear + ').');
        }

        for (var r = 0; r < mandatoryReqs.length; r++) {
            var req = mandatoryReqs[r];
            if (req.reqType === 'year_level' && req.minVal) {
                var reqMinYear = parseInt(req.minVal, 10);
                if (!isNaN(reqMinYear) && profileCtx.studentYear < reqMinYear) {
                    missing.push('Mandatory requirement unmet: ' + req.reqName + ' (min year ' + reqMinYear + ').');
                }
            } else if (req.reqType === 'program' && req.minVal) {
                if (profileCtx.studentProgram.indexOf(req.minVal.toLowerCase()) === -1) {
                    missing.push('Mandatory requirement unmet: ' + req.reqName + ' (program ' + req.minVal + ').');
                }
            } else if (req.reqType === 'skill' && req.minVal) {
                var reqTokens = this._normalizeTokens(req.minVal);
                for (var i = 0; i < reqTokens.length; i++) {
                    var tok = reqTokens[i];
                    if (profileCtx.studentSkills.indexOf(tok) === -1 && profileCtx.studentSkillsBlob.indexOf(tok) === -1) {
                        missing.push('Mandatory skill unmet: ' + req.reqName + ' (' + tok + ').');
                    }
                }
            }
        }

        return {
            eligible: missing.length === 0,
            missingRequirements: missing,
            placementId: placementData.sys_id,
            profileId: profileCtx.profileId,
            remainingCapacity: remainingCapacity,
        };
    },

    /**
     * Additive batch eligibility evaluator.
     * Loads student profile once, placements once, confirmed counts once (GlideAggregate),
     * and mandatory requirements once per bounded chunk, preserving exact checkEligibility() parity.
     */
    checkEligibilityBatch: function (profileSysId, placementSysIds, excludeAppSysId) {
        var resultMap = {};
        if (!placementSysIds || !placementSysIds.length) {
            return resultMap;
        }

        // Deduplicate & normalize requested IDs while preserving unique keys
        var uniqueIds = [];
        var seen = {};
        for (var i = 0; i < placementSysIds.length; i++) {
            var rawId = String(placementSysIds[i] || '').trim();
            if (rawId && !seen[rawId]) {
                seen[rawId] = true;
                uniqueIds.push(rawId);
            }
        }
        if (uniqueIds.length === 0) {
            return resultMap;
        }

        var profileGr = new GlideRecord(this.PROFILE_TABLE);
        if (!profileSysId || !profileGr.get(profileSysId)) {
            for (var nf = 0; nf < uniqueIds.length; nf++) {
                resultMap[uniqueIds[nf]] = {
                    eligible: false,
                    missingRequirements: ['Student profile record not found.'],
                    placementId: uniqueIds[nf],
                    profileId: profileSysId || '',
                    remainingCapacity: 0,
                };
            }
            return resultMap;
        }

        if (!this._canAccessProfile(profileGr)) {
            for (var ad = 0; ad < uniqueIds.length; ad++) {
                resultMap[uniqueIds[ad]] = {
                    eligible: false,
                    missingRequirements: ['Access denied for requested student profile.'],
                    placementId: uniqueIds[ad],
                    profileId: '',
                    remainingCapacity: 0,
                };
            }
            return resultMap;
        }

        var profileCtx = {
            profileId: String(profileSysId),
            studentProgram: String(profileGr.getValue('program') || '').trim().toLowerCase(),
            studentYear: parseInt(String(profileGr.getValue('year_level') || '0'), 10),
            studentSkills: this._normalizeTokens(profileGr.getValue('skills')),
            studentSkillsBlob: String(profileGr.getValue('skills') || '').toLowerCase(),
        };
        var today = String(new GlideDateTime().getValue() || '').substring(0, 10);

        // Process in bounded chunks of 100 to avoid oversized IN clauses
        var CHUNK = 100;
        for (var start = 0; start < uniqueIds.length; start += CHUNK) {
            var chunkIds = uniqueIds.slice(start, start + CHUNK);
            var plcMap = {};

            var plcGr = new GlideRecord(this.PLACEMENT_TABLE);
            plcGr.addQuery('sys_id', 'IN', chunkIds.join(','));
            plcGr.query();
            while (plcGr.next()) {
                var pid = plcGr.getUniqueValue();
                var reqProgRaw = String(plcGr.getValue('program_required') || '');
                plcMap[pid] = {
                    sys_id: pid,
                    approvalStatus: String(plcGr.getValue('approval_status') || ''),
                    isActive: plcGr.getValue('active') == '1' || plcGr.getValue('active') === 'true',
                    deadline: String(plcGr.getValue('deadline') || ''),
                    capacity: parseInt(String(plcGr.getValue('capacity') || '0'), 10),
                    requiredProgramRaw: reqProgRaw,
                    requiredProgramLower: reqProgRaw.trim().toLowerCase(),
                    minYear: parseInt(String(plcGr.getValue('min_year_level') || '1'), 10),
                };
            }

            var confirmedMap = this._getConfirmedCountMap(chunkIds, excludeAppSysId);

            var reqMap = {};
            var reqGr = new GlideRecord(this.REQ_TABLE);
            reqGr.addQuery('placement', 'IN', chunkIds.join(','));
            reqGr.addQuery('mandatory', true);
            reqGr.query();
            while (reqGr.next()) {
                var rPid = String(reqGr.getValue('placement') || '');
                if (!rPid) continue;
                if (!reqMap[rPid]) reqMap[rPid] = [];
                reqMap[rPid].push({
                    reqName: String(reqGr.getValue('name') || 'Mandatory requirement'),
                    reqType: String(reqGr.getValue('requirement_type') || 'other'),
                    minVal: String(reqGr.getValue('min_value') || '').trim(),
                });
            }

            for (var c = 0; c < chunkIds.length; c++) {
                var id = chunkIds[c];
                if (!plcMap[id]) {
                    resultMap[id] = {
                        eligible: false,
                        missingRequirements: ['Internship placement record not found.'],
                        placementId: id,
                        profileId: profileCtx.profileId,
                        remainingCapacity: 0,
                    };
                } else {
                    resultMap[id] = this._evaluateOneWithContext(
                        profileCtx,
                        plcMap[id],
                        confirmedMap[id] || 0,
                        reqMap[id] || [],
                        today
                    );
                }
            }
        }

        return resultMap;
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

        var rows = [];
        var pids = [];
        var placementGr = new GlideRecord(this.PLACEMENT_TABLE);
        placementGr.addQuery('approval_status', 'approved');
        placementGr.addQuery('active', true);
        placementGr.orderBy('deadline');
        placementGr.orderBy('sys_id');
        placementGr.query();

        while (placementGr.next()) {
            var pid = placementGr.getUniqueValue();
            pids.push(pid);
            rows.push({
                placement_sys_id: pid,
                title: String(placementGr.getValue('title') || ''),
                organization: String(placementGr.getValue('organization') || ''),
                deadline: String(placementGr.getValue('deadline') || ''),
            });
        }

        var batchMap = this.checkEligibilityBatch(profileSysId, pids);
        var results = [];
        for (var i = 0; i < rows.length; i++) {
            var r = rows[i];
            var check = batchMap[r.placement_sys_id] || { eligible: false, missingRequirements: [], remainingCapacity: 0 };
            results.push({
                placement_sys_id: r.placement_sys_id,
                title: r.title,
                organization: r.organization,
                deadline: r.deadline,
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
        recGr.setValue('generated_at', payload.generated_at ? String(payload.generated_at) : new GlideDateTime().getValue());
        if (payload.generation_batch_id) recGr.setValue('generation_batch_id', String(payload.generation_batch_id).substring(0, 64));
        if (payload.scoring_version) recGr.setValue('scoring_version', String(payload.scoring_version).substring(0, 32));
        if (payload.provenance) recGr.setValue('provenance', String(payload.provenance).substring(0, 40));
        if (payload.input_fingerprint) recGr.setValue('input_fingerprint', String(payload.input_fingerprint).substring(0, 64));
        if (payload.breakdown_json) recGr.setValue('breakdown_json', String(payload.breakdown_json).substring(0, 3900));
        if (payload.duration_ms !== undefined && payload.duration_ms !== null) {
            var dur = parseInt(String(payload.duration_ms), 10);
            if (!isNaN(dur) && dur >= 0) recGr.setValue('duration_ms', dur);
        }
        if (payload.failure_category) recGr.setValue('failure_category', String(payload.failure_category).substring(0, 64));

        if (status === 'generated') {
            var safeScore = parseFloat(String(payload.score));
            if (isNaN(safeScore)) safeScore = 50;
            if (safeScore < 0) safeScore = 0;
            if (safeScore > 100) safeScore = 100;
            safeScore = Math.round(safeScore * 100) / 100;
            recGr.setValue('score', safeScore);
            recGr.setValue('reasoning', String(payload.reasoning || ''));
            recGr.setValue('matching_skills', String(payload.matching_skills || ''));
            // Deduplicate semantically equivalent mandatory unmet requirements cleanly
            var seenMiss = {};
            var combinedMissing = [];
            var hasYearGap = false;
            var hasProgGap = false;
            for (var mi = 0; mi < check.missingRequirements.length; mi++) {
                var mItem = String(check.missingRequirements[mi] || '').trim();
                if (!mItem) continue;
                var mLow = mItem.toLowerCase();
                if (mLow.indexOf('year level') !== -1 || mLow.indexOf('min year') !== -1) {
                    if (hasYearGap) continue;
                    hasYearGap = true;
                }
                if (mLow.indexOf('academic program') !== -1 || (mLow.indexOf('program') !== -1 && mLow.indexOf('required') !== -1)) {
                    if (hasProgGap) continue;
                    hasProgGap = true;
                }
                var normM = mLow.replace(/[^a-z0-9]+/g, ' ').trim();
                if (!seenMiss[normM]) {
                    seenMiss[normM] = true;
                    combinedMissing.push(mItem);
                }
            }
            recGr.setValue('missing_requirements', combinedMissing.join('; ').substring(0, 1950));
        } else {
            recGr.setValue('error_message', String(payload.error_message || 'Matching service error.').substring(0, 1950));
            recGr.setValue('missing_requirements', check.missingRequirements.join('; ').substring(0, 1950));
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
