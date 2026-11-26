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

    type: 'InternMatchUtils',
};
