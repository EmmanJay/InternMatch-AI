# MEMBER 1 — STEP-BY-STEP PDI VERIFICATION GUIDE

**Purpose:** Human verifies actual deployed behavior before Member 2. Do not mark PASS from an AI response.  
**Deployed Commit Audited:** `376e3c590af07b35e6e37fb8738bd1a18d5cb3a6` (`feature/backend`, scope `x_2320703_internma`, `sys_id=d9a1a8db960f45ce9069ceacb22ba990`)
**Current Execution Status (Updated 2026-11-27 — Final Pre-Handoff Regression Run 5):**
- `DEFECT-01`–`DEFECT-03` remediated in `03b01de` (rollback `52af052183b413103bd6c7b6feaad3bc`).
- `DEFECT-04` remediated in `43be85c` (rollback `f54aa5ed837813103bd6c7b6feaad3cd`); manual UI checks **`S01a`, `S01b`, `S01c`, and `S02` PASSED**.
- `DEFECT-05` remediated in `b5727ef` (rollback `907af9e1833c13103bd6c7b6feaad33e`); manual UI check **`S03` PASSED** (student-side read-only fields, attachment controls unavailable, `IM_S03_Synthetic_Evidence.pdf` preserved and opens in Document Viewer).
- Final multiline label & ACL fail-closed polish deployed in **`376e3c590af07b35e6e37fb8738bd1a18d5cb3a6`** (rollback `cf90ce65833c13103bd6c7b6feaad340`, no `--reinstall`).
- **Automated Regression Suite (Run 5):** `02_test_cross_scope_global.js` **PASS**, `03_test_invariants_scoped.js` **11/11 PASS**, **8/8 impersonated ATF tests PASS** (`01`–`08`). `sn_atf.runner.enabled` restored to `"false"`.
- **Final Visual Spot-Check (`376e3c590af07b35e6e37fb8738bd1a18d5cb3a6`):** **PASS** — Human operator confirmed all 6 multiline field labels render visibly (`Technical Skills`, `Interests`, `Extracted Data (JSON)`, `Extraction Error`, `Student Evidence Notes`, `Reviewer Notes`).
- **Human Gate Decision (`2026-11-27`):** **APPROVED FOR MEMBER 2 HANDOFF** (with strict adviser/admin/ACL-bypass verified attachment protection assigned to **Member 4** as a mandatory pre-release security requirement, non-atomic capacity limitation retained for final integration review, and synthetic fixtures retained for downstream verification). See [`01_MEMBER_1_HANDOFF.md`](../HANDOFFS/01_MEMBER_1_HANDOFF.md) & [`01_MEMBER_1_TECHNICAL_REPORT.md`](../HANDOFFS/01_MEMBER_1_TECHNICAL_REPORT.md).

## Preflight (do before every test)
1. Confirm PDI instance URL (`https://dev488399.service-now.com`), application scope (`x_2320703_internma`), installed commit SHA (`376e3c590af07b35e6e37fb8738bd1a18d5cb3a6`), date/time, and exclusive deployment window.
2. Provision lead-authorized synthetic test identities and assign scoped roles before running `B03`–`B08`:
   - `im_student_a` → `x_2320703_internma.student`
   - `im_student_b` → `x_2320703_internma.student`
   - `im_adviser_1` (assigned) → `x_2320703_internma.adviser`
   - `im_adviser_2` (unassigned) → `x_2320703_internma.adviser`
   - `im_admin` → `x_2320703_internma.admin`
   - Do **not** use shared platform `admin` as proof of student/adviser ACLs.
