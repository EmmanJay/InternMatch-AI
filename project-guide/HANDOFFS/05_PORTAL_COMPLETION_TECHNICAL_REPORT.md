# Phase 4 Technical Report — Portal Completion

- **Contribution Ownership:** Rence (Member 2 / Phase 4 Portal Completion), with Phase 4 closure verification & fixture recovery by Project Lead + Antigravity
- **Branch:** `feature/portal-completion` → merged to `main` via **PR #10** (`1c654c09f1d80458163cd68a3899e4b7c8b74034`)
- **Closure Branch:** `fix/phase-4-closure` (documentation, scoped cleanup fix, baseline recovery — zero application source changes)
- **Target PDI:** `https://dev488399.service-now.com` (`x_2320703_internma`, SDK `4.14.3`)
- **Deployments (Rence):**
  - Initial deployment: `3e44d45c838117503bd6c7b6feaad3ce`
  - Corrective deployment (semester choice values): `9625581083c117503bd6c7b6feaad3dd`
  - Final deployment (`adviser_request_notes` & `placement_outcome` alignment + `25f1483` placeholder CSS confirmed live): `96e61c54834117503bd6c7b6feaad3b2`

---

## 1. Modified & Added Files

- [`servicenow-app/src/fluent/portal/portal-shell.now.ts`](../../servicenow-app/src/fluent/portal/portal-shell.now.ts)
- [`servicenow-app/src/fluent/portal/home-widget.now.ts`](../../servicenow-app/src/fluent/portal/home-widget.now.ts)
- [`servicenow-app/src/fluent/portal/student-profile.now.ts`](../../servicenow-app/src/fluent/portal/student-profile.now.ts)
- [`servicenow-app/src/fluent/portal/placements-browse.now.ts`](../../servicenow-app/src/fluent/portal/placements-browse.now.ts)
- [`servicenow-app/src/fluent/portal/student-applications.now.ts`](../../servicenow-app/src/fluent/portal/student-applications.now.ts)
- [`servicenow-app/src/fluent/portal/adviser-review.now.ts`](../../servicenow-app/src/fluent/portal/adviser-review.now.ts)
- [`servicenow-app/src/fluent/portal/admin-dashboard.now.ts`](../../servicenow-app/src/fluent/portal/admin-dashboard.now.ts)
- [`testing/portal_completion/01_test_portal_completion_runtime_global.js`](../../testing/portal_completion/01_test_portal_completion_runtime_global.js)
- [`testing/portal_completion/02_cleanup_portal_completion_scoped.js`](../../testing/portal_completion/02_cleanup_portal_completion_scoped.js) *(added in `fix/phase-4-closure`)*

Zero changes were introduced to `tables/`, `acls/`, `business-rules/`, `workflow/`, `server/`, `NATIVE_EXCEPTIONS/` (12/12 XMLs intact), or `generated/keys.ts` (`852/852` IDs preserved, `0` mutations).

---

## 2. Build & Automated Verification Results

