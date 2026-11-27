# InternMatch AI — Member 3 Testing, Verification & Handoff Package

> **For Kean & His AI Assistant:** This file contains your native ServiceNow testing scripts (no SDK CLI required), mandatory manual UI acceptance tests (`W01`–`W09`), regression checks, Update Set export checklist, and BOTH permanent report templates (`03_MEMBER_3_TECHNICAL_REPORT.md` & `03_MEMBER_3_HANDOFF.md`).

## Table of Contents
1. [Testing Policy & Fixture Protection Rules](#1-testing-policy--fixture-protection-rules)
2. [Reusable Native ServiceNow Verification Scripts](#2-reusable-native-servicenow-verification-scripts)
3. [Mandatory Manual UI & Functionality Tests (`W01`–`W09`)](#3-mandatory-manual-ui--functionality-tests-w01w09)
4. [Member 1 & Member 2 Regression Checks](#4-member-1--member-2-regression-checks)
5. [Emman Reconciliation-Stage Verification Items](#5-emman-reconciliation-stage-verification-items)
6. [Update Set Export & Pre-Handoff Checklist](#6-update-set-export--pre-handoff-checklist)
7. [Permanent Report Template 1: `03_MEMBER_3_TECHNICAL_REPORT.md`](#7-permanent-report-template-1-03_member_3_technical_reportmd)
8. [Permanent Report Template 2: `03_MEMBER_3_HANDOFF.md`](#8-permanent-report-template-2-03_member_3_handoffmd)

---

## 1. Testing Policy & Fixture Protection Rules
- **Statuses Only:** **`PASS`**, **`FAIL`**, **`BLOCKED`**, **`NOT RUN`**. Never invent results or mark `BLOCKED` (like live AI extraction or disabled PDI inbound email) as `PASS`.
- **Impersonation Required:** Always impersonate `im_student_a`, `im_student_b`, `im_adviser_1`, `im_adviser_2`, or `im_admin` for role/UI verification — never use platform `admin` as proof of student/adviser ACLs.
- **Retained Fixtures (NEVER Delete or Reset):**
  - Users: `im_student_a`, `im_student_b`, `im_adviser_1`, `im_adviser_2`, `im_admin`
  - Placements/Reqs: `IM-PLC-ELIGIBLE-1`, `IM-PLC-ELIGIBLE-2`, `IM-PLC-INELIGIBLE-1`, `IM-PLC-UNAPPROVED-1`, `IM-REQ-DOC-1`, `IM-REQ-OTHER-1`, `IM-REQ-YR4`
  - Historical records: `im_student_a` profile `4142792583f813103bd6c7b6feaad3a4`, withdrawn apps `IMA01048`, `IMA01191`, `IMA01303`, retained verified Application Evidence record `fe5cf16d833c13103bd6c7b6feaad34a` (`x_2320703_internma_evidence`, `verified: true`) with linked `sys_attachment` `7e5cf16d833c13103bd6c7b6feaad363` (`IM_S03_Synthetic_Evidence.pdf`).
  - Do **not** use failed historical evidence `f314752983f813103bd6c7b6feaad3e1` as valid evidence.
- **Use Fresh Synthetic Applications** for new workflow tests and clean up temporary scratch records afterward. Always restore `sn_atf.runner.enabled = false` and end impersonation after testing.
- **Email Truthfulness:** Outbound `sys_email` records prove notification generation in the PDI, **not** external inbox delivery.

---

## 2. Reusable Native ServiceNow Verification Scripts (No SDK Required)

Run these via **All -> System Definition -> Scripts - Background** (choose the exact scope noted; never leave scratch records behind).

### Native Script 1 — Baseline Scope, ACL, `ws_access=false` & Portal Page Role Audit
*Run in Scope: **`x_2320703_internma`*** (Read-only — makes zero changes):
```javascript
(function () {
    var SCOPE = 'x_2320703_internma';
    var tables = ['profile', 'placement', 'req', 'rec', 'app', 'evidence'];
    for (var i = 0; i < tables.length; i++) {
        var dbo = new GlideRecord('sys_db_object');
        dbo.addQuery('name', SCOPE + '_' + tables[i]);
        dbo.query();
        if (dbo.next()) {
            gs.info('[M3-AUDIT] table=' + dbo.getValue('name') + ' access=' + dbo.getValue('access') + ' ws_access=' + dbo.getValue('ws_access'));
        }
    }
    var acl = new GlideAggregate('sys_security_acl');
    acl.addQuery('sys_scope.scope', SCOPE);
    acl.addQuery('active', true);
    acl.addAggregate('COUNT');
    acl.query();
    if (acl.next()) gs.info('[M3-AUDIT] active_acls=' + acl.getAggregate('COUNT'));

    var pages = ['im_home', 'im_profile', 'im_placements', 'im_applications', 'im_adviser', 'im_admin', 'im_login'];
    for (var p = 0; p < pages.length; p++) {
        var pg = new GlideRecord('sp_page');
        pg.addQuery('id', pages[p]);
        pg.query();
        if (pg.next()) gs.info('[M3-AUDIT] page=' + pages[p] + ' public=' + pg.getValue('public'));
    }
})();
```

### Native Script 2 — Verified Attachment Protection Check (For Task `M3-11`)
*Run in Scope: **`global`** ONLY after Emman approves and you activate `IM_M3_Global_Attachment_Guard_v1`.* Tests that insert/rename/reassociation/delete on the linked `sys_attachment` (`7e5cf16d833c13103bd6c7b6feaad363`, `IM_S03_Synthetic_Evidence.pdf`) of retained verified Application Evidence record `fe5cf16d833c13103bd6c7b6feaad34a` (`x_2320703_internma_evidence`) are aborted AND the original binary remains intact:
```javascript
(function () {
    var VER_EV_ID = 'fe5cf16d833c13103bd6c7b6feaad34a';
    var origAtt = new GlideRecord('sys_attachment');
    origAtt.addQuery('table_name', 'x_2320703_internma_evidence');
    origAtt.addQuery('table_sys_id', VER_EV_ID);
    origAtt.query();
    if (!origAtt.next()) {
        gs.info('[M3-ATT-TEST] FAIL - Original verified attachment missing before test!');
        return;
    }
    var origAttId = origAtt.getUniqueValue();
    var origName = String(origAtt.getValue('file_name') || '');
    var origBytes = new GlideSysAttachment().getContent(origAtt);

    // 1. Attempt rename
    origAtt.setValue('file_name', 'TAMPERED_' + origName);
    var renameRes = origAtt.update();
    gs.info('[M3-ATT-TEST] rename_blocked=' + (!renameRes));

    // 2. Attempt reassociation
    var reassoc = new GlideRecord('sys_attachment');
    if (reassoc.get(origAttId)) {
        reassoc.setValue('table_name', 'incident');
        var reassocRes = reassoc.update();
        gs.info('[M3-ATT-TEST] reassociation_blocked=' + (!reassocRes));
    }

    // 3. Attempt delete
    var delGr = new GlideRecord('sys_attachment');
    if (delGr.get(origAttId)) {
        var delRes = delGr.deleteRecord();
        gs.info('[M3-ATT-TEST] delete_blocked=' + (!delRes));
    }

    // 4. Verify original attachment & binary content still intact
    var verifyGr = new GlideRecord('sys_attachment');
    var stillExists = verifyGr.get(origAttId);
    var afterBytes = stillExists ? new GlideSysAttachment().getContent(verifyGr) : '';
    gs.info('[M3-ATT-TEST] intact=' + (stillExists && String(verifyGr.getValue('file_name')) === origName && afterBytes === origBytes));
})();
```

---

## 3. Mandatory Manual UI & Functionality Tests (`W01`–`W09`)

Capture screenshots externally (never commit raw screenshots to Git). Use fresh synthetic applications on `IM-PLC-ELIGIBLE-1` / `IM-PLC-ELIGIBLE-2`.

| Test ID | Scenario | Identity | Actions | Expected Result | Screenshot |
|---|---|---|---|---|---|
| **W01** | Adviser assignment & review queue | `im_student_a` -> `im_admin` -> `im_adviser_1` | Student A applies via `/internmatch?id=im_placements`; Admin assigns `im_adviser_1` & clicks `Assign Adviser & Start Review`; Adviser 1 opens `/internmatch?id=im_adviser`. | State becomes `Under Adviser Review`, assigned to `im_adviser_1`, visible in Adviser 1 queue, outbound `sys_email` logged. | `W01_adviser_review.png` |
| **W02** | Request information | `im_adviser_1` | Open assigned app, enter `adviser_request_notes`, click `Request Information`. | State becomes `Awaiting Information`; notes saved; outbound `sys_email` logged for Student A; visible in Student A portal. | `W02_request_information.png` |
| **W03** | Student resubmission (runtime actor-context test) | `im_student_a` -> `im_adviser_1` | Student A opens `/internmatch?id=im_applications`, uploads missing evidence PDF (if needed), enters resubmission response & saves. | **Runtime-verify** that `IM – Resume Adviser Review` (`Run As: User who initiates session`) preserves `isOwnerStudent`, returns state to `Under Adviser Review`, stamps `resubmitted_at`, and notifies Adviser 1. If native Flow cannot preserve `isOwnerStudent`, mark `BLOCKED` and escalate to Emman (never switch to System User). | `W03_resubmission.png` |
| **W04** | Approve & reject | `im_adviser_1` | On two separate assigned apps: approve one (`Approve Application`) and reject one with `reason` (`Reject Application`). | `Approved` (institutional endorsement only — **not** `Placement Confirmed`) and `Rejected` recorded with `decision_at`, reason, and `sys_email` logs. | `W04_approve_and_reject.png` |
| **W05** | Placement confirmation positive & negative guards (Phase 5, Steps 13–14) | `im_adviser_1`, `im_adviser_2`, `im_student_a` | **Negative:** Confirm `Approved` != `Placement Confirmed`; attempt `Confirm Placement` with (a) missing `host_accepted`, (b) missing `host_acceptance_ref`, (c) missing `institutional_verified`, (d) unverified mandatory evidence (`IM-REQ-DOC-1`/`IM-REQ-OTHER-1`), (e) unauthorized actor (`im_adviser_2`/`im_student_a`), and (f) full capacity (`confirmed == capacity`). **Positive:** Satisfy all prerequisites and click `Confirm Placement` as `im_adviser_1`. | All negative attempts blocked server-side; positive attempt succeeds (`Placement Confirmed`, `confirmed_by`/`confirmed_at`/`placement_outcome`/`outcome_at` stamped, `IM – Placement Confirmation Notification` logged once in `sys_email`). | `W05_host_acceptance.png` |
| **W06** | Withdrawal & outcomes | `im_student_a` & `im_adviser_1` | Student A withdraws separate apps from `Submitted`, `Under Adviser Review`, and `Awaiting Information`; attempts withdrawal from `Approved`. Adviser records `Not Placed` / `Completed` outcomes on eligible apps. | First 3 withdrawals permitted & audited; `Approved` withdrawal denied; outcomes separate & non-reversible. | `W06_withdraw_restrictions.png` |
| **W07** | Cross-user negative authorization | `im_student_b` & `im_adviser_2` | Student B attempts to read/withdraw/resubmit Student A's app; Unassigned Adviser 2 attempts to open/approve/reject Student A's app. | All unauthorized actions denied server-side. | `W07_cross-user_authorization.png` |
| **W08** | Notifications & scheduled reminders (Phase 6, Step 15) | `im_admin` | Trigger `IM – Application Follow-up Reminders` on a stale test case, inspect `sysevent`/`sys_email`/`reminder_count`, and run immediately again. | 1 reminder logged & `reminder_count` incremented; immediate rerun sends **0** duplicates. Disclose external email limitation honestly. | `W08_notifications_and_reminders.png` |
| **W09** | Admin supervision dashboard | `im_admin` & `im_student_a` | Admin opens `/internmatch?id=im_admin` + native reports and compares counts with table lists; Student A attempts direct URL `/internmatch?id=im_admin`. | Admin counts accurate; Student A denied server-side. | `W09_admin_dashboard.png` |

---

## 4. Member 1 & Member 2 Regression Checks (Kean Executes Natively)
Before handoff, confirm existing Member 1 & Member 2 functionality still works cleanly:
1. `im_student_a` can open `/internmatch?id=im_profile`, edit & save profile, and fake `.pdf` upload is still rejected.
2. `im_student_a` can open `/internmatch?id=im_placements`, sees approved placements & `85% (Mock)` before `35% (Mock)`, and duplicate active application is still blocked.
3. `im_student_a` can open `/internmatch?id=im_applications`, retained verified Application Evidence record `fe5cf16d833c13103bd6c7b6feaad34a` on `IMA01048` (with linked `sys_attachment` `7e5cf16d833c13103bd6c7b6feaad363`, `IM_S03_Synthetic_Evidence.pdf`) remains **Verified (Locked)**, and `IMA01048`/`IMA01191`/`IMA01303` were not reset.
4. Native Script 1 confirms all 6 tables retain `package_private` and `ws_access=false`.

---

## 5. Emman Reconciliation-Stage Verification Items (Not Required from Kean)
The following SDK-CLI verification checks cannot be run without local SDK access and will be executed by **Emman** during post-Member-3 reconciliation on `feature/workflow`:
- `now-sdk build` and `now-sdk build --frozenKeys`
- Controlled `now-sdk install -a internmatch-pdi` survival verification
- `testing/member_1/02_test_cross_scope_global.js` & `03_test_invariants_scoped.js`
- `testing/member_2/01_test_portal_metadata_and_security.js` & `02_test_portal_runtime_security.js`
- Full Member 1 impersonated ATF suite `[IM-ATF-M1] 01`–`08`

---

## 6. Update Set Export & Pre-Handoff Checklist
- [ ] Every scoped Member 3 artifact is captured in `IM_M3_Workflow_Security_v1` (Scope `InternMatch AI`)
- [ ] `IM_M3_Workflow_Security_v1` marked **Complete** and exported to `IM_M3_Workflow_Security_v1.xml`
- [ ] Any approved `global`-scope attachment guard captured in separate `IM_M3_Global_Attachment_Guard_v1` (Scope `Global`), marked **Complete**, and exported to `IM_M3_Global_Attachment_Guard_v1.xml`
- [ ] Uncaptured Reports/Dashboards exported as XML backups and listed in inventory
- [ ] Zero unauthorized edits to Member 1/2 SDK-managed records (any coordinated edit explicitly logged with `sys_id`)
- [ ] All `W01`–`W09`, negative auth tests, and M1/M2 native regressions PASS (legitimate `BLOCKED` items honestly disclosed)
- [ ] Strict verified attachment protection verified (or explicitly flagged as release blocker if pending approval)
- [ ] Phase 2 `InternMatchDocumentProcessor` contract documented for Member 4 (no hardcoded production mocks)
- [ ] Retained synthetic fixtures (`im_*`, `IM-PLC-*`, `IMA01048`, `IMA01191`, `IMA01303`, `fe5cf16d...`) intact; `sn_atf.runner.enabled = false`
- [ ] Both permanent reports (`03_MEMBER_3_TECHNICAL_REPORT.md` & `03_MEMBER_3_HANDOFF.md`) completed

---

## 7. Permanent Report Template 1: `03_MEMBER_3_TECHNICAL_REPORT.md`

*(Update this single file continuously throughout implementation — never create separate reports per stage or defect.)*

```markdown
# MEMBER 3 (WORKFLOW & SECURITY) — TECHNICAL REPORT

- **Member:** 3 (Kean — Native ServiceNow Development; Emman — SDK Reconciliation)
- **Target PDI:** `https://dev488399.service-now.com`
- **Application Scope:** `x_2320703_internma` (`sys_id: d9a1a8db960f45ce9069ceacb22ba990`)
- **Preceding Baseline:** Member 2 Integrated `main` `074a48f39f820722200642c3f8b4d2733a101e0b` (deployed `247728f2841ac711e8aca6b1b45e3bf5c1b57be6`)
- **Scoped Update Set:** `IM_M3_Workflow_Security_v1` (`sys_id: __________`)
- **Separate Global Update Set (if approved):** `IM_M3_Global_Attachment_Guard_v1` (`sys_id: __________` / N/A)
- **Current Stage / Status:** __________
- **Date:** __________

## 1. Implementation Summary (Tasks M3-00 to M3-12)
| Task ID | Phase/Step | Status (PASS/FAIL/BLOCKED/NOT RUN) | Summary |
|---|---|---|---|
| M3-00 | Setup | | |
| M3-01 | Phase 1 | | |
| M3-02 | Phase 4 | | |
| M3-03 | Phase 4 | | |
| M3-04 | Phase 7 | | |
| M3-05 | Phase 7 | | |
| M3-06 | Phase 5 | | |
| M3-07 | Phase 8 | | |
| M3-08 | Phase 6 | | |
| M3-09 | Phase 2 | | |
| M3-10 | Phase 9 | | |
| M3-11 | Deferred Blocker | | |
| M3-12 | Handoff | | |

## 2. Complete Configuration Inventory (For Emman SDK Reconciliation)
| Artifact Name | Table | Scope | `sys_id` | Update Set | Action (Created/Modified) | Dependencies / Reconciliation Notes |
|---|---|---|---|---|---|---|
| | | | | | | |

## 3. Native Automated & Scripted Verification Results
- Native Script 1 (ACL & `ws_access=false` audit): __________
- Native Script 2 (Verified Attachment Guard): __________
- Reminder deduplication check: __________
- Flow execution health (`sys_flow_context`): __________

## 4. Mandatory Manual UI Verification (`W01`–`W09`)
| Test ID | Result | Identity | Test Record ID(s) | Screenshot | Observed Outcome |
|---|---|---|---|---|---|
| W01 | | | | | |
| W02 | | | | | |
| W03 | | | | | |
| W04 | | | | | |
| W05 | | | | | |
| W06 | | | | | |
| W07 | | | | | |
| W08 | | | | | |
| W09 | | | | | |

## 5. Member 1 & Member 2 Regression Checks
- Profile/resume validation, Placements/mock ordering, Applications/verified lock (`fe5cf16d...`), retained fixtures intact: __________

## 6. Defect History & Resolutions
| Defect ID | Severity | Discovery | Root Cause | Resolution | Retest Result |
|---|---|---|---|---|---|
| | | | | | |

## 7. Security Findings, Email/Inbound Limitations & Member 4 Contracts
- Verified attachment protection status & approval record: __________
- PDI outbound/inbound email status: __________
- Phase 2 `InternMatchDocumentProcessor` contract & mock status: __________
- Non-atomic capacity limitation retained for final team release review.

## 8. Post-Member-3 SDK Reconciliation & GitHub Integration (Completed by Emman)
*(To be appended by Emman after reconciling `IM_M3_Workflow_Security_v1.xml` into `feature/workflow` and merging to `main`.)*
```

---

## 8. Permanent Report Template 2: `03_MEMBER_3_HANDOFF.md`

```markdown
# MEMBER 3 — HANDOFF CHECKLIST AND INTEGRATION CONTRACT

- **Member:** 3 (WORKFLOW & SECURITY — Kean native PDI development; Emman SDK reconciliation)
- **Preceding Baseline:** `02_MEMBER_2_HANDOFF.md` (`main` `074a48f`, deployed `247728f`)
- **Scoped Update Set Export:** `IM_M3_Workflow_Security_v1.xml` (`sys_id: __________`)
- **Separate Global Update Set Export (if approved):** `IM_M3_Global_Attachment_Guard_v1.xml` (`sys_id: __________` / N/A)
- **Uncaptured Native XML Backups (if any):** __________
- **Companion Technical Report:** `project-guide/HANDOFFS/03_MEMBER_3_TECHNICAL_REPORT.md`
- **Date:** __________

## 1. Verification Summary (`W01`–`W09` & Security)
- `W01`–`W09`: __________
- Negative authorization & isolation: __________
- Strict verified attachment protection (advisers/admins/server scripts): __________
- Member 1 & Member 2 native regressions: __________

## 2. Member 4 (AI Integration) Contracts Established
- **Extraction Flow:** `IM – Extract Student Resume` (`sys_id: __________`, Run As: System User)
- **Hook Script Include:** `InternMatchDocumentProcessor.processResume(profileSysId, attachmentSysId)` (`sys_id: __________`)
- **Return Contract:** `{ success: boolean, status: 'completed'|'failed', error: string, data: Object|null }`
- **Current Stub Behavior:** Safe non-fabricating failure message until Member 4 connects live external AI REST service.

## 3. Reconciliation Deliverables for Emman
- [ ] `IM_M3_Workflow_Security_v1.xml` exported & verified
- [ ] `IM_M3_Global_Attachment_Guard_v1.xml` exported & verified (if approved)
- [ ] Complete configuration inventory (`table`, `name`, `sys_id`, `created/modified`) in Technical Report
- [ ] All `W01`–`W09` screenshots saved externally
- [ ] Retained fixtures intact; `sn_atf.runner.enabled = false`

## 4. Remaining Limitations & Emman Reconciliation Gate
- SDK build (`--frozenKeys`), post-install survival check, Member 1 ATF `01`–`08`, Member 2 runtime security `02`, and `feature/workflow` -> `main` PR merge remain Emman's reconciliation deliverables before Member 4 (Jeremiah) begins.
- Non-atomic placement capacity enforcement and PDI email limitations retained for final release review.

**Kean Manual Handoff Decision:** READY FOR EMMAN RECONCILIATION / BLOCKED

**Kean Sign-Off / Date:** __________

**Emman Reconciliation & Member 4 Clearance Sign-Off / Date:** *(Completed by Emman after `feature/workflow` merges to `main`)*
```