3. Use sanitized synthetic test data only. Record actual `sys_id` / `IMA...` numbers, screenshot filenames, and expected vs. actual results.
4. Store raw screenshots outside the repository at `C:\Users\emman\Documents\InternMatch-AI-Evidence\member_1_backend\` (and mirror to the private off-device team backup). Never commit raw screenshots to Git.
5. Mark any blocked check **BLOCKED** with reason; never silently skip or count metadata inspection as a runtime PASS.

---

## Optimized Execution Sequence (Reuses Test Users & Records Across B03–B08)

Execute in order to minimize impersonation switches while covering 100% of `B01`–`B08` positive and negative checks:

### Pass 1 — `im_admin` (Seed Fixtures + Final B02 Index Check)
1. Open **System Definition > Tables > `x_2320703_internma_app`** → **Database Indexes** tab and confirm the unique index on `active_pair_key` exists (`B02_app_index.png`).
2. Open **All > InternMatch AI > Internship Placements** and create 4 sanitized placements:
   - `IM-PLC-ELIGIBLE-1`: Approved, Active, future deadline, capacity `2`, program `BS Computer Science`, min year `3`. Add 2 mandatory requirements in **Placement Requirements**: `Req-Doc` (`requirement_type = document`, `mandatory = true`) and `Req-Other` (`requirement_type = other`, `mandatory = true`).
   - `IM-PLC-ELIGIBLE-2`: Approved, Active, future deadline, capacity `2`, program `BS Computer Science`, min year `3` (dedicated for `B07` withdrawal + re-apply test).
   - `IM-PLC-INELIGIBLE-1`: Approved, Active, future deadline, capacity `2`, min year `4` (unmet by Student A).
   - `IM-PLC-UNAPPROVED-1`: `approval_status = Draft`, Active (must be hidden from students).

### Pass 2 — `im_student_b` (Isolation Target Profile)
1. Open **All > InternMatch AI > Student Profiles** → **New**. Create `IM-PROF-TEST-B` (`BS Information Technology`, year `2`, skills `UI Design`, interests `UX`, availability `May-Aug`). Copy its `sys_id`.
2. Open **Internship Placements** and verify `IM-PLC-UNAPPROVED-1` is **not** visible.

### Pass 3 — `im_student_a` (`B03`, `B04`, `B05`, `B06` start, `B07` duplicate)
1. **`B04` (Invalid profile):** Attempt to save a profile omitting `availability` → must be rejected with readable error (`B04_invalid_profile_save.png`).
2. **`B03` (Valid profile):** Save `IM-PROF-TEST-A` (`BS Computer Science`, year `3`, skills `ServiceNow, JavaScript, SQL`, interests `Backend Engineering`, availability `Full-time May-Aug`, `consent_given = true`). Reopen and verify `profile_status = Ready for Review`, `consent_timestamp` populated, and privileged fields (`profile_status`, `extraction_status`, `user`) read-only (`B03_valid_profile_save.png`).
3. **`B04` (Duplicate profile):** Attempt to create a second profile for `im_student_a` → rejected server-side.
4. **`B05` (Cross-student isolation):** Attempt to open `IM-PROF-TEST-B` via list and direct URL (`/x_2320703_internma_profile.do?sys_id=<student_b_sys_id>`) → denied server-side; confirm `IM-PLC-UNAPPROVED-1` hidden (`B05_ownership_access.png`).
5. **`B06` (Illegal jump & valid submit):** Create `App-1` (`IM-PLC-ELIGIBLE-1`, `Draft`) → attempt `Draft → Placement Confirmed` (denied) → transition `Draft → Submitted` (auto-number `IMA...`, `submitted_at` set, `active_pair_key` populated).
6. **`B07` (Duplicate active guard):** Attempt to create `App-Dup` for `(IM-PROF-TEST-A, IM-PLC-ELIGIBLE-1)` → rejected server-side (`B07_duplicate_application_guard.png`).
7. **Evidence setup:** Create `Ev-1` (`App-1`, `Req-Doc`, attach a synthetic PDF) and `Ev-2` (`App-1`, `Req-Other`, `submitted_notes`).

### Pass 4 — `im_admin` (Explicit Adviser Assignment)
1. Open `App-1`, set `adviser = im_adviser_1`, and transition `Submitted → Under Adviser Review`.

### Pass 5 — `im_adviser_2` (Unassigned Adviser Negative Check — `B05` / `B06`)
1. Open Student Profiles and Placement Applications lists and try opening `IM-PROF-TEST-A` and `App-1` by direct URL → denied server-side.

### Pass 6 — `im_adviser_1` (Assigned Adviser Request Info & Evidence Verification — `B06` / `B08` setup)
1. Open `App-1`: attempt `Under Adviser Review → Awaiting Information` with empty `adviser_request_notes` (blocked), then provide notes and save (`B06_application_state_guard.png`).
2. Open `Ev-1`: set `verified = true` and save (verify `reviewer = im_adviser_1` and `verified_at` stamped).

### Pass 7 — `im_student_a` (Verified Evidence Lock, Resubmit & Withdrawal — `B06`, `B07`, `B08`)
1. **`B08` (Verified evidence & attachment protection):** Open verified `Ev-1` → attempt to edit `submitted_notes`, reassign `requirement`, delete `Ev-1`, and add/replace/delete a `sys_attachment` on `Ev-1` → **all blocked** (`B08_evidence_immutability.png`).
2. **`B06` (Distinct Student Resubmission):** Open `App-1` → supply `student_resubmission_notes` and transition `Awaiting Information → Under Adviser Review` (`resubmitted_at` stamped).
3. **`B07` (Terminal key release & re-apply):** Create `App-2` on `IM-PLC-ELIGIBLE-2` (`Submitted`), withdraw `App-2` (`Withdrawn` with `withdrawal_reason`), verify `active_pair_key` is cleared, and create a new application `App-2b` on `IM-PLC-ELIGIBLE-2` (allowed). Withdraw `App-2b` as well to confirm multi-`NULL` unique index allows two terminal records (`B07_terminal_key_release.png`).

### Pass 8 — `im_adviser_1` → `im_student_a` → `im_adviser_1` (Approve, Withdraw Block, Confirm Guard & Outcome Lock — `B06`, `B08`)
1. As `im_adviser_1`: approve `App-1` (`Under Adviser Review → Approved`, `decision_at` stamped).
2. As `im_student_a`: attempt `Approved → Withdrawn` on `App-1` → **denied**.
3. As `im_adviser_1`: attempt `Approved → Placement Confirmed` without `host_accepted` and with `Ev-2` unverified → **denied**. Then verify `Ev-2` (`verified = true`), set `host_accepted = true`, `host_acceptance_ref = HOST-REF-001`, `institutional_verified = true`, and transition `Approved → Placement Confirmed` (`confirmed_by`, `confirmed_at`, `placement_outcome = Placement Confirmed` stamped) (`B06_confirm_and_withdraw_guard.png`).
4. As `im_adviser_1`: set `placement_outcome = Completed` (verify `outcome_at` stamped and `active_pair_key` cleared), then attempt to revert `Completed → None` (or change `state`) → **denied** (`B08_security_hardening_checks.png`).

### Pass 9 — Dedicated Authorized Runtime Harness (Non-UI / ACL-Bypass Verification — `B04`, `B08`)
*(Required because UI ACLs/forms prevent direct server-bypass testing; execute via lead-authorized scoped ATF or controlled impersonated test script, never arbitrary ad-hoc edits.)*
1. As `im_student_a`: direct `GlideRecord('x_2320703_internma_rec').insert()` → **aborted** by `catalog-rec-before.ts`.
2. As `im_student_a`: `new InternMatchEligibilityService().saveValidatedRecommendation({ student: profA, placement: plcIneligible1, score: 90, reasoning: 'Test' })` → persists with **`eligible = false`** forced deterministically.
3. As `im_student_a`: `InternMatchUtils.getProfileForUser(studentB)` → `null`; `InternMatchEligibilityService.checkEligibility(profB, plcEligible1)` → access denied; `InternMatchPendingService.getPendingAdviserReviewApplications()` → `[]`; `recordReminderSent(app1)` → `false`.
4. As `im_student_a`: server-side `GlideRecord` insert on `profile` omitting mandatory `availability` → aborted (`B04`); `GlideRecord.deleteRecord()` on verified `Ev-1` → aborted (`B08`).
5. Screenshot: `B08_runtime_harness.png`.

---

## Test Record Summary Table

| Test ID | Objective | Current Status | Screenshot |
|---|---|---|---|
| **B01** | Scope, 6 tables, 3 roles, `ws_access=false`, navigation | **PASS** *(Metadata + Cross-Scope SI Verified)* | `B01_scope_and_tables.png` *(reused)* |
| **B02** | Columns, refs, mandatory, unique, 29 choices, 6 forms, `IMA` auto-number | **PASS** *(`IMA01005`/`IMA01006` unique & read-only; DB indexes verified)* | `S01_profile_and_app_ui.png` |
| **B03** | Valid Student Profile save (`im_student_a`) | **PASS (Automated)** *(`ready_for_review` + `consent_timestamp` verified in ATF Test 02)* | `S01_profile_and_app_ui.png` |
| **B04** | Invalid / duplicate profile rejection (UI + server harness) | **PASS (Automated)** *(Missing `availability` & dup profile aborted in ATF Test 02 + DB unique index proven)* | *(Covered by ATF `1df0dded83b413103bd6c7b6feaad3bc`)* |
| **B05** | Cross-student isolation, unassigned adviser denial, privileged fields | **PASS (Automated)** *(Verified under impersonated `im_student_a`, `im_student_b`, `im_adviser_1`, `im_adviser_2` in ATF Tests 02 & 03)* | *(Covered by ATF `1df0dded...`, `8001d121...`)* |
| **B06** | State transitions, adviser auth, confirmation guard, `Approved → Withdrawn` block | **PASS (Automated)** *(Full lifecycle verified in ATF Test 05 `0d11dd2183f413103bd6c7b6feaad306`)* | `S02_adviser_confirm_ui.png` |
| **B07** | Duplicate active app guard, `active_pair_key` release & multi-`NULL` check | **PASS (Automated)** *(Dup guard, withdrawal key release, multi-`NULL` x2, capacity `2→1` verified in ATF Tests 02 & 05; non-atomic limitation documented)* | *(Covered by ATF `1df0dded...`, `0d11dd21...`)* |
| **B08** | Verified evidence/attachment lock, outcome reversal lock, rec direct-write block, Script Include isolation | **PASS (Automated + Manual S03 PASS)** *(Run 5 ATF Tests 02, 03, 05, 08 PASS including actual `GlideRecordSecure` attachment mutation blocks + binary integrity; Manual S03 browser verification PASS on `b5727ef`)* | `S03_evidence_attachment_lock.png` |

## Handoff rule
Do not proceed to Member 2 until `B01`–`B08` PASS on the PDI, screenshots are saved externally, and the signed handoff is recorded in `project-guide/HANDOFFS/`.
