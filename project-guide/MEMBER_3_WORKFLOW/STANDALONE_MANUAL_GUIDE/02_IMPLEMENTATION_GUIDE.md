# InternMatch AI — Member 3 Sequential Manual Implementation Guide

> **For Kean & His AI Assistant:** Follow stages **Stage 0 -> Stage 9** sequentially, one task at a time. Every task preserves traceability to the original 9 capstone phases (22 steps) while respecting actual ServiceNow runtime dependencies and Member 1/2 contracts (`03_TECHNICAL_REFERENCE.md`).

## Table of Contents & Implementation Order
| Stage | Task ID | Original Phase & Official Name / Step(s) | Deliverable |
|---|---|---|---|
| **Stage 0** | `M3-00` | Setup & Update Set | Select Scope `InternMatch AI` + Create/Activate `IM_M3_Workflow_Security_v1` |
| **Stage 1** | `M3-01` | Phase 1 — Student Portal: Profile Submission (Steps 1–3; M3 ACL gate) | Student Ownership ACL & Role Authorization Audit (no weakening of M1 controls) |
| **Stage 2** | `M3-02` | Phase 4 — Application Submission and Adviser Approval (Steps 10–11) | Admin-Authorized Adviser Assignment & Routing (`submitted -> under_adviser_review`) + `IM – Internship Application Approval` Notification Flow |
| **Stage 2** | `M3-03` | Phase 4 — Application Submission and Adviser Approval (Steps 12a–12b) | Assigned-Adviser Review UI Actions (`Approve Application`, `Reject Application`, `Request Information`) + Outbound Notifications |
| **Stage 3** | `M3-04` | Phase 7 — Student Updates and Inbound Email (Steps 16, 18) | Proposed Actor-Authorized Student Resubmission (`IM – Resume Adviser Review`: `awaiting_information -> under_adviser_review`; requires runtime actor-context testing) |
| **Stage 3** | `M3-05` | Phase 7 — Student Updates and Inbound Email (Step 17) | Restricted Inbound Email Feasibility Check & Conditional `IM – Process Application Reply` |
| **Stage 4** | `M3-06` | Phase 5 — Placement Confirmation and Communication (Steps 13–14) | Authorized `Confirm Placement` UI Action (host acceptance, ref, institutional verification, mandatory evidence, capacity; distinct from Adviser Approval) + `IM – Placement Confirmation Notification` |
| **Stage 4** | `M3-07` | Phase 8 — Withdrawal and Placement Outcome (Steps 19–20) | `Withdraw Application` Native UI Action + Withdrawal Notification + Authorized Outcome Recording (`Not Placed`, `Completed`) |
| **Stage 5** | `M3-08` | Phase 6 — Scheduled Follow-ups (Step 15) | `IM – Application Follow-up Reminders` (System User calling `InternMatchPendingService` with deduplication) |
| **Stage 6** | `M3-09` | Phase 2 — Back-End: Document Extraction (Steps 4–6; M3 trigger flow) | `IM – Extract Student Resume` Flow + `InternMatchDocumentProcessor` Contract Stub for Member 4 |
| **Stage 7** | `M3-10` | Phase 9 — Admin Supervision (Step 21) | Admin Supervision Reports, Flow Health & ACL Audit |
| **Stage 8** | `M3-11` | Phase 9 / Deferred M1 Mandatory Pre-Release Security Requirement | Strict Verified Attachment Protection (Requires Emman Approval for `global` Update Set `IM_M3_Global_Attachment_Guard_v1`) |
| **Stage 9** | `M3-12` | Phase 9 — Admin Supervision (Step 22) | Update Set Completion, XML Exports, Configuration Inventory & Handoff to Emman |

---

## Stage 0 — Native ServiceNow Setup & Update Set Preparation

### Task M3-00: Scope Selection & Dedicated Scoped Update Set (`IM_M3_Workflow_Security_v1`)
1. **Task ID / Phase Ref:** `M3-00` (Setup & Change Capture)
2. **Objective:** Configure the shared PDI so every Member 3 scoped change is cleanly captured in one dedicated Update Set.
3. **Prerequisites:** Admin login to `https://dev488399.service-now.com`; Member 2 integrated baseline live (`247728f`).
4. **Navigation:** Top-right Globe icon (Application Scope picker) -> select **`InternMatch AI`** (`x_2320703_internma`). Then open **All -> System Update Sets -> Local Update Sets** -> click **New**.
5. **Configuration Values:**
   - **Name:** `IM_M3_Workflow_Security_v1`
   - **Application:** `InternMatch AI` (verify auto-populated; must NOT be `Global`)
   - **State:** `In progress`
   - **Description:** `Member 3 Workflow and Security native configuration (Phases 1, 2, 4, 5, 6, 7, 8, 9)`
   - Click **Submit and Make Current**.
6. **Copyable Script:** N/A
7. **Expected Behavior:** Top-right Developer/Scope indicator shows Scope = `InternMatch AI` and Update Set = `IM_M3_Workflow_Security_v1`.
8. **Automated Verification:** Open `sys_update_set` list and confirm `IM_M3_Workflow_Security_v1` is `In progress` in application `InternMatch AI`.
9. **Manual Verification:** Confirm you NEVER switch to `Default` or `Global` Update Set while building Tasks `M3-01` through `M3-10`.
10. **Evidence:** Screenshot `M3_00_scope_and_update_set.png`.
11. **Criteria:** PASS = Scope `InternMatch AI` + active Update Set `IM_M3_Workflow_Security_v1`; FAIL = `Global` scope or `Default` Update Set active.
12. **Checkpoint:** Record Update Set `sys_id` in `03_MEMBER_3_TECHNICAL_REPORT.md`.
13. **Next Task:** `M3-01`.

---

## Stage 1 — Role & ACL Security Audit (Phase 1)

