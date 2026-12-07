var InternMatchMatchingService = Class.create();
InternMatchMatchingService.prototype = {
    initialize: function () {
        this.PROFILE_TABLE = 'x_2320703_internma_profile';
        this.PLACEMENT_TABLE = 'x_2320703_internma_placement';
        this.REQ_TABLE = 'x_2320703_internma_req';
        this.ADMIN_ROLE = 'x_2320703_internma.admin';
        this.ADVISER_ROLE = 'x_2320703_internma.adviser';
        this.REC_TABLE = 'x_2320703_internma_rec';
        this.MAX_SCAN = 40;
        this.MAX_PLACEMENTS = 8;
        this.COOLDOWN_SECONDS = 15;
    },

    _isAdmin: function () {
        return gs.hasRole('admin') || gs.hasRole(this.ADMIN_ROLE);
    },

    _canAccessProfile: function (profileGr) {
        if (!profileGr || !profileGr.isValidRecord()) return false;
        if (this._isAdmin()) return true;
        var uid = String(gs.getUserID() || '');
        if (!uid) return false;
        return String(profileGr.getValue('user') || '') === uid;
    },

    _loadPlacementRequirements: function (placementSysId) {
        var rows = [];
        var reqGr = new GlideRecord(this.REQ_TABLE);
        reqGr.addQuery('placement', placementSysId);
        reqGr.orderBy('mandatory');
        reqGr.orderBy('name');
        reqGr.setLimit(25);
        reqGr.query();
        while (reqGr.next()) {
            rows.push({
                name: String(reqGr.getValue('name') || ''),
                mandatory: reqGr.getValue('mandatory') == '1' || reqGr.getValue('mandatory') === 'true',
                requirement_type: String(reqGr.getValue('requirement_type') || ''),
            });
        }
        return rows;
    },

    _summarizeRequirements: function (rows) {
        if (!rows || !rows.length) return '';
        var out = [];
        for (var i = 0; i < rows.length; i++) {
            var r = rows[i] || {};
            if (r.mandatory !== true) continue;
            var name = String(r.name || '').trim();
            var type = String(r.requirement_type || '').trim();
            if (name || type) out.push((type ? '[' + type + '] ' : '') + name);
            if (out.length >= 5) break;
        }
        return out.join('; ');
    },

    _collectApprovedPlacements: function (profileSysId, eligSvc) {
        var pids = [];
        var metaById = {};
        var todayUtc = String(new GlideDateTime().getValue() || '').substring(0, 10);
        var plcIndex = new GlideRecord(this.PLACEMENT_TABLE);
        plcIndex.addQuery('approval_status', 'approved');
        plcIndex.addQuery('active', true);
        plcIndex.addNotNullQuery('deadline');
        if (todayUtc) plcIndex.addQuery('deadline', '>=', todayUtc);
        plcIndex.orderBy('deadline');
        plcIndex.orderBy('sys_id');
        plcIndex.setLimit(this.MAX_SCAN);
        plcIndex.query();

        while (plcIndex.next()) {
            var pid = plcIndex.getUniqueValue();
            pids.push(pid);
            metaById[pid] = {
                placement_sys_id: pid,
                title: String(plcIndex.getValue('title') || ''),
                organization: String(plcIndex.getValue('organization') || ''),
                program_required: String(plcIndex.getValue('program_required') || ''),
                min_year_level: String(plcIndex.getValue('min_year_level') || ''),
                skills_required: String(plcIndex.getValue('skills_required') || ''),
                location: String(plcIndex.getValue('location') || ''),
                work_setup: String(plcIndex.getValue('work_setup') || ''),
            };
        }
        if (!pids.length) return [];

        var batch = eligSvc.checkEligibilityBatch(profileSysId, pids) || {};
        var eligibleList = [];
        var ineligibleList = [];
        for (var i = 0; i < pids.length; i++) {
            var id = pids[i];
            var base = metaById[id];
            var elig = batch[id] || { eligible: false, missingRequirements: [] };
            base.deterministic_eligible = elig.eligible === true;
            base.deterministic_missing = elig.missingRequirements || [];
            if (base.deterministic_eligible) eligibleList.push(base);
            else ineligibleList.push(base);
        }

        // Prioritize deterministically eligible candidates (up to MAX_PLACEMENTS), filling remaining slots with up to 2 ineligible for gap explanations
        var selected = eligibleList.slice(0, this.MAX_PLACEMENTS);
        if (selected.length < this.MAX_PLACEMENTS && ineligibleList.length > 0) {
            var remaining = Math.min(2, this.MAX_PLACEMENTS - selected.length);
            selected = selected.concat(ineligibleList.slice(0, remaining));
        }

        for (var s = 0; s < selected.length; s++) {
            var reqRows = this._loadPlacementRequirements(selected[s].placement_sys_id);
            selected[s].requirements_summary = this._summarizeRequirements(reqRows);
        }
        return selected;
    },

    _checkCooldown: function (profileSysId) {
        if (this._isAdmin()) return { ok: true };
        var latest = new GlideRecord(this.REC_TABLE);
        latest.addQuery('student', profileSysId);
        latest.addQuery('status', 'generated');
        latest.orderByDesc('sys_created_on');
        latest.setLimit(1);
        latest.query();
        if (!latest.next()) return { ok: true };
        var lastGdt = new GlideDateTime();
        lastGdt.setValue(String(latest.getValue('sys_created_on') || ''));
        var nowGdt = new GlideDateTime();
        var diffMs = nowGdt.getNumericValue() - lastGdt.getNumericValue();
        if (diffMs >= 0 && diffMs < this.COOLDOWN_SECONDS * 1000) {
            var waitSec = Math.max(1, Math.ceil((this.COOLDOWN_SECONDS * 1000 - diffMs) / 1000));
            return {
                ok: false,
                error: 'AI recommendations were just generated. Please wait ' + waitSec + ' second(s) before generating again.',
            };
        }
        return { ok: true };
    },

    _parseExtractedResume: function (profileGr) {
        var extStatus = String(profileGr.getValue('extraction_status') || '');
        if (extStatus !== 'completed' && extStatus !== 'verified') return null;
        var raw = String(profileGr.getValue('extracted_data_json') || '').trim();
        if (!raw) return null;
        try {
            var parsed = JSON.parse(raw);
            if (!parsed || typeof parsed !== 'object') return null;
            return {
                verified_by_student: profileGr.getValue('verified_by_student') == '1' || profileGr.getValue('verified_by_student') === 'true',
                skills: String(parsed.skills || '').substring(0, 1200),
                interests: String(parsed.interests || '').substring(0, 600),
                certifications: String(parsed.certifications || '').substring(0, 600),
                experience_summary: String(parsed.experience_summary || '').substring(0, 1000),
                education_summary: String(parsed.education_summary || '').substring(0, 600),
            };
        } catch (_e) {
            return null;
        }
    },

    _buildMatchingPrompt: function (profileGr, placements) {
        var compactPlacements = [];
        for (var i = 0; i < placements.length; i++) {
            var p = placements[i] || {};
            compactPlacements.push({
                placement_sys_id: p.placement_sys_id,
                title: p.title,
                organization: p.organization,
                skills_required: p.skills_required,
                location: p.location,
                work_setup: p.work_setup,
                deterministic_eligible: p.deterministic_eligible === true,
                deterministic_missing: p.deterministic_missing || [],
                requirements_summary: p.requirements_summary || '',
            });
        }
        var profilePayload = {
            program: String(profileGr.getValue('program') || ''),
            year_level: String(profileGr.getValue('year_level') || ''),
            skills: String(profileGr.getValue('skills') || ''),
            interests: String(profileGr.getValue('interests') || ''),
            preferred_industry: String(profileGr.getValue('preferred_industry') || ''),
            preferred_location: String(profileGr.getValue('preferred_location') || ''),
            availability: String(profileGr.getValue('availability') || ''),
        };
        var extractedResume = this._parseExtractedResume(profileGr);
        if (extractedResume) {
            profilePayload.extracted_resume = extractedResume;
        }
        return (
            'Return ONLY minified JSON matching this shape: ' +
            '{"recommendations":[{"placement_sys_id":"string","score":0,"reasoning":"string","matching_skills":"comma-separated string","missing_requirements":"string"}]}\n' +
            'Rules: (1) max 4 recommendations; (2) never invent qualifications; (3) use only provided data (treat manual profile fields as primary and extracted_resume, if present, as supplemental evidence); ' +
            '(4) matching_skills MUST only list skills grounded in the student profile/extracted_resume AND relevant to the placement; ' +
            '(5) if deterministic_eligible=false then score<=45 and explain missing_requirements; ' +
            '(6) if deterministic_eligible=true then score should reflect fit and keep missing_requirements empty unless real gap exists.\n' +
            'STUDENT_PROFILE:\n' +
            JSON.stringify(profilePayload) +
            '\n\nPLACEMENTS:\n' +
            JSON.stringify(compactPlacements)
        );
    },

    _clampScore: function (raw, deterministicEligible) {
        var score = parseFloat(String(raw));
        if (isNaN(score)) score = deterministicEligible ? 55 : 25;
        if (score < 0) score = 0;
        if (score > 100) score = 100;
        if (!deterministicEligible && score > 45) score = 45;
        return Math.round(score * 100) / 100;
    },

    /**
     * @param {string} profileSysId
     * @returns {{ success: boolean, generated: number, failed: number, error: string, results: Array }}
     */
    generateRecommendations: function (profileSysId) {
        if (!profileSysId) {
            return { success: false, generated: 0, failed: 0, error: 'profileSysId is required.', results: [] };
        }

        var profileGr = new GlideRecord(this.PROFILE_TABLE);
        if (!profileGr.get(String(profileSysId))) {
            return { success: false, generated: 0, failed: 0, error: 'Student profile not found.', results: [] };
        }
        if (!this._canAccessProfile(profileGr)) {
            return { success: false, generated: 0, failed: 0, error: 'Access denied for target student profile.', results: [] };
        }

        var cooldown = this._checkCooldown(profileSysId);
        if (!cooldown.ok) {
            return { success: false, generated: 0, failed: 0, error: cooldown.error, results: [] };
        }

        var lockKey = 'im_match_inflight_' + String(profileSysId);
        var session = gs.getSession();
        if (session && String(session.getClientData(lockKey) || '') === '1') {
            return {
                success: false,
                generated: 0,
                failed: 0,
                error: 'AI recommendation generation is already in progress for this profile. Please wait.',
                results: [],
            };
        }
        if (session) session.putClientData(lockKey, '1');

        try {
        var placements = this._collectApprovedPlacements(profileSysId, new InternMatchEligibilityService());
        if (!placements.length) {
            return { success: false, generated: 0, failed: 0, error: 'No approved active placements are available for matching.', results: [] };
        }

        var ai = new InternMatchAiClient();
        var eligSvc = new InternMatchEligibilityService();
        var prompt = this._buildMatchingPrompt(profileGr, placements);
        var aiRes = ai.generateStructuredJson(prompt, null);
        if (!aiRes.ok) {
            var aiErr = String(aiRes.error || 'AI matching service failed.');
            try {
                eligSvc.saveValidatedRecommendation({
                    student: profileSysId,
                    placement: placements[0].placement_sys_id,
                    status: 'failed',
                    error_message: aiErr.substring(0, 1900),
                });
            } catch (_logErr) {}
            return {
                success: false,
                generated: 0,
                failed: placements.length,
                error: aiErr,
                results: [],
            };
        }

        var recs = aiRes.data && aiRes.data.recommendations;
        if (!recs || !recs.length) {
            var emptyErr = 'AI matching response did not include any recommendations.';
            try {
                eligSvc.saveValidatedRecommendation({
                    student: profileSysId,
                    placement: placements[0].placement_sys_id,
                    status: 'failed',
                    error_message: emptyErr,
                });
            } catch (_logEmpty) {}
            return {
                success: false,
                generated: 0,
                failed: 0,
                error: emptyErr,
                results: [],
            };
        }

        var allowed = {};
        for (var p = 0; p < placements.length; p++) {
            allowed[String(placements[p].placement_sys_id)] = placements[p];
        }

        var batchGeneratedAt = new GlideDateTime().getValue();
        var generated = 0;
        var failed = 0;
        var rows = [];

        for (var i = 0; i < recs.length; i++) {
            var item = recs[i] || {};
            var placementId = String(item.placement_sys_id || '').trim();
            if (!placementId || !allowed[placementId]) {
                failed++;
                continue;
            }
            var placementMeta = allowed[placementId];
            var saveRes = eligSvc.saveValidatedRecommendation({
                student: profileSysId,
                placement: placementId,
                score: this._clampScore(item.score, placementMeta.deterministic_eligible),
                reasoning: String(item.reasoning || '').substring(0, 3900),
                matching_skills: String(item.matching_skills || '').substring(0, 1900),
                missing_requirements: String(item.missing_requirements || '').substring(0, 1900),
                generated_at: batchGeneratedAt,
                status: 'generated',
            });
            if (saveRes.success) {
                generated++;
                rows.push({
                    placement: placementId,
                    sys_id: saveRes.sys_id,
                    eligible: saveRes.eligible,
                });
            } else {
                failed++;
            }
        }

        if (generated === 0) {
            return {
                success: false,
                generated: 0,
                failed: failed,
                error: 'AI matching completed but no recommendations could be persisted.',
                results: rows,
            };
        }

        return {
            success: true,
            generated: generated,
            failed: failed,
            error: '',
            results: rows,
        };
        } finally {
            try {
                if (session) session.putClientData(lockKey, '');
            } catch (_e) {}
        }
    },

    type: 'InternMatchMatchingService',
};