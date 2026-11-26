# InternMatch AI — Member 1 Automation-First PDI Functional Testing Plan

> **Stage:** Local preparation & read-only capability verification ONLY (**NO scripts executed, NO test users/records created on PDI, NO source modifications, NO commits**)  
> **Deployed Commit Under Test:** `57128e62248e25876c77955aa4a0180074256918` (`feature/backend`)  
> **Metadata Audit (`B01`–`B02`):** Complete (including human-confirmed DB index on `x_2320703_internma_app.active_pair_key`)  
> **Runtime Tests (`B03`–`B08`):** **NOT RUN**

---

## 1. Supported Automation Capabilities (Verified Read-Only on SDK 4.14.3 & PDI)

| Capability | Verification Result | Role in Testing |
|---|---|---|
| `now-sdk exec --scope global --file ...` | **Supported & Verified** (`--record-for-rollback` defaults `true`) | Idempotent test-user provisioning (`01a`), cross-scope isolation verification (`02`), optional test-user cleanup. Cannot access `package_private` InternMatch tables/Script Includes (by design). |
| `now-sdk exec --scope x_2320703_internma --file ...` | **Supported & Verified** | Idempotent placement/requirement fixture seeding (`01b`), structural invariant & DB uniqueness verification (`03`), safe fixture cleanup (`04`). **Limitation:** Executes as authenticated `admin` (`internmatch-pdi`) and cannot call global-only `gs.getSession().impersonate()`. **Never used as proof of student/adviser ACLs.** |
| `now-sdk query` | **Supported & Verified** | Read-only post-test record inspection, audit trail verification, and `active_pair_key` / timestamp evidence capture. |
| **ServiceNow ATF** (`now-sdk cicd test run` / `testsuite run`) | **Currently DISABLED on PDI** (`sn_atf.runner.enabled = "false"` verified via read-only `now-sdk query sys_properties`) | Only platform-native way to automate true impersonated (`im_student_a`, `im_student_b`, `im_adviser_1`, `im_adviser_2`, `im_admin`) ACL, UI, and server-side Script Include tests. Requires lead decision to enable `sn_atf.runner.enabled = true` (or retain impersonated security assertions as streamlined manual checks). |
| **ServiceNow UI Impersonate User** | **Natively supported on PDI** | Runs genuine `im_student_a`, `im_student_b`, `im_adviser_1`, `im_adviser_2`, `im_admin` sessions without storing test passwords in scripts or Git. |

---

## 2. Proposed Idempotent Provisioning Method

Non-deployable local utilities live outside `servicenow-app/` in `testing/member_1/` (never compiled or deployed by `now-sdk build`):
1. `testing/member_1/01a_provision_users_global.js` (`--scope global`): Creates/reuses the 5 synthetic `sys_user` records (`title = "[IM-TEST-FIXTURE]"`, `@internmatch.test`, no hardcoded passwords, **zero** platform `admin` privileges) and assigns only their mapped `x_2320703_internma.*` roles.
2. `testing/member_1/01b_provision_fixtures_scoped.js` (`--scope x_2320703_internma`): Creates/reuses the 4 synthetic placements (`description` tagged `[IM-TEST-FIXTURE]`) and 3 requirements (`Req-Doc`, `Req-Other`, `IM-REQ-YR4`).
3. **Intentionally NOT pre-created:** Student Profiles (`B03`/`B04`) and Placement Applications (`B06`/`B07`) are created during test execution so create-time validations, ownership defaults, and duplicate guards are genuinely tested.

---

## 3. Exact Test Records to Be Created

### 3.1 Synthetic Test Identities (`sys_user`, currently `0` `im_*` users exist on PDI)
- `im_student_a` → `x_2320703_internma.student`
- `im_student_b` → `x_2320703_internma.student`
- `im_adviser_1` → `x_2320703_internma.adviser`
- `im_adviser_2` → `x_2320703_internma.adviser`
- `im_admin` → `x_2320703_internma.admin`

### 3.2 Synthetic Placements & Requirements (`[IM-TEST-FIXTURE]`)
- `IM-PLC-ELIGIBLE-1`: Approved, Active, deadline `+60d`, capacity `2`, `BS Computer Science`, min year `3`, with mandatory `IM-REQ-DOC-1` (`document`) and `IM-REQ-OTHER-1` (`other`).
- `IM-PLC-ELIGIBLE-2`: Approved, Active, deadline `+60d`, capacity `2`, `BS Computer Science`, min year `3` (dedicated to `B07` withdrawal & multi-`NULL` terminal key release).
- `IM-PLC-INELIGIBLE-1`: Approved, Active, deadline `+60d`, capacity `1`, min year `4` + mandatory `IM-REQ-YR4` (`year_level = 4`).
- `IM-PLC-UNAPPROVED-1`: `approval_status = draft`, Active (must remain hidden from students).