### Task M3-01: Audit Existing ACLs & Role Boundaries
1. **Task ID / Phase Ref:** `M3-01` / Phase 1 (Steps 1–3)
2. **Objective:** Verify all 83 Member 1 ACLs and 7 Member 2 portal page role restrictions are active and intact without weakening any control.
3. **Prerequisites:** `M3-00` complete.
4. **Navigation:** **All -> System Security -> Access Control (ACL)** -> filter `Application = InternMatch AI` and `Active = true`. Also inspect **Service Portal -> Pages** (`idSTARTSWITHim_`).
5. **Configuration Values:** Read-only audit first. Only add a **new** ACL if a genuine gap is found; **never** edit existing Member 1 ACLs without coordinating with Emman first.
6. **Copyable Script:** Use Native Script 1 in `04_TESTING_AND_HANDOFF.md` to verify ACL count, `ws_access=false`, and page roles.
7. **Expected Behavior:** 6 tables `package_private` + `ws_access=false`; `im_adviser` restricted to `.adviser`/`.admin`; `im_admin` restricted to `.admin`; `im_login` is the only `public=true` page.
8. **Automated Verification:** Run Native Script 1 (`04_TESTING_AND_HANDOFF.md`).
9. **Manual Verification:** Impersonate `im_student_a`, `im_student_b`, `im_adviser_1`, `im_adviser_2`, `im_admin` to confirm clean access boundaries.
10. **Evidence:** Script output + `M3_01_acl_audit.png`.
11. **Criteria:** PASS = 0 weakened ACLs, 0 unauthorized exposures; FAIL = any student accessing restricted page/record.
12. **Checkpoint:** Log audit result in `03_MEMBER_3_TECHNICAL_REPORT.md`.
13. **Next Task:** `M3-02`.

---

## Stage 2 — Application Routing & Adviser Review (Phase 4)

### Task M3-02: Adviser Assignment, Routing & `IM – Internship Application Approval` Flow
1. **Task ID / Phase Ref:** `M3-02` / Phase 4 (Steps 10–11)
2. **Objective:** Enable InternMatch Admins to explicitly assign an adviser and transition `submitted -> under_adviser_review`, and trigger `IM – Internship Application Approval` flow + adviser notification upon entering `under_adviser_review`.
3. **Prerequisites:** `M3-01` complete. **CRITICAL BACKEND AUTHORIZATION RULE (`application-before.ts`):** `submitted -> under_adviser_review` strictly requires **`isAdmin`** (`x_2320703_internma.admin` or platform admin) AND a non-empty `adviser`. An automated student-context Flow cannot perform this transition, and neither the Admin UI Action nor any Flow routing approach should be assumed proven until **runtime-verified** under impersonated `im_admin` (positive) and `im_student_a` / `im_adviser_1` (negative). If any native Flow-based routing attempt cannot preserve the required `isAdmin` actor authorization, **stop and coordinate a targeted integration correction with Emman** rather than weakening `application-before.ts`.
4. **Navigation:**
   - **UI Action:** **All -> System Definition -> UI Actions** -> **New** (Table: `x_2320703_internma_app`).
   - **Notification:** **All -> System Notification -> Email -> Notifications** -> **New** (Table: `x_2320703_internma_app`).
   - **Flow Designer:** **All -> Process Automation -> Flow Designer** -> **New -> Flow** (`IM – Internship Application Approval`).
5. **Configuration Values:**
   - **UI Action `Assign Adviser & Start Review`:** Table `x_2320703_internma_app`, Form button = `true`, Active = `true`, Condition: `current.state == 'submitted' && gs.hasRole('x_2320703_internma.admin')`.
   - **Flow `IM – Internship Application Approval`:** Application `InternMatch AI`, Run As = `System User` (for logging/notification only — does NOT perform adviser approval!), Trigger: Record Updated on `x_2320703_internma_app` when `Application State` changes to `Under Adviser Review` AND `Assigned Adviser` is not empty. Actions: (1) Send Email / Fire Event `x_2320703_internma.adviser_review_assigned` to `Assigned Adviser` containing `number`, `placement.title`, student program/year, and secure ServiceNow link (`/internmatch?id=im_adviser` and native record link); (2) Log flow execution.
   - **Event & Notification:** Register Event `x_2320703_internma.adviser_review_assigned` on `x_2320703_internma_app` and link Outbound Email Notification to `adviser` (check `sys_email` log for verification; never assume external delivery).
6. **Copyable Script (UI Action `Assign Adviser & Start Review`):**
   ```javascript
   (function () {
       if (!current.getValue('adviser')) {
           gs.addErrorMessage('Select an Assigned Adviser before starting adviser review.');
           action.setRedirectURL(current);
           return;
       }
       current.setValue('state', 'under_adviser_review');
       if (current.update()) {
           gs.addInfoMessage('Application ' + current.getValue('number') + ' routed to Under Adviser Review.');
       }
       action.setRedirectURL(current);
   })();
   ```
7. **Expected Behavior:** Admin selects `im_adviser_1`, clicks `Assign Adviser & Start Review` -> state becomes `under_adviser_review`, flow executes, outbound `sys_email` record generated for `im_adviser_1`, and app appears in `im_adviser_1`'s `/internmatch?id=im_adviser` queue.
8. **Automated Verification:** Query `sys_email` and `sys_flow_context` for the test application number.
9. **Manual Verification:** Execute `W01` (`04_TESTING_AND_HANDOFF.md`) using a fresh synthetic application submitted by `im_student_a`.
10. **Evidence:** `W01_adviser_review.png` + `sys_email` log screenshot + record `sys_id`s in inventory.
11. **Criteria:** PASS = state transitions cleanly, `im_adviser_1` sees app, `im_adviser_2` does not, 1 outbound `sys_email` logged; FAIL = non-admin allowed or duplicate emails.
12. **Checkpoint:** Confirm all created records appear in `IM_M3_Workflow_Security_v1` customer updates.
13. **Next Task:** `M3-03`.

