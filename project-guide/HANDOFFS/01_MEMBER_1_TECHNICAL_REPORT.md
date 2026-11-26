# InternMatch AI — Member 1 (Backend) Consolidated Technical Report

> **Document Standard:** Two-Report Standard (`project-guide/SHARED/REPORTING_STANDARD.md`)
> **Companion Operational Handoff:** [`01_MEMBER_1_HANDOFF.md`](01_MEMBER_1_HANDOFF.md)
> **Supersedes (Consolidated):** `01_MEMBER_1_IMPLEMENTATION_REPORT.md`, `01_MEMBER_1_PDI_AUDIT_REPORT.md`, `01_MEMBER_1_TEST_AUTOMATION_PLAN.md`, `01_MEMBER_1_TEST_EXECUTION_REPORT.md`

---

## 1. Executive Summary and Approval Status

| Field | Verified Value |
|---|---|
| **Application** | InternMatch AI (`x_2320703_internma`, `sys_id: d9a1a8db960f45ce9069ceacb22ba990`) |
| **Target PDI** | `https://dev488399.service-now.com` (alias `internmatch-pdi`) |
| **ServiceNow SDK** | `4.14.3` (`@servicenow/glide@27.0.5`) |
| **Implementation Branch & Integration Status** | `feature/backend` → **MERGED INTO `main`** via PR #1 (`https://github.com/EmmanJay/InternMatch-AI/pull/1`, history-preserving merge commit `c3d0f246f6481be2d33cde7551eec1735d69f8b3`; 12 commits on `main`; contributor `EmmanJay` only) |
| **Final Deployed Backend Source Commit** | `376e3c590af07b35e6e37fb8738bd1a18d5cb3a6` *(historical pre-rewrite SHA actually deployed to PDI; tree-identical rewritten SHA `536d51d49722ee265b65c22979c8f9e68bc6d0e2`, tree `94d45cd302f9078299a1cff56df6e37846c47ba9` — see Section 11)* |
| **Final Deployment Rollback Context** | `cf90ce65833c13103bd6c7b6feaad340` (standard `now-sdk install`, no `--reinstall`) |
| **Verification Results** | `B01`–`B08` **PASS**; Manual `S01a`, `S01b`, `S01c`, `S02` **PASS** (on `43be85c`), Manual `S03` **PASS** (on `b5727ef`), Final multiline-label visual spot-check **6/6 PASS** (on `376e3c5`); Run 5 automated invariants **11/11 PASS**, impersonated ATF **8/8 PASS**, cross-scope **PASS** (`4/4` SIs blocked); `sn_atf.runner.enabled` restored to `"false"` |
| **Human Gate Decision** | **APPROVED FOR MEMBER 2 HANDOFF** — `2026-11-27` *(conditional approval; NOT final production release approval)* |

**Approval Conditions Retained Before Final Release:**
1. **Member 3 — Workflow & Security *(originally assigned to Member 4 prior to the 2026-11-27 member role swap)* (Mandatory Pre-Release Security Requirement):** Implement and verify strict verified evidence attachment protection blocking unauthorized mutations by assigned advisers, scoped administrators, and relevant ACL-bypassing server scripts (proposed `global`-scope Update Set Before BR requires separate coordination/approval before implementation).
2. **Final Integration Review:** Non-atomic placement capacity enforcement under concurrent confirmations remains tracked as a documented limitation.

---

## 2. Implementation Scope and Requirements

Member 1 implemented all assigned Backend responsibilities across **Phases 1–9** per the authoritative capstone specification (`project-guide/REFERENCE/InternMatch_AI_Capstone_Documentation(8).docx`) and Gate 0 approval (`00_GATE_0.md`):

| Phase | Member 1 Assigned Scope | Verification Status |
|---|---|---|
| **Phase 1** | Student Profile table, `sys_user` reference (unique, default `gs.getUserID()`), required fields, ownership/uniqueness BR, baseline ACLs | **PASS** (`B01`–`B05`, `S01a`) |
| **Phase 2** | Extraction audit & consent fields (`consent_given`, `consent_timestamp`, `extraction_status`, `extraction_error`, `extracted_data_json`, `last_extracted_at`, `verified_by_student`), preserving `sys_attachment` resume support | **PASS** (`B02`, `B03`, `B05`) |
| **Phase 3** | Approved Placement, Requirement, Recommendation tables; deterministic eligibility engine & `InternMatchEligibilityService.saveValidatedRecommendation()` | **PASS** (`B01`, `B02`, `B05`, `B08`) |
| **Phase 4** | Placement Application (`IMA` auto-number) & Application Evidence tables; duplicate active guard (`active_pair_key`), explicit admin adviser assignment, state transition matrix | **PASS** (`B06`, `B07`, `S01b`, `S01c`, `S02`) |
| **Phase 5** | Enforce `host_accepted`, `host_acceptance_ref`, `institutional_verified`, and all mandatory `document` & `other` verified evidence before `Placement Confirmed` | **PASS** (`B06`, ATF `05` & `07`) |
| **Phase 6** | Pending-state query helpers and reminder audit fields (`last_reminder_at`, `reminder_count`, `InternMatchPendingService`) | **PASS** (`B08`, ATF `03` & `07`) |
| **Phase 7** | Distinct `Request Information` vs. `Student Resubmission` (`awaiting_information → under_adviser_review`, owning student only, `student_resubmission_notes`, `resubmitted_at`) | **PASS** (`B06`, ATF `05`) |
| **Phase 8** | Student-initiated withdrawal restrictions (`submitted`/`under_adviser_review`/`awaiting_information` only; blocked from `approved` & terminal states) and separate non-reversible `placement_outcome` (`not_placed`, `completed`) | **PASS** (`B06`–`B08`, ATF `05` & `07`) |
| **Phase 9** | Backend verification guide alignment, security hardening, full automated & manual PDI verification | **PASS** (`B01`–`B08`, `S01`–`S03`, visual spot-check) |

