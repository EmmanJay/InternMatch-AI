# InternMatch AI — Final ATF06 Fixture Isolation Correction Report

- **Date:** `2026-11-29`
- **Checkpoint:** Final ATF06 Fixture Isolation Correction (Pre-E5 Manual Browser Validation)
- **Overall Status:** **COMPLETE — `ATF06` PASS × 2 CONSECUTIVE RUNS; `ATF01`–`ATF08` NOW `8/8` PASS; READY FOR E5 MANUAL BROWSER VALIDATION**
- **Repository / Branch / HEAD:** `d:\GitHub Repositories\InternMatch-AI` | `feature/workflow` | `968db806e127f746b8c9466874a29ba3667049b9`
- **Target PDI:** `https://dev488399.service-now.com` (`internmatch-pdi`), Scope `x_2320703_internma` (`d9a1a8db960f45ce9069ceacb22ba990`)

---

## 1. Original Failure & Fixture Collision History
1. **Phase E Run (`61de0422...`):** Failed Step 2 (`setupStudentB`) due to a leftover `im_student_b` scratch profile created by `02_test_portal_runtime_security.js` (resolved in Phase E-R Finalization via `02b_cleanup_portal_runtime_scoped.js`).
2. **Phase E-R Rerun (`27aa506a...`):** Step 2 (`setupStudentB`) passed; Step 4 (`99dbf5a9...`) failed because lines 48–52 hardcoded `IM-PLC-ELIGIBLE-2` (`f0aa012183b413103bd6c7b6feaad36d`), where `im_student_a` holds Kean's retained active applications (`IMA01317`, `IMA01318`).
3. **Phase E-R Finalization Trial (`646e1c62...`):** Attempting to insert a scratch placement inside Step 4 was rightly blocked by `IM - Validate Internship Placement Before Save` because Step 4 runs impersonated as `im_student_a`.
4. **Full Dependency Audit (`atf06_full_backup.json`):** Inspected all 8 original steps (`1`–`8`). Confirmed Step 2 (`im_student_b` on `plcElig1`) has zero collision, Step 4's `plcElig1` usage is negative-only (`aOtherBr`), and Step 4's `plcElig2` (`f0aa0121...`) was the sole collision point.

## 2. Exact ATF06 Configuration Changes (`86d120aa8338d7103bd6c7b6feaad387`)
- **Pre-Change Backup:** `C:\Users\emman\Documents\InternMatch-AI-Evidence\member_3_handoff\pre_atf06_admin_step_backup\atf06_full_backup.json`.
- **Shifted Original 8 Steps:** Orders `1..8` -> `2..9` preserving every original `sys_id`.
- **Added 1 New Order 1 Setup Step (`Run Server Side Script`):**
  - `sys_atf_step` `sys_id`: **`e2a1a86a8338d7103bd6c7b6feaad3ed`** (`order=1`, `sys_scope=x_2320703_internma`, `step_config=41de4a935332120028bc29cac2dc349a`)
  - Script variable (`sys_variable_value`): **`76a1e86a8338d7103bd6c7b6feaad335`** (`1,282` bytes); Jasmine version: **`f2a1e86a8338d7103bd6c7b6feaad334`** (`3.1`)
  - Behavior: Verifies `gs.hasRole("admin") || gs.hasRole("x_2320703_internma.admin")`, copies valid eligible fields from `IM-PLC-ELIGIBLE-2` into `IM-ATF06-SCRATCH-PLC` via normal `sp.insert()` (no `setWorkflow(false)`), outputs `outputs.table = "x_2320703_internma_placement"` and `outputs.record_id = plcScratchId`, and asserts `setupAdminScratchPlacement === true`.
- **Updated Original Step 4 (Now Order 5, `99dbf5a9833c13103bd6c7b6feaad3d8`, `sys_variable_value` `9ddbf5a9833c13103bd6c7b6feaad3da`):**
  - Reads `var plcScratchId = String(steps("e2a1a86a8338d7103bd6c7b6feaad3ed").record_id || "");`, adds explicit setup assertion `D04_SCRATCH_PLC_RESOLVED`, and uses `plcScratchId` for `aA` and `aDup`.

## 3. Administrator-Context Setup & Original Assertion Preservation
- **Execution Identity Verified (`221268aa...` Order 1):** `{"actor":"admin","isAdmin":true,"plcScratchId":"d712a8aa8338d7103bd6c7b6feaad31e"}` — **PASS** (zero roles granted, zero BR/ACL bypasses).
- **All 14 Original Step 5 Security Assertions + 1 New Setup Assertion (`15/15` PASS):**
  - `D04_PROF_NEW_DEFAULT_OWN`, `D04_PROF_NEW_EMPTY`, `D04_PROF_NEW_OTHER_DENIED`, `D04_PROF_CREATE_AND_DUP_BLOCK`
  - `D04_APP_NEW_EMPTY`, `D04_APP_NEW_OWN`, `D04_APP_NEW_OTHER_DENIED`, `D04_SCRATCH_PLC_RESOLVED` *(new)*, `D04_APP_CREATE_AND_DUP_BLOCK`
  - `D04_EV_NEW_EMPTY`, `D04_EV_NEW_OWN`, `D04_EV_NEW_OTHER_DENIED`
  - `D04_CROSS_STUDENT_PERSISTED_DENIED`, `D04_REASSIGNMENT_BLOCKED`, `D04_PRIV_FIELD_BR_BLOCKED`
- **All 9/9 Steps PASS** (Orders 1–9 including `im_student_b` setup, `im_admin` state transition, and `im_student_a` prohibited-state evidence block).