### Task M3-03: Adviser Review UI Actions (`Approve`, `Reject`, `Request Information`) & Notifications
1. **Task ID / Phase Ref:** `M3-03` / Phase 4 (Steps 12a–12b)
2. **Objective:** Provide server-authorized UI Actions on `x_2320703_internma_app` exclusively for the **explicitly assigned adviser** (`current.getValue('adviser') == gs.getUserID()`), plus student outbound notifications on `Approved`, `Rejected`, and `Awaiting Information`.
3. **Prerequisites:** `M3-02` complete. Note from `03_TECHNICAL_REFERENCE.md`: `application-before.ts` strictly enforces `isPrevAssignedAdviser` (`previous.adviser == gs.getUserID()`), requires `reason` on `rejected`, and requires `adviser_request_notes` on `awaiting_information`.
4. **Navigation:** **System Definition -> UI Actions -> New** (create 3 separate form-button UI Actions on `x_2320703_internma_app`), plus **Notifications** triggered on state changes to `approved`, `rejected`, and `awaiting_information` (recipient: `student.user`).
5. **Configuration Values:**
   - Common Condition on all 3 UI Actions: `current.state == 'under_adviser_review' && current.getValue('adviser') == gs.getUserID()`
   - **UI Action 1 — `Approve Application`:** Sets `state = 'approved'`, informs adviser that approval is institutional endorsement only (not Placement Confirmed).
   - **UI Action 2 — `Reject Application`:** Requires non-empty `reason`, sets `state = 'rejected'`.
   - **UI Action 3 — `Request Information`:** Requires non-empty `adviser_request_notes`, sets `state = 'awaiting_information'`.
6. **Copyable Scripts:**
   - *Approve Application:*
     ```javascript
     (function () {
         current.setValue('state', 'approved');
         if (current.update()) {
             gs.addInfoMessage('Application ' + current.getValue('number') + ' approved (institutional endorsement recorded; host acceptance is still required for Placement Confirmed).');
         }
         action.setRedirectURL(current);
     })();
     ```
   - *Reject Application:*
     ```javascript
     (function () {
         if (!String(current.getValue('reason') || '').trim()) {
             gs.addErrorMessage('Enter a Decision / Status Reason before rejecting this application.');
             action.setRedirectURL(current);
             return;
         }
         current.setValue('state', 'rejected');
         if (current.update()) {
             gs.addInfoMessage('Application ' + current.getValue('number') + ' rejected.');
         }
         action.setRedirectURL(current);
     })();
     ```
   - *Request Information:*
     ```javascript
     (function () {
         if (!String(current.getValue('adviser_request_notes') || '').trim()) {
             gs.addErrorMessage('Enter Adviser Information Request notes specifying what is missing.');
             action.setRedirectURL(current);
             return;
         }
         current.setValue('state', 'awaiting_information');
         if (current.update()) {
             gs.addInfoMessage('Information requested from student for ' + current.getValue('number') + '.');
         }
         action.setRedirectURL(current);
     })();
     ```
7. **Expected Behavior:** Only `im_adviser_1` (assigned) sees/runs these actions; `im_adviser_2` (unassigned) and students are denied both in UI and server-side; `decision_at` is stamped automatically by M1 BR; notifications logged in `sys_email` for `student.user`.
8. **Automated Verification:** Verify `sys_email` records & negative actor checks (`04_TESTING_AND_HANDOFF.md`).
9. **Manual Verification:** Execute `W02`, `W04`, and `W07` (`04_TESTING_AND_HANDOFF.md`).
10. **Evidence:** `W02_request_information.png`, `W04_approve_and_reject.png`, `W07_cross-user_authorization.png`.
11. **Criteria:** PASS = assigned adviser succeeds, missing reason/notes blocked, unassigned adviser/student denied, `sys_email` logged once per transition; FAIL = unauthorized actor succeeds or `Approved` mistakenly sets `Placement Confirmed`.
12. **Checkpoint:** Record all UI Actions, Events, and Notifications in `03_MEMBER_3_TECHNICAL_REPORT.md`.
13. **Next Task:** `M3-04`.

---

## Stage 3 — Student Resubmission & Restricted Inbound Email (Phase 7)

### Task M3-04: Proposed Actor-Authorized Student Resubmission (`IM – Resume Adviser Review`)
1. **Task ID / Phase Ref:** `M3-04` / Phase 7 — Student Updates and Inbound Email (Steps 16, 18)
2. **Objective:** Implement and **runtime-verify** the `awaiting_information -> under_adviser_review` transition under the **owning student's authorized session** (preserving Member 1's `if (!isOwnerStudent)` guard) and notify the assigned adviser.
3. **Prerequisites:** `M3-03` complete. **CRITICAL BACKEND RULE & FEASIBILITY NOTE:** `application-before.ts:284` strictly requires `isOwnerStudent` for `awaiting_information -> under_adviser_review` — a **System User** Flow attempting to change `state` will be aborted. The `Run As: User who initiates session` Flow configuration below is a **proposed native implementation that is NOT yet runtime-verified** and **must be tested under actual impersonated `im_student_a` execution** on the PDI.
4. **Navigation:** **Process Automation -> Flow Designer -> New -> Flow** (`IM – Resume Adviser Review`), AND optional native UI Action `Resubmit for Adviser Review` on `x_2320703_internma_app`.
5. **Configuration Values (Proposed Actor-Authorized Approach — Requires Runtime Verification):**
   - **Flow `IM – Resume Adviser Review`:**
     - **Run As:** **`User who initiates session`** *(Proposed — must be runtime-tested under `im_student_a` to confirm the Flow preserves `isOwnerStudent` context!)*
     - **Trigger:** Record Updated on `x_2320703_internma_app` when `Application State` IS `Awaiting Information` AND `Student Resubmission Response` (`student_resubmission_notes`) CHANGES AND `Student Resubmission Response` IS NOT EMPTY.
     - **Action 1:** Update Record (`Trigger -> Placement Application Record`): set `Application State` = `Under Adviser Review`. *(Expected under initiating student session: `application-before.ts` evaluates `isOwnerStudent == true`, permits the transition, and automatically stamps `resubmitted_at`. Verify this actually succeeds at runtime!)*
     - **Action 2:** Fire Event / Send Notification to `Assigned Adviser` (`adviser`) with student's resubmission notes and queue link (`/internmatch?id=im_adviser`).
   - **Escalation & Fallback Rule (Mandatory):**
     - If Flow Designer `Run As: User who initiates session` succeeds on Action 1 (`state` update) but hits an ACL limitation on Action 2 (notification), split Action 2 into a separate Notification triggered when `state` changes from `Awaiting Information` to `Under Adviser Review`.
     - **If native Flow execution cannot preserve the required `isOwnerStudent` actor authorization for Action 1 at runtime, DO NOT switch Action 1 to System User and DO NOT weaken/bypass `application-before.ts`. Mark this Flow test `BLOCKED` and coordinate a targeted integration correction with Emman** (for example, adding a controlled portal resubmission transition in `student-applications.now.ts` or an approved scoped handler).