Zero Member 2, 3, or 4 features were implemented.

---

## 3. Architecture and Backend Integration Contract

- **Scope & Access Policy:** All 6 custom tables enforce `accessibleFrom: 'package_private'` and `allowWebServiceAccess: false` (`<ws_access>false</ws_access>` verified in generated XML and live `sys_db_object`). Direct Table API access is disabled; Member 2 Portal widgets must use server-side scripts (`GlideRecordSecure` and shared Script Includes).
- **6 Physical Tables:**
  1. `x_2320703_internma_profile` (`Student Profile`, `audit: true`, `display: user`, unique index `idx_im_profile_user_unique` on `user`, default `javascript:gs.getUserID();`)
  2. `x_2320703_internma_placement` (`Internship Placement`, `audit: true`, `display: title`)
  3. `x_2320703_internma_req` (`Requirement`, `audit: true`, `display: name`)
  4. `x_2320703_internma_rec` (`Recommendation`, `audit: false`, `display: placement`)
  5. `x_2320703_internma_app` (`Placement Application`, `audit: true`, `display: number`, `autoNumber: IMA` 1000/5 digits, unique index `idx_im_app_active_pair_unique` on `active_pair_key`)
  6. `x_2320703_internma_evidence` (`Application Evidence`, `audit: true`, `display: requirement`)
- **3 Scoped Roles:** `x_2320703_internma.student`, `x_2320703_internma.adviser`, `x_2320703_internma.admin`.
- **4 Shared Script Includes (`package_private`, `clientCallable: false`):**
  - `InternMatchUtils`: `getConstants()`, `getProfileForUser(userSysId?)`
  - `InternMatchEligibilityService`: `checkEligibility(profileSysId, placementSysId, excludeAppSysId?)`, `getApprovedPlacementsForStudent(profileSysId)`, `getConfirmedCount(placementSysId, excludeAppSysId?)`, `saveValidatedRecommendation(payload)`
  - `InternMatchStateGuard`: `isTransitionStructurallyValid(fromState, toState)`, `isOutcomeTransitionValid(fromOutcome, toOutcome, currentState)`, `canWithdrawFromState(currentState)`, `isActiveApplication(state, outcome)`, `computeActivePairKey(profileId, placementId, state, outcome)`
  - `InternMatchPendingService`: `getPendingAdviserReviewApplications(staleDays?, reminderCooldownHours?)`, `getAwaitingInformationApplications(staleDays?, reminderCooldownHours?)`, `recordReminderSent(appSysId)`
- **State vs. Outcome Separation:** Application `state` transitions strictly follow `draft` → `submitted` → `under_adviser_review`; `under_adviser_review` → `awaiting_information`; `awaiting_information` → `under_adviser_review` *(cannot jump directly to `approved`)*; `under_adviser_review` → `approved` or `rejected`; `approved` → `placement_confirmed` (plus student-only `withdrawn` from `submitted`/`under_adviser_review`/`awaiting_information`). `state` is strictly separated from `placement_outcome` (`none`, `placement_confirmed`, `not_placed`, `completed`). `active_pair_key` is cleared on `rejected`, `withdrawn`, `not_placed`, and `completed`.

*(Full concise operational reference for downstream members is maintained in [`01_MEMBER_1_HANDOFF.md`](01_MEMBER_1_HANDOFF.md).)*

---

## 4. Implemented Artifacts and Source Inventory

### Fluent Definitions (`servicenow-app/src/fluent/`)
- `constants.ts`
- `roles/roles.now.ts` (3 scoped roles)
- `tables/`: `profile.now.ts`, `placement.now.ts`, `requirement.now.ts`, `recommendation.now.ts`, `application.now.ts`, `evidence.now.ts` (72 custom columns across 6 tables; all 17 multiline fields use `StringColumn` `maxLength: 2000/4000/16000` for visible native UI16 labels)
- `ui/`: `forms.now.ts` (6 Default forms, 8 sections), `navigation.now.ts` (`InternMatch AI` menu + 6 list modules)
- `business-rules/`: `profile-rules.now.ts`, `application-rules.now.ts`, `evidence-rules.now.ts` (`brEvidenceAttachmentGuard` intentionally `active: false` per `DEFECT-05`), `catalog-rec-rules.now.ts`
- `script-includes/`: `eligibility-service.now.ts`, `state-guard.now.ts`, `pending-service.now.ts`, `internmatch-utils.now.ts`
- `acls/`: `profile-acls.now.ts`, `catalog-rec-acls.now.ts`, `application-evidence-acls.now.ts` (83 active ACLs including 4 insert-only `evidence.application`/`evidence.requirement` field ACLs added in `DEFECT-05`)
- `generated/keys.ts` (SDK key registry; verified with `now-sdk build --frozenKeys`)

### Server Modules & Script Includes (`servicenow-app/src/server/`)
- `lib/`: `constants.ts`, `auth.ts`, `eligibility.ts`
- `business-rules/`: `profile-before.ts`, `application-before.ts`, `evidence-before.ts`, `catalog-rec-before.ts` (all Before BR entry points wrapped in fail-closed `try/catch` calling `abortWithError()`)
- `script-includes/`: `InternMatchEligibilityService.js`, `InternMatchStateGuard.js`, `InternMatchPendingService.js`, `InternMatchUtils.js`

---

## 5. SDK Capability Findings (`@servicenow/sdk@4.14.3`)

