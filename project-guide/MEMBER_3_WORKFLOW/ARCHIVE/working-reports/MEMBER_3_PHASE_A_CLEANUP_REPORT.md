# InternMatch AI — Member 3 Phase A Controlled PDI Cleanup Report

- **Date:** `2026-11-29`
- **Phase:** Phase A — Controlled Reversible PDI Cleanup (`M3-AUD-02`, `M3-AUD-10`, `M3-AUD-16`)
- **Status:** **COMPLETE (PASS)** — Reversible remediation applied and verified; zero permanent deletions; zero deployments; zero commits.
- **Target PDI:** `https://dev488399.service-now.com` (`internmatch-pdi`)
- **Application Scope:** `InternMatch AI` (`x_2320703_internma`, `sys_id: d9a1a8db960f45ce9069ceacb22ba990`)
- **Audit Reference:** `MEMBER_3_RECONCILIATION_AUDIT.md`

---

## 1. Initial Repository and PDI Baseline

| Check | Verified Pre-Cleanup State | Evidence |
|---|---|---|
| Initial Git Branch & HEAD | `main` at `ac83132ac912a3c668f6cfba9cc4d01434cbcadd` | `git branch`, `git rev-parse HEAD` |
| Initial `git status --short` | `?? MEMBER_3_RECONCILIATION_AUDIT.md`, `?? PORTAL_PERFORMANCE_AUDIT.md`, `?? "project-guide/member 3 files/"` | Clean tracked tree |
| Pre-Cleanup PDI Snapshot | `38e063d68330d7103bd6c7b6feaad32e` (`--scope global`, read-only) | Confirmed `8a8304d6...` active (`table=null`), `bc84aad6...` inactive, `30` scoped privileges (all `allowed`) |
| Repo Dependency Scan | `0` matches in `servicenow-app/src/` for any of the 10 Global system tables | `Select-String` across `src/**/*.ts,js` |

---

## 2. Implementation Branch Verification

- Checked `git branch --list feature/workflow`: branch did not previously exist.
- Created branch **`feature/workflow`** directly from verified `main` (`ac83132ac912a3c668f6cfba9cc4d01434cbcadd`).
- Preserved all existing untracked files (`MEMBER_3_RECONCILIATION_AUDIT.md`, `PORTAL_PERFORMANCE_AUDIT.md`, `project-guide/member 3 files/`).
- Zero files staged or committed.

---

## 3. Exact Affected Record Inventory

| Finding | Table | Record Name | Exact `sys_id` | Action Taken |
|---|---|---|---|---|
| **M3-AUD-02** | `sys_ui_action` | `Reject Application` (orphan, `table=null`) | `8a8304d683f457103bd6c7b6feaad3fa` | **Deactivated** (`active: true -> false`) |
| **M3-AUD-02** *(preserved)* | `sys_ui_action` | `Reject Application` (`x_2320703_internma_app`) | `cf1f441e833857103bd6c7b6feaad305` | **Preserved** (`active: true`, unchanged) |
| **M3-AUD-16** | `sysevent_email_action` | `IM - Adviser Review Reminder` (duplicate) | `bc84aad6837897103bd6c7b6feaad320` | **Verified inactive** (`active: false`, untouched) |
| **M3-AUD-16** *(preserved)* | `sysevent_email_action` | `IM - Pending Adviser Review Reminder` | `ac5f6096833c57103bd6c7b6feaad3b3` | **Preserved** (`active: true`, unchanged) |
| **M3-AUD-16** *(preserved)* | `sysevent_email_action` | `IM - Student Awaiting Information Remind` | `0b00fc5a833c57103bd6c7b6feaad33e` | **Preserved** (`active: true`, unchanged) |
| **M3-AUD-10** | `sys_scope_privilege` | `sys_app` (`sys_db_object`, `read`) | `19b0009283f457103bd6c7b6feaad3ec` | **Revoked** (`status: allowed -> denied`) |
| **M3-AUD-10** | `sys_scope_privilege` | `sysauto_script` (`sys_db_object`, `read`) | `acf1f4da833c57103bd6c7b6feaad3ad` | **Revoked** (`status: allowed -> denied`) |
| **M3-AUD-10** | `sys_scope_privilege` | `sysevent_register` (`sys_db_object`, `read`) | `f7ead89283b857103bd6c7b6feaad39a` | **Revoked** (`status: allowed -> denied`) |
| **M3-AUD-10** | `sys_scope_privilege` | `sys_script` (`sys_db_object`, `read`) | `f7eadc9283b857103bd6c7b6feaad332` | **Revoked** (`status: allowed -> denied`) |
| **M3-AUD-10** | `sys_scope_privilege` | `sys_email` (`sys_db_object`, `read`) | `28f1f4da833c57103bd6c7b6feaad3b4` | **Revoked** (`status: allowed -> denied`) |
| **M3-AUD-10** | `sys_scope_privilege` | `sys_hub_flow` (`sys_db_object`, `read`) | `b3eadc9283b857103bd6c7b6feaad32d` | **Revoked** (`status: allowed -> denied`) |
| **M3-AUD-10** | `sys_scope_privilege` | `sys_security_acl_role` (`sys_db_object`, `read`) | `c13b94d283b857103bd6c7b6feaad32f` | **Revoked** (`status: allowed -> denied`) |
| **M3-AUD-10** | `sys_scope_privilege` | `sysevent_email_action` (`sys_db_object`, `read`) | `91b00c5283f457103bd6c7b6feaad348` | **Revoked** (`status: allowed -> denied`) |
| **M3-AUD-10** | `sys_scope_privilege` | `sys_security_acl` (`sys_db_object`, `read`) | `d5fc0a0283b817103bd6c7b6feaad39a` | **Revoked** (`status: allowed -> denied`) |
| **M3-AUD-10** | `sys_scope_privilege` | `sys_user_role` (`sys_db_object`, `read`) | `053b94d283b857103bd6c7b6feaad3ca` | **Revoked** (`status: allowed -> denied`) |
| **M3-AUD-10** *(preserved)* | `sys_scope_privilege` | `Glide API: event management` (`scriptable`, `execute`) | `9562789e833c57103bd6c7b6feaad395` | **Preserved** (`status: allowed`, unchanged) |

