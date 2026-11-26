# MEMBER 3 — STEP-BY-STEP PDI VERIFICATION GUIDE

**Purpose:** human verifies actual deployed behavior before Member 4. Do not mark PASS from an AI response.

## Preflight (do before every test)
1. Confirm PDI instance URL and application scope, installed commit SHA, date/time, and exclusive deployment window in the handoff report.
2. Sign in with the **test role specified** for each test, not the shared developer account for student/adviser security assertions.
3. Use sanitized test data only. Keep actual record `sys_id` or record number, screenshot filename and expected/actual result.
4. If a menu label differs, use **All** to search for the corresponding module; record actual navigation. Do not invent table names.
5. If a feature is blocked by an SDK/PDI limitation, mark **BLOCKED** with reason; never silently skip or count as PASS.

## Manual verification steps

### A01 — Extraction happy path
1. As Student A open the portal, upload a sanitized valid PDF résumé, consent if required, and trigger extraction. Inspect extraction status and fields on student profile.
2. **Expected:** Extraction succeeds, parsed fields visible for review; no fabricated values.
3. **Screenshot:** `A01_extraction_happy_path.png` (include visible state or record, redact personal data).
4. **Result:** [ ] PASS  [ ] FAIL  [ ] BLOCKED. Record actual behavior, test identity, record ID, and any error.

### A02 — Extraction failure
1. Upload unsupported format or corrupt sample file; attempt extraction.
2. **Expected:** Safe failure status, actionable retry guidance; no fake success.
3. **Screenshot:** `A02_extraction_failure.png` (include visible state or record, redact personal data).
4. **Result:** [ ] PASS  [ ] FAIL  [ ] BLOCKED. Record actual behavior, test identity, record ID, and any error.

### A03 — Approved placement dataset
1. As admin create/inspect two approved placements with different skills and mandatory requirements; one placement should be ineligible for Student A.
2. **Expected:** Test placements have explicit approval status and requirement records.
3. **Screenshot:** `A03_approved_placement_dataset.png` (include visible state or record, redact personal data).
4. **Result:** [ ] PASS  [ ] FAIL  [ ] BLOCKED. Record actual behavior, test identity, record ID, and any error.

### A04 — Matching result
1. As Student A trigger Generate Matches, then inspect ranked results and recommendation records.
2. **Expected:** Only eligible approved placements presented as eligible; scores/explanations and missing requirements traceable to source data.
3. **Screenshot:** `A04_matching_result.png` (include visible state or record, redact personal data).
4. **Result:** [ ] PASS  [ ] FAIL  [ ] BLOCKED. Record actual behavior, test identity, record ID, and any error.

### A05 — Mandatory requirement check
1. Make Student A fail a mandatory requirement for one placement and rerun matching.
2. **Expected:** Hard eligibility rule enforced regardless of AI ranking.
3. **Screenshot:** `A05_mandatory_requirement_check.png` (include visible state or record, redact personal data).
4. **Result:** [ ] PASS  [ ] FAIL  [ ] BLOCKED. Record actual behavior, test identity, record ID, and any error.

### A06 — AI service failure
1. Using a safe agent-controlled test mechanism, simulate REST timeout/invalid response without exposing API keys.
2. **Expected:** System logs error, displays retry/error state, does not invent recommendations.
3. **Screenshot:** `A06_ai_service_failure.png` (include visible state or record, redact personal data).
4. **Result:** [ ] PASS  [ ] FAIL  [ ] BLOCKED. Record actual behavior, test identity, record ID, and any error.

### A07 — Privacy and audit
1. Inspect logs, attachments and stored recommendation fields for the test transaction.
2. **Expected:** No secrets in logs, no unnecessary résumé text exposure, records link to correct student and placement.
3. **Screenshot:** `A07_privacy_and_audit.png` (include visible state or record, redact personal data).
4. **Result:** [ ] PASS  [ ] FAIL  [ ] BLOCKED. Record actual behavior, test identity, record ID, and any error.

## Regression gate
After completing your member tests, rerun the critical checks of all preceding members: valid profile save, isolation, portal profile submission, extraction/matching where already implemented. Any regression FAIL blocks handoff.

## Handoff rule
Do not proceed to the next member until all critical tests pass, noncritical exceptions are explicitly approved and recorded, screenshots are saved, and the signed handoff is committed or linked in the repository.