| Suite | Scope | Result | Attribution / Evidence |
|---|---|---|---|
| `now-sdk build --frozenKeys` | Local | **PASS** | Independently verified on `1c654c0` (`0` diagnostics, `0` key mutations) |
| `testing/portal_completion/01_test_portal_completion_runtime_global.js` | `global` | **24 / 24 PASS** | Reported by Rence; syntax independently verified (`node --check` exit `0`) |
| **Portal Managed Account Deactivation (`im-admin-dashboard`)** | `global` | **5 / 5 PASS** | Independently verified (`b9473554838d17503bd6c7b6feaad331`): provisioned deactivation sets `sys_user.active=0` & `managed_account=inactive`; associated deactivation preserves `sys_user.active=1`; native `admin` blocked |
| `testing/member_1/02_test_cross_scope_global.js` | `global` | **4 / 4 SI PASS** | Reported by Rence |
| `testing/member_1/03_test_invariants_scoped.js` | `x_2320703_internma` | **11 / 11 PASS** | Reported by Rence |
| `testing/member_2/01_test_portal_metadata_and_security.js` | `x_2320703_internma` | **41 / 41 PASS** | Reported by Rence |
| `testing/member_2/02_test_portal_runtime_security.js` | `global` | **21 / 21 PASS** | Reported by Rence |
| `testing/member_3/02_test_batch_eligibility_parity_scoped.js` | `x_2320703_internma` | **3 / 3 PASS** | Reported by Rence |
| `testing/member_3/01_test_portal_performance_and_pagination.js` | `global` | **15 PASS / 9 N/A (Baseline Volume)** | Independently rerun & verified (`f717fd14838d17503bd6c7b6feaad312`) — see classification below |
| `testing/academic_architecture/01..03_*.js` | `global` | **69 / 69 PASS** (`34+15+20`) | Reported by Rence |
| `testing/portal_completion/02_cleanup_portal_completion_scoped.js` | `x_2320703_internma` | **PASS (`failures=0`)** | Independently verified (`cee63914838d17503bd6c7b6feaad3a8`, `ff27b55883c917503bd6c7b6feaad32d`) |

### Classification of the 9 Performance Regression Discrepancies (`f717fd14838d17503bd6c7b6feaad312`)
All **15** behavioral, pagination-clamp, no-duplicate, lazy-detail-loading, and cross-role authorization checks **PASSED** (`0` functional or performance regressions). The remaining **9** assertions are classified as **NOT APPLICABLE (Baseline Volume)** rather than failures:
- **7 Phase 2 benchmark placement-volume assertions** (`PLC_PAGE1_SIZE`, `PLC_ELIG_ONLY_ACCURATE`, `PLC_SERVER_SEARCH`, `APP_LOAD_DETAILS_OWNER_OK`, `ADV_P1_BOUNDED`, `ADM_AGG_ACCURATE`, `HOME_STU_ACCURATE`) expect the removed temporary `>=10`-placement Phase 2 benchmark dataset (restored baseline has `5` approved active placements).
- **2 historical application-volume assertions** (`APP_P1_BOUNDED`, `ADV_STATE_FILTER`) expect the 24 historical Member 1–3 applications that were removed when `testing/member_1/04_cleanup_fixtures_scoped.js` was executed during Phase 4 cleanup (not fabricated).

---

## 3. Defects Caught & Fixed During Phase 4 & Closure

1. **Period/Enrollment Return Contract (Rence):** `InternMatchAcademicService.getCurrentPeriod()` and `InternMatchEnrollmentService.getActiveEnrollmentForStudent()` return `{ ok, data }`, not `.period` / `.enrollment`. Fixed across all portal widgets.
2. **Academic Period Semester Choice Values (Rence):** Aligned `<select>` options and modal default in `admin-dashboard.now.ts` to `'1st_semester'`, `'2nd_semester'`, `'summer'`.
3. **Adviser Request Info Field & State Machine (Rence):** Aligned to `adviser_request_notes`, enforced resubmission before approval, and aligned `markCompleted` / `markNotPlaced` to accept `placement_outcome` in `('none', 'placement_confirmed')`.
4. **Scoped Cleanup Scope & Ownership Safeguard Defects (Closure Fix):**
   - `01_test_portal_completion_runtime_global.js` originally called `deleteRecord()` on scoped tables from `--scope global` (silently blocked by `delete: false`). Fixed by separating global user cleanup from [`testing/portal_completion/02_cleanup_portal_completion_scoped.js`](../../testing/portal_completion/02_cleanup_portal_completion_scoped.js) (`--scope x_2320703_internma`), and added a default-off safety guard (`ALLOW_RETAINED_FIXTURE_WIPE = false`) to `testing/member_1/04_cleanup_fixtures_scoped.js`.
   - Tightened `02_cleanup_portal_completion_scoped.js` to remove the unrestricted table-wide `app=null` assignment-log sweep and the missing-user (`!exists`) managed-account deletion clause. Assignment logs are now deleted **only** when conclusively linked to synthetic Phase 4 applications or `P4-SEC-*` sections (deleted prior to section removal), and managed accounts are deleted **only** for verified `im_p4_*` users.
   - Verified via [`testing/portal_completion/04_test_cleanup_ownership_safeguards_scoped.js`](../../testing/portal_completion/04_test_cleanup_ownership_safeguards_scoped.js) (`bf3bf19c838d17503bd6c7b6feaad3fc`, **`5/5 PASS`**): synthetic Phase 4 logs removed, unrelated orphan assignment logs (`app=null`) and unrelated orphan managed accounts (missing `sys_user`) preserved, retained Member 1 and Rence preserved records intact, and pass-2 idempotency confirmed (`0` failures).
