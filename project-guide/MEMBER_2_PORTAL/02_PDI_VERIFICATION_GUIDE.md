# MEMBER 2 — STEP-BY-STEP PDI VERIFICATION GUIDE

**Purpose:** Combine automated verification (`project-guide/SHARED/AUTOMATED_TESTING_PROTOCOL.md`) with mandatory human UI and functionality verification before handing off to Member 3. Do not mark PASS from an AI response alone. Record all results in `project-guide/HANDOFFS/02_MEMBER_2_TECHNICAL_REPORT.md` and summarize in `02_MEMBER_2_HANDOFF.md`.

## Preflight & Automation-First Gate
1. Confirm PDI URL (`https://dev488399.service-now.com`), scope (`x_2320703_internma`), candidate commit SHA, and automated verification PASS (builds, portal metadata, widget server-side authorization, isolation, and Member 1 regression suites).
2. Group related manual UI checks into 4–6 meaningful browser scenarios without dropping required `P01`–`P08` coverage. Do not manually repeat low-level metadata checks already verified by automation.
3. Impersonate the specified synthetic test identity (`im_student_a`, `im_student_b`, `im_adviser_1`, `im_adviser_2`, `im_admin`) — never use shared developer `admin` as proof of student/adviser ACLs.
4. Store raw screenshots outside Git (`<USER_DOCUMENTS>\InternMatch-AI-Evidence\member_2_portal\`). Clearly label mock/dependency-blocked workflow (Member 3) and AI (Member 4) features — never claim unimplemented workflows or real AI are functional.
5. Optional: Use `project-guide/03_OPTIONAL_AI_VERIFICATION_PROMPT.md` (`MEMBER_NUMBER = 2`) for step-by-step manual guidance.

## Manual verification steps

### P01 — Portal loads
1. Open the InternMatch AI portal URL reported by the agent (do not guess URL). Sign in with Student A test identity.
2. **Expected:** Portal loads with no access error or broken widget; student sees correct navigation.
3. **Screenshot:** `P01_portal_loads.png` (include visible state or record, redact personal data).
4. **Result:** [ ] PASS  [ ] FAIL  [ ] BLOCKED. Record actual behavior, test identity, record ID, and any error.

### P02 — Student profile form
1. Open student profile page, enter sanitized sample program, year, skills, interests, availability; save, refresh, and reopen.
2. **Expected:** Persisted values appear after refresh and in the backend record.
3. **Screenshot:** `P02_student_profile_form.png` (include visible state or record, redact personal data).
4. **Result:** [ ] PASS  [ ] FAIL  [ ] BLOCKED. Record actual behavior, test identity, record ID, and any error.

### P03 — Invalid portal input
1. Clear a required field and submit. Try invalid input where supported.
2. **Expected:** Readable validation shown and invalid record not persisted.
3. **Screenshot:** `P03_invalid_portal_input.png` (include visible state or record, redact personal data).
4. **Result:** [ ] PASS  [ ] FAIL  [ ] BLOCKED. Record actual behavior, test identity, record ID, and any error.

### P04 — Resume upload surface
1. Locate résumé upload control; upload a sanitized PDF test résumé. If extraction is not implemented yet, verify attachment association only and label extraction BLOCKED dependency, not PASS.
2. **Expected:** Attachment linked to the correct student and no exposure to another student.
3. **Screenshot:** `P04_resume_upload_surface.png` (include visible state or record, redact personal data).
4. **Result:** [ ] PASS  [ ] FAIL  [ ] BLOCKED. Record actual behavior, test identity, record ID, and any error.

### P05 — Placements and recommendations UI
1. Open placement browse and recommendation views. Use clearly marked sample data until Member 4 connects AI.
2. **Expected:** Approved placement cards render; mock recommendations are labeled as mock and do not claim real AI.
3. **Screenshot:** `P05_placements_and_recommendations_ui.png` (include visible state or record, redact personal data).
4. **Result:** [ ] PASS  [ ] FAIL  [ ] BLOCKED. Record actual behavior, test identity, record ID, and any error.

### P06 — Application UI
1. From a sample placement, submit a valid application through the portal and inspect the corresponding backend record.
2. **Expected:** Application saved once with correct student/placement and expected initial state.
3. **Screenshot:** `P06_application_ui.png` (include visible state or record, redact personal data).
4. **Result:** [ ] PASS  [ ] FAIL  [ ] BLOCKED. Record actual behavior, test identity, record ID, and any error.

### P07 — Role navigation
1. Log in as Student A, assigned adviser, and admin test identities. Compare available pages and attempt a restricted page by direct URL.
2. **Expected:** Each role sees intended pages; unauthorized backend access denied, not merely hidden in UI.
3. **Screenshot:** `P07_role_navigation.png` (include visible state or record, redact personal data).
4. **Result:** [ ] PASS  [ ] FAIL  [ ] BLOCKED. Record actual behavior, test identity, record ID, and any error.

### P08 — Responsive and errors
1. Reload the portal, test empty results and backend failure state, and use a narrow browser viewport.
2. **Expected:** No broken UI; errors and empty states are understandable.
3. **Screenshot:** `P08_responsive_and_errors.png` (include visible state or record, redact personal data).
4. **Result:** [ ] PASS  [ ] FAIL  [ ] BLOCKED. Record actual behavior, test identity, record ID, and any error.

## Regression gate
After completing your member tests, rerun the critical checks of all preceding members: valid profile save, isolation, portal profile submission, extraction/matching where already implemented. Any regression FAIL blocks handoff.

## Handoff rule
Do not proceed to the next member until all critical tests pass, noncritical exceptions are explicitly approved and recorded, screenshots are saved, and the signed handoff is committed or linked in the repository.
