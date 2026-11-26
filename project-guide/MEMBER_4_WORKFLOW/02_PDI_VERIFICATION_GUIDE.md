# MEMBER 4 — STEP-BY-STEP PDI VERIFICATION GUIDE

**Purpose:** human verifies actual deployed behavior before Member final integration. Do not mark PASS from an AI response.

## Preflight (do before every test)
1. Confirm PDI instance URL and application scope, installed commit SHA, date/time, and exclusive deployment window in the handoff report.
2. Sign in with the **test role specified** for each test, not the shared developer account for student/adviser security assertions.
3. Use sanitized test data only. Keep actual record `sys_id` or record number, screenshot filename and expected/actual result.
4. If a menu label differs, use **All** to search for the corresponding module; record actual navigation. Do not invent table names.
5. If a feature is blocked by an SDK/PDI limitation, mark **BLOCKED** with reason; never silently skip or count as PASS.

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
After completing your member tests, rerun the critical checks of all preceding members: valid profile save, isolation, portal profile submission, extraction/matching where already implemented. Any regression FAIL blocks handoff.

## Handoff rule
Do not proceed to the next member until all critical tests pass, noncritical exceptions are explicitly approved and recorded, screenshots are saved, and the signed handoff is committed or linked in the repository.