6. **Copyable Script (Optional Native UI Action `Resubmit for Adviser Review`):**
   ```javascript
   (function () {
       if (!String(current.getValue('student_resubmission_notes') || '').trim()) {
           gs.addErrorMessage('Please enter your Student Resubmission Response before resubmitting.');
           action.setRedirectURL(current);
           return;
       }
       current.setValue('state', 'under_adviser_review');
       if (current.update()) {
           gs.addInfoMessage('Application ' + current.getValue('number') + ' resubmitted for adviser review.');
       }
       action.setRedirectURL(current);
   })();
   ```
   *(Condition: `current.state == 'awaiting_information' && current.student.user == gs.getUserID()`)*
7. **Expected Behavior:** Student opens `/internmatch?id=im_applications`, enters resubmission notes on an `Awaiting Information` app (and optionally uploads supporting evidence PDF), clicks **Save Resubmission Notes** -> Flow executes as owning student -> state returns to `under_adviser_review`, `resubmitted_at` is stamped by M1 BR, `adviser_request_notes` preserved, and `im_adviser_1` is notified and sees the updated app.
8. **Automated Verification:** Verify `state == 'under_adviser_review'`, `resubmitted_at` non-empty, `sys_email` logged for `im_adviser_1`.
9. **Manual Verification:** Execute `W03` (`04_TESTING_AND_HANDOFF.md`) in the live portal as `im_student_a` and verify as `im_adviser_1`.
10. **Evidence:** `W03_resubmission.png` + `sys_flow_context` execution screenshot.
11. **Criteria:** PASS = state returns to `under_adviser_review` as owning student, `resubmitted_at` populated, adviser notified; FAIL = aborted by BR, System User bypass attempted, or `Student B` allowed to resubmit.
12. **Checkpoint:** Record Flow & Notification in inventory.
13. **Next Task:** `M3-05`.

### Task M3-05: Restricted Inbound Email Feasibility & Conditional `IM – Process Application Reply`
1. **Task ID / Phase Ref:** `M3-05` / Phase 7 (Step 17)
2. **Objective:** Check whether inbound email receiving is enabled/supported on `internmatch-pdi`; if supported, configure restricted `IM – Process Application Reply` Inbound Email Action that authenticates sender and logs comments only (never bypassing approval controls); if unsupported on PDI, document honestly as **BLOCKED (PDI Email Limitation)**.
3. **Prerequisites:** `M3-04` complete.
4. **Navigation:** **System Properties -> Email Properties** (`glide.email.read.active`) & **System Policy -> Email -> Inbound Actions**.
5. **Configuration Values:**
   - First check `glide.email.read.active`. If `false` or PDI lacks inbound mailbox routing, record `BLOCKED` honestly (do NOT fake PASS).
   - If creating the Inbound Action `IM – Process Application Reply` (Table `x_2320703_internma_app`, Type `Reply`): verify sender `sys_user` matches `current.student.user` or `current.adviser`; only append comment/notes — **never** allow email replies to set `state = 'approved'`, `placement_confirmed`, or bypass ACL/BR rules.
6. **Copyable Script (Inbound Action Guard):**
   ```javascript
   (function runAction(current, event, email, logger, classifier) {
       var senderId = String(gs.getUserID() || '');
       var isOwner = String(current.student.user || '') === senderId;
       var isAdv = String(current.getValue('adviser') || '') === senderId;
       if (!isOwner && !isAdv) {
           logger.log('IM Inbound Reply ignored: unauthorized sender for ' + current.getValue('number'));
           return;
       }
       // Safe comment/audit only; never bypass approval/confirmation controls
       current.work_notes = 'Authenticated email reply from ' + email.origemail + ': ' + String(email.body_text || '').substring(0, 1000);
       current.update();
   })(current, event, email, logger, classifier);
   ```
7. **Expected Behavior:** Either tested via ServiceNow Inbound Email simulator with verified sender match, OR honestly documented as `BLOCKED (PDI inbound email disabled)`.
8. **Automated Verification:** Query `sys_properties` for `glide.email.read.active`.
9. **Manual Verification:** Inspect Email Properties and `sys_email` (type `received`) if supported.
10. **Evidence:** Screenshot of Email Properties (`M3_05_email_properties.png`).
11. **Criteria:** PASS = verified safe reply handling with no approval bypass; BLOCKED = PDI inbound email disabled (acceptable if honestly disclosed).
12. **Checkpoint:** Record status in Technical Report.
13. **Next Task:** `M3-06`.

---

## Stage 4 — Placement Confirmation, Withdrawal & Outcomes (Phases 5 & 8)

### Task M3-06: `Confirm Placement` UI Action & `IM – Placement Confirmation Notification` Flow
1. **Task ID / Phase Ref:** `M3-06` / Phase 5 — Placement Confirmation and Communication (Steps 13–14)
2. **Objective:** Implement authorized `Confirm Placement` UI Action (`approved -> placement_confirmed`) enforcing the strict distinction between **Adviser Approval** (institutional endorsement only) and **Placement Confirmation** (host acceptance + acceptance reference + institutional verification + all mandatory `document`/`other` verified evidence + remaining placement capacity), and trigger `IM – Placement Confirmation Notification` to notify the student (with duplicate-prevention logging).
3. **Prerequisites:** `M3-03` complete. Note: Adviser Approval (`state = 'approved'`) NEVER implies confirmed placement and does NOT consume confirmed capacity.
4. **Navigation:** **System Definition -> UI Actions -> New** (`Confirm Placement` on `x_2320703_internma_app`) + **Process Automation -> Flow Designer -> New -> Flow** (`IM – Placement Confirmation Notification`, Run As = `System User` for notification/audit only) + Outbound Email Notification triggered when `state` changes to `placement_confirmed`.
5. **Configuration Values:**
   - **UI Action `Confirm Placement`:** Table `x_2320703_internma_app`, Form button = `true`, Active = `true`, Condition: `current.state == 'approved' && (current.getValue('adviser') == gs.getUserID() || gs.hasRole('x_2320703_internma.admin'))`.
   - **Prerequisites Enforced (UI Action + Member 1 `application-before.ts`):**
     1. Application is currently `approved` (endorsed by adviser) and actor is explicitly assigned adviser or `x_2320703_internma.admin`.
     2. `host_accepted == true` (host company has formally accepted the student).
     3. `host_acceptance_ref` is non-empty (verifiable host acceptance reference).
     4. `institutional_verified == true` (institutional placement requirements verified).
     5. Every mandatory `document` and `other` requirement on the placement (e.g., `IM-REQ-DOC-1`, `IM-REQ-OTHER-1`) has a linked `x_2320703_internma_evidence` record with `verified == true` (enforced server-side by Member 1 BR).
     6. Remaining placement capacity > 0 (`InternMatchEligibilityService.getConfirmedCount(placement) < placement.capacity`, enforced server-side by Member 1 BR).
   - **Flow `IM – Placement Confirmation Notification`:** Trigger when `x_2320703_internma_app.state` changes to `placement_confirmed`; sends outbound email to `student.user` containing `number`, `placement.title`, `placement.organization`, confirmation status, and documented next steps; logs notification activity to prevent unintended duplicate messages.