---

## 4. Automated vs. Manual Test Coverage Matrix (`B03`–`B08`)

| Requirement / Test Objective | Automation Method | Identity Tested | Manual Screenshot Needed? |
|---|---|---|---|
| Cross-scope isolation (`package_private` tables & Script Includes) | **Automated** (`02_test_cross_scope_global.js`) | `global` scope caller | No (CLI JSON log) |
| Missing mandatory profile field (server path `B04`) | **Automated** (`03_test_invariants_scoped.js`) + UI check | Server BR + `im_student_a` | No (covered in `S01` / CLI log) |
| Duplicate profile prevention (`user` unique index + BR, `B04`) | **Automated** (`03_test_invariants_scoped.js`) | Server BR + DB unique index | No (CLI JSON log) |
| Deterministic eligibility & `saveValidatedRecommendation()` forcing `eligible=false` (`T07`/`B08`) | **Automated** (`03_test_invariants_scoped.js`) | Server SI + BR | No (CLI JSON log) |
| Illegal state jumps (`Draft → Placement Confirmed`), ineligible app block, duplicate active app block (`B06`/`B07`) | **Automated** (`03_test_invariants_scoped.js`) + UI check | Server BR + `im_student_a` | No (CLI JSON log + `S03`) |
| Valid student profile submission (`B03`) | **Manual UI** (Impersonate `im_student_a`) | `im_student_a` | **Yes — `S01_profile_submission.png`** |
| Cross-student isolation, unapproved placement hidden, privileged profile fields read-only, unassigned adviser denial (`B05`) | **Manual UI** (Impersonate `im_student_a`, `im_student_b`, `im_adviser_2`) *(or ATF if enabled)* | `im_student_a`, `im_adviser_2` | **Yes — `S02_ownership_and_isolation.png`** |
| Eligible application submission, auto-number `IMA`, `active_pair_key` set, withdrawal & multi-`NULL` terminal key release (`B06`/`B07`) | **Manual UI** (Impersonate `im_student_a`) + `now-sdk query` verify | `im_student_a` | **Yes — `S03_eligible_application_submission.png`** |
| Explicit admin adviser assignment, Request Info, Student Resubmit, Approval/Rejection, `Approved → Withdrawn` block (`B06`) | **Manual UI** (`im_admin`, `im_adviser_1`, `im_student_a`) *(or ATF if enabled)* | `im_admin`, `im_adviser_1`, `im_student_a` | **Yes — `S04_adviser_review_and_approval.png`** |
| Verified evidence & attachment immutability, confirmation prerequisites (`host_accepted`, `institutional_verified`, `Req-Doc` & `Req-Other`), capacity check, `Placement Confirmed`, `Completed` / `Not Placed`, outcome reversal block (`B06`/`B08`) | **Manual UI** (`im_adviser_1`, `im_student_a`) + `now-sdk query` verify | `im_adviser_1`, `im_student_a` | **Yes — `S05_placement_confirmation.png`** |
| Direct `GlideRecord` recommendation insert denial & Script Include cross-student/pending-service isolation under `im_student_a` (`B08` ACL-bypass checks) | **ATF (Recommended)** if `sn_atf.runner.enabled = true` is authorized; otherwise **BLOCKED** for non-admin `now-sdk exec` | `im_student_a` | ATF result log (or marked `BLOCKED` if ATF stays disabled) |

---

## 5. Proposed Commands (DO NOT RUN Until Authorized)

All commands run from `servicenow-app/` with `-a internmatch-pdi`:
1. **Provision test users (`global`):**
   `npx now-sdk exec --scope global --reason "Member 1 test users" --file ../testing/member_1/01a_provision_users_global.js -a internmatch-pdi`
2. **Provision placement/requirement fixtures (`x_2320703_internma`):**
   `npx now-sdk exec --scope x_2320703_internma --reason "Member 1 test fixtures" --file ../testing/member_1/01b_provision_fixtures_scoped.js -a internmatch-pdi`
