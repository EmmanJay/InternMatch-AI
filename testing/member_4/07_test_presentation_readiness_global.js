// InternMatch AI — Presentation Readiness Verification Suite (Global)
// Verifies IMA01594 preservation, cross-portal PHT timestamp parity, humanized labels,
// logout redirect, simplified auto-upload UX, human-readable file sizes, and auto-create-on-upload security.
(function() {
  var results = [];
  function record(id, ok, detail) {
    results.push({ id: id, ok: !!ok, detail: String(detail || '') });
    gs.print((ok ? '[PASS] ' : '[FAIL] ') + id + ': ' + String(detail || ''));
  }

  function runWidgetServer(widgetId, inputObj) {
    var wGr = new GlideRecord('sp_widget');
    if (!wGr.get('id', widgetId)) throw new Error('Widget not found: ' + widgetId);
    var data = {};
    var input = inputObj || null;
    var options = {};
    var $sp = {
      getParameter: function(k) { return input && input[k] ? input[k] : ''; },
      getPortalRecord: function() { return null; }
    };
    var gse = new GlideScopedEvaluator();
    gse.putVariable('data', data);
    gse.putVariable('input', input);
    gse.putVariable('options', options);
    gse.putVariable('$sp', $sp);
    gse.evaluateScript(wGr, 'script');
    return data;
  }

  var imp = new GlideImpersonate();
  var origUser = gs.getUserID();

  try {
    // PR-01: Preserve IMA01594, IMA01580, and Priority Zero demo accounts
    var a94 = new GlideRecord('x_2320703_internma_app');
    var has94 = a94.get('number', 'IMA01594') &&
      String(a94.getValue('state')) === 'placement_confirmed' &&
      String(a94.getValue('placement_outcome')) === 'placement_confirmed';
    var a80 = new GlideRecord('x_2320703_internma_app');
    var has80 = a80.get('number', 'IMA01580') &&
      String(a80.getValue('state')) === 'placement_confirmed' &&
      String(a80.getValue('placement_outcome')) === 'placement_confirmed';
    var uSofia = new GlideRecord('sys_user'); uSofia.get('user_name', 'demo.stu.villamor');
    var uAndrea = new GlideRecord('sys_user'); uAndrea.get('user_name', 'demo.adv.villanueva');
    var uAdmin = new GlideRecord('sys_user'); uAdmin.get('user_name', 'im_admin');
    var uReyes = new GlideRecord('sys_user'); uReyes.get('user_name', 'demo.stu.reyes');
    var acctsOk = uSofia.isValidRecord() && uAndrea.isValidRecord() && uAdmin.isValidRecord() && uReyes.isValidRecord() &&
      String(uAdmin.getValue('name')) === 'Maria Cristina Ramos';
    record('PR-01_PRESERVED_RECORDS', has94 && has80 && acctsOk,
      'IMA01594=' + has94 + ' IMA01580=' + has80 + ' demoAccounts=' + acctsOk);

    // PR-02: Cross-Portal PHT Timestamp Parity on IMA01594 (Student == Adviser == Admin)
    var app94Id = a94.getUniqueValue();
    imp.impersonate(uSofia.getUniqueValue());
    var stuApps = runWidgetServer('im-student-applications', { action: 'loadPage', page: 1, pageSize: 10, statusFilter: 'all' });
    var stu94 = null;
    for (var si = 0; si < (stuApps.applications || []).length; si++) {
      if (stuApps.applications[si].number === 'IMA01594') stu94 = stuApps.applications[si];
    }
    var stuDetails = runWidgetServer('im-student-applications', { action: 'loadAppDetails', appId: app94Id });

    imp.impersonate(uAndrea.getUniqueValue());
    var adv94 = runWidgetServer('im-adviser-app-review', { app_id: app94Id });

    imp.impersonate(uAdmin.getUniqueValue());
    var admHist = runWidgetServer('im-admin-dashboard', { action: 'loadAppHistory', appId: app94Id });
    var firstHist = (admHist.history && admHist.history[0]) || null;

    var stuSub = stu94 ? String(stu94.submitted_at || '') : '';
    var advSub = (adv94.app && String(adv94.app.submitted_at || '')) || '';
    var admAct = firstHist ? String(firstHist.acted_at || '') : '';
    var advGen = (adv94.analysis && String(adv94.analysis.generated_at || '')) || '';
    var parityOk = stuSub === 'Dec 8, 2026, 7:25 PM PHT' &&
      advSub === stuSub &&
      admAct === stuSub &&
      (!advGen || advGen.indexOf('PHT') !== -1);
    record('PR-02_CROSS_PORTAL_TIMESTAMP_PARITY', parityOk,
      'stu=' + stuSub + ' | adv=' + advSub + ' | adm=' + admAct + ' | advAnalysisGen=' + (advGen || 'none'));

    // PR-03: Humanized Labels (Automatically Assigned), Logout Redirect, View Application
    var actionLabelOk = firstHist && firstHist.action_label === 'Automatically Assigned';
    var hdrGr = new GlideRecord('sp_header_footer');
    hdrGr.get('id', 'im-portal-header');
    var hdrHtml = String(hdrGr.getValue('template') || '');
    var logoutOk = hdrHtml.indexOf('/logout.do?sysparm_goto_url=%2Finternmatch%3Fid%3Dim_login') !== -1;
    var advQGr = new GlideRecord('sp_widget');
    advQGr.get('id', 'im-adviser-review');
    var advQHtml = String(advQGr.getValue('template') || '');
    var advQScr = String(advQGr.getValue('script') || '');
    var viewLabelOk = advQHtml.indexOf("'View Application'") !== -1 && advQScr.indexOf('approved and endorsed.') !== -1;
    record('PR-03_HUMANIZED_LABELS_AND_LOGOUT', actionLabelOk && logoutOk && viewLabelOk,
      'actionLabel=' + (firstHist ? firstHist.action_label : 'none') + ' logoutRedirect=' + logoutOk + ' viewLabel=' + viewLabelOk);

    // PR-04: Simplified Upload UX & Human-Readable File Sizes on IMA01594
    var stuWGr = new GlideRecord('sp_widget');
    stuWGr.get('id', 'im-student-applications');
    var stuHtml = String(stuWGr.getValue('template') || '');
    var stuCli = String(stuWGr.getValue('client_script') || '');
    var cards = (stuDetails.detailData && stuDetails.detailData.requirement_cards) || [];
    var hasReadableSize = false;
    var allLocked = cards.length > 0;
    for (var ci = 0; ci < cards.length; ci++) {
      if (cards[ci].status_label !== 'Verified (Locked)') allLocked = false;
      var atts = cards[ci].attachments || [];
      for (var ai = 0; ai < atts.length; ai++) {
        var sd = String(atts[ai].size_display || '');
        if (sd.indexOf('KB') !== -1 || sd.indexOf('MB') !== -1 || sd.indexOf(' B') !== -1) hasReadableSize = true;
      }
    }
    var uxOk = stuHtml.indexOf('ng-click="c.uploadEvidenceFile') === -1 &&
      stuHtml.indexOf('Add or Update Evidence Record') === -1 &&
      stuHtml.indexOf('Upload Document') !== -1 &&
      stuHtml.indexOf('c.hasActiveUploads(app)') !== -1 &&
      stuCli.indexOf('c.uploadingMap = {}') !== -1 &&
      hasReadableSize && allLocked;
    record('PR-04_SIMPLIFIED_UPLOAD_UX_AND_SIZES', uxOk,
      'cards=' + cards.length + ' readableSize=' + hasReadableSize + ' allLocked=' + allLocked);

    // PR-05: Auto-Create Evidence on Upload + Validation + No Auto-Resubmit (isolated temp test)
    imp.impersonate(origUser);
    var uStuB = new GlideRecord('sys_user'); uStuB.get('user_name', 'im_student_b');
    var pStuB = new GlideRecord('x_2320703_internma_profile');
    pStuB.addQuery('user', uStuB.getUniqueValue());
    pStuB.query();
    var profBId = pStuB.next() ? pStuB.getUniqueValue() : '';
    var backendPlcId = '579a030183cd9b503bd6c7b6feaad326';
    var reqGr = new GlideRecord('x_2320703_internma_req');
    reqGr.addQuery('placement', backendPlcId);
    reqGr.addQuery('requirement_type', 'document');
    reqGr.setLimit(1);
    reqGr.query();
    var reqId = reqGr.next() ? reqGr.getUniqueValue() : '';
    var tmpAppId = '';
    var autoUploadOk = false, badFileBlocked = false, noAutoResubmit = false, crossStudentBlocked = false;

    if (profBId && reqId) {
      try {
        var tmpApp = new GlideRecord('x_2320703_internma_app');
        tmpApp.initialize();
        tmpApp.setValue('student', profBId);
        tmpApp.setValue('placement', backendPlcId);
        tmpApp.setValue('state', 'awaiting_information');
        tmpApp.setWorkflow(false);
        tmpAppId = String(tmpApp.insert() || '');

        // 1. Auto-create evidence & upload valid PDF as im_student_b
        imp.impersonate(uStuB.getUniqueValue());
        var pdfB64 = GlideStringUtil.base64Encode('%PDF-1.4\n1 0 obj\n<<>>\nendobj\ntrailer\n<<>>\n%%EOF\n');
        var upRes = runWidgetServer('im-student-applications', {
          action: 'uploadEvidenceFile',
          appId: tmpAppId,
          requirementId: reqId,
          fileName: 'Demo_Endorsement_Test.pdf',
          base64Data: pdfB64
        });
        autoUploadOk = !upRes.errorMsg && upRes.detailData && (upRes.detailData.evidence || []).length === 1 &&
          ((upRes.detailData.evidence[0].attachments || []).length === 1);

        // 2. Reject invalid file content
        var badRes = runWidgetServer('im-student-applications', {
          action: 'uploadEvidenceFile',
          appId: tmpAppId,
          requirementId: reqId,
          fileName: 'fake.pdf',
          base64Data: GlideStringUtil.base64Encode('NOT_A_PDF_FILE')
        });
        badFileBlocked = !!badRes.errorMsg;

        // 3. Verify state stayed awaiting_information (did NOT auto-resubmit)
        imp.impersonate(origUser);
        var chkApp = new GlideRecord('x_2320703_internma_app');
        noAutoResubmit = chkApp.get(tmpAppId) && String(chkApp.getValue('state')) === 'awaiting_information';

        // 4. Cross-student upload attempt denied
        imp.impersonate(uReyes.getUniqueValue());
        var xRes = runWidgetServer('im-student-applications', {
          action: 'uploadEvidenceFile',
          appId: tmpAppId,
          requirementId: reqId,
          fileName: 'unauth.pdf',
          base64Data: pdfB64
        });
        crossStudentBlocked = !!xRes.errorMsg;
      } finally {
        imp.impersonate(origUser);
        if (tmpAppId) {
          var delEv = new GlideRecord('x_2320703_internma_evidence');
          delEv.addQuery('application', tmpAppId);
          delEv.query();
          var gsa = new GlideSysAttachment();
          while (delEv.next()) {
            var dAtt = new GlideRecord('sys_attachment');
            dAtt.addQuery('table_name', 'x_2320703_internma_evidence');
            dAtt.addQuery('table_sys_id', delEv.getUniqueValue());
            dAtt.query();
            while (dAtt.next()) gsa.deleteAttachment(dAtt.getUniqueValue());
            delEv.setWorkflow(false);
            delEv.deleteRecord();
          }
          var delApp = new GlideRecord('x_2320703_internma_app');
          if (delApp.get(tmpAppId)) {
            delApp.setWorkflow(false);
            delApp.deleteRecord();
          }
        }
      }
    }
    record('PR-05_AUTO_CREATE_UPLOAD_AND_SECURITY', autoUploadOk && badFileBlocked && noAutoResubmit && crossStudentBlocked,
      'autoCreate=' + autoUploadOk + ' badBlocked=' + badFileBlocked + ' noAutoResubmit=' + noAutoResubmit + ' crossStuBlocked=' + crossStudentBlocked);

  } finally {
    imp.impersonate(origUser);
  }

  var passed = 0, failed = 0;
  for (var i = 0; i < results.length; i++) {
    if (results[i].ok) passed++; else failed++;
  }
  gs.print('PRESENTATION_READINESS_SUMMARY passed=' + passed + ' failed=' + failed + ' total=' + results.length);
  if (failed > 0) throw new Error('Presentation Readiness Suite failed (' + failed + ' failures).');
})();
