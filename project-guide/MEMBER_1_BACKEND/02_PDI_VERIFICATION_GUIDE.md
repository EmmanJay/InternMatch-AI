# MEMBER 1 — STEP-BY-STEP PDI VERIFICATION GUIDE

**Purpose:** Human verifies actual deployed behavior before Member 2. Do not mark PASS from an AI response.  
**Current Execution Status:** **NOT RUN** (local implementation built only; PDI deployment awaits off-device backup and explicit human deployment authorization).

## Preflight (do before every test)
1. Confirm PDI instance URL (`https://dev488399.service-now.com`), application scope (`x_2320703_internma`), installed commit SHA, date/time, and exclusive deployment window in the handoff report.
2. Confirm lead-authorized synthetic test identities and scoped roles exist before running security assertions:
   - `im_student_a` → `x_2320703_internma.student`
   - `im_student_b` → `x_2320703_internma.student`
   - `im_adviser_1` (assigned) → `x_2320703_internma.adviser`
   - `im_adviser_2` (unassigned) → `x_2320703_internma.adviser`
   - `im_admin` → `x_2320703_internma.admin`
   - Do **not** use shared platform `admin` as proof of student/adviser ACLs.
3. Use sanitized synthetic test data only. Record actual record `sys_id` or record number (`IMA...`), screenshot filename, and expected vs. actual result.
4. Store raw screenshots outside the repository at `C:\Users\User\Documents\InternMatch-AI-Evidence\member_1_backend\` (and mirror to the private off-device team backup). Never commit raw screenshots to Git.
5. If a menu label differs, use **All** to search for **InternMatch AI** or **Tables**. If a feature is blocked by an SDK/PDI limitation, mark **BLOCKED** with reason; never silently skip or count as PASS.

## Manual verification steps

### B01 — Scope and tables (`NOT RUN`)
1. Sign in as `im_admin` (or platform `admin` for dictionary inspection). Open **All** → search **Tables** (`System Definition > Tables`) and filter `Application = InternMatch AI` (scope `x_2320703_internma`). Also verify **All > InternMatch AI** displays all 6 list modules.
2. Confirm the six physical tables exist with correct labels and `Web service access = false`:
   - `x_2320703_internma_profile` (`Student Profile`)
   - `x_2320703_internma_placement` (`Internship Placement`)
   - `x_2320703_internma_req` (`Requirement`)
   - `x_2320703_internma_rec` (`Recommendation`)
   - `x_2320703_internma_app` (`Placement Application`)
   - `x_2320703_internma_evidence` (`Application Evidence`)
3. **Expected:** All six tables and the 3 scoped roles (`x_2320703_internma.student`, `x_2320703_internma.adviser`, `x_2320703_internma.admin`) are visible in scope `x_2320703_internma` with `ws_access = false`.
4. **Screenshot:** `B01_scope_and_tables.png` (redact any instance secrets/PII).
5. **Result:** `[x] NOT RUN` `[ ] PASS` `[ ] FAIL` `[ ] BLOCKED`. Record actual behavior, test identity, record ID, and any error.

### B02 — Field and reference audit (`NOT RUN`)
1. Open each of the six table definitions in `System Definition > Tables` and inspect **Columns** and **Database Indexes**.
2. Verify references, types, choices, and constraints:
   - `x_2320703_internma_profile`: `user` → `sys_user` (unique index), required profile fields, `profile_status`, extraction & consent fields.
   - `x_2320703_internma_placement`: `organization`, `title`, `skills_required`, `program_required`, `min_year_level`, `deadline`, `capacity`, `approval_status`, `active`.
   - `x_2320703_internma_req`: `placement` → `x_2320703_internma_placement`, `mandatory`, `requirement_type`, `min_value`.
   - `x_2320703_internma_rec`: `student` → `x_2320703_internma_profile`, `placement` → `x_2320703_internma_placement`, `score`, `eligible`, `reasoning`, `missing_requirements`, `generated_at`, `status`.
   - `x_2320703_internma_app`: auto-number `IMA`, `student` → `profile`, `placement` → `placement`, `adviser` → `sys_user`, separate `state` vs. `placement_outcome` (`Not Placed` / `Completed` in `placement_outcome` only), confirmation/reminder fields, unique index on `active_pair_key`.
   - `x_2320703_internma_evidence`: `application` → `app`, `requirement` → `req`, `verified`, `reviewer` → `sys_user`, `verified_at`.
3. **Expected:** Types, mandatory flags, references, default Form views, and unique indexes match the locked Gate 0 / Member 1 schema contract.
4. **Screenshot:** `B02_field_and_reference_audit.png`.
5. **Result:** `[x] NOT RUN` `[ ] PASS` `[ ] FAIL` `[ ] BLOCKED`. Record actual behavior, test identity, record ID, and any error.

### B03 — Valid profile save (`NOT RUN`)
1. Sign in as `im_student_a`. Navigate to **All > InternMatch AI > Student Profiles** (`x_2320703_internma_profile`) and click **New**.
2. Enter sanitized test values: `program = BS Computer Science`, `year_level = 3`, `skills = ServiceNow, JavaScript, SQL`, `interests = Backend Engineering`, `availability = Full-time May-Aug`, `consent_given = true`. Save and reopen.
3. **Expected:** Record persists, `user` is linked to `im_student_a`, `profile_status` is set to `Ready for Review`, `consent_timestamp` is populated server-side, and privileged extraction fields remain read-only for the student.
4. **Screenshot:** `B03_valid_profile_save.png`.
5. **Result:** `[x] NOT RUN` `[ ] PASS` `[ ] FAIL` `[ ] BLOCKED`. Record actual behavior, test identity, record ID, and any error.

### B04 — Invalid profile save (`NOT RUN`)
1. Sign in as `im_student_b` (or attempt a new profile omitting `availability` or `program`). Attempt to save via form and also verify server-side rejection (e.g., via a test insert omitting a mandatory field or attempting a second profile for `im_student_a`).
2. **Expected:** Incomplete profile is rejected server-side with a readable error listing missing required fields; duplicate profile for `im_student_a` is blocked by Before BR and unique index; no invalid row is created.
3. **Screenshot:** `B04_invalid_profile_save.png`.
4. **Result:** `[x] NOT RUN` `[ ] PASS` `[ ] FAIL` `[ ] BLOCKED`. Record actual behavior, test identity, record ID, and any error.

### B05 — Ownership access and privileged field isolation (`NOT RUN`)
1. Ensure both `im_student_a` and `im_student_b` have valid profiles.
2. Sign in as `im_student_a`: open Student Profiles list and attempt to open `im_student_b`'s profile by direct URL (`/x_2320703_internma_profile.do?sys_id=<student_b_profile_sys_id>`). Also attempt to edit privileged fields (`profile_status`, `extraction_status`, `user`) on own profile.
3. Sign in as `im_adviser_2` (unassigned) and attempt to read `im_student_a`'s profile; then sign in as `im_adviser_1` (assigned to an application for `im_student_a`) and `im_admin`.
4. **Expected:** `im_student_a` is denied access to `im_student_b`'s profile and cannot edit privileged fields; `im_adviser_2` cannot read unassigned student profiles; `im_adviser_1` sees only assigned students; `im_admin` sees permitted records. Also verify `im_student_a` cannot see `Draft` / inactive placements.
5. **Screenshot:** `B05_ownership_access.png`.
6. **Result:** `[x] NOT RUN` `[ ] PASS` `[ ] FAIL` `[ ] BLOCKED`. Record actual behavior, test identity, record ID, and any error.

### B06 — Application state guard, authorization & confirmation prerequisites (`NOT RUN`)
1. As `im_admin`, create an approved active placement (`IM-PLC-ELIGIBLE-1`, future deadline, capacity 2, BS CS, min year 3).
2. As `im_student_a`, create an application in `Draft` (or `Submitted`), then attempt disallowed transitions:
   - `Draft → Placement Confirmed` (illegal jump)
   - Setting `adviser`, `placement_outcome`, `host_accepted`, or `institutional_verified` as student
   - As `im_adviser_2` (unassigned), attempting to approve `im_student_a`'s application
3. As `im_admin`, assign `im_adviser_1` and move `Submitted → Under Adviser Review`. As `im_adviser_1`, test `Under Adviser Review → Awaiting Information` (requires `adviser_request_notes`), then as `im_student_a` test `Awaiting Information → Under Adviser Review` (requires `student_resubmission_notes`).
4. As `im_adviser_1`, approve (`Under Adviser Review → Approved`). Attempt `Approved → Withdrawn` as `im_student_a` (must be denied). Attempt `Approved → Placement Confirmed` without `host_accepted` / `host_acceptance_ref` / `institutional_verified` (must be denied).
5. **Expected:** Every illegal jump, unauthorized actor transition, privileged field tamper, and unverified confirmation is blocked server-side with a clear error message.
6. **Screenshot:** `B06_application_state_guard.png`.
7. **Result:** `[x] NOT RUN` `[ ] PASS` `[ ] FAIL` `[ ] BLOCKED`. Record actual behavior, test identity, record ID, and any error.

### B07 — Duplicate application guard & terminal key release (`NOT RUN`)
1. Ensure `im_student_a` has one active application for `IM-PLC-ELIGIBLE-1` (verify `active_pair_key` is populated as `<profile_sys_id>:<placement_sys_id>`).
2. Attempt to create a second active application for `(im_student_a, IM-PLC-ELIGIBLE-1)`.
3. Withdraw the first application (from `Submitted`, `Under Adviser Review`, or `Awaiting Information` as `im_student_a` with `withdrawal_reason`), verify `active_pair_key` is cleared, and verify a new application for the same pair is then permitted (and verify multi-`NULL` unique index behavior on PDI MariaDB when two withdrawn/rejected/completed records exist).
4. **Expected:** Second active application is rejected server-side; terminal states (`Withdrawn`, `Rejected`) and finalized outcomes (`Not Placed`, `Completed`) clear `active_pair_key` consistently without blocking subsequent non-conflicting records.
5. **Screenshot:** `B07_duplicate_application_guard.png`.
6. **Result:** `[x] NOT RUN` `[ ] PASS` `[ ] FAIL` `[ ] BLOCKED`. Record actual behavior, test identity, record ID, and any error.

## Regression gate
Member 1 is the first implementation stream (no prior member features). Confirm baseline application record (`sys_app_d9a1a8db960f45ce9069ceacb22ba990`) remains intact and no cross-member artifacts were modified.

## Handoff rule
Do not proceed to Member 2 until all critical tests (`B01`–`B07`) PASS on the PDI, noncritical exceptions are explicitly approved and recorded, screenshots are saved in the private external evidence directory, and the signed handoff is recorded in `project-guide/HANDOFFS/`.

### B08 — Security hardening checks (evidence immutability, outcome reversal, direct recommendation write & Script Include isolation) (`NOT RUN`)
1. **Verified evidence & attachment protection:** As `im_adviser_1`, mark an `x_2320703_internma_evidence` record `verified = true`. Then sign in as `im_student_a` and attempt to edit `submitted_notes`, reassign `application`/`requirement`, delete the evidence record, or add/replace/delete a `sys_attachment` on that verified evidence record.
2. **Placement outcome reversal protection:** On a `Placement Confirmed` application, record `placement_outcome = completed` as `im_adviser_1` (or `im_admin`), then attempt to revert `placement_outcome` back to `none` or `not_placed` (or change `state`) as `im_adviser_1` or `im_admin`. Also verify `not_placed` is rejected on a `Draft` application.
3. **Recommendation direct-write denial & trusted Member 3 path:** Verify `im_student_a` is denied creating/modifying `x_2320703_internma_rec` via UI/list AND via server-side GlideRecord without `InternMatchEligibilityService.saveValidatedRecommendation()`, and verify `saveValidatedRecommendation()` forces `eligible = false` for an ineligible placement.
4. **Script Include isolation:** As `im_student_a`, verify `InternMatchUtils.getProfileForUser(<student_b_uid>)` returns `null`, `InternMatchEligibilityService.checkEligibility(<student_b_profile>, ...)` denies access, and `InternMatchPendingService` methods return `[]` / `false`.
5. **Expected:** All unauthorized edits, attachment tampering on verified evidence, outcome reversals, direct recommendation writes, and cross-student Script Include queries are blocked server-side.
6. **Screenshot:** `B08_security_hardening_checks.png`.
7. **Result:** `[x] NOT RUN` `[ ] PASS` `[ ] FAIL` `[ ] BLOCKED`. Record actual behavior, test identity, record ID, and any error.