---

## 4. Before-and-After Configurations (11 Modified Records)

| Table | Name | Exact `sys_id` | Previous Config | New Config | Reason | Verification | Rollback Method |
|---|---|---|---|---|---|---|---|
| `sys_ui_action` | `Reject Application` | `8a8304d683f457103bd6c7b6feaad3fa` | `table=null`, `cond=null`, `active=1`, `form_button=1` | `active=0` (all other fields preserved) | Eliminate blank-table global form contamination (`M3-AUD-02`) | PASS (`active=0`, `fd216b1a...`) | Rollback context `2e016b1a...` or set `active=true` |
| `sys_scope_privilege` | `sys_app` | `19b0009283f457103bd6c7b6feaad3ec` | `op=read`, `status=allowed` | `status=denied` | Unnecessary ad-hoc audit privilege (`M3-AUD-10`) | PASS (`status=denied`) | Rollback context `2e016b1a...` or set `status=allowed` |
| `sys_scope_privilege` | `sysauto_script` | `acf1f4da833c57103bd6c7b6feaad3ad` | `op=read`, `status=allowed` | `status=denied` | Unnecessary ad-hoc audit privilege (`M3-AUD-10`) | PASS (`status=denied`) | Rollback context `2e016b1a...` or set `status=allowed` |
| `sys_scope_privilege` | `sysevent_register` | `f7ead89283b857103bd6c7b6feaad39a` | `op=read`, `status=allowed` | `status=denied` | Unnecessary ad-hoc audit privilege (`M3-AUD-10`) | PASS (`status=denied`) | Rollback context `2e016b1a...` or set `status=allowed` |
| `sys_scope_privilege` | `sys_script` | `f7eadc9283b857103bd6c7b6feaad332` | `op=read`, `status=allowed` | `status=denied` | Unnecessary ad-hoc audit privilege (`M3-AUD-10`) | PASS (`status=denied`) | Rollback context `2e016b1a...` or set `status=allowed` |
| `sys_scope_privilege` | `sys_email` | `28f1f4da833c57103bd6c7b6feaad3b4` | `op=read`, `status=allowed` | `status=denied` | Unnecessary ad-hoc audit privilege (`M3-AUD-10`) | PASS (`status=denied`) | Rollback context `2e016b1a...` or set `status=allowed` |
| `sys_scope_privilege` | `sys_hub_flow` | `b3eadc9283b857103bd6c7b6feaad32d` | `op=read`, `status=allowed` | `status=denied` | Unnecessary ad-hoc audit privilege (`M3-AUD-10`) | PASS (`status=denied`) | Rollback context `2e016b1a...` or set `status=allowed` |
| `sys_scope_privilege` | `sys_security_acl_role` | `c13b94d283b857103bd6c7b6feaad32f` | `op=read`, `status=allowed` | `status=denied` | Unnecessary ad-hoc audit privilege (`M3-AUD-10`) | PASS (`status=denied`) | Rollback context `2e016b1a...` or set `status=allowed` |
| `sys_scope_privilege` | `sysevent_email_action` | `91b00c5283f457103bd6c7b6feaad348` | `op=read`, `status=allowed` | `status=denied` | Unnecessary ad-hoc audit privilege (`M3-AUD-10`) | PASS (`status=denied`) | Rollback context `2e016b1a...` or set `status=allowed` |
| `sys_scope_privilege` | `sys_security_acl` | `d5fc0a0283b817103bd6c7b6feaad39a` | `op=read`, `status=allowed` | `status=denied` | Unnecessary ad-hoc audit privilege (`M3-AUD-10`) | PASS (`status=denied`) | Rollback context `2e016b1a...` or set `status=allowed` |
| `sys_scope_privilege` | `sys_user_role` | `053b94d283b857103bd6c7b6feaad3ca` | `op=read`, `status=allowed` | `status=denied` | Unnecessary ad-hoc audit privilege (`M3-AUD-10`) | PASS (`status=denied`) | Rollback context `2e016b1a...` or set `status=allowed` |