6. **Copyable Script (`Confirm Placement` UI Action):**
   ```javascript
   (function () {
       if (String(current.getValue('host_accepted')) !== '1' && String(current.getValue('host_accepted')) !== 'true') {
           gs.addErrorMessage('Host Accepted must be checked before confirming placement.');
           action.setRedirectURL(current);
           return;
       }
       if (!String(current.getValue('host_acceptance_ref') || '').trim()) {
           gs.addErrorMessage('Host Acceptance Reference is required before confirming placement.');
           action.setRedirectURL(current);
           return;
       }
       if (String(current.getValue('institutional_verified')) !== '1' && String(current.getValue('institutional_verified')) !== 'true') {
           gs.addErrorMessage('Institutional Requirements Verified must be checked before confirming placement.');
           action.setRedirectURL(current);
           return;
       }
       current.setValue('state', 'placement_confirmed');
       if (current.update()) {
           gs.addInfoMessage('Placement Confirmed for ' + current.getValue('number') + '.');
       }
       action.setRedirectURL(current);
   })();
   ```
7. **Expected Behavior:** Confirmation without host acceptance or unverified mandatory evidence (`IM-REQ-DOC-1`, `IM-REQ-OTHER-1`) is blocked by UI Action and M1 BR; once all prerequisites are satisfied, `state` becomes `placement_confirmed`, `placement_outcome` = `placement_confirmed`, `confirmed_by`/`confirmed_at`/`outcome_at` auto-stamped, and outbound notification logged in `sys_email`.
8. **Automated Verification:** Verify `sys_email` record and confirmed fields on `x_2320703_internma_app`.
9. **Manual Verification:** Execute `W05` (`04_TESTING_AND_HANDOFF.md`) testing BOTH blocked (missing host acceptance) and allowed (all prerequisites met) paths.
10. **Evidence:** `W05_host_acceptance.png`.
11. **Criteria:** PASS = blocked without prerequisites, succeeds with all prerequisites, `sys_email` logged once; FAIL = confirms without host acceptance or unverified mandatory evidence.
12. **Checkpoint:** Record UI Action & Notification in inventory.
13. **Next Task:** `M3-07`.

### Task M3-07: Withdrawal UI Action/Notification & Outcome Recording (`Not Placed`, `Completed`)
1. **Task ID / Phase Ref:** `M3-07` / Phase 8 (Steps 19–20)
2. **Objective:** Provide native `Withdraw Application` UI Action (for owning student in `submitted`/`under_adviser_review`/`awaiting_information`), withdrawal notification to assigned adviser, and authorized UI Actions/notifications for separate `placement_outcome` (`Mark Not Placed`, `Mark Completed`).
3. **Prerequisites:** `M3-06` complete.
4. **Navigation:** **System Definition -> UI Actions -> New** on `x_2320703_internma_app` + Outbound Notifications on `state == 'withdrawn'` (notify `adviser` if assigned + `student.user`) and `placement_outcome` changes to `not_placed` / `completed` (notify `student.user`).
5. **Configuration Values:**
   - **`Withdraw Application`:** Condition `current.student.user == gs.getUserID() && (current.state == 'submitted' || current.state == 'under_adviser_review' || current.state == 'awaiting_information')`.
   - **`Mark Not Placed`:** Condition `(current.getValue('adviser') == gs.getUserID() || gs.hasRole('x_2320703_internma.admin')) && current.placement_outcome != 'not_placed' && current.placement_outcome != 'completed' && (current.state == 'under_adviser_review' || current.state == 'approved' || current.state == 'rejected' || current.state == 'placement_confirmed')`.
   - **`Mark Completed`:** Condition `(current.getValue('adviser') == gs.getUserID() || gs.hasRole('x_2320703_internma.admin')) && current.state == 'placement_confirmed' && current.placement_outcome != 'completed' && current.placement_outcome != 'not_placed'`.
6. **Copyable Scripts:**
   - *Withdraw Application:*
     ```javascript
     (function () {
         if (!String(current.getValue('withdrawal_reason') || '').trim()) {
             gs.addErrorMessage('Enter a Withdrawal Reason before withdrawing.');
             action.setRedirectURL(current);
             return;
         }
         current.setValue('state', 'withdrawn');
         if (current.update()) {
             gs.addInfoMessage('Application ' + current.getValue('number') + ' withdrawn.');
         }
         action.setRedirectURL(current);
     })();
     ```
   - *Mark Not Placed:* `current.setValue('placement_outcome', 'not_placed'); current.update(); action.setRedirectURL(current);`
   - *Mark Completed:* `current.setValue('placement_outcome', 'completed'); current.update(); action.setRedirectURL(current);`
7. **Expected Behavior:** Student withdraws from all 3 allowed states (blocked from `approved`); `Not Placed` / `Completed` record on `placement_outcome` (never `state`), auto-stamp `outcome_at`, clear `active_pair_key`, and are non-reversible.
8. **Automated Verification:** Verify `sys_email` logs and non-reversibility.
9. **Manual Verification:** Execute `W06` (`04_TESTING_AND_HANDOFF.md`) with fresh synthetic applications (never touch `IMA01048`/`IMA01191`/`IMA01303`).
10. **Evidence:** `W06_withdraw_restrictions.png`.
11. **Criteria:** PASS = 3 allowed withdrawals succeed, `Approved` withdrawal denied, outcomes non-reversible & separate from `state`.
12. **Checkpoint:** Record UI Actions & Notifications in inventory.
13. **Next Task:** `M3-08`.