1. **Module Extension Resolution (`DEFECT-01`):** SDK `4.14.3` deploys TypeScript modules to `sys_module` with `.ts` extensions; relative imports between server modules **must** include explicit `.ts` extensions (`../lib/constants.ts`) to avoid runtime `ModuleResolutionException`.
2. **Scoped Session API (`DEFECT-02`):** `ScopedGlideSession` does not implement `clearClientData(key)`; use `session.putClientData(key, '')` instead.
3. **Auto-Number Default (`DEFECT-03`):** Declaring an explicit `number: StringColumn({ readOnly: true })` overrides the auto-generated dictionary default; explicit `default: 'javascript:global.getNextObjNumberPadded();'` is required.
4. **Multiline Text Rendering:** `MultiLineTextColumn` compiles to `internal_type: multi_two_lines` (`visible: false`, `scalar_type: string`), which hides standard left-aligned form labels in UI16 `one-column` sections. `StringColumn({ maxLength: 2000/4000/16000 })` shares identical `scalar_type: string` and renders labeled multi-line `<textarea>` fields non-destructively.
5. **Cross-Scope `setAbortAction` (`DEFECT-05`):** Custom-scope Before Business Rules cannot call `current.setAbortAction(true)` on `global` tables such as `sys_attachment`; student attachment enforcement must be driven by scoped parent-table `write` ACLs (`parentRecord.canWrite()` delegation) or an approved `global`-scope Update Set BR.
6. **Table API Metadata Limits:** `sys_index` and `v_index_creator` return empty arrays via `now-sdk query`; physical DB indexes are verified in the PDI Table form and by runtime multi-`NULL` uniqueness tests.
7. **Browser ATF Availability:** `sys_atf_agent` has `0` connected Client Test Runners and `sn_atf.headless.enabled = "false"` on `internmatch-pdi`; server-side ATF tests run cleanly via `now-sdk cicd test run`, while browser UI rendering requires manual human verification.

---

## 6. PDI Metadata Audit

Initial read-only PDI audit on `57128e6` (`now-sdk query` against `internmatch-pdi`) and post-remediation live metadata checks (`03b01de`, `43be85c`, `b5727ef`, `376e3c5`) confirmed:
- **6 tables** (`sys_db_object`): all `access = package_private` (`"This application scope only"`), `ws_access = false`, `is_extendable = false` *(resolved Studio UI display quirk where Profile form transiently showed `All application scopes` while DB value was confirmed `package_private`)*.
- **78 `sys_dictionary` rows** (6 collections + 72 custom columns), **29 `sys_choice` rows**, **1 `sys_number`** (`IMA`, 1000, 5 digits), **6 forms / 8 sections / 96 elements**, **1 menu + 6 modules**, **3 roles**, **83 ACLs**, **4 `package_private` Script Includes** (`client_callable = false`, 100% byte-for-byte match).
- **Post-remediation live checks confirmed:** `app.number` default = `javascript:global.getNextObjNumberPadded();`, `profile.user` default = `javascript:gs.getUserID();`, `brEvidenceAttachmentGuard` (`aae15368860f490d961132ea2c800d4e`) = `active: "false"`, all 17 multiline columns = `internal_type: "string"` with stored values preserved (`4142792583f813103bd6c7b6feaad3a4`), and `aclEvidenceWriteStudent` (`82df72398a7d471789da53e8ec14d1c5`) active with fail-closed `verified` check.
- **Cosmetic note (`D-01`):** ServiceNow truncates `sys_script.name` at 40 characters on display (execution unaffected).

---

## 7. Automated Testing Strategy and Reusable Utilities

