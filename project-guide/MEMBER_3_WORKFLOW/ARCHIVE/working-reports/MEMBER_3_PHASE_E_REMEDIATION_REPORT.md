# InternMatch AI — Member 3 Phase E-R: Targeted Defect Remediation & Regression Report

- **Date:** `2026-11-29`
- **Checkpoint:** Phase E-R — Targeted Defect Remediation & Regression (Pre-Manual Browser Checkpoint)
- **Overall Status:** **COMPLETE — `E-DEF-01` & `E-DEF-02` RESOLVED & VERIFIED; `ATF06` FIXTURE COLLISION DIAGNOSED (PROPOSED FIX AWAITING APPROVAL); STOPPED AT MANUAL BROWSER CHECKPOINT (`E5`)**
- **Repository / Branch / HEAD:** `d:\GitHub Repositories\InternMatch-AI` | `feature/workflow` | `968db806e127f746b8c9466874a29ba3667049b9`
- **Target PDI:** `https://dev488399.service-now.com` (`internmatch-pdi`), Scope `x_2320703_internma` (`d9a1a8db960f45ce9069ceacb22ba990`)

---

## 1. Baseline & Rollback Information (E-R0 — `3859546683f4d7103bd6c7b6feaad3e3`)
- **Pre-Remediation State:** `feature/workflow` at `968db80`; `6/6` tables `package_private` + `ws_access=false`; `83` active ACLs; `glide.email.read.active=false`, `glide.email.smtp.active=false`, `sn_atf.runner.enabled=false`.
- **Affected Script Include:** `InternMatchPendingService` (`sys_id: 676fe5a17e4f455793b1a783610ed7bd`, `has_autoSysFields=false` pre-fix).
- **Controlled Deployment Rollback Context:** **`5db9d0a683f4d7103bd6c7b6feaad312`** (`https://dev488399.service-now.com/sys_rollback_context.do?sys_id=5db9d0a683f4d7103bd6c7b6feaad312`).
- **W08 Live Stale Applications Inventory:** **`0`** currently eligible retained applications on `internmatch-pdi` (`38595466...`), confirming manual W08 execution against an isolated scratch app will not touch retained fixtures.

---

