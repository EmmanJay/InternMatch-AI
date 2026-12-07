// InternMatch AI — Final System Refinement Verification Suite (Global)
// Verifies Priority Zero demo continuity, data sanitization, PHT/file-size helpers,
// global CSS/UI refinements, Adviser section filter authorization, and Admin combined filters.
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
    // FR-01: Priority Zero Demo Account Continuity & Admin Display Name
    var stuU = new GlideRecord('sys_user');
    var advU = new GlideRecord('sys_user');
    var admU = new GlideRecord('sys_user');
    var sysAdm = new GlideRecord('sys_user');
    var stuOk = stuU.get('user_name', 'demo.stu.reyes') && stuU.getValue('active') == '1' && stuU.getValue('locked_out') != '1';
    var advOk = advU.get('user_name', 'demo.adv.villanueva') && advU.getValue('active') == '1' && advU.getValue('locked_out') != '1';
    var admOk = admU.get('user_name', 'im_admin') && admU.getValue('active') == '1' && admU.getValue('locked_out') != '1' && String(admU.getValue('name')) === 'Maria Cristina Ramos';
    var sysAdmOk = sysAdm.get('user_name', 'admin') && String(sysAdm.getValue('name')) !== 'Maria Cristina Ramos';
    record('FR-01_PRIORITY_ZERO_ACCOUNTS', stuOk && advOk && admOk && sysAdmOk,
      'stu=' + stuOk + ' adv=' + advOk + ' im_admin=' + String(admU.getValue('name')) + ' native_admin=' + String(sysAdm.getValue('name')));

    // FR-02: Demo Data Sanitization & Preserved IMA01580
    var badApp = new GlideRecord('x_2320703_internma_app');
    var badGone = !badApp.get('179a030183cd9b503bd6c7b6feaad32f');
    var goodApp = new GlideRecord('x_2320703_internma_app');
    var goodPreserved = goodApp.get('f13b474183cd9b503bd6c7b6feaad372') &&
      String(goodApp.getValue('state')) === 'placement_confirmed' &&
      String(goodApp.getValue('placement_outcome')) === 'placement_confirmed';
    var syncedCnt = 0;
    var sQ = new GlideRecord('x_2320703_internma_app');
    sQ.addQuery('number', 'IN', 'IMA01581,IMA01582,IMA01583,IMA01584,IMA01585,IMA01586,IMA01587,IMA01588,IMA01589');
    sQ.addNotNullQuery('section');
    sQ.query();
    while (sQ.next()) syncedCnt++;
    var reqCnt = 0;
    var rQ = new GlideRecord('x_2320703_internma_req');
    rQ.addQuery('placement', 'IN', '579a030183cd9b503bd6c7b6feaad326,939a030183cd9b503bd6c7b6feaad32b');
    rQ.query();
    while (rQ.next()) reqCnt++;
    record('FR-02_SANITIZATION_AND_PRESERVATION', badGone && goodPreserved && syncedCnt === 9 && reqCnt >= 3,
      'ima01579Gone=' + badGone + ' ima01580Preserved=' + goodPreserved + ' syncedApps=' + syncedCnt + '/9 reqs=' + reqCnt);

    // FR-03: Portal Shell CSS, Footer, Student Widgets Metadata
    var themeW = new GlideRecord('sp_theme');
    themeW.addQuery('name', 'CONTAINS', 'InternMatch');
    themeW.query();
    var themeCss = themeW.next() ? String(themeW.getValue('css_variables') || '') : '';
    var footerW = new GlideRecord('sp_header_footer');
    footerW.get('id', 'im-portal-footer');
    var footerHtml = String(footerW.getValue('template') || '');
    var profW = new GlideRecord('sp_widget');
    profW.get('id', 'im-student-profile');
    var profScr = String(profW.getValue('script') || '');
    var appW = new GlideRecord('sp_widget');
    appW.get('id', 'im-student-applications');
    var appHtml = String(appW.getValue('template') || '');
    var revW = new GlideRecord('sp_widget');
    revW.get('id', 'im-adviser-app-review');
    var revHtml = String(revW.getValue('template') || '');
    var revScr = String(revW.getValue('script') || '');

    var shellOk = themeCss.indexOf('.im-chip') !== -1 &&
      themeCss.indexOf('.im-tab.is-active') !== -1 &&
      themeCss.indexOf('align-items: start') !== -1 &&
      footerHtml.indexOf('x_2320703_internma') === -1 &&
      profScr.indexOf('cleanSubstantiveText') !== -1 &&
      appHtml.indexOf('Resubmit Application') !== -1 &&
      appHtml.indexOf('Member 3 Flow') === -1 &&
      revHtml.indexOf('!c.modal.host_accepted || !c.modal.institutional_verified') !== -1 &&
      revScr.indexOf('formatPht') !== -1 &&
      revScr.indexOf('formatFileSize') !== -1;
    record('FR-03_UI_METADATA_AND_HELPERS', shellOk,
      'chips=' + (themeCss.indexOf('.im-chip') !== -1) +
      ' tabActive=' + (themeCss.indexOf('.im-tab.is-active') !== -1) +
      ' footerClean=' + (footerHtml.indexOf('x_2320703_internma') === -1) +
      ' confirmGuard=' + (revHtml.indexOf('!c.modal.host_accepted || !c.modal.institutional_verified') !== -1));

    // FR-04: Student Home Featured Placements (no expired, no synthetic IM-PLC-*)
    imp.impersonate(stuU.getUniqueValue());
    var homeData = runWidgetServer('im-role-home', null);
    var featured = homeData.featuredPlacements || [];
    var hasExpiredOrSynth = false;
    var todayUtc = new GlideDate().getValue();
    for (var fi = 0; fi < featured.length; fi++) {
      var ft = String(featured[fi].title || '');
      var fd = String(featured[fi].deadline || '');
      if (ft.indexOf('IM-PLC-') === 0 || (fd && fd < todayUtc)) hasExpiredOrSynth = true;
    }
    record('FR-04_HOME_FEATURED_CLEAN', featured.length > 0 && !hasExpiredOrSynth,
      'featuredCount=' + featured.length + ' hasExpiredOrSynth=' + hasExpiredOrSynth);

    // FR-05: Adviser Section Filter & Authorization (impersonated demo.adv.villanueva)
    imp.impersonate(advU.getUniqueValue());
    var advInit = runWidgetServer('im-adviser-review', null);
    var assignedSecs = advInit.assignedSections || [];
    var secOk = assignedSecs.length > 0;
    var filteredOk = false;
    var unauthBlocked = false;
    if (secOk) {
      var firstSecId = assignedSecs[0].sys_id;
      var advFilt = runWidgetServer('im-adviser-review', { action: 'loadQueue', page: 1, pageSize: 10, stateFilter: 'all', searchText: '', sectionFilter: firstSecId });
      filteredOk = !advFilt.errorMsg && (advFilt.applications || []).length > 0;
      var advUnauth = runWidgetServer('im-adviser-review', { action: 'loadQueue', page: 1, pageSize: 10, stateFilter: 'all', searchText: '', sectionFilter: '00000000000000000000000000000000' });
      unauthBlocked = !!advUnauth.errorMsg || ((advUnauth.applications || []).length === 0);
    }
    record('FR-05_ADVISER_SECTION_FILTER_AND_AUTH', secOk && filteredOk && unauthBlocked,
      'assignedSections=' + assignedSecs.length + ' validFilterOk=' + filteredOk + ' unauthBlocked=' + unauthBlocked);

    // FR-06: Admin Combined Application Filters, Human Mode Labels, PHT Diagnostics & Enroll Modal
    imp.impersonate(admU.getUniqueValue());
    var admInit = runWidgetServer('im-admin-dashboard', null);
    var phtOk = !admInit.diagnostics.lastGenerationAt || String(admInit.diagnostics.lastGenerationAt).indexOf('PHT') !== -1;
    var admTab = runWidgetServer('im-admin-dashboard', { action: 'loadTab', tab: 'applications', filters: { appState: 'all' } });
    var hasLookups = (admTab.tabPayload.periods || []).length > 0 &&
      (admTab.tabPayload.allSections || []).length > 0 &&
      (admTab.lookups.advisers || []).length > 0;
    var firstApp = (admTab.tabPayload.applications || [])[0];
    var modeLabelOk = !firstApp || (firstApp.assignment_mode_display && firstApp.assignment_mode_display !== 'manual_fallback');
    // Test combined filter by adviser = demo.adv.villanueva
    var advFiltApps = runWidgetServer('im-admin-dashboard', {
      action: 'loadApplications', page: 1,
      filters: { appAdviser: advU.getUniqueValue(), appState: 'all' }
    });
    var allMatchAdv = true;
    var filtList = (advFiltApps.tabPayload && advFiltApps.tabPayload.applications) || [];
    for (var ai = 0; ai < filtList.length; ai++) {
      if (String(filtList[ai].adviser_name) !== 'Andrea Villanueva') allMatchAdv = false;
    }
    var admW = new GlideRecord('sp_widget');
    admW.get('id', 'im-admin-dashboard');
    var admHtml = String(admW.getValue('template') || '');
    var enrollModalOk = admHtml.indexOf('c.modal.studentSearch') !== -1 &&
      admHtml.indexOf('c.modal.sectionSearch') !== -1 &&
      admHtml.indexOf("(!c.modal.form.profileId || !c.modal.form.sectionId)") !== -1;

    record('FR-06_ADMIN_FILTERS_MODAL_AND_PHT', admInit.authorized && phtOk && hasLookups && modeLabelOk && filtList.length > 0 && allMatchAdv && enrollModalOk,
      'phtOk=' + phtOk + ' lookups=' + hasLookups + ' advFiltered=' + filtList.length + ' allMatchAdv=' + allMatchAdv + ' enrollModal=' + enrollModalOk);

  } finally {
    imp.impersonate(origUser);
  }

  var passed = 0, failed = 0;
  for (var i = 0; i < results.length; i++) {
    if (results[i].ok) passed++; else failed++;
  }
  gs.print('FINAL_REFINEMENT_SUITE_SUMMARY passed=' + passed + ' failed=' + failed + ' total=' + results.length);
  if (failed > 0) throw new Error('Final System Refinement Suite failed (' + failed + ' failures).');
})();
