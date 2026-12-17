var InternMatchUtils = Class.create();
InternMatchUtils.prototype = {
    initialize: function () {
        this.PROFILE_TABLE = 'x_2320703_internma_profile';
        this.APP_TABLE = 'x_2320703_internma_app';
        this.ADMIN_ROLE = 'x_2320703_internma.admin';
        this.ADVISER_ROLE = 'x_2320703_internma.adviser';
    },

    getConstants: function () {
        return {
            scope: 'x_2320703_internma',
            tables: {
                profile: 'x_2320703_internma_profile',
                placement: 'x_2320703_internma_placement',
                requirement: 'x_2320703_internma_req',
                recommendation: 'x_2320703_internma_rec',
                application: 'x_2320703_internma_app',
                evidence: 'x_2320703_internma_evidence',
            },
            roles: {
                student: 'x_2320703_internma.student',
                adviser: 'x_2320703_internma.adviser',
                admin: 'x_2320703_internma.admin',
            },
            states: {
                draft: 'draft',
                submitted: 'submitted',
                under_adviser_review: 'under_adviser_review',
                awaiting_information: 'awaiting_information',
                approved: 'approved',
                rejected: 'rejected',
                placement_confirmed: 'placement_confirmed',
                withdrawn: 'withdrawn',
            },
            outcomes: {
                none: 'none',
                placement_confirmed: 'placement_confirmed',
                not_placed: 'not_placed',
                completed: 'completed',
            },
        };
    },

    getProfileForUser: function (userSysId) {
        var currentUid = String(gs.getUserID() || '');
        var targetUid = String(userSysId || currentUid || '');
        if (!targetUid) return null;

        var isAdmin = gs.hasRole('admin') || gs.hasRole(this.ADMIN_ROLE);
        var gr = new GlideRecord(this.PROFILE_TABLE);
        gr.addQuery('user', targetUid);
        gr.setLimit(1);
        gr.query();
        if (!gr.next()) return null;

        // Prevent cross-student profile exposure when invoked server-side
        if (!isAdmin && targetUid !== currentUid) {
            if (!gs.hasRole(this.ADVISER_ROLE)) {
                return null;
            }
            var appGr = new GlideRecord(this.APP_TABLE);
            appGr.addQuery('student', gr.getUniqueValue());
            appGr.addQuery('adviser', currentUid);
            appGr.setLimit(1);
            appGr.query();
            if (!appGr.hasNext()) {
                return null;
            }
        }

        return {
            sys_id: gr.getUniqueValue(),
            user: String(gr.getValue('user') || ''),
            program: String(gr.getValue('program') || ''),
            year_level: parseInt(String(gr.getValue('year_level') || '0'), 10),
            profile_status: String(gr.getValue('profile_status') || ''),
            extraction_status: String(gr.getValue('extraction_status') || ''),
        };
    },

    formatPht: function (utcStr) {
        if (utcStr === null || utcStr === undefined) return '';
        var raw = String(utcStr).trim();
        if (!raw) return '';
        try {
            var ms = 0;
            if (/^\d{12,15}$/.test(raw)) {
                ms = parseInt(raw, 10);
            } else {
                var gdt = new GlideDateTime();
                gdt.setValue(raw);
                ms = gdt.getNumericValue();
            }
            if (!ms || isNaN(ms)) return raw;
            // Shift UTC -> Asia/Manila (UTC+8) strictly for display without mutating stored UTC values
            var phtGdt = new GlideDateTime();
            phtGdt.setNumericValue(ms + 8 * 3600 * 1000);
            var iso = String(phtGdt.getValue() || ''); // YYYY-MM-DD HH:MM:SS
            if (iso.length < 16) return raw;
            var months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
            var yyyy = iso.substring(0, 4);
            var monIdx = parseInt(iso.substring(5, 7), 10) - 1;
            var dayNum = parseInt(iso.substring(8, 10), 10);
            var hh = parseInt(iso.substring(11, 13), 10);
            var mm = iso.substring(14, 16);
            var ampm = hh >= 12 ? 'PM' : 'AM';
            var h12 = hh % 12;
            if (h12 === 0) h12 = 12;
            var monName = (monIdx >= 0 && monIdx < 12) ? months[monIdx] : iso.substring(5, 7);
            return monName + ' ' + dayNum + ', ' + yyyy + ', ' + h12 + ':' + mm + ' ' + ampm + ' PHT';
        } catch (_e) {
            return raw;
        }
    },

    formatAssignmentAction: function (actionType) {
        var key = String(actionType || '').trim().toLowerCase();
        var map = {
            auto_assigned: 'Automatically Assigned',
            manual_assigned: 'Manually Assigned',
            reassigned: 'Reassigned',
            manual_fallback: 'Manual Fallback',
            fallback_queued: 'Queued for Manual Assignment',
        };
        if (map[key]) return map[key];
        if (!key) return 'Assignment Updated';
        var parts = key.split('_');
        for (var i = 0; i < parts.length; i++) {
            if (parts[i]) parts[i] = parts[i].charAt(0).toUpperCase() + parts[i].slice(1);
        }
        return parts.join(' ');
    },

    formatFileSize: function (bytesVal) {
        var sz = parseInt(String(bytesVal || '0'), 10) || 0;
        if (sz >= 1048576) return (Math.round((sz / 1048576) * 10) / 10) + ' MB';
        if (sz >= 1024) return (Math.round((sz / 1024) * 10) / 10) + ' KB';
        return sz + ' B';
    },

    type: 'InternMatchUtils',
};
