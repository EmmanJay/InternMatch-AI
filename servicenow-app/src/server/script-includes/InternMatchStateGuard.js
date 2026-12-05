var InternMatchStateGuard = Class.create();
InternMatchStateGuard.prototype = {
    initialize: function () {
        this.TRANSITIONS = {
            draft: ['submitted', 'withdrawn'],
            submitted: ['under_adviser_review', 'withdrawn'],
            under_adviser_review: ['awaiting_information', 'approved', 'rejected', 'withdrawn'],
            awaiting_information: ['under_adviser_review', 'withdrawn'],
            approved: ['placement_confirmed', 'awaiting_information', 'withdrawn'],
            rejected: [],
            placement_confirmed: [],
            withdrawn: [],
        };
        this.WITHDRAWABLE = ['draft', 'submitted', 'under_adviser_review', 'awaiting_information', 'approved'];
        this.TERMINAL_STATES = ['rejected', 'withdrawn'];
        this.TERMINAL_OUTCOMES = ['not_placed', 'completed'];
        this.NOT_PLACED_STATES = ['under_adviser_review', 'approved', 'rejected'];
    },

    isTransitionStructurallyValid: function (fromState, toState) {
        var allowed = this.TRANSITIONS[String(fromState || '')];
        if (!allowed) return false;
        return allowed.indexOf(String(toState || '')) !== -1;
    },

    isOutcomeTransitionValid: function (fromOutcome, toOutcome, currentState) {
        var fromVal = String(fromOutcome || 'none');
        var toVal = String(toOutcome || 'none');
        var stateVal = String(currentState || '');
        if (fromVal === toVal) return true;
        if (this.TERMINAL_OUTCOMES.indexOf(fromVal) !== -1) return false;
        if (toVal === 'none') return false;
        if (toVal === 'placement_confirmed') return stateVal === 'placement_confirmed';
        if (toVal === 'completed') return false;
        if (toVal === 'not_placed') return this.NOT_PLACED_STATES.indexOf(stateVal) !== -1;
        return false;
    },

    canWithdrawFromState: function (currentState) {
        return this.WITHDRAWABLE.indexOf(String(currentState || '')) !== -1;
    },

    isActiveApplication: function (state, outcome) {
        if (this.TERMINAL_STATES.indexOf(String(state || '')) !== -1) return false;
        if (this.TERMINAL_OUTCOMES.indexOf(String(outcome || '')) !== -1) return false;
        return true;
    },

    computeActivePairKey: function (studentProfileId, placementId, state, outcome) {
        if (!studentProfileId || !placementId) return '';
        if (!this.isActiveApplication(state, outcome)) return '';
        return String(studentProfileId) + ':' + String(placementId);
    },

    type: 'InternMatchStateGuard',
};