## 4. First & Second Execution Results (Repeatability Proven)
| Run | Execution ID (`sys_atf_test_result`) | Timestamp (UTC) | Status | Steps Passed |
|---|---|---|---|---|
| **Run 1** | `221268aa8338d7103bd6c7b6feaad319` | `2026-11-29 13:04:21` | **PASS (`success`)** | **9/9** |
| **Run 2 (Repeatability)** | `5ca2e86e8338d7103bd6c7b6feaad3db` | `2026-11-29 13:06:39` | **PASS (`success`)** | **9/9** |

*(Note: An initial CLI attempt immediately before Run 1 hit a transient 10s HTTPS connect timeout before reaching the PDI; both completed PDI executions passed 9/9 steps.)*

## 5. Rollback & Scratch Cleanup Verification (`0882202a...`, `82c260ee...`)
- `IM-ATF06-SCRATCH-PLC` remaining after both runs: **`0`** (100% rolled back by ATF).
- `im_student_b` profiles remaining: **`0`**.
- Cross-scope privileges: **`allowed=20`, `denied=11`** (zero new privileges added).
- `sn_atf.runner.enabled`: restored to `"false"` (`132264ea...`, `54b2a4ae...`) and independently verified `"false"` (`0882202a...`, `82c260ee...`).

## 6. Native Export Inventory & Restoration (`project-guide/NATIVE_EXCEPTIONS/`)
- **New Export:** [`atf06_defect04_b3cbe1e1.xml`](file:///d:/GitHub%20Repositories/InternMatch-AI/project-guide/NATIVE_EXCEPTIONS/atf06_defect04_b3cbe1e1.xml) (`61,846` bytes: `1` `sys_atf_test`, `9` `sys_atf_step`, `14` `sys_variable_value` records; strictly valid XML; zero credentials/PII).
- **Updated Registry:** [`README.md`](file:///d:/GitHub%20Repositories/InternMatch-AI/project-guide/NATIVE_EXCEPTIONS/README.md) updated with Section `1.3`.
- **Recalculated Total Native Exception XML Exports:** **`12` XML files** (**12/12** strictly valid XML; not imported into current PDI).
- **Restoration Dependency:** Import `atf06_defect04_b3cbe1e1.xml` only after the SDK application and retained test users/placements exist on a fresh instance.

## 7. Complete Reconciled `ATF01`–`ATF08` Status (**8/8 PASS**)
| Test | Execution ID | Run Source | Status |
|---|---|---|---|
| `ATF01` | `439e486e8374d7103bd6c7b6feaad3bd` | Phase E (`2026-11-29 11:39:12`) | **PASS** |
| `ATF02` | `f5aec86e8374d7103bd6c7b6feaad3d9` | Phase E (`2026-11-29 11:39:22`) | **PASS** |
| `ATF03` | `d9be84ae8374d7103bd6c7b6feaad3f8` | Phase E (`2026-11-29 11:39:37`) | **PASS** |
| `ATF04` | `48ce80ee8374d7103bd6c7b6feaad33a` | Phase E (`2026-11-29 11:39:48`) | **PASS** |
| `ATF05` | `dece0cee8374d7103bd6c7b6feaad3c3` | Phase E (`2026-11-29 11:39:57`) | **PASS** |
| **`ATF06`** | **`221268aa...` & `5ca2e86e...`** | **Final ATF06 Correction (`2026-11-29 13:04–13:06`)** | **PASS (2/2)** |
| `ATF07` | `77de046283b4d7103bd6c7b6feaad388` | Phase E (`2026-11-29 11:40:20`) | **PASS** |
| `ATF08` | `3eee0c6283b4d7103bd6c7b6feaad3b8` | Phase E (`2026-11-29 11:40:32`) | **PASS** |

## 8–11. Final Baseline, Manual Prep, Git Status & Blockers
- **Final Baseline (`0882202a...` + `82c260ee...`):** `tables=6/6` (`package_private`, `ws_access=false`), `acls=83`, `flows=3/3`, `action=true`, `reports=5/5`, `guard_brs=2/2`, `edef01=true`, `12/12` native XMLs valid, `csp_allow=20`/`csp_deny=11`, `scratch_plcs=0`, `b_profs=0`, retained `fe5cf16d...`/`7e5cf16d...` intact, `sn_atf.runner.enabled=false`, `glide.email.read.active=false`, `glide.email.smtp.active=false`.
- **Manual Testing Entry Point (`W09` — Read-Only, Zero Fixtures Needed):**
  - First Impersonation Identity: **`im_admin`**
  - Starting URL: `https://dev488399.service-now.com/internmatch?id=im_admin` (followed by all 5 direct report URLs in [`MEMBER_3_PHASE_E_MANUAL_TESTING_GUIDE.md`](file:///d:/GitHub%20Repositories/InternMatch-AI/MEMBER_3_PHASE_E_MANUAL_TESTING_GUIDE.md)).
- **Safely Automatable Pre-Fixtures for Later `W01`–`W08` (NOT Executed Yet):** Creating the 5 synthetic placements (`IM-MANUAL-PLC-A`..`E`), mandatory requirement (`IM-MANUAL-REQ-A`), and scratch `im_student_b` profile (`PROF-B-SCRATCH`) can be safely seeded via a scoped helper script when you are ready for `W01`–`W08`, without preempting any manual application/workflow actions.
- **Remaining Blocker Before Phase F:** Completion of the **9 manual browser tests (`W01`–`W09`)** and **9 mandatory screenshots** (`W01_adviser_review.png`–`W09_admin_dashboard.png`).
