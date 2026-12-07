var InternMatchMatchingService = Class.create();
InternMatchMatchingService.prototype = {
    initialize: function () {
        this.PROFILE_TABLE = 'x_2320703_internma_profile';
        this.PLACEMENT_TABLE = 'x_2320703_internma_placement';
        this.REQ_TABLE = 'x_2320703_internma_req';
        this.ADMIN_ROLE = 'x_2320703_internma.admin';
        this.ADVISER_ROLE = 'x_2320703_internma.adviser';
        this.MAX_PLACEMENTS = 4;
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
        var out = [];
        var pids = [];
        var plcIndex = new GlideRecord(this.PLACEMENT_TABLE);
        plcIndex.addQuery('approval_status', 'approved');
        plcIndex.addQuery('active', true);
        plcIndex.orderBy('deadline');
        plcIndex.orderBy('sys_id');
        plcIndex.setLimit(this.MAX_PLACEMENTS);
        plcIndex.query();

        while (plcIndex.next()) {
            pids.push(plcIndex.getUniqueValue());
        }
        var batch = eligSvc.checkEligibilityBatch(profileSysId, pids) || {};

        var plcWalk = new GlideRecord(this.PLACEMENT_TABLE);
        plcWalk.addQuery('approval_status', 'approved');
        plcWalk.addQuery('active', true);
        plcWalk.orderBy('deadline');
        plcWalk.orderBy('sys_id');
        plcWalk.setLimit(this.MAX_PLACEMENTS);
        plcWalk.query();
        while (plcWalk.next()) {
            var pid = plcWalk.getUniqueValue();
            var elig = batch[pid] || { eligible: false, missingRequirements: [] };
            var reqRows = this._loadPlacementRequirements(pid);
            out.push({
                placement_sys_id: pid,
                title: String(plcWalk.getValue('title') || ''),
                organization: String(plcWalk.getValue('organization') || ''),
                program_required: String(plcWalk.getValue('program_required') || ''),
                min_year_level: String(plcWalk.getValue('min_year_level') || ''),
                skills_required: String(plcWalk.getValue('skills_required') || ''),
                location: String(plcWalk.getValue('location') || ''),
                work_setup: String(plcWalk.getValue('work_setup') || ''),
                deterministic_eligible: elig.eligible === true,
                deterministic_missing: elig.missingRequirements || [],
                requirements_summary: this._summarizeRequirements(reqRows),
            });
        }
        return out;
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
        return (
            'Return ONLY minified JSON matching this shape: ' +
            '{"recommendations":[{"placement_sys_id":"string","score":0,"reasoning":"string","matching_skills":"comma-separated string","missing_requirements":"string"}]}\n' +
            'Rules: (1) max 4 recommendations; (2) never invent qualifications; (3) use only provided data; ' +
            '(4) if deterministic_eligible=false then score<=45 and explain missing_requirements; ' +
            '(5) if deterministic_eligible=true then score should reflect fit and keep missing_requirements empty unless real gap exists.\n' +
            'STUDENT_PROFILE:\n' +
            JSON.stringify({
                skills: String(profileGr.getValue('skills') || ''),
                interests: String(profileGr.getValue('interests') || ''),
                availability: String(profileGr.getValue('availability') || ''),
            }) +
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

        var placements = this._collectApprovedPlacements(profileSysId, new InternMatchEligibilityService());
        if (!placements.length) {
            return { success: false, generated: 0, failed: 0, error: 'No approved active placements are available for matching.', results: [] };
        }

        var ai = new InternMatchAiClient();
        var prompt = this._buildMatchingPrompt(profileGr, placements);
        var aiRes = ai.generateStructuredJson(prompt, null);
        if (!aiRes.ok) {
            return {
                success: false,
                generated: 0,
                failed: placements.length,
                error: String(aiRes.error || 'AI matching service failed.'),
                results: [],
            };
        }

        var recs = aiRes.data && aiRes.data.recommendations;
        if (!recs || !recs.length) {
            return {
                success: false,
                generated: 0,
                failed: 0,
                error: 'AI matching response did not include any recommendations.',
                results: [],
            };
        }

        var allowed = {};
        for (var p = 0; p < placements.length; p++) {
            allowed[String(placements[p].placement_sys_id)] = placements[p];
        }

        var eligSvc = new InternMatchEligibilityService();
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
    },

    type: 'InternMatchMatchingService',
};