5. **Inactive Associated Managed Account Authorization Defect (Closure Security Fix):**
   - **Root Cause:** In [`InternMatchAccountService.js`](../../servicenow-app/src/server/script-includes/InternMatchAccountService.js), `setUserActive(userId, false, reason)` intentionally preserved `sys_user.active = 1` for `associated` accounts (to avoid locking out non-InternMatch platform access) and set `managed_account.status = 'inactive'`, but did not deactivate the user's allowlisted InternMatch role (`x_2320703_internma.student` or `x_2320703_internma.adviser`) in `sys_user_has_role`. Because ACLs and portal server scripts authorize via `gs.hasRole(...)`, inactive associated accounts retained effective InternMatch access.
   - **Correction & Controlled Deployment:** Updated `InternMatchAccountService.js` (`f8b94d5ef9b36af0f329a2c2aa562078bbf3efeb`, `now-sdk build --frozenKeys` PASS with `keys.ts` unchanged and `12/12` native XMLs preserved, deployed to PDI with rollback `bb6ab5d883c917503bd6c7b6feaad3ae`) using existing `read`/`create`/`write` cross-scope privileges on `sys_user_has_role` (zero new cross-scope privileges, zero ACL/table/widget changes):
     - Deactivation revokes direct allowlisted InternMatch roles (`sys_user_has_role.state = 'inactive'`) before updating `managed_account.status = 'inactive'`, fails closed if an inherited/group-derived InternMatch role is present (preserving status/access consistency), compensates on partial failures, and never touches unrelated roles or `sys_user.active` for associated accounts.
     - Reactivation restores only the account's allowlisted InternMatch role (`student` or `adviser`) via `_grantAllowlistedRole` and updates `managed_account.status = 'active'` atomically with rollback on failure.
   - **Effective Authorization Verification (`861b3d5c838d17503bd6c7b6feaad3db`, `13/13 PASS`):** Verified via [`testing/portal_completion/03_test_account_deactivation_auth_global.js`](../../testing/portal_completion/03_test_account_deactivation_auth_global.js) using `GlideImpersonate`, `GlideRecordSecure`, and real widget server execution (`im-admin-dashboard`, `im-placements-browse`, `im-adviser-review`): active associated student/adviser access works; deactivated associated student loses `gs.hasRole`, `GlideRecordSecure` placement reads, and `im-placements-browse` `apply` action (`Access denied.`) while `sys_user.active = 1` and baseline platform roles remain intact; deactivated associated adviser loses `gs.hasRole` and `im-adviser-review` access (`authorized=false`); reactivation restores intended access; provisioned account lifecycle, native `admin` protection, repeated toggle idempotency, and inherited-role fail-closed consistency all passed.
   - **Documented Platform Limitations:** (1) Under ServiceNow's standard session model, an already-authenticated browser session may cache role membership until session refresh/re-authentication; fresh sessions and `GlideImpersonate` reflect revocation immediately. (2) Inherited/group-derived InternMatch roles cannot be safely revoked from `x_2320703_internma` without modifying external group memberships, so `setUserActive` intentionally fails closed and instructs removing the external grant first.