---

## 5. Dependency Checks

- **Orphan `Reject Application` (`8a8304d6...`):** Confirmed `table=null`, `condition=null`, duplicate `action_name=im_reject_application` of the valid scoped `Reject Application` (`cf1f441e...` on `x_2320703_internma_app`). Zero Flows, Business Rules, or portal widgets reference `8a8304d6...`.
- **Duplicate Notification (`bc84aad6...`):** Confirmed already `active=0` on PDI, superseded by `ac5f6096...` (`IM - Pending Adviser Review Reminder`, `active=1`). Zero Flows or scripts reference `bc84aad6...` by `sys_id`.
- **10 Cross-Scope Privileges:** Confirmed `0` runtime references across `servicenow-app/src/` and Member 3's runtime XML scripts (`UI Actions`, `Business Rule`, `Script Include`, `Scheduled Job`, `Flows`). All 10 were auto-generated by ad-hoc scoped audit scripts. All 19 other pre-existing scoped privileges + `Glide API: event management` (`9562789e...`) were left completely untouched (`20` allowed total).

---

## 6. Operations Performed

- **Execution Log:** `e2016b1a8330d7103bd6c7b6feaad364` (`now-sdk exec --scope global --record-for-rollback true -a internmatch-pdi`)
- **ServiceNow Rollback Context:** `2e016b1a8330d7103bd6c7b6feaad363`
- **Operations Completed:**
  1. Created Git branch `feature/workflow` from `main` (`ac83132`).
  2. Deactivated `sys_ui_action` `8a8304d683f457103bd6c7b6feaad3fa` (`active = false`).
  3. Set `status = 'denied'` on the 10 exact unnecessary `sys_scope_privilege` records.
- **Total Records Modified:** `11` | **Permanent Deletions:** `0`.

---

## 7. Operations Deferred and Reasons

- **Permanent Deletion of `8a8304d6...` (orphan UI Action), `bc84aad6...` (inactive duplicate notification), and the 10 `denied` `sys_scope_privilege` records:** Deferred per Phase A reversible-only rules; all 12 records will be excluded from active Fluent SDK reconciliation in Phase B (and may optionally be permanently deleted during final hygiene once Phase B/E verification completes).
- **All Phase B–F Work (Out of Scope for Phase A):** Fluent SDK reconciliation, `Mark Not Placed` / `Withdraw Application` / BR Order 50 / Flow `93a3568a` / `InternMatchDocumentProcessor` / Flow `f59d6a1a` / Scheduled Job fixes, Admin Reports (`M3-10`), `M3-11` Global Attachment Guard (`IM_M3_Global_Attachment_Guard_v1`), runtime verification (`W01`–`W09`), and portal performance optimization.

---

## 8. Rollback Instructions

1. **One-Click ServiceNow Rollback (Preferred):** Open `https://dev488399.service-now.com/sys_rollback_context.do?sys_id=2e016b1a8330d7103bd6c7b6feaad363` and execute **Rollback** to atomically restore all 11 records (`8a8304d6...` -> `active=true`, 10 privileges -> `status=allowed`).
2. **Manual Rollback:** Re-enable `sys_ui_action` `8a8304d6...` (`active=true`) and set `status=allowed` on each of the 10 `sys_scope_privilege` sys_ids listed in Section 4.
3. **Git Branch Rollback:** `git checkout main` (branch `feature/workflow` has zero commits beyond `ac83132`).

---

## 9. Post-Cleanup Verification Results