---

## Stage 5 — Scheduled Follow-ups (Phase 6)

### Task M3-08: `IM – Application Follow-up Reminders` Scheduled Job/Flow
1. **Task ID / Phase Ref:** `M3-08` / Phase 6 — Scheduled Follow-ups (Step 15)
2. **Objective:** Schedule a daily non-interactive check (running as **System User**) calling `InternMatchPendingService` to remind assigned advisers on stale `under_adviser_review` apps and students on stale `awaiting_information` apps with cooldown deduplication.
3. **Prerequisites:** `M3-03` complete.
4. **Navigation:** **All -> System Definition -> Scheduled Jobs -> New -> Automatically run a script of your choosing** (in Scope `InternMatch AI`) — OR Flow Designer Scheduled Flow (`Run As: System User`).
5. **Configuration Values:**
   - **Name:** `IM – Application Follow-up Reminders`
   - **Active:** `true` | **Run:** `Daily` (e.g., `08:00:00`)
   - Register Events: `x_2320703_internma.reminder_adviser_review` and `x_2320703_internma.reminder_awaiting_info` on `x_2320703_internma_app`, each linked to an Outbound Email Notification.
6. **Copyable Script (Scheduled Script Execution — Scope `x_2320703_internma`):**
   ```javascript
   (function () {
       var svc = new InternMatchPendingService();
       var staleDays = 3;
       var cooldownHours = 24;

       var pendingAdviser = svc.getPendingAdviserReviewApplications(staleDays, cooldownHours) || [];
       for (var i = 0; i < pendingAdviser.length; i++) {
           var rec = new GlideRecord('x_2320703_internma_app');
           if (rec.get(pendingAdviser[i].sys_id)) {
               gs.eventQueue('x_2320703_internma.reminder_adviser_review', rec, String(rec.getValue('adviser') || ''), rec.getValue('number'));
               svc.recordReminderSent(rec.getUniqueValue());
           }
       }

       var awaitingInfo = svc.getAwaitingInformationApplications(staleDays, cooldownHours) || [];
       for (var j = 0; j < awaitingInfo.length; j++) {
           var rec2 = new GlideRecord('x_2320703_internma_app');
           if (rec2.get(awaitingInfo[j].sys_id)) {
               gs.eventQueue('x_2320703_internma.reminder_awaiting_info', rec2, String(rec2.student.user || ''), rec2.getValue('number'));
               svc.recordReminderSent(rec2.getUniqueValue());
           }
       }
       gs.info('[IM-REMINDER] Processed pendingAdviser=' + pendingAdviser.length + ' awaitingInfo=' + awaitingInfo.length);
   })();
   ```
7. **Expected Behavior:** Running once emits 1 event/email per eligible stale app and increments `reminder_count` + stamps `last_reminder_at`; running a second time within 24 hours sends **0** duplicate reminders!
8. **Automated Verification:** Trigger safely via **Execute Now** (or test with `staleDays=0` on a scratch app), inspect `sysevent`, `sys_email`, `reminder_count`, and re-run immediately to prove deduplication (`0` duplicates).
9. **Manual Verification:** Execute `W08` (`04_TESTING_AND_HANDOFF.md`).
10. **Evidence:** `W08_notifications_and_reminders.png`.
11. **Criteria:** PASS = 1 event/email logged, `reminder_count` incremented, immediate re-run deduplicated; FAIL = duplicate reminders or authorization error.
12. **Checkpoint:** Record Scheduled Job, Events, and Notifications in inventory.
13. **Next Task:** `M3-09`.

---

## Stage 6 — Document Extraction Workflow Contract for Member 4 (Phase 2)

### Task M3-09: `IM – Extract Student Resume` Flow & `InternMatchDocumentProcessor` Contract Stub
1. **Task ID / Phase Ref:** `M3-09` / Phase 2 (Steps 4–6)
2. **Objective:** Build the Phase 2 extraction workflow trigger (`IM – Extract Student Resume`), consent & attachment validation, deduplication, status/error handling, and the `InternMatchDocumentProcessor` scoped Script Include **contract stub** so Member 4 (Jeremiah) can plug in live external AI REST extraction cleanly.
3. **Prerequisites:** `M3-00` complete. **Do NOT implement live external AI calls or hardcode fake student qualifications into production!**
4. **Navigation:** **System Definition -> Script Includes -> New** (`InternMatchDocumentProcessor`, Scope `InternMatch AI`, Accessible from `This application scope only`, Client callable = `false`) + **Process Automation -> Flow Designer -> New -> Flow** (`IM – Extract Student Resume`, Run As = `System User`).
5. **Configuration Values:**
   - **Flow `IM – Extract Student Resume`:**
     - **Run As:** `System User` (required to write system-managed `extraction_status`, `extraction_error`, `extracted_data_json`, `last_extracted_at`).
     - **Trigger:** Record Created on `sys_attachment` where `Table name` IS `x_2320703_internma_profile` AND `File name` ENDS WITH `.pdf` (or Subflow callable by profile extraction request).
     - **Guards:** Lookup parent `x_2320703_internma_profile`; verify `consent_given == true` and `extraction_status != 'processing'` (prevents duplicate concurrent runs!).
     - **Steps:** Set `extraction_status = 'processing'` & clear `extraction_error` -> call `new InternMatchDocumentProcessor().processResume(profileSysId, attachmentSysId)` -> if `result.success`, store `extracted_data_json`, set `extraction_status = 'completed'`, `last_extracted_at = now`; if `!result.success`, set `extraction_status = 'failed'`, `extraction_error = result.error`, log error (never fabricate data!).