6. **Manual Acceptance Corrections (`MAN-01`..`MAN-04`) (Closure Deployment `f5572756137a7b9b6cd795cd8573cdb0942ada66`, Rollback `5eaece14834157503bd6c7b6feaad34d`):**
   - **`MAN-01` (Per-Evidence File Selection State):** In [`student-applications.now.ts`](../../servicenow-app/src/fluent/portal/student-applications.now.ts), `ev._selectedFile` was wiped whenever `applyDetailPayload` replaced `app.evidence` while `ng-repeat ... track by ev.sys_id` preserved the DOM `<input type="file">`. Fixed by storing selected files and input refs in `c.selectedFiles[ev.sys_id]` / `c.selectedFileInputs[ev.sys_id]`, pruning only removed/verified records on refresh and clearing inputs cleanly after upload.
   - **`MAN-02` (Document Verification Without Attachment):** Added server-side enforcement in [`evidence-before.ts`](../../servicenow-app/src/server/business-rules/evidence-before.ts) (plus matching actionable pre-check and UI hint in [`adviser-review.now.ts`](../../servicenow-app/src/fluent/portal/adviser-review.now.ts)) blocking `verified = true` on `requirement_type === 'document'` requirements with zero `sys_attachment` records while keeping notes-only (`other`) requirements permitted without attachments.
   - **`MAN-03` (Auditable Evidence Verification Reversal):** Added `unverifyEvidence` action and UI button in `adviser-review.now.ts` and state-scoped audit logging in `evidence-before.ts` (allowed only for assigned adviser/admin in `submitted`, `under_adviser_review`, `awaiting_information`, `approved`; blocked in `placement_confirmed`, `rejected`, `withdrawn`, or terminal outcomes; clears `reviewer`/`verified_at`, appends `[Unverified by <actor> at <timestamp>]` to `notes`, and logs `IM_EVIDENCE_AUDIT`). Preserves Global Verified Attachment Guard when `verified === true`.
   - **`MAN-04` (Mandatory Document Enforcement at Placement Confirmation):** Preserved the documented distinction between preliminary adviser approval (`under_adviser_review` → `approved`, T13) and final placement confirmation (`approved` → `placement_confirmed`, T16/T17), and strengthened `hasAllMandatoryEvidenceVerified()` in [`application-before.ts`](../../servicenow-app/src/server/business-rules/application-before.ts) (plus actionable pre-check in `adviser-review.now.ts`) so `placement_confirmed` is blocked if any mandatory `document` requirement is unverified **or** lacks a supporting `sys_attachment`.
   - **Automated Verification After Deploy:** `05_test_evidence_verification_and_guards_global.js` **`13/13 PASS`** (`6eee0290834157503bd6c7b6feaad3c7`, cleanup `e0fe8e94834157503bd6c7b6feaad31d`), Member 2 Portal Runtime Security **`21/21 PASS`** (cleanup `950f42d4834157503bd6c7b6feaad358`), Managed Account Deactivation Auth **`13/13 PASS`** (`3e0f42d4834157503bd6c7b6feaad3d6`, cleanup `961f86d4834157503bd6c7b6feaad3a6`), post-cleanup verification `2f1fc6d4834157503bd6c7b6feaad3ce`, `now-sdk build --frozenKeys` PASS (`keys.ts` unchanged, `12/12` native XMLs intact).
   - **Preserved Manual Test Records:** `P4-DEMO-BSCS-3A` and `IMA01524` (`approved`, `IM-REQ-DOC-1` verified with 0 attachments) were preserved untouched for investigation and manual retesting.
   - **Deferred UI/UX Observations (Final Polish Phase):** (1) Replace internal developer terminology such as "Member 3 Flow" with user-friendly instructions; (2) remove downstream dependency and mock recommendation notices once AI integration completes; (3) further improve attachment feedback and evidence verification visual clarity.

---

## 4. Manual Browser Verification & Live PDI Fixture Status

