

---

# Addendum — Runtime Defect Remediation & Automated Regression Results (Run 2)

**Date:** 2026-11-26  
**Branch:** `feature/backend`  
**Pre-Remediation Recovery Backup:** `C:\Users\User\Documents\InternMatch-AI-Evidence\member_1_backend\backups\pre_remediation_feature_backend_57128e6.bundle`  
**Remediation Checkpoint Commit SHA:** `03b01deb696ca2409e9fd50d23bce7a9a0064a84` (`fix(backend): remediate runtime module resolution, recommendation cleanup, and app auto-numbering`)  
**Deployed Commit SHA:** `03b01deb696ca2409e9fd50d23bce7a9a0064a84` (installed via `now-sdk install -a internmatch-pdi`, **no `--reinstall`**, rollback context `52af052183b413103bd6c7b6feaad3bc`)  
**Updated Readiness Verdict:** **AUTOMATED BACKEND VERIFICATION PASS — READY FOR FINAL 3-SCREENSHOT HUMAN UI SIGN-OFF** *(0 open P0/P1/P2 backend defects; 1 remaining UI-only verification for `sys_attachment` paperclip upload/delete on verified evidence).*

---

## R1. Root Causes & Exact Corrections

| Defect | Root Cause | Exact Fix Applied | Changed Files |
|---|---|---|---|
| **DEFECT-01** (P0) | ServiceNow SDK 4.14.3 deploys TypeScript modules to `sys_module` with `.ts` extensions (`.../lib/constants.ts`, `.../lib/auth.ts`, `.../lib/eligibility.ts`). Relative imports without `.ts` passed `now-sdk build` but threw `ModuleResolutionException` at runtime, causing all 8 Before BRs to fail open. | Appended explicit `.ts` extensions to all relative server imports and wrapped all 8 Before BR entry points in fail-closed `try / catch` blocks calling `abortWithError(...)` so unexpected validation errors abort writes rather than failing open. | `src/server/lib/auth.ts`, `src/server/lib/eligibility.ts`, `src/server/business-rules/profile-before.ts`, `src/server/business-rules/application-before.ts`, `src/server/business-rules/evidence-before.ts`, `src/server/business-rules/catalog-rec-before.ts` |
| **DEFECT-02** (P1) | `ScopedGlideSession` does not implement `clearClientData(key)`, causing `TypeError` in `InternMatchEligibilityService.saveValidatedRecommendation()`. | Replaced `clearClientData()` with `session.putClientData(this.TRUSTED_REC_KEY, '')` in `finally`; bound the trusted-write session marker to `authorized:<studentId>:<placementId>` and immediately consumed/cleared it inside `validateRecommendationBeforeSave` so stale or user-controlled markers cannot authorize any other write. | `src/server/script-includes/InternMatchEligibilityService.js`, `src/server/business-rules/catalog-rec-before.ts` |
| **DEFECT-03** (P2) | Explicit `number: StringColumn({ readOnly: true })` on `x_2320703_internma_app` left `sys_dictionary.default_value = ""`, preventing `IMA` auto-numbering on insert. | Added `default: 'javascript:global.getNextObjNumberPadded();'` to `number` in `application.now.ts` and added an `IMA\d{5,}` format guard for non-admin inserts in `application-before.ts`. | `src/fluent/tables/application.now.ts`, `src/server/business-rules/application-before.ts` |

---

## R2. Local Build & Deployed Metadata Verification

- `npx now-sdk build`: **PASS** (exit code `0`)
- `npx now-sdk build --frozenKeys`: **PASS** (exit code `0`)
- Generated XML audit (`dist/app/update/sys_module_*.xml` & `sys_dictionary_x_2320703_internma_app_number.xml`): Verified all 6 server modules import `.ts` paths matching `<path>.../*.ts</path>`, and `number` sets `<default_value>javascript:global.getNextObjNumberPadded();</default_value>`.
- Post-deploy PDI query (`now-sdk query sys_dictionary`): Confirmed `x_2320703_internma_app.number` has `default_value = "javascript:global.getNextObjNumberPadded();"` and `read_only = "true"`.