6. **Copyable Script (`InternMatchDocumentProcessor` Contract Stub — Scope `x_2320703_internma`):**
   ```javascript
   var InternMatchDocumentProcessor = Class.create();
   InternMatchDocumentProcessor.prototype = {
       initialize: function () {},

       /**
        * Member 3 -> Member 4 Integration Contract.
        * Member 4 replaces the body below with live external AI REST call + structured JSON validation.
        * @param {string} profileSysId - sys_id of x_2320703_internma_profile
        * @param {string} attachmentSysId - sys_id of sys_attachment (PDF resume)
        * @returns {{ success: boolean, status: string, error: string, data: Object|null }}
        */
       processResume: function (profileSysId, attachmentSysId) {
           if (!profileSysId || !attachmentSysId) {
               return { success: false, status: 'failed', error: 'Missing profileSysId or attachmentSysId.', data: null };
           }
           // Non-production contract stub: never fabricates student qualification data.
           return {
               success: false,
               status: 'failed',
               error: 'External AI document extraction service is pending Member 4 integration.',
               data: null
           };
       },

       type: 'InternMatchDocumentProcessor'
   };
   ```
7. **Expected Behavior:** Consented PDF upload triggers flow -> checks consent -> sets `processing` -> calls `InternMatchDocumentProcessor.processResume()` -> cleanly transitions to `failed` with clear non-fabricated error message (and when tested with a temporary controlled synthetic mock in a scratch test, verifies `completed` path too, then restores the safe stub!).
8. **Automated Verification:** Verify `extraction_status` transitions, consent-false skip, and duplicate-trigger guard.
9. **Manual Verification:** Upload a sanitized PDF as `im_student_a` with `consent_given = false` (flow skips) and `consent_given = true` (flow runs and records safe `failed` pending-M4 message without fabricating data).
10. **Evidence:** `M3_09_extraction_contract.png` + `sys_flow_context` record.
11. **Criteria:** PASS = trigger, consent guard, dedup guard, safe failure handling verified; live AI extraction explicitly marked **BLOCKED (Member 4 dependency)** — never claim live AI PASS!
12. **Checkpoint:** Document exact contract in `03_MEMBER_3_HANDOFF.md`.
13. **Next Task:** `M3-10`.

---

## Stage 7 — Admin Supervision Reports & Flow Health (Phase 9)

### Task M3-10: Administrative Reports, Dashboard Verification & Flow Health
1. **Task ID / Phase Ref:** `M3-10` / Phase 9 (Step 21)
2. **Objective:** Create operational ServiceNow Reports for admins (Applications by State, Pending Adviser Reviews, Confirmed Placements, Extraction/Matching Failures) and verify `/internmatch?id=im_admin` counts match actual database records.
3. **Prerequisites:** `M3-08` complete.
4. **Navigation:** **Reports -> Create New** (in Scope `InternMatch AI`; share with role `x_2320703_internma.admin` only). Also inspect **Process Automation -> Flow Designer -> Executions** for flow health.
5. **Configuration Values:** Create concise reports on `x_2320703_internma_app` (group by `state`, filter `state=under_adviser_review`, filter `state=placement_confirmed`) and `x_2320703_internma_profile` (`extraction_status=failed`). **Important:** Check `sys_update_xml` after creating reports; if any dashboard/report artifact is not captured in `IM_M3_Workflow_Security_v1`, export its XML manually!
6. **Copyable Script:** N/A
7. **Expected Behavior:** `im_admin` sees accurate counts matching real records; `im_student_a` is denied access to admin reports and `/internmatch?id=im_admin`.
8. **Automated Verification:** Compare report/dashboard counts against table list counts.
9. **Manual Verification:** Execute `W09` (`04_TESTING_AND_HANDOFF.md`).
10. **Evidence:** `W09_admin_dashboard.png` + report `sys_id`s.
11. **Criteria:** PASS = counts accurate, student denied, zero broken flows.
12. **Checkpoint:** Record all Report/Dashboard `sys_id`s and XML export filenames.
13. **Next Task:** `M3-11`.

---

## Stage 8 — Mandatory Pre-Release Security Requirement: Strict Verified Attachment Protection

### Task M3-11: Verified Evidence Attachment Protection (STOP FOR EMMAN APPROVAL BEFORE `global` SCOPE!)
1. **Task ID / Phase Ref:** `M3-11` / Deferred Member 1 Mandatory Pre-Release Security Blocker
2. **Objective:** Prevent unauthorized attachment insert, update, rename, replacement, reassociation (both `current` and `previous` parent references!), deletion, and attachment-content (`sys_attachment_doc`) mutations on `verified == true` `x_2320703_internma_evidence` records for assigned advisers, scoped admins, and relevant ACL-bypassing server scripts — while preserving legitimate adviser `verified: true -> false` re-verification.
3. **Prerequisites:** **MANDATORY ESCALATION GATE:** Because `sys_attachment` and `sys_attachment_doc` are `global` tables and ServiceNow refuses cross-scope `setAbortAction(true)` from `x_2320703_internma`, **pause and obtain Emman's explicit approval** before creating a separate `Global` Update Set **`IM_M3_Global_Attachment_Guard_v1`**.
4. **Navigation (ONLY after Emman approves):**
   - Switch Scope to **`Global`**, create & activate Update Set **`IM_M3_Global_Attachment_Guard_v1`**.
   - Create Before Insert/Update/Delete Business Rule on **`sys_attachment`**: `IM - Global Block Verified Evidence Attachment Mutation`.
   - Create Before Insert/Update/Delete Business Rule on **`sys_attachment_doc`**: `IM - Global Block Verified Evidence Attachment Content Mutation`.
   - **Immediately switch back** to Scope `InternMatch AI` and Update Set `IM_M3_Workflow_Security_v1` when done!
5. **Configuration Values:**
   - **BR 1 (`sys_attachment`):** When = `before`, Insert = `true`, Update = `true`, Delete = `true`, Order = `100`, Condition: `current.table_name == 'x_2320703_internma_evidence' || (previous && previous.table_name == 'x_2320703_internma_evidence')`.
   - **BR 2 (`sys_attachment_doc`):** When = `before`, Insert = `true`, Update = `true`, Delete = `true`, Order = `100`.