## 2. `E-DEF-01` Resolution — Reminder Timestamp Preservation (E-R1)
- **Original Phase E Failure (`947d40ea8374d7103bd6c7b6feaad3b5`):** `W08_SYS_UPDATED_ON_PRESERVED = FAIL` (`before=2026-11-24 11:34:05`, `after=2026-11-29 11:34:05`) because `InternMatchPendingService.recordReminderSent()` called `gr.update()` without `gr.autoSysFields(false)`.
- **Exact Source Change (`1` insertion, `0` unrelated edits):** [`InternMatchPendingService.js`](file:///d:/GitHub%20Repositories/InternMatch-AI/servicenow-app/src/server/script-includes/InternMatchPendingService.js#L56-L66) — added `gr.autoSysFields(false);` immediately before `return Boolean(gr.update());`.
- **Build & Controlled Deployment:**
  - `npx now-sdk build`: **PASS**
  - `npx now-sdk build --frozenKeys`: **PASS** (zero key drift)
  - `npx now-sdk install -a internmatch-pdi` (NO `--reinstall`): **PASS** (Rollback `5db9d0a683f4d7103bd6c7b6feaad312`)
  - Post-deploy live inspection (`7b0a5ce683f4d7103bd6c7b6feaad32c`): `LIVE_PENDING_SI|has_autoSysFields=true`, plus 100% survival of `3/3` native Flows, `1/1` Action, `5/5` Admin Reports, `2/2` Global Attachment Guard BRs, `complete` Global Update Set, `6/6` `package_private`/`ws_access=0` tables, and `83` active ACLs.
- **Corrected Runtime Verification (`540ad8e683f4d7103bd6c7b6feaad386` — 10/10 PASS on isolated scratch fixtures):**
  1. `ER1_ELIGIBLE_REV`: **PASS**
  2. `ER1_ELIGIBLE_INFO`: **PASS**
  3. `ER1_EXCLUDE_RECENT`: **PASS**
  4. `ER1_EXCLUDE_TERMINAL`: **PASS**
  5. `ER1_RECORD_SENT_1`: **PASS** (`reminder_count=1`, `last_reminder_at` stamped)
  6. `ER1_SYS_UPDATED_ON_PRESERVED`: **PASS** (`before=2026-11-24 12:28:58`, `after=2026-11-24 12:28:58`)
  7. `ER1_IMMEDIATE_DEDUP`: **PASS** (`0` duplicates on immediate re-query)
  8. `ER1_ELIGIBLE_AFTER_24H_COOLDOWN`: **PASS** (synthetic `last_reminder_at = -25h` immediately re-qualified without restarting 48h inactivity window)
  9. `ER1_MAX_3_CAP`: **PASS** (`reminder_count >= 3` skipped)
  10. `ER1_GENUINE_ACTIVITY_UPDATES_TS`: **PASS** (normal update changed `sys_updated_on` from `2026-11-24` to `2026-11-29`)

---

## 3. `E-DEF-02` Resolution — Native XML Integrity (E-R2)
- **Original Phase E Failure:** 6 Phase C XML files in `project-guide/NATIVE_EXCEPTIONS/` failed strict XML parsing (`valid=False`) due to nested `<?xml version="1.0" encoding="UTF-8"?>` declarations inside `<unload>`.
- **Exact XML Changes (No PDI Import / No Payload Edits):** Stripped only the nested inner `<?xml version="1.0" encoding="UTF-8"?>` inside `<unload>` in:
  - [`report_apps_by_state_4b81b69e.xml`](file:///d:/GitHub%20Repositories/InternMatch-AI/project-guide/NATIVE_EXCEPTIONS/report_apps_by_state_4b81b69e.xml) (`5,149 -> 5,111` bytes)
  - [`report_adviser_queue_7913be92.xml`](file:///d:/GitHub%20Repositories/InternMatch-AI/project-guide/NATIVE_EXCEPTIONS/report_adviser_queue_7913be92.xml) (`7,119 -> 7,081` bytes)
  - [`report_outcomes_3976ba96.xml`](file:///d:/GitHub%20Repositories/InternMatch-AI/project-guide/NATIVE_EXCEPTIONS/report_outcomes_3976ba96.xml) (`7,111 -> 7,073` bytes)
  - [`report_confirmed_placements_fe27c4ee.xml`](file:///d:/GitHub%20Repositories/InternMatch-AI/project-guide/NATIVE_EXCEPTIONS/report_confirmed_placements_fe27c4ee.xml) (`5,817 -> 5,779` bytes)
  - [`report_extraction_failures_c327c4ee.xml`](file:///d:/GitHub%20Repositories/InternMatch-AI/project-guide/NATIVE_EXCEPTIONS/report_extraction_failures_c327c4ee.xml) (`5,797 -> 5,759` bytes)
  - [`list_layout_adviser_queue_8a1336d2.xml`](file:///d:/GitHub%20Repositories/InternMatch-AI/project-guide/NATIVE_EXCEPTIONS/list_layout_adviser_queue_8a1336d2.xml) (`7,823 -> 7,443` bytes)
- **Strict XML Validation Result:** **11/11 PASS** (`valid=True`, `apk=False`, `json=False`, `secret=False` across all 11 files).
- **Honest Qualification:** Strict XML syntax validity does **not** prove clean-instance restoration compatibility, which has not been tested on a second PDI.

---

## 4. `ATF06` Investigation & Rerun Status (E-R3)
- **Original Phase E Failure (`61de0422...`):** Failed Step 2 (`setupStudentB`) due to a leftover `im_student_b` scratch profile (`c00e802e...`, created `2026-11-29 11:36:32` when Phase D's Global Attachment Guard blocked `testing/member_2/02_test_portal_runtime_security.js`'s `finally` cleanup of its own verified scratch evidence).
- **Phase E-R Rerun (`27aa506a83f4d7103bd6c7b6feaad3dd`, after cleaning Phase E scratch records):**
  - Step 1 (`Impersonated IM Test Student B`): **PASS**
  - Step 2 (`setupStudentB`): **PASS**
  - Step 3 (`Impersonated IM Test Student A`): **PASS**
  - Step 4 (`99dbf5a9833c13103bd6c7b6feaad3d8`): **FAIL** (`ConversionError` at line 75 `cw(aSaved, "student")`).
  - **Root Cause (`b0fad8aa83f4d7103bd6c7b6feaad3fc`):** Step 4 hardcodes `plcElig1 = "b8aa012183b413103bd6c7b6feaad367"` (`IM-PLC-ELIGIBLE-1`), where `im_student_a` already has Kean's retained active application `IMA01311` (`placement_confirmed`). Member 1's duplicate-active-application BR rightly blocks Step 4's insert, leaving `appAId=""` and `aSaved` empty.
- **Status:** **UNRESOLVED (Test Fixture Collision with Retained `IMA01311` — NOT an App Security Defect).**
- **Exact Proposed Fix (Awaiting Approval — Not Modified Unapproved):** In PDI-native `sys_atf_step` `99dbf5a9833c13103bd6c7b6feaad3d8` (not stored in `servicenow-app/`), create an isolated scratch placement inside the ATF transaction (auto-rolled back by ATF) instead of hardcoding `IM-PLC-ELIGIBLE-1`. *(No retained fixture deleted; no ACL/BR weakened.)*
- **Property Restoration:** `sn_atf.runner.enabled` restored to `"false"` (`bfba586a...`) and independently verified `"false"` (`48da90aa...`).

---

## 5. Cross-Scope Privilege Investigation (E-R3)
1. **`GlideRecord.newRecord` (from ATF06 log):** Automatically rolled back by ServiceNow's ATF transaction rollback when `ATF06` failed — **0** persisted `GlideRecord.newRecord` records exist in `sys_scope_privilege` (`9f891866...`).
2. **`GlideSysAttachment.write` (`dc7d40ea8374d7103bd6c7b6feaad3b5`):**
   - **Source / Target:** `InternMatch AI` -> `Global` (`GlideSysAttachment.write`, `scriptable`, `execute`)
   - **Creation Context:** Created `2026-11-29 11:34:05` during Phase E scoped test `947d40ea...` (`gsa.write(...)`). Production portal widgets use `gsa.writeBase64(...)`, NOT `gsa.write(...)`.
   - **Action Taken:** Reversibly set `status = 'denied'` (`7b0a5ce6...`, not permanently deleted), restoring the exact pre-E privilege baseline (`allowed=20`, `denied=11`), preserving `Glide API: event management` (`9562789e...`, `allowed`).

---

## 6. Global Attachment Guard Residual Security Review (E-R4 — Read-Only)
Reviewed live BR 1 (`145944e2...`, `sys_attachment`) and BR 2 (`dc5944e2...`, `sys_attachment_doc`) without modifying either rule:
1. **BR 2 `if (!attId) return false;`:** **Intentional platform compatibility requirement.** Unlinked chunks with empty `sys_attachment` cannot belong to verified evidence; if an attacker tries to clear `sys_attachment = ''` on a verified chunk, `prevAttId` is non-empty and catches/blocks it.
2. **BR 2 `if (!att.get(attId)) return false;`:** **Intentional platform compatibility requirement.** During platform attachment deletion cascades on unrelated tables (`incident`, `sys_email`), `sys_attachment` may be removed before its `sys_attachment_doc` chunks are purged; returning `true` here would break unrelated platform cleanup. For verified evidence, BR 1 (`145944e2...`) already blocks deleting the parent `sys_attachment` at Order `50`.
3. **BR 2 `att.get(attId)` outside `try/catch`:** **Minor theoretical defensive gap (NOT a proven exploitable defect).** `sys_attachment` is a core Global table always readable from a Global BR; wrapping it in `try/catch` could be considered in a future hardening pass with separate approval, but no concrete exploit exists.
4. **Verification-vs-Write Concurrency:** **Accepted platform limitation** — JavaScript Before BRs cannot acquire a distributed row lock across simultaneous `x_2320703_internma_evidence` and `sys_attachment` transactions.

---

## 7. Targeted Post-Deploy Regression Results (E-R5)
| Suite | Result | Execution ID | Notes |
|---|---|---|---|
| **W08 Reminder Suite (E-R1)** | **10/10 PASS** | `540ad8e683f4d7103bd6c7b6feaad386` | `sys_updated_on` preserved; 24h cooldown verified without 48h reset |
| **Native Exception XMLs (E-R2)** | **11/11 PASS** | Local PowerShell `[xml]` | Zero `active_pair_key`, `extracted_data_json`, or credentials |
| **Post-Deploy Survival & Baseline** | **PASS** | `7b0a5ce683f4d7103bd6c7b6feaad32c` | `3/3` Flows, `1/1` Action, `5/5` Reports, `2/2` Global BRs, `6/6` tables, `83` ACLs |
| **Member 1 Scoped Invariants (`03`)** | **11/11 PASS** | `dc9a1c2a83f4d7103bd6c7b6feaad3da` | Clean state; self-cleaned |
| **Member 2 Portal Metadata (`01`)** | **41/41 PASS** | `b03a502a83f4d7103bd6c7b6feaad31b` | Zero drift |
| **Member 2 Portal Runtime (`02`)** | **21/21 PASS** | `4c1b18ea83f4d7103bd6c7b6feaad347` | Scratch records cleaned immediately afterward |
| **Member 1 `ATF06` Rerun** | **FAIL (Fixture Collision)** | `27aa506a83f4d7103bd6c7b6feaad3dd` | Step 2 PASS; Step 4 collided with retained `IMA01311`; proposed fix documented |

---

## 8. Updated Audit Finding Statuses, Cleanup, Git Status & Next Gate
- **`M3-AUD-08`:** Upgraded to **RESOLVED (Automated & XML)** — graphical browser W09 evidence pending `E5`.
- **`M3-AUD-09`:** Upgraded to **RESOLVED** (`E-DEF-01` fixed, deployed, and verified 10/10 PASS).
- **`M3-AUD-12`:** Remains **OPEN (Manual Checkpoint)** — 9/9 manual tests (`W01`–`W09`) and 9 mandatory (+ 3 recommended supporting) screenshots documented in [`MEMBER_3_PHASE_E_MANUAL_TESTING_GUIDE.md`](file:///d:/GitHub%20Repositories/InternMatch-AI/MEMBER_3_PHASE_E_MANUAL_TESTING_GUIDE.md).
- **Cleanup & Properties:** All E-R1 & M2-02 scratch records cleaned; `sn_atf.runner.enabled = false` independently verified; retained fixtures untouched.
- **Final Git Status:** Branch `feature/workflow` at `968db806e127f746b8c9466874a29ba3667049b9`; `1` tracked file modified (`servicenow-app/src/server/script-includes/InternMatchPendingService.js`, `+1` line); zero commits, pushes, or merges.
- **Release Readiness:** **READY FOR MANUAL BROWSER VALIDATION (`E5`)** — hold Phase F merge until `W01`–`W09` manual evidence is completed (and advise whether you want the proposed `ATF06` Step 4 scratch-placement fix applied).
