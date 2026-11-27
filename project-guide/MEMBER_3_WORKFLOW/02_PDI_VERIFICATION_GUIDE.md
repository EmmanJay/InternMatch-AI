# MEMBER 3 — STEP-BY-STEP PDI VERIFICATION GUIDE

**Purpose:** Combine automated verification (`project-guide/SHARED/AUTOMATED_TESTING_PROTOCOL.md`) with mandatory human UI and functionality verification before handing off to **Member 4 (AI Integration)**. Record all results in `project-guide/HANDOFFS/03_MEMBER_3_TECHNICAL_REPORT.md` and `03_MEMBER_3_HANDOFF.md`.

## Preflight & Automation-First Gate
1. Confirm PDI URL (`https://dev488399.service-now.com`), scope (`x_2320703_internma`), active Update Set (`IM_M3_Workflow_Security_v1`), and verified Member 2 integrated baseline (`main` `074a48f`, deployed `247728f`). Kean executes native ServiceNow tests and mandatory manual UI scenarios (`W01`–`W09`) without requiring SDK CLI; Emman runs SDK-based Member 1/2/3 regression & ATF suites during reconciliation.
2. Verify Member 1's deferred mandatory pre-release requirement: strict verified attachment protection for advisers, scoped admins, and ACL-bypassing server scripts (with separate approval and `project-guide/NATIVE_EXCEPTIONS/` Update Set export if global scope is used).
3. Impersonate the specified synthetic test identity (`im_student_a`, `im_student_b`, `im_adviser_1`, `im_adviser_2`, `im_admin`). Do not claim external email delivery from outbound logs alone, and never claim live AI functionality before Member 4 completes integration.
4. Store raw screenshots outside Git (`<USER_DOCUMENTS>\InternMatch-AI-Evidence\member_3_workflow\`). Optional: use `project-guide/03_OPTIONAL_AI_VERIFICATION_PROMPT.md` (`MEMBER_NUMBER = 3`).

## Manual verification steps

### W01 — Adviser review
1. As Student A submit an application; sign in as assigned adviser and open adviser queue.
2. **Expected:** Correct application appears in Under Adviser Review, assigned to correct adviser.
3. **Screenshot:** `W01_adviser_review.png` (include visible state or record, redact personal data).
4. **Result:** [ ] PASS  [ ] FAIL  [ ] BLOCKED. Record actual behavior, test identity, record ID, and any error.

### W02 — Request information
1. As assigned adviser request information with reason; inspect state, student view and notification log.
2. **Expected:** State becomes Awaiting Information; reason/audit recorded; notification log created where supported.
3. **Screenshot:** `W02_request_information.png` (include visible state or record, redact personal data).
4. **Result:** [ ] PASS  [ ] FAIL  [ ] BLOCKED. Record actual behavior, test identity, record ID, and any error.

### W03 — Resubmission
1. As Student A respond to request with missing info; submit and refresh adviser queue.
2. **Expected:** State returns to Under Adviser Review and adviser can see updates.
3. **Screenshot:** `W03_resubmission.png` (include visible state or record, redact personal data).
4. **Result:** [ ] PASS  [ ] FAIL  [ ] BLOCKED. Record actual behavior, test identity, record ID, and any error.

### W04 — Approve and reject
1. Use separate applications: approve one and reject one as assigned adviser; inspect timestamps, reasons and state.
2. **Expected:** Approved and Rejected outcomes correct, recorded and auditable.
3. **Screenshot:** `W04_approve_and_reject.png` (include visible state or record, redact personal data).
4. **Result:** [ ] PASS  [ ] FAIL  [ ] BLOCKED. Record actual behavior, test identity, record ID, and any error.

### W05 — Host acceptance
1. Attempt Placement Confirmed on adviser-approved application without documented host acceptance, then record valid host acceptance and retry.
2. **Expected:** First blocked; second permitted only when required confirmation/evidence present.
3. **Screenshot:** `W05_host_acceptance.png` (include visible state or record, redact personal data).
4. **Result:** [ ] PASS  [ ] FAIL  [ ] BLOCKED. Record actual behavior, test identity, record ID, and any error.

### W06 — Withdraw restrictions
1. As Student A withdraw Submitted, Under Adviser Review and Awaiting Information cases separately. Attempt withdrawal from Approved.
2. **Expected:** First three permitted and audited; Approved withdrawal denied.
3. **Screenshot:** `W06_withdraw_restrictions.png` (include visible state or record, redact personal data).
4. **Result:** [ ] PASS  [ ] FAIL  [ ] BLOCKED. Record actual behavior, test identity, record ID, and any error.

### W07 — Cross-user authorization
1. As Student B try to read/withdraw Student A application; as unassigned adviser try to approve it.
2. **Expected:** All unauthorized actions denied server-side.
3. **Screenshot:** `W07_cross-user_authorization.png` (include visible state or record, redact personal data).
4. **Result:** [ ] PASS  [ ] FAIL  [ ] BLOCKED. Record actual behavior, test identity, record ID, and any error.

### W08 — Notifications and reminders
1. Trigger approved notification and safe scheduled reminder test. Inspect ServiceNow outbound email logs and reminder history.
2. **Expected:** Events logged once; do not claim external delivery or inbound email without evidence.
3. **Screenshot:** `W08_notifications_and_reminders.png` (include visible state or record, redact personal data).
4. **Result:** [ ] PASS  [ ] FAIL  [ ] BLOCKED. Record actual behavior, test identity, record ID, and any error.

### W09 — Admin dashboard
1. As admin open monitoring view and compare counts with known sample records. As student try admin page.
2. **Expected:** Counts accurate; student denied privileged access.
3. **Screenshot:** `W09_admin_dashboard.png` (include visible state or record, redact personal data).
4. **Result:** [ ] PASS  [ ] FAIL  [ ] BLOCKED. Record actual behavior, test identity, record ID, and any error.

## Regression gate
After completing your member tests, rerun the critical checks of all preceding members (Member 1 Backend and Member 2 Portal): valid profile save, isolation, portal profile submission, application submission, and role routing. Any regression FAIL blocks handoff.

## Handoff rule
Do not proceed to Member 4 (AI Integration) until all critical tests pass, AI workflow trigger contracts and downstream dependencies are documented, noncritical exceptions are explicitly approved and recorded, screenshots are saved externally, and the signed handoff is committed and merged into `main`.