6. **Copyable Scripts (Review with Emman before activating):**
   - *BR 1 (`sys_attachment` — checks both `current` and `previous` `table_sys_id` to block reassociation!):*
     ```javascript
     (function executeRule(current, previous /*null when async*/) {
         function isEvidenceVerified(evId) {
             if (!evId) return false;
             var ev = new GlideRecord('x_2320703_internma_evidence');
             if (!ev.get(evId)) return false;
             var ver = String(ev.getValue('verified') || '');
             return ver === '1' || ver === 'true';
         }
         var currTable = String(current.getValue('table_name') || '');
         var currId = String(current.getValue('table_sys_id') || '');
         var prevTable = previous ? String(previous.getValue('table_name') || '') : '';
         var prevId = previous ? String(previous.getValue('table_sys_id') || '') : '';

         if ((currTable === 'x_2320703_internma_evidence' && isEvidenceVerified(currId)) ||
             (prevTable === 'x_2320703_internma_evidence' && isEvidenceVerified(prevId))) {
             gs.addErrorMessage('Attachments on verified Application Evidence cannot be added, modified, reassociated, or deleted until an adviser clears Verified = false.');
             current.setAbortAction(true);
         }
     })(current, previous);
     ```
   - *BR 2 (`sys_attachment_doc` — protects underlying binary chunks!):*
     ```javascript
     (function executeRule(current, previous /*null when async*/) {
         var attId = String(current.getValue('sys_attachment') || (previous ? previous.getValue('sys_attachment') : '') || '');
         if (!attId) return;
         var att = new GlideRecord('sys_attachment');
         if (!att.get(attId)) return;
         if (String(att.getValue('table_name') || '') !== 'x_2320703_internma_evidence') return;
         var ev = new GlideRecord('x_2320703_internma_evidence');
         if (!ev.get(String(att.getValue('table_sys_id') || ''))) return;
         var ver = String(ev.getValue('verified') || '');
         if (ver === '1' || ver === 'true') {
             gs.addErrorMessage('Attachment content on verified Application Evidence is locked until Verified = false.');
             current.setAbortAction(true);
         }
     })(current, previous);
     ```
7. **Expected Behavior:** Upload, rename, replacement, reassociation, deletion, and `sys_attachment_doc` mutation on verified evidence are all aborted with intact binary content (`GlideSysAttachment.getContent()`) for students, assigned advisers, scoped admins, and standard server scripts; clearing `verified = false` as assigned adviser restores editing cleanly. *(Honesty rule: never claim absolute protection against privileged platform scripts that deliberately call `setWorkflow(false)`.)*
8. **Automated Verification:** Run Native Script 2 (`04_TESTING_AND_HANDOFF.md`) testing insert, rename, reassociation, delete, and binary integrity on a scratch verified evidence record.
9. **Manual Verification:** Impersonate `im_adviser_1` and `im_admin` on a scratch verified evidence record -> confirm attachment upload/rename/delete is blocked while `verified=true` and permitted after clearing `verified=false`.
10. **Evidence:** `M3_11_verified_attachment_guard.png` + script output.
11. **Criteria:** PASS = all tested mutation paths blocked + binary preserved + adviser re-verification works; FAIL/BLOCKED = any mutation succeeds or Emman approval pending (must be recorded as open release blocker if not completed).
12. **Checkpoint:** Record `IM_M3_Global_Attachment_Guard_v1` `sys_id` and both BR `sys_id`s.
13. **Next Task:** `M3-12`.

---

## Stage 9 — Update Set Export, Inventory & Handoff to Emman

### Task M3-12: Complete Update Set(s), Export XMLs & Deliver Handoff Package
1. **Task ID / Phase Ref:** `M3-12` / Phase 9 (Step 22)
2. **Objective:** Finalize Update Set(s), export XMLs, verify zero stray changes, complete both Member 3 reports, and hand off to Emman for SDK reconciliation.
3. **Prerequisites:** All Tasks `M3-00` through `M3-11` and all tests in `04_TESTING_AND_HANDOFF.md` completed.
4. **Navigation:** **System Update Sets -> Local Update Sets** -> open `IM_M3_Workflow_Security_v1` -> review **Customer Updates** tab -> set **State = `Complete`** -> click **Save** -> click **Export to XML** (Related Links). Repeat for `IM_M3_Global_Attachment_Guard_v1` (if approved & created).
5. **Configuration Values:** Verify every created/modified artifact is listed in your Configuration Inventory (`table`, `name`, `scope`, `sys_id`, `Update Set`, `action: created/modified`, `dependencies`). Export any uncaptured Report/Dashboard XMLs individually. **Do NOT import your Update Set back into the same PDI!**
6. **Deliverables to Send Emman:**
   - `IM_M3_Workflow_Security_v1.xml`
   - `IM_M3_Global_Attachment_Guard_v1.xml` (if approved & created)
   - Any uncaptured Report/Dashboard XML backups
   - Completed `03_MEMBER_3_TECHNICAL_REPORT.md`
   - Completed `03_MEMBER_3_HANDOFF.md`
   - Sanitized verification screenshots (`W01`–`W09`, `M3_*`)
7. **STOP HERE:** Do not run SDK commands, Git commands, or begin Member 4 AI integration.

---

## Emman's Post-Member-3 Reconciliation Handoff Summary (For Emman Only)
After receiving Kean's deliverables:
1. Pull latest `main`, create `feature/workflow`, create external `git bundle` backup, and snapshot PDI metadata.
2. Audit `IM_M3_Workflow_Security_v1.xml`, `IM_M3_Global_Attachment_Guard_v1.xml`, and Kean's configuration inventory for duplicate records or edits to Member 1/2 SDK-managed records.
3. In an isolated scratch copy, evaluate `now-sdk download` / `now-sdk transform --from <xml>` (`SDK 4.14.3`), selectively integrate Fluent/XML into `servicenow-app/`, preserve all `sys_id`s and `keys.ts`, and store any approved `global` Update Set XML + unsupported native artifacts under `project-guide/NATIVE_EXCEPTIONS/` outside `servicenow-app/`.
4. Run `now-sdk build` and `now-sdk build --frozenKeys`, commit checkpoint, run controlled `now-sdk install -a internmatch-pdi` (no `--reinstall`) to **prove** native configurations survive SDK deployment, rerun full Member 1 (`02`, `03`, ATF `01`–`08`), Member 2 (`01`, `02`), and Member 3 regressions, merge `feature/workflow` PR into `main`, and clear Jeremiah (Member 4) to start on `feature/ai`.