3. **Run cross-scope isolation check (`global`):**
   `npx now-sdk exec --scope global --reason "Member 1 cross-scope test" --file ../testing/member_1/02_test_cross_scope_global.js -a internmatch-pdi`
4. **Run server invariant & DB uniqueness checks (`x_2320703_internma`):**
   `npx now-sdk exec --scope x_2320703_internma --reason "Member 1 invariant tests" --file ../testing/member_1/03_test_invariants_scoped.js -a internmatch-pdi`
5. **Post-test read-only state/key verification:**
   `npx now-sdk query x_2320703_internma_app -q "numberSTARTSWITHIMA" -f "sys_id,number,state,placement_outcome,active_pair_key,submitted_at,decision_at,confirmed_at,outcome_at" -a internmatch-pdi -o json`
6. **Cleanup after handoff sign-off:**
   `npx now-sdk exec --scope x_2320703_internma --reason "Member 1 cleanup" --file ../testing/member_1/04_cleanup_fixtures_scoped.js -a internmatch-pdi`

---

## 6. Execution Identities & Security Safeguards

- `01a`, `01b`, `02`, `03`, and `04` run via `now-sdk exec` with `--record-for-rollback` enabled by default (`true`).
- Test users receive **only** their scoped `x_2320703_internma.*` role — **never** `admin`.
- Admin-session runs (`03_test_invariants_scoped.js`) are explicitly categorized as **structural Business Rule / DB constraint checks**, never as ACL proof.
- All student/adviser security assertions require genuine impersonated execution (`im_student_a`, `im_student_b`, `im_adviser_1`, `im_adviser_2`, `im_admin`).

---

## 7. Expected Results & Evidence Collection

- **Automated scripts (`02`, `03`):** Output structured JSON `[IM-TEST-*]` arrays with per-check `PASS`/`FAIL` and record `sys_id`s; save sanitized CLI logs outside the repository under `C:\Users\User\Documents\InternMatch-AI-Evidence\member_1_backend\logs\`.
- **Target 5 Human Verification Screenshots** (saved to `C:\Users\User\Documents\InternMatch-AI-Evidence\member_1_backend\` and mirrored to off-device team backup):
  1. `S01_profile_submission.png` — `im_student_a` saved profile (`Ready for Review`, `consent_timestamp`, privileged fields read-only).
  2. `S02_ownership_and_isolation.png` — `im_student_a` denied direct URL to `im_student_b` profile (plus `im_adviser_2` denied unassigned records).
  3. `S03_eligible_application_submission.png` — `im_student_a` submitted `IMA...` application on `IM-PLC-ELIGIBLE-1` with `active_pair_key` set (and duplicate blocked / withdrawn re-apply allowed).
  4. `S04_adviser_review_and_approval.png` — `im_adviser_1` assigned review, Request Info → Student Resubmit → `Approved` (`decision_at` set, `Approved → Withdrawn` blocked).
  5. `S05_placement_confirmation.png` — `im_adviser_1` confirmed `Placement Confirmed` (after `host_accepted`, `host_acceptance_ref`, `institutional_verified`, `Req-Doc` & `Req-Other` verified) and `Completed` outcome locked against reversal.

---

## 8. Cleanup Procedure

1. Run `04_cleanup_fixtures_scoped.js` (`--scope x_2320703_internma`) to delete only `[IM-TEST-FIXTURE]` and `im_*`-linked records in reverse dependency order (`evidence → app → rec → profile → req → placement`).
2. Keep the 5 `im_*` test users active on the PDI for Members 2, 3, and 4 regression testing (or deactivate them after final release via `sys_user.active = false`).

---

## 9. Limitations & Cross-Member Integration Reminders

1. **ATF Disabled (`sn_atf.runner.enabled = false`):** Non-UI server-bypass checks under `im_student_a` (direct `GlideRecord` insert on `rec`, direct Script Include cross-student calls) require either enabling ATF or marking those sub-checks `BLOCKED` until ATF is enabled.
2. **No Concurrency / Atomic Capacity Claim:** Automated single-threaded tests verify single-request capacity blocking only; atomic capacity enforcement under concurrent confirmations is **not** claimed.
3. **Member 3 Extraction (`D-02`) & Member 4 Reminders (`D-03`):** Documented in `01_MEMBER_1_PDI_AUDIT_REPORT.md` — extraction Flow and scheduled reminder Flow must run as **System User** (or add a trusted extraction writer helper if Member 3 runs synchronously in a student session).
