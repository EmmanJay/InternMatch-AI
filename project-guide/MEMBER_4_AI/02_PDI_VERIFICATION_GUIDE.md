# MEMBER 4 — STEP-BY-STEP PDI VERIFICATION GUIDE

**Purpose:** Combine automated verification (`project-guide/SHARED/AUTOMATED_TESTING_PROTOCOL.md`) with mandatory human UI and functionality verification for live AI Integration (the final member implementation stage) before coordinated team E2E release verification. Never treat mock responses as live AI PASS; record all results in `project-guide/HANDOFFS/04_MEMBER_4_TECHNICAL_REPORT.md` and `04_MEMBER_4_HANDOFF.md`.

## Preflight & Automation-First Gate
1. Confirm PDI URL (`https://dev488399.service-now.com`), scope (`x_2320703_internma`), candidate commit SHA, and automated test PASS (live extraction, failure/timeout/malformed handling, deterministic eligibility, `saveValidatedRecommendation()`, prompt-injection safety, portal/workflow integration, and **Member 1–3 regressions**).
2. Confirm temporary mock AI stubs from Members 2 and 3 have been connected to or replaced by live AI services where required.
3. Impersonate the specified synthetic test identity (`im_student_a`, `im_student_b`, `im_admin`). Never expose API keys or real student resumes.
4. Store raw screenshots outside Git (`<USER_DOCUMENTS>\InternMatch-AI-Evidence\member_4_ai\`). Optional: use `project-guide/03_OPTIONAL_AI_VERIFICATION_PROMPT.md` (`MEMBER_NUMBER = 4`).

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

## Regression gate & Final E2E Participation
After completing your member tests, rerun the critical checks of all preceding members (**Member 1 Backend, Member 2 Portal, and Member 3 Workflow & Security**). Any regression FAIL blocks handoff. Once merged into `main`, participate with the team in `project-guide/FINAL_INTEGRATION_TESTS/END_TO_END_TESTS.md` and `RELEASE_CHECKLIST.md`.

## Handoff rule
Do not proceed to final team release sign-off until all critical live AI tests and Member 1–3 regressions pass, noncritical exceptions are explicitly approved and recorded, screenshots are saved externally, and the signed handoff is committed and merged into `main`.