---

## R3. Before-and-After Regression Results (`B01`–`B08`)

### ATF Configuration Restoration (Run 2)
- Enabled `sn_atf.runner.enabled` (`false → true`, rollback `e4005d6d83b413103bd6c7b6feaad327`).
- Restored `sn_atf.runner.enabled` (`true → false`, rollback `9d3111a183f413103bd6c7b6feaad3bb`) and **verified `"false"` via read-only `now-sdk query sys_properties`**.

### Automated Test Runs (5/5 ATF Tests PASS — 30/30 Steps, 0 `ModuleResolutionException` Errors)

| Suite / ATF Test | Execution Identities | Run 1 (Before) | Run 2 (After `03b01de`) | Result `sys_id` |
|---|---|---|---|---|
| `02_test_cross_scope_global.js` | `global` scope | 4/4 SIs blocked | **PASS** (4/4 SIs blocked; global read behavior investigated below) | Exec `75ff896d83b413103bd6c7b6feaad3b3` |
| `03_test_invariants_scoped.js` | `x_2320703_internma` | FAIL (BRs failed open) | **PASS** (0 `ModuleResolutionException`; all invalid/dup/ineligible writes aborted; `saveValidatedRecommendation` PASS with `eligible: false`) | Exec `43ff45a583b413103bd6c7b6feaad350` |
| `[IM-ATF-M1] 01 Impersonation Smoke Test` | `im_student_a` | PASS | **PASS** | `dae0d9ed83b413103bd6c7b6feaad314` |
| `[IM-ATF-M1] 02 ACL and Cross-Student Isolation` | `im_student_a`, `im_student_b` | PARTIAL FAIL (`DEFECT-03`) | **PASS** (21/21 checks: `B03` status=`ready_for_review` + `consent_timestamp`, `B04` missing/dup profile aborted, `IMA01005`/`IMA01006` unique & non-writable, direct rec & stale marker blocked, cross-student isolation) | `1df0dded83b413103bd6c7b6feaad3bc` |
| `[IM-ATF-M1] 03 Adviser Scoping and Admin Authority` | `im_student_a`, `im_admin`, `im_adviser_2`, `im_adviser_1` | PARTIAL FAIL (`DEFECT-02`) | **PASS** (`saveValidatedRecommendation` PASS on valid & failed writes with marker cleared; unassigned adviser `0` rows; assigned adviser read & writes verified in Test 05) | `8001d12183f413103bd6c7b6feaad3a7` |
| `[IM-ATF-M1] 04 StateGuard and Utils Script Include Checks` | `im_admin` | PASS | **PASS** (9/9 checks) | `7201592183f413103bd6c7b6feaad3fa` |
| `[IM-ATF-M1] 05 Full Lifecycle, Confirmation, Capacity and Evidence Lock` | `im_student_a`, `im_admin`, `im_adviser_1` | *(New)* | **PASS** (14 steps: illegal jump blocked, Draft→Submitted, multi-`NULL` withdrawal re-apply x2, Request Info notes guard, verified Ev-1 edit & delete blocked, student resubmission notes guard, Approve, `Approved→Withdrawn` blocked, confirmation prereqs guard + Ev-2 verify + confirm, capacity `2→1`, `Completed` key release + reversal blocked) | `0d11dd2183f413103bd6c7b6feaad306` |

### Updated `B01`–`B08` Verification Matrix