### Developer-Confirmed Manual Verification (Rence)
Accepted as **developer-confirmed** (not independently re-executed in browser):
- Student account provisioning via `im-admin-dashboard`.
- Temporary password authentication.
- First-login mandatory password reset.
- *(Note: Rence's general confirmation of "other features" is not treated as formal sign-off for individual unrecorded scenarios.)*

### Independently Verified Fixture Cleanup & Restored Synthetic Baseline
- **Removed Automated Phase 4 Fixtures (`cee63914838d17503bd6c7b6feaad3a8`, `0` failures):** `2` `P4 Test Period *` periods, `2` `P4-SEC-*` sections, `2` orphaned enrollments, `5` `P4 Test Placement *` placements, and `8` orphaned assignment logs (`app=null`). *(Retrospective limitation: because the pre-cleanup inventory recorded `{id, app, action, createdBy}` without `notes`/`section` and `app` was already `null` after `m1/04`, ownership of those 8 deleted logs cannot be proved with 100% formal certainty retrospectively, though their `83c11750` `sys_id` timestamp cluster and actions match the Phase 4 synthetic test runs; deleted records were not fabricated, and the cleanup script has been hardened so future runs never sweep unrelated `app=null` logs.)*
- **Post-Fix Verification Cleanup (`9e3bf19c838d17503bd6c7b6feaad350`, `6d4b359c838d17503bd6c7b6feaad337`):** Removed all `4` temporary `im_p4_auth_*` managed accounts and `7` temporary `im_p4_auth_*` `sys_user` rows (`remainingP4Users=0`, `remainingP4Managed=0`), confirming all preserved records remain intact.
- **Preserved Rence Manual-Test Records (Pending Lead Disposition):** `AY 2026-2027 1st Semester` (`6fea991083c917503bd6c7b6feaad347`), section `BSCS-69` (`413bdd1083c917503bd6c7b6feaad3c5`), managed student `Renzy Migz` (`renzy.migz`, profile `ab3c5d9083c917503bd6c7b6feaad385`), application `IMA01523` (`placement_confirmed`, `8ccc111483c917503bd6c7b6feaad359`), and `1` linked assignment log (`48cc111483c917503bd6c7b6feaad360`).
- **Restored Reusable Synthetic Baseline (`fbe67914838d17503bd6c7b6feaad344`, `55f67914838d17503bd6c7b6feaad3a0`):**
  - 5 retained `im_*` user accounts intact (`im_student_a`, `im_student_b`, `im_adviser_1`, `im_adviser_2`, `im_admin`).
  - 4 recreated `[IM-TEST-FIXTURE]` placements (`IM-PLC-ELIGIBLE-1` `b7e67914838d17503bd6c7b6feaad345`, `IM-PLC-ELIGIBLE-2` `fbe67914838d17503bd6c7b6feaad348`, `IM-PLC-INELIGIBLE-1` `37e67914838d17503bd6c7b6feaad349`, `IM-PLC-UNAPPROVED-1` `33e67914838d17503bd6c7b6feaad395`) + 3 recreated mandatory requirements (`IM-REQ-DOC-1`, `IM-REQ-OTHER-1`, `IM-REQ-YR4`), alongside 2 preserved approved placements (`IM-AUTH-INV-TMP-PLACEMENT`, `IM-B27-SMOKE-PLC`) → `6` total placements (`5` approved active, `1` draft).
  - Recreated clean synthetic `im_student_a` profile (`91f6b914838d17503bd6c7b6feaad368`, `BS Computer Science`, Year `3`, `consent_given=true`).
- **Unrecoverable Historical Records (Not Fabricated):** Original `im_student_a` profile `sys_id` (`fe5cf16d833c13103bd6c7b6feaad34a`), 24 historical Member 1–3 applications, and 9 historical evidence records with 4 attachments were removed when `m1/04` was executed during Phase 4 cleanup and were intentionally not fabricated.
