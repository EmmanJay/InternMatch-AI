# MEMBER 1 — STEP-BY-STEP PDI VERIFICATION GUIDE

**Purpose:** human verifies actual deployed behavior before Member 2. Do not mark PASS from an AI response.

## Preflight (do before every test)
1. Confirm PDI instance URL and application scope, installed commit SHA, date/time, and exclusive deployment window in the handoff report.
2. Sign in with the **test role specified** for each test, not the shared developer account for student/adviser security assertions.
3. Use sanitized test data only. Keep actual record `sys_id` or record number, screenshot filename and expected/actual result.
4. If a menu label differs, use **All** to search for the corresponding module; record actual navigation. Do not invent table names.
5. If a feature is blocked by an SDK/PDI limitation, mark **BLOCKED** with reason; never silently skip or count as PASS.

## Manual verification steps

### B01 — Scope and tables
1. In the PDI open **All** and search **Tables** (System Definition > Tables where available). Filter by the actual InternMatch AI application scope. Confirm Student Profile, Internship Placement, Placement Application, Recommendation, Requirement, Application Evidence exist with correct labels and actual table names.
2. **Expected:** Six intended tables visible, scoped correctly; capture list of actual names.
3. **Screenshot:** `B01_scope_and_tables.png` (include visible state or record, redact personal data).
4. **Result:** [ ] PASS  [ ] FAIL  [ ] BLOCKED. Record actual behavior, test identity, record ID, and any error.

### B02 — Field and reference audit
1. Open each table definition and inspect Columns. Verify approved fields and references from the architecture DOCX. Specifically check Student Profile ownership, Placement Application student/placement/adviser/state, Recommendation student/placement, and Application Evidence application/requirement.
2. **Expected:** Types, mandatory flags, and references match the architecture; record deviations.
3. **Screenshot:** `B02_field_and_reference_audit.png` (include visible state or record, redact personal data).
4. **Result:** [ ] PASS  [ ] FAIL  [ ] BLOCKED. Record actual behavior, test identity, record ID, and any error.

### B03 — Valid profile save
1. Open the Student Profile table records (via its module or **Tables > [table] > Show List**). Create a sanitized test student profile with required program, year level, skills, interests, and availability. Save and reopen the record.
2. **Expected:** Record persists, linked to correct student, values unchanged.
3. **Screenshot:** `B03_valid_profile_save.png` (include visible state or record, redact personal data).
4. **Result:** [ ] PASS  [ ] FAIL  [ ] BLOCKED. Record actual behavior, test identity, record ID, and any error.

### B04 — Invalid profile save
1. Create another test profile omitting one required field. Attempt Save/Submit. Also try a server-side path if the UI has client validation only.
2. **Expected:** Invalid record is rejected server-side with meaningful error; no invalid row created.
3. **Screenshot:** `B04_invalid_profile_save.png` (include visible state or record, redact personal data).
4. **Result:** [ ] PASS  [ ] FAIL  [ ] BLOCKED. Record actual behavior, test identity, record ID, and any error.

### B05 — Ownership access
1. Using Student A identity, attempt to read or edit Student B profile using a list and direct record URL. Repeat as an authorized adviser/admin as defined in the architecture.
2. **Expected:** Student A denied server-side; authorized role can access only permitted records.
3. **Screenshot:** `B05_ownership_access.png` (include visible state or record, redact personal data).
4. **Result:** [ ] PASS  [ ] FAIL  [ ] BLOCKED. Record actual behavior, test identity, record ID, and any error.

### B06 — Application state guard
1. Create sanitized application test records; attempt a disallowed state jump such as Draft → Placement Confirmed or Approved → Withdrawn using a direct record update.
2. **Expected:** Server-side validation prevents illegal transition, with audit/error.
3. **Screenshot:** `B06_application_state_guard.png` (include visible state or record, redact personal data).
4. **Result:** [ ] PASS  [ ] FAIL  [ ] BLOCKED. Record actual behavior, test identity, record ID, and any error.

### B07 — Duplicate application guard
1. Create an active application for one student and placement, then try to create a second active application for the same pair.
2. **Expected:** Duplicate rejected according to documented active-application rule.
3. **Screenshot:** `B07_duplicate_application_guard.png` (include visible state or record, redact personal data).
4. **Result:** [ ] PASS  [ ] FAIL  [ ] BLOCKED. Record actual behavior, test identity, record ID, and any error.

## Regression gate
After completing your member tests, rerun the critical checks of all preceding members: valid profile save, isolation, portal profile submission, extraction/matching where already implemented. Any regression FAIL blocks handoff.

## Handoff rule
Do not proceed to the next member until all critical tests pass, noncritical exceptions are explicitly approved and recorded, screenshots are saved, and the signed handoff is committed or linked in the repository.