| Test ID | Run 1 Status | Run 2 Status | Notes |
|---|---|---|---|
| **B01** | PASS | **PASS** | Metadata + 4/4 `package_private` Script Includes blocked from `global` |
| **B02** | FAIL (`DEFECT-03`) | **PASS** | `IMA01005` / `IMA01006` generated, unique, read-only; DB indexes verified |
| **B03** | FAIL (`DEFECT-01`) | **PASS (Automated)** | `im_student_a` profile saved with `profile_status = ready_for_review` and `consent_timestamp` |
| **B04** | FAIL (`DEFECT-01`) | **PASS (Automated)** | Missing `availability` and duplicate profile aborted server-side + DB unique index proven |
| **B05** | PASS (ACL) | **PASS (Automated)** | Full impersonated ACL & BR isolation for `im_student_a`, `im_student_b`, `im_adviser_1`, `im_adviser_2` |
| **B06** | FAIL (`DEFECT-01`) | **PASS (Automated)** | All state transitions, actor authorization, Request Info vs. Resubmit, `Approved→Withdrawn` block, and confirmation prerequisites verified under impersonated identities |
| **B07** | FAIL (`DEFECT-01`) | **PASS (Automated)** | Duplicate active app blocked; terminal withdrawal cleared `active_pair_key` and multi-`NULL` DB uniqueness proven with 2 withdrawn apps for same pair; single-request capacity decremented `2 → 1` *(non-atomic limitation retained)* |
| **B08** | FAIL (`DEFECT-01`/`02`) | **PASS (Automated; 1 UI check remaining)** | Verified evidence edit/delete blocked, outcome reversal blocked, direct rec insert & stale marker blocked, `saveValidatedRecommendation()` PASS, Script Include isolation PASS. **Only `sys_attachment` UI paperclip upload/delete on verified evidence remains for human UI check (`S03`)** because ServiceNow cross-scope write rules block scoped ATF scripts from inserting directly into global `sys_attachment`. |

---

## R4. Investigation of Global-Scope Table Read Behavior (`NOTE-01`)

- **Finding:** In ServiceNow's Application Access model (`sys_db_object`), setting `accessibleFrom: 'package_private'` (`Accessible from: This application scope only`) blocks **other custom application scopes** from accessing the table, while `global` scope is platform-privileged to perform server-side reads when `read_access = true` (`Can read`).
- **Assessment:** **Expected ServiceNow platform behavior — NOT a violation of our approved application access policy.** Direct web services remain disabled (`ws_access = false`) on all 6 tables, all 4 `package_private` Script Includes throw `java.lang.SecurityException` from `global` scope, and all interactive user access is strictly governed by our 79 table/field ACLs + 8 Before Business Rules.

---

## R5. Minimized Remaining Manual Human Verification (3 Screenshots Only)

With `B01`–`B08` server logic and ACLs verified under genuine impersonated ATF sessions, only **3 concise UI screenshots** remain (down from 5) to confirm live form rendering and `sys_attachment` paperclip protection:

| Screenshot | Impersonate | Direct PDI URL | Steps |
|---|---|---|---|
| **`S01_profile_and_app_ui.png`** | `im_student_a` | `https://dev488399.service-now.com/x_2320703_internma_profile.do?sys_id=-1` | Create valid profile (verify `profile_status = Ready for Review`, `consent_timestamp` stamped, privileged fields read-only), then open `https://dev488399.service-now.com/x_2320703_internma_app.do?sys_id=-1` and submit an application on `IM-PLC-ELIGIBLE-1` (`b8aa012183b413103bd6c7b6feaad367`) confirming `IMA...` auto-number. |
| **`S02_adviser_confirm_ui.png`** | `im_admin` → `im_adviser_1` | `https://dev488399.service-now.com/x_2320703_internma_app_list.do` | As `im_admin` assign `im_adviser_1` and move app to `Under Adviser Review`; as `im_adviser_1` open an evidence record on the app, set `Verified = true`, and confirm `Reviewer = im_adviser_1` and `Verified At` are stamped. |
| **`S03_evidence_attachment_lock.png`** | `im_student_a` | `https://dev488399.service-now.com/x_2320703_internma_evidence_list.do` | Open the verified evidence record and attempt to upload or delete a file via the **paperclip attachment icon** → confirm `IM - Protect Verified Evidence Attachments` blocks the operation with an error banner. |

---

## R6. Additional Sanitized Evidence Logs (Run 2)

Saved at `C:\Users\User\Documents\InternMatch-AI-Evidence\member_1_backend\logs\`:
- `09_redeploy_install.log`
- `10a_regress_cross_scope.log`, `10b_regress_invariants.log`, `10c_enable_atf_regress.log`
- `11a_create_atf_regress.log` .. `11g_atf_regress_step_results.json`
- `12a_restore_atf_regress.log`