Executed read-only in `--scope global` (`--record-for-rollback false`, execution log `fd216b1a8330d7103bd6c7b6feaad3ce`):
- `UI[8a8304d683f457103bd6c7b6feaad3fa]`: `table=null | active=0` (**PASS**)
- `UI[cf1f441e833857103bd6c7b6feaad305]`: `table=x_2320703_internma_app | active=1 | form_btn=1` (**PASS**)
- `NOTIF[bc84aad6837897103bd6c7b6feaad320]`: `active=0` (**PASS**)
- `NOTIF[ac5f6096833c57103bd6c7b6feaad3b3]` & `NOTIF[0b00fc5a833c57103bd6c7b6feaad33e]`: both `active=1` (**PASS**)
- `PRIV_SUMMARY`: `total=30 | allowed=20 | denied=10 | event_mgmt=allowed` — zero new privileges created (**PASS**)
- `INTEGRITY`: `tables_ok=6/6` (`package_private`, `ws_access=0`), `active_acls=83`, `active_users=5/5`, `ev_ok=true` (`fe5cf16d...`), `att_ok=true` (`7e5cf16d...`), `atf_runner=false` (**PASS**)

---

## 10. Finding-by-Finding Remediation Status

| Finding ID | Severity | Phase A Status | Notes |
|---|---|---|---|
| **M3-AUD-02** | Critical | **Remediated (Reversible)** | Orphan `Reject Application` (`8a8304d6...`) deactivated (`active=0`); valid `cf1f441e...` intact. Exclude from SDK. |
| **M3-AUD-10** | High | **Remediated (Reversible)** | All 10 unnecessary Global table read privileges set to `status=denied`; `Glide API: event management` (`9562789e...`) preserved `allowed`. Exclude the 10 from SDK. |
| **M3-AUD-16** | Low | **Verified Contained** | Duplicate notification `bc84aad6...` confirmed `active=0`; legitimate reminders `ac5f6096...` & `0b00fc5a...` active. Exclude from SDK. |

---

## 11. Remaining Release Blockers

1. **M3-AUD-01 (Critical):** `M3-11` Global Verified Attachment Guard (`IM_M3_Global_Attachment_Guard_v1`) not yet implemented.
2. **M3-AUD-03 & M3-AUD-04 (High):** `InternMatchDocumentProcessor` (`public`, `_app`, `success:true`) & `IM – Extract Student Resume` (`_app`, missing `.pdf`/consent/dedup guards) mismatch Member 4 contract.
3. **M3-AUD-05 – M3-AUD-09 (High):** Duplicate adviser email on resubmission (`93a3568a`), `Mark Not Placed` missing actor check (`8c26641a`), `Withdraw Application` includes `draft` (`0b8564d6`), incomplete/unshared admin reports (`M3-10`), uncaptured scheduled job bypassing `InternMatchPendingService` (`3ba0f4da`).
4. **M3-AUD-11, M3-AUD-12, M3-AUD-14, M3-AUD-17 (Medium/Low):** BR Order 50 `isOwnerStudent` guard, missing `W01`–`W09` evidence & 5-user sweep, public Flow access, `IMA01311` `Completed` retest.

---

## 12. Recommended Phase B Implementation Plan

Upon your explicit approval, begin **Phase B on `feature/workflow`**:
1. Reconcile corrected scoped artifacts into `servicenow-app/src/fluent/` preserving exact existing `sys_id`s in `keys.ts`:
   - 8 valid UI Actions (fixing `Mark Not Placed` actor+state condition & removing `draft` from `Withdraw Application`)
   - Hardened `IM - Handle Student Resubmission` Before BR (Order 50, adding `isOwnerStudent` guard)
   - Refactored `InternMatchDocumentProcessor` (`package_private`, `x_2320703_internma_profile`, `processResume`, safe `failed` stub)
   - `ScheduledScript` (`IM – Application Follow-up Reminders` delegating to `InternMatchPendingService`)
   - 3 `sysevent_register` records, 10 active `EmailNotification` records, and 1 legitimate `CrossScopePrivilege` (`9562789e...`)
2. Fix Flow `93a3568a` (`stateCHANGESFROMsubmitted`) and retarget Flow `f59d6a1a` + Action `e27baa16` to `x_2320703_internma_profile` with `.pdf`/consent/dedup guards.
3. Run `now-sdk build`, `now-sdk build --frozenKeys`, and controlled `now-sdk install -a internmatch-pdi` (no `--reinstall`) verifying 100% survival before moving to Phase C (Reports) and Phase D (`M3-11` Global Attachment Guard).

---

## 13. Final Repository and PDI Integrity Confirmation

- **Branch & HEAD:** `feature/workflow` at `ac83132ac912a3c668f6cfba9cc4d01434cbcadd` (zero commits created).
- **Existing Files Modified:** **Zero** (`servicenow-app/`, `project-guide/`, `testing/`, `project-guide/member 3 files/`, `PORTAL_PERFORMANCE_AUDIT.md`, `MEMBER_3_RECONCILIATION_AUDIT.md` all untouched).
- **Update Sets Imported / Deployments:** **Zero.**
- **PDI Records Modified:** Exactly **11** (all reversible, rollback context `2e016b1a8330d7103bd6c7b6feaad363`); **0** permanent deletions.
