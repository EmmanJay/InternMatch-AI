var InternMatchDocumentProcessor = Class.create();
InternMatchDocumentProcessor.prototype = {
    initialize: function () {
        this.PROFILE_TABLE = 'x_2320703_internma_profile';
        this.ADMIN_ROLE = 'x_2320703_internma.admin';
    },

    _isAuthorizedCaller: function (profileGr) {
        // Asynchronous Flow Designer (System User) runs non-interactively; interactive callers must be admin or owning student
        if (!gs.isInteractive()) return true;
        if (gs.hasRole('admin') || gs.hasRole(this.ADMIN_ROLE)) return true;
        var uid = String(gs.getUserID() || '');
        return Boolean(uid && String(profileGr.getValue('user') || '') === uid);
    },

    _isLatestPdfAttachment: function (profileSysId, attachmentSysId) {
        var latest = new GlideRecord('sys_attachment');
        latest.addQuery('table_name', this.PROFILE_TABLE);
        latest.addQuery('table_sys_id', String(profileSysId));
        latest.addQuery('file_name', 'ENDSWITH', '.pdf');
        latest.orderByDesc('sys_created_on');
        latest.setLimit(1);
        latest.query();
        if (!latest.next()) return false;
        return String(latest.getUniqueValue()) === String(attachmentSysId);
    },

    _persistStatus: function (profileSysId, status, errorMsg, dataObj) {
        var pGr = new GlideRecord(this.PROFILE_TABLE);
        if (!pGr.get(String(profileSysId))) return;
        pGr.setValue('extraction_status', status);
        pGr.setValue('extraction_error', String(errorMsg || ''));
        if (status === 'completed' && dataObj) {
            pGr.setValue('extracted_data_json', JSON.stringify(dataObj));
        }
        if (status === 'completed' || status === 'failed') {
            pGr.setValue('last_extracted_at', new GlideDateTime().getValue());
        }
        pGr.update();
    },

    /**
     * Authoritative Member 3 -> Member 4 Document Extraction Contract (Phase 2).
     * Single-owner extraction lifecycle: validates profile, caller authorization, consent,
     * duplicate-processing guard, attachment ownership/type, and stale-attachment guard,
     * then claims 'processing', invokes extractResumeData(), and guarantees transition to
     * 'completed' or 'failed' (never leaving a profile stuck in 'processing').
     *
     * @param {string} profileSysId - sys_id of x_2320703_internma_profile
     * @param {string} attachmentSysId - sys_id of sys_attachment (PDF resume)
     * @returns {{ success: boolean, status: string, error: string, data: Object|null }}
     */
    processResume: function (profileSysId, attachmentSysId) {
        if (!profileSysId || !attachmentSysId) {
            return this._buildFailure('Missing required profileSysId or attachmentSysId.');
        }

        var profileGr = new GlideRecord(this.PROFILE_TABLE);
        if (!profileGr.get(String(profileSysId))) {
            return this._buildFailure('Target student profile record not found.');
        }

        if (!this._isAuthorizedCaller(profileGr)) {
            return this._buildFailure('Access denied for target student profile.');
        }

        var consent = String(profileGr.getValue('consent_given') || '');
        if (consent !== '1' && consent !== 'true') {
            return this._buildFailure('Student consent is required before automated resume extraction.');
        }

        // Duplicate/concurrent processing guard (do not overwrite an in-flight extraction)
        if (String(profileGr.getValue('extraction_status') || '') === 'processing') {
            return this._buildFailure('Resume extraction is already in progress for this profile.');
        }

        var attGr = new GlideRecord('sys_attachment');
        if (
            !attGr.get(String(attachmentSysId)) ||
            String(attGr.getValue('table_name') || '') !== this.PROFILE_TABLE ||
            String(attGr.getValue('table_sys_id') || '') !== String(profileSysId)
        ) {
            return this._buildFailure('Attachment does not belong to the target student profile.');
        }

        var fileName = String(attGr.getValue('file_name') || '').trim().toLowerCase();
        var contentType = String(attGr.getValue('content_type') || '').trim().toLowerCase();
        if (fileName.slice(-4) !== '.pdf' || (contentType && contentType.indexOf('pdf') === -1)) {
            return this._buildFailure('Unsupported resume attachment format: only PDF (.pdf) files are accepted.');
        }

        // Stale-attachment guard: prevent an older upload from overwriting a newer PDF's extraction
        if (!this._isLatestPdfAttachment(profileSysId, attachmentSysId)) {
            return this._buildFailure('Stale attachment ignored: a newer PDF resume exists on this profile.');
        }

        // Claim processing state (processor is the single lifecycle owner — Flow must NOT pre-set 'processing')
        this._persistStatus(profileSysId, 'processing', '', null);

        var result;
        try {
            result = this.extractResumeData(profileGr, attGr);
        } catch (ex) {
            var errText = 'Resume extraction threw an unexpected error: ' + String(ex);
            this._persistStatus(profileSysId, 'failed', errText, null);
            return this._buildFailure(errText);
        }

        // Re-check stale attachment before writing final outcome
        if (!this._isLatestPdfAttachment(profileSysId, attachmentSysId)) {
            var staleMsg = 'Extraction discarded because a newer PDF resume was uploaded during processing.';
            this._persistStatus(profileSysId, 'failed', staleMsg, null);
            return this._buildFailure(staleMsg);
        }

        if (result && result.success === true) {
            this._persistStatus(profileSysId, 'completed', '', result.data || {});
            return {
                success: true,
                status: 'completed',
                error: '',
                data: result.data || {},
            };
        }

        var failError = (result && result.error)
            ? String(result.error)
            : 'External AI document extraction failed.';
        this._persistStatus(profileSysId, 'failed', failError, null);
        return this._buildFailure(failError);
    },

    /**
     * Member 4 Integration Hook: replace with live external AI REST call + structured JSON validation.
     * Non-production stub never fabricates student qualification data.
     *
     * @param {GlideRecord} _profileGr - Validated x_2320703_internma_profile record
     * @param {GlideRecord} _attachmentGr - Validated PDF sys_attachment record
     * @returns {{ success: boolean, status: string, error: string, data: Object|null }}
     */
    extractResumeData: function (_profileGr, _attachmentGr) {
        return {
            success: false,
            status: 'failed',
            error: 'External AI document extraction service is pending Member 4 integration.',
            data: null,
        };
    },

    _buildFailure: function (message) {
        gs.warn('[InternMatchDocumentProcessor] ' + message);
        return {
            success: false,
            status: 'failed',
            error: message,
            data: null,
        };
    },

    type: 'InternMatchDocumentProcessor',
};