Reusable non-deployable utilities live outside `servicenow-app/` in `testing/member_1/`:
- `testing/member_1/01a_provision_users_global.js` (`--scope global`): Idempotently provisions the 5 synthetic `im_*` users (`[IM-TEST-FIXTURE]`, zero platform `admin` privileges) and scoped roles.
- `testing/member_1/01b_provision_fixtures_scoped.js` (`--scope x_2320703_internma`): Idempotently seeds the 4 synthetic placements and 3 requirements.
- `testing/member_1/02_test_cross_scope_global.js` (`--scope global`): Verifies `global` scope cannot invoke any of the 4 `package_private` Script Includes (`java.lang.SecurityException`).
- `testing/member_1/03_test_invariants_scoped.js` (`--scope x_2320703_internma`): Runs 11 server-side invariant, eligibility, and `saveValidatedRecommendation()` checks using isolated `im_student_b` scratch fixtures (cleaned up in `finally()`, preserving `im_student_a`'s manual `S01`–`S03` records).
- `testing/member_1/04_cleanup_fixtures_scoped.js` (`--scope x_2320703_internma`): Reverse-dependency cleanup utility (**do not run** while downstream Members 2–4 rely on retained shared fixtures).

**Impersonated ATF Suite on PDI (`[IM-ATF-M1] 01`–`08`):** Executes under genuine impersonated sessions (`im_student_a`, `im_student_b`, `im_adviser_1`, `im_adviser_2`, `im_admin`) with automatic ATF transaction rollback; `sn_atf.runner.enabled` is toggled `true` only during test runs and always restored and verified `"false"` afterward.

---

## 8. Complete Historical Test Execution Results (Run 1 – Run 5)

| Test / Suite | Run 1 (`57128e6`) | Run 2 (`03b01de`) | Run 3 (`43be85c`) | Run 4 (`b5727ef`) | Run 5 (`376e3c5` — Final) | Final Result `sys_id` |
|---|---|---|---|---|---|---|
| `02_test_cross_scope_global.js` | 4/4 SIs blocked | PASS | PASS (`9e9aad21...`) | PASS (`96eab9ed...`) | **PASS** (4/4 SIs blocked; `NOTE-01` unchanged) | `f2e08aa9833c13103bd6c7b6feaad36c` |
| `03_test_invariants_scoped.js` | **FAIL** (`DEFECT-01` BRs failed open) | PASS | PASS (`779aed21...`) | Blocked by preserved `S01` `im_student_a` profile *(fixed in `376e3c5` to use isolated `im_student_b`)* | **PASS (11/11)** | `54f0caa5837c13103bd6c7b6feaad38a` |
| `[IM-ATF-M1] 01 Impersonation Smoke` | PASS | PASS (`dae0d9ed...`) | PASS (`ddfb69e1...`) | PASS (`8e2bf5a5...`) | **PASS** | `b801cea5837c13103bd6c7b6feaad384` |
| `[IM-ATF-M1] 02 ACL & Cross-Student Isolation` | **PARTIAL FAIL** (`DEFECT-03`) | PASS (`1df0dded...`) | PASS (`0c0c2de1...`) | PASS (`3e3b75e5...`) | **PASS** | `af0182e5837c13103bd6c7b6feaad390` |
| `[IM-ATF-M1] 03 Adviser Scoping & Admin Authority` | **PARTIAL FAIL** (`DEFECT-02`) | PASS (`8001d121...`) | PASS (`430c6125...`) | PASS (`114bf9e5...`) | **PASS** | `8f11cae5837c13103bd6c7b6feaad3e0` |
| `[IM-ATF-M1] 04 StateGuard & Utils SI` | PASS | PASS (`72015921...`) | PASS (`ed1c2925...`) | PASS (`a43bbda5...`) | **PASS** | `fd210629837c13103bd6c7b6feaad3f2` |
| `[IM-ATF-M1] 05 Full Lifecycle, Confirm, Capacity & Evidence Lock` | *(New in Run 2)* | PASS (`0d11dd21...`) | PASS (`c02ca165...`) | PASS (`d85bb129...`) | **PASS** | `c4310e29837c13103bd6c7b6feaad373` |
| `[IM-ATF-M1] 06 DEFECT-04 New-Record ACLs & Ownership Isolation` | *(N/A)* | *(N/A)* | PASS (`954fa5ad...`, 14/14 checks) | PASS (`25fbf1e9...`) | **PASS** | `53318a69837c13103bd6c7b6feaad399` |
| `[IM-ATF-M1] 07 Rejection, Not Placed, Prereqs, Capacity & Reminders` | *(N/A)* | *(N/A)* | PASS (`263cad65...`, 5/5 checks) | PASS (`796bfd29...`) | **PASS** | `ce41c2a9837c13103bd6c7b6feaad3a1` |
| `[IM-ATF-M1] 08 DEFECT-05 Evidence ACLs, Attachment Matrix & Mutation Checks` | *(N/A)* | *(N/A)* | *(N/A)* | PASS (`380c79e9...`, actual `GlideRecordSecure` insert/rename/delete blocked + `getContent()` `bytesMatch=true`) | **PASS** | `7c51c2e9837c13103bd6c7b6feaad3f2` |

- **ATF Runner Restoration:** Restored to `"false"` after every run; Run 5 rollback context `68618229833c13103bd6c7b6feaad335` (`27b_verify_atf_restored_run5.log` verified `"false"`).

---

## 9. Defect History, Root Causes, Remediation, and Retesting

| Defect | Severity | Discovery | Root Cause | Exact Remediation & Commit | Retest Verification |
|---|---|---|---|---|---|
| **DEFECT-01** | **P0** | Run 1 (`57128e6`) | Relative server imports lacked `.ts` extensions matching `sys_module.path`, throwing `ModuleResolutionException` and failing Before BRs open. | Appended `.ts` to all relative server imports and wrapped all 8 Before BR entry points in fail-closed `try/catch` (`03b01de`). | Run 2–5: 0 `ModuleResolutionException`; all invalid writes aborted. |
| **DEFECT-02** | **P1** | Run 1 (`57128e6`) | `ScopedGlideSession` lacks `clearClientData(key)`, breaking `saveValidatedRecommendation()`. | Replaced with `putClientData(key, '')` in `finally`; bound session marker to `authorized:<studentId>:<placementId>` and immediately consumed it in BR (`03b01de`). | Run 2–5: `saveValidatedRecommendation()` PASS on valid/failed writes; stale marker blocked. |
| **DEFECT-03** | **P2** | Run 1 (`57128e6`) | Explicit `number: StringColumn({ readOnly: true })` left `default_value = ""`, breaking `IMA` auto-numbering. | Added `default: 'javascript:global.getNextObjNumberPadded();'` and `IMA\d{5,}` non-admin insert guard (`03b01de`). | Run 2–5 + Manual `S01b`: `IMA01005`..`IMA01048` unique & read-only. |
| **DEFECT-04** | **P1** | Manual `S01` (`03b01de`) | Table-level `read`/`write` ACLs on Profile/App/Evidence (and `app.student` write ACL) evaluated ownership on unsaved `sys_id=-1` buffers where references were empty, hiding all UI fields. | Added `default: 'javascript:gs.getUserID();'` on `profile.user`; allowed new-record access **only** when ownership ref is empty or matches `gs.getUserID()` (explicitly denying other-student refs) (`43be85c`). | Run 3–5 ATF `06` (14/14 PASS) + Manual `S01a`, `S01b`, `S01c` **PASS**. |
| **DEFECT-05** | **P0** | Manual `S03` (`43be85c`) | Scoped Before BR on `global` `sys_attachment` failed open because ServiceNow refused `setAbortAction(true)` cross-scope (`Uy_Module10.pdf` deleted on `f3147529...`), while `aclEvidenceWriteStudent` returned `true` on verified evidence. | Tightened `aclEvidenceWriteStudent` (`verified` explicit `'0'`/`'false'` + student-editable app state; persisted empty `verified` fails closed in `376e3c5`), added insert-only `evidence.application`/`requirement` field ACLs, deactivated broken `brEvidenceAttachmentGuard` (`b5727ef`). | Run 4–5 ATF `08` (actual mutations blocked + `getContent()` `bytesMatch=true`) + Manual `S03` **PASS**. |
| **UI Cosmetic (Labels)** | **Low** | Manual `S01`–`S03` | `MultiLineTextColumn` compiled to `multi_two_lines`, hiding left-aligned field labels in UI16. | Converted all 17 multiline fields across 6 tables non-destructively to `StringColumn` (`376e3c5`, zero `keys.ts` churn, stored data preserved). | Final visual spot-check **6/6 PASS** on `376e3c5`. |

---

## 10. Manual Verification and Final Visual Checks

*Note: Historical manual scenarios `S01a`–`S02` were executed on `43be85c` and `S03` on `b5727ef`; the final visual spot-check was executed on `376e3c5` alongside full Run 5 automated regression. Not every historical manual scenario was re-executed on `376e3c5`.*

| Scenario | Commit Tested | Identity | Result | Actual Observed Outcome |
|---|---|---|---|---|
| **S01a** | `43be85c` | `im_student_a` | **PASS** | Profile form rendered, `user` defaulted to `im_student_a`, valid profile saved (`4142792583f813103bd6c7b6feaad3a4`, `Ready for Review`, `consent_timestamp` stamped). |
| **S01b** | `43be85c` | `im_student_a` | **PASS** | Application form rendered; `IMA01048` (`a48335e583f813103bd6c7b6feaad346`) submitted on `IM-PLC-ELIGIBLE-1`. |
| **S01c** | `43be85c` | `im_student_a` | **PASS** | Evidence form rendered; evidence `f314752983f813103bd6c7b6feaad3e1` created for `IMA01048` / `IM-REQ-DOC-1`. |
| **S02** | `43be85c` | `im_admin` → `im_adviser_1` | **PASS** | Assigned `im_adviser_1`, moved `IMA01048` to `under_adviser_review`, verified evidence (`reviewer = im_adviser_1`, `verified_at` stamped). |
| **S03 (Initial)** | `43be85c` | `im_student_a` | **FAIL (`DEFECT-05`)** | `setAbortAction` refused cross-scope; `Uy_Module10.pdf` deleted on `f314752983f813103bd6c7b6feaad3e1` *(incident preserved untouched)*. |
| **S03 (Retest)** | `b5727ef` | `im_student_a` | **PASS** | On legitimately prepared verified evidence `fe5cf16d833c13103bd6c7b6feaad34a` (`IM_S03_Synthetic_Evidence.pdf`): fields read-only, upload/paperclip/rename/update controls unavailable, PDF preserved and opens in Document Viewer. *(Server-side mutation denial & binary integrity independently verified in ATF Test `08`.)* |
| **Visual Spot-Check** | `376e3c5` | Operator | **PASS (6/6)** | All 6 multiline field labels confirmed visible: `Technical Skills`, `Interests`, `Extracted Data (JSON)`, `Extraction Error`, `Student Evidence Notes`, `Reviewer Notes`. |

---

## 11. Deployment History, Commit SHAs, and Rollback References

| Order | Commit SHA (`feature/backend`) | Purpose | PDI Rollback Context (`sys_rollback_context`) |
|---|---|---|---|
| 1 | `57128e62248e25876c77955aa4a0180074256918` | Initial Member 1 backend implementation | Initial controlled install |
| 2 | `03b01deb696ca2409e9fd50d23bce7a9a0064a84` | Remediate `DEFECT-01`, `DEFECT-02`, `DEFECT-03` | `52af052183b413103bd6c7b6feaad3bc` |
| 3 | `4ecdf9928cf07ce6afcc1176ad5486c26e078605` | Preserve Run 2 regression results & `testing/member_1/` utilities | *(Docs/utilities only — no PDI install)* |
| 4 | `43be85c3816457a05aac74c24804ed3f387cb3d8` | Remediate `DEFECT-04` (new-record form ACL initialization) | `f54aa5ed837813103bd6c7b6feaad3cd` |
| 5 | `b5727ef729c9d7d3081e7500a34d2391592eece7` | Remediate `DEFECT-05` (scoped evidence attachment ACLs + deactivate broken BR) | `907af9e1833c13103bd6c7b6feaad33e` |
| 6 | `376e3c590af07b35e6e37fb8738bd1a18d5cb3a6` | Final multiline `StringColumn` label fix, fail-closed `verified` ACL, isolated `03_test_invariants_scoped.js` | `cf90ce65833c13103bd6c7b6feaad340` |

All deployments used standard `npx now-sdk install -a internmatch-pdi` (never `--reinstall`).

### One-Time Pre-Merge Git Author Attribution Correction (`2026-11-27`)
The first six commits (`55ed8e3` through `4ecdf99`) were created on a borrowed laptop configured with an incorrect Git author/committer identity (`veinP <veincarmell.pangilinan@cit.edu>`), although all work was performed by the repository owner (`EmmanJay <emmanjayuy@gmail.com>`). Before merging the Member 1 PR into `main`, the operator authorized a **one-time** local history rewrite (`git filter-branch --env-filter`) after creating and verifying a complete external backup bundle (`C:\Users\emman\Documents\InternMatch-AI-Evidence\member_1_backend\pre_author_rewrite_20261127.bundle`).

- **Historical truthfulness:** The original pre-rewrite SHAs (`57128e6`, `03b01de`, `43be85c`, `b5727ef`, `376e3c5`) are the exact commits deployed to `internmatch-pdi` with their recorded `sys_rollback_context` values. The rewritten SHAs below have **100% identical Git tree SHAs, file contents, commit messages, timestamps, and ancestry** (`main` remains an ancestor of `feature/backend`), but were **not** redeployed to the PDI.

| # | Branch | Original Pre-Rewrite SHA | Rewritten SHA (Tree-Identical) | Verified Tree SHA | Original Timestamp | Identity Change |
|---|---|---|---|---|---|---|
| 1 | `main` | `55ed8e310d0a345469e87eb3969f0f17e5b16b9a` | `4205ab1ff61dc60c40171d5aff0aa4e76e0a42fe` | `8cb11af25a306e59b1ac9b283626d8f5ca9e9c43` | `2026-11-26T19:22:15+08:00` | Corrected (`veinP` -> `EmmanJay`) |
| 2 | `main` | `c315dee354a4bf2922d9554fbfaaa08101752414` | `6bc46f1e4b1d14aa58d56b070526e0f6d4e8b63e` | `b6338c99c0e5eebde0b8d37d928495feecbb074c` | `2026-11-26T19:38:37+08:00` | Corrected (`veinP` -> `EmmanJay`) |
| 3 | `main` (tip) | `f5b1e15a8523a4581219813e7f2300eee0b898bc` | `40ccc0d817bbafa95b9957d0f7b35443fc6d7406` | `8fc259040363905f7b8adea643ad09971e5429e9` | `2026-11-26T19:39:04+08:00` | Corrected (`veinP` -> `EmmanJay`) |
| 4 | `feature/backend` | `57128e62248e25876c77955aa4a0180074256918` | `0c5346b068ce7452ff2c117925e3d6adae9305d6` | `9a8cc5858b01ee6dd13841d52ae3d74b722d25e9` | `2026-11-26T20:27:10+08:00` | Corrected (`veinP` -> `EmmanJay`) |
| 5 | `feature/backend` | `03b01deb696ca2409e9fd50d23bce7a9a0064a84` | `508db11f75af1e17a85dff276a28412c27fe3b95` | `edd076962b5744d68c07ff6036e96b361b32fb14` | `2026-11-26T21:49:22+08:00` | Corrected (`veinP` -> `EmmanJay`) |
| 6 | `feature/backend` | `4ecdf9928cf07ce6afcc1176ad5486c26e078605` | `09be7233578fb4370365ec200d4f20c1f14248a9` | `218875c8e9b909e97f04aa1c1174e7a084ca2558` | `2026-11-26T22:05:33+08:00` | Corrected (`veinP` -> `EmmanJay`) |
| 7 | `feature/backend` | `43be85c3816457a05aac74c24804ed3f387cb3d8` | `453a4365745bfa73cb0471998142446ef6a91c44` | `dcc0047aaa8259be02a7c709f08a8944e9c65a01` | `2026-11-26T23:45:27+08:00` | Retained (`EmmanJay`; parent SHA updated) |
| 8 | `feature/backend` | `b5727ef729c9d7d3081e7500a34d2391592eece7` | `ad89787ca7e1d1bdac2796f2372178de8a6201e7` | `7cbe9a4bb369bd4c04c58e6a2afbda04890cfeef` | `2026-11-27T00:56:15+08:00` | Retained (`EmmanJay`; parent SHA updated) |
| 9 | `feature/backend` | `376e3c590af07b35e6e37fb8738bd1a18d5cb3a6` | `536d51d49722ee265b65c22979c8f9e68bc6d0e2` | `94d45cd302f9078299a1cff56df6e37846c47ba9` | `2026-11-27T01:23:11+08:00` | Retained (`EmmanJay`; parent SHA updated) |
| 10 | `feature/backend` | `736b3a2452a824a3f0df464eaac1bb45500ac8df` | `5218f1f36da8fc38eb548ee1a9a65aa1580aea03` | `0f0756c91794300d383be7a0b106b7bd31102336` | `2026-11-27T03:15:36+08:00` | Retained (`EmmanJay`; parent SHA updated) |

---

## 12. Test Identities, Fixtures, Test IDs, and Evidence References

- **Synthetic Test Users (`sys_user`, retained on PDI):** `im_student_a` (`cb9a8ded837413103bd6c7b6feaad3d7`), `im_student_b` (`df9acded837413103bd6c7b6feaad311`), `im_adviser_1` (`579acded837413103bd6c7b6feaad31b`), `im_adviser_2` (`df9acded837413103bd6c7b6feaad324`), `im_admin` (`579acded837413103bd6c7b6feaad32e`).
- **Retained Placements & Requirements:** `IM-PLC-ELIGIBLE-1` (`b8aa012183b413103bd6c7b6feaad367` + `IM-REQ-DOC-1` `38aa012183b413103bd6c7b6feaad36a`, `IM-REQ-OTHER-1` `34aa012183b413103bd6c7b6feaad36c`), `IM-PLC-ELIGIBLE-2` (`f0aa012183b413103bd6c7b6feaad36d`), `IM-PLC-INELIGIBLE-1` (`b0aa012183b413103bd6c7b6feaad36e` + `IM-REQ-YR4`), `IM-PLC-UNAPPROVED-1` (`30aa012183b413103bd6c7b6feaad370`).
- **Preserved Manual Verification Records:** Profile `4142792583f813103bd6c7b6feaad3a4`, App `IMA01048` (`a48335e583f813103bd6c7b6feaad346`); verified synthetic `S03` retest evidence `fe5cf16d833c13103bd6c7b6feaad34a` (`IM_S03_Synthetic_Evidence.pdf`, `7e5cf16d833c13103bd6c7b6feaad363` — valid verified attachment fixture); historical failed `S03` evidence `f314752983f813103bd6c7b6feaad3e1` (original `Uy_Module10.pdf` deleted during `DEFECT-05` — preserved strictly as historical evidence, **not** to be used as valid supporting evidence or a successful attachment fixture).
- **External Private Evidence Location (Outside Git):** `C:\Users\emman\Documents\InternMatch-AI-Evidence\member_1_backend\` (screenshots `S01`–`S03`, recovery `.bundle` backups, and sanitized logs `09_*` through `27b_*`).

---

## 13. Security Findings and Known Limitations

1. **Global-Scope Read Behavior (`NOTE-01`):** `package_private` blocks other custom scopes while `global` retains platform-privileged server-side reads when `read_access = true`. Direct Web Services remain disabled (`ws_access = false`), all 4 Script Includes throw `SecurityException` from `global`, and interactive access is governed by 83 ACLs + Before BRs.
2. **Benign Auto-Granted Privilege:** `sys_scope_privilege` `a48335e583f813103bd6c7b6feaad347` (`ScopedGlideElement`, `execute`, `allowed`) was auto-created by ServiceNow when scoped ACLs dot-walked reference fields (`current.student.user`); benign platform behavior.
3. **Adviser / Admin / ACL-Bypass Verified Attachment Mutation (OPEN — Assigned to Member 3, Workflow & Security; originally Member 4 prior to role swap):** Because `aclEvidenceWriteAdviser` and `aclEvidenceWriteAdmin` must return `true` on verified evidence so advisers can clear `verified = false`, native `sys_attachment` ACLs still allow advisers and scoped admins to mutate attachments while `verified == true`, and ACLs do not govern ordinary ACL-bypassing `GlideRecord` scripts.
4. **Non-Atomic Capacity Enforcement (OPEN — Retained for Final Integration Review):** Single-request capacity blocking is verified (`1/1` in ATF `07`), but atomic locking under concurrent confirmations is not claimed.
5. **Pre-Portal UI16 Redirect:** Submitting a direct unframed `.do?sys_id=-1` URL with an empty stack as a scoped student redirects to the default landing route until Member 2 configures Service Portal routing.

---

## 14. Outstanding Downstream Requirements

### Member 2 (Portal, `feature/portal`)
- Use server-side Service Portal widget scripts (`GlideRecordSecure` and shared Script Includes) only; never enable `ws_access` or weaken ACLs.
- Configure role-based portal landing/redirect routes for student, adviser, and admin roles.
- Use controlled synthetic fixtures or clearly labeled mocks for unimplemented Member 3 (Workflow) and Member 4 (AI) dependencies; never claim unimplemented features are functional.

### Member 3 (Workflow & Security, `feature/workflow` — formerly Member 4)
1. **Mandatory Pre-Release Security Requirement — Strict Verified Attachment Protection:** Implement and verify strict prevention of attachment mutations on verified evidence for assigned advisers, scoped administrators, and relevant ACL-bypassing server scripts. Member 3 must verify attachment insert, update, rename, replacement, deletion, reassociation, previous/current parent references, and applicable attachment-content (`sys_attachment_doc`) mutation paths. Do **not** claim absolute protection against privileged operations that deliberately bypass Business Rules. Separate coordination and approval are required before implementing any `global`-scope artifact (tracked as an exported Update Set XML under `project-guide/NATIVE_EXCEPTIONS/` outside `servicenow-app/` if approved).
   - **Proposed implementation requiring review (NOT implemented, NOT approved as a final artifact, NOT verified, NOT production-ready):**
   ```javascript
   // PROPOSED CONCEPT ONLY — requires security review, previous/current parent checks,
   // attachment-content path evaluation, separate approval, and full verification by Member 3.
   (function executeRule(current, previous /*null when async*/) {
       var evId = String(current.getValue('table_sys_id') || '');
       if (!evId) return;
       var ev = new GlideRecord('x_2320703_internma_evidence');
       if (!ev.get(evId)) return;
       var ver = String(ev.getValue('verified') || '');
       if (ver === '1' || ver === 'true') {
           gs.addErrorMessage('Attachments on verified Application Evidence cannot be added, modified, or deleted until an adviser clears Verified = false.');
           current.setAbortAction(true);
       }
   })(current, previous);
   ```
2. **Scheduled Reminders (`D-03`):** Run Phase 6 reminder Flow non-interactively (System User) so `InternMatchPendingService.recordReminderSent()` is authorized.
3. **AI Workflow Trigger Contracts (for Member 4):** Establish Phase 2 extraction flow trigger (`IM – Extract Student Resume`) with consent/attachment validation, deduplication, status/error handling, and a clean contract hook (`InternMatchDocumentProcessor`) tested with controlled synthetic/mock stubs (no hardcoded production mocks).

### Member 4 (AI Integration, `feature/ai` — formerly Member 3; Final Implementation Stage)
1. **Document Extraction & Matching Integration:** Connect live external AI extraction to Member 3's System-context Flow (`D-02`) or approved trusted scoped helper; persist all AI recommendations exclusively via `InternMatchEligibilityService.saveValidatedRecommendation(payload)`.
2. **Mock Replacement & Regression:** Connect/replace temporary mock AI stubs from Members 2 and 3, execute Member 1–3 regression tests, and participate in coordinated team final E2E verification (`END_TO_END_TESTS.md`, `RELEASE_CHECKLIST.md`), including final disposition of the non-atomic capacity enforcement limitation.

---

## 15. Final Verification Summary

| Test ID | Status | Primary Evidence |
|---|---|---|
| **B01** | **PASS** | Metadata audit + `02_test_cross_scope_global.js` (`f2e08aa9...`) |
| **B02** | **PASS** | Metadata audit + `IMA01048` + `24b_verify_multiline_dict.log` + 6/6 visual spot-check (`376e3c5`) |
| **B03** | **PASS** | Manual `S01a` (`41427925...`) + ATF `02` (`af0182e5...`) |
| **B04** | **PASS** | `03_test_invariants_scoped.js` 11/11 (`54f0caa5...`) + ATF `02` & `06` |
| **B05** | **PASS** | ATF `02`, `03`, `06` (`af0182e5...`, `8f11cae5...`, `53318a69...`) + `S01`/`S02` |
| **B06** | **PASS** | ATF `05` & `07` (`c4310e29...`, `ce41c2a9...`) + `S02` |
| **B07** | **PASS** | ATF `02`, `05`, `07` (dup guard, multi-`NULL` x2, `1/1` capacity rejection) |
| **B08** | **PASS** | ATF `02`, `03`, `05`, `08` (`7c51c2e9...`, actual mutation blocks + `getContent()` `bytesMatch=true`) + Manual `S03` (`fe5cf16d...`) |

---

## 16. Documentation Consolidation Audit

### Source-to-Destination Mapping (Superseded Member 1 Reports)
| Superseded File | Destination Sections in `01_MEMBER_1_TECHNICAL_REPORT.md` |
|---|---|
| `01_MEMBER_1_IMPLEMENTATION_REPORT.md` | Sections 1, 2, 3, 4, 9, 11, 13, 15 (Sections 1–19 deduplicated & preserved) |
| `01_MEMBER_1_PDI_AUDIT_REPORT.md` | Sections 5, 6, 12, 13, 14 (including `D-01`–`D-05` & Profile scope UI discrepancy resolution) |
| `01_MEMBER_1_TEST_AUTOMATION_PLAN.md` | Sections 7, 12, 13 (`testing/member_1/` catalog, execution identities, non-atomic limitation) |
| `01_MEMBER_1_TEST_EXECUTION_REPORT.md` | Sections 1, 8, 9, 10, 11, 12, 13, 14, 15 (full Run 1–Run 5 matrix, `DEFECT-01`–`DEFECT-05`, failed & passing `S03` history, proposed global BR, and `2026-11-27` conditional approval) |

### Consolidation & Role-Swap Audit Checklist (Updated `2026-11-27`)
- [x] All 4 superseded Member 1 reports consolidated into `01_MEMBER_1_TECHNICAL_REPORT.md` with zero loss of substantive technical, security, defect, or verification evidence.
- [x] All 27 original `PHASE_*_YOUR_TASK.md` files (9 in `MEMBER_1_BACKEND`, 7 in `MEMBER_2_PORTAL`, 8 in `MEMBER_3_WORKFLOW`, 3 in `MEMBER_4_AI`), `MEMBER_1_BACKEND/01_AI_IMPLEMENTATION_PROMPT.md`, `03_HANDOFF_CHECKLIST.md`, `00_GATE_0.md`, `00_GATE_0_READINESS_REPORT.md`, and `project-guide/REFERENCE/` verified present and preserved.
- [x] Member 3 and Member 4 swapped cleanly: `MEMBER_3_WORKFLOW/` (`feature/workflow`) = Workflow & Security; `MEMBER_4_AI/` (`feature/ai`) = AI Integration (final implementation stage); zero duplicate old directories.
- [x] All active ownership references, traceability matrix, phase headers/tasks, prompts, verification guides, checklists, and Member 1 reports updated; historical references preserved with role-swap clarifications.
- [x] Member 3 owns the deferred strict verified attachment protection requirement and documents AI trigger/integration contracts for Member 4; Member 4 connects live AI to Portal & Workflow and participates in coordinated team E2E release verification.
- [x] Repository boundaries (`project-guide/`, `servicenow-app/`, `testing/`) and AI-managed Git operations explicitly documented; mandatory automated/regression/manual testing, optional independent AI guidance, two-report standard, and full member operational authority preserved.
- [x] Historical failures (`Run 1`, initial `S03` `DEFECT-05`, `DEFECT-01`–`DEFECT-04`) preserved accurately alongside final PASS results; historical manual tests (`43be85c`, `b5727ef`) explicitly distinguished from final visual spot-check and Run 5 automated regression (`376e3c5`).
- [x] **Final GitHub Integration & PDI Baseline Verification (`2026-11-27`):** PR #1 (`https://github.com/EmmanJay/InternMatch-AI/pull/1`) merged into `main` via history-preserving merge commit `c3d0f246f6481be2d33cde7551eec1735d69f8b3` (including documentation commits `5218f1f3...` and `913e1fc5...`). Verified `git diff 536d51d49722ee265b65c22979c8f9e68bc6d0e2 c3d0f246f6481be2d33cde7551eec1735d69f8b3 -- servicenow-app testing project-guide/REFERENCE` = empty (100% source equivalence with original deployed commit `376e3c590af07b35e6e37fb8738bd1a18d5cb3a6`; no redundant redeployment needed). Read-only PDI verification confirmed zero drift (`sys_app` `d9a1a8db960f45ce9069ceacb22ba990`, 6/6 tables `package_private` + `ws_access=false`, `sn_atf.runner.enabled=false`, `brEvidenceAttachmentGuard` inactive, `aclEvidenceWriteStudent` active). Member 2 (Portal) is officially ready to begin.
- [x] Final handoff accuracy pass completed (`2026-11-27`): separated historical manual verification commits (`43be85c`/`b5727ef`) from final visual spot-check and Run 5 regression (`376e3c5`), spelled out explicit application state transitions, clarified native vs. server-side attachment security boundaries, labeled proposed `global`-scope attachment BR as unimplemented/unapproved concept requiring Member 3 review, and flagged `f314752983f813103bd6c7b6feaad3e1` as historical failed `S03` defect evidence only.
- [x] Zero modifications to `servicenow-app/`, `testing/`, or `project-guide/REFERENCE/`; zero secrets or raw screenshots in Git; existing deployment checkpoint history (`57128e6`..`376e3c5`) untouched.
