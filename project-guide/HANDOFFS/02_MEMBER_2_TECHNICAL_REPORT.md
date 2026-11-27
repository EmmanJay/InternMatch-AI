# MEMBER 2 (PORTAL) — TECHNICAL REPORT

- **Member:** 2 (Service Portal — Original Implementation by Rence; Corrective Verification & Hardening by Emman)
- **Original Branch & PRs:** `feature/portal` (PR #3 merged `8ad5a5d`, PR #4 merged `20a4e8680a4bf689bee76a6f1287bf5935959c3c`)
- **Corrective Branch & Integration Status:** `fix/portal-verification` (branched from verified `main` at `20a4e8680a4bf689bee76a6f1287bf5935959c3c`) — **MERGED INTO `main`** via PR #5 (`https://github.com/EmmanJay/InternMatch-AI/pull/5`, merge commit `074a48f39f820722200642c3f8b4d2733a101e0b`, zero source diff vs. deployed `247728f`)
- **Target PDI:** `https://dev488399.service-now.com` (auth alias: `internmatch-pdi`)
- **Application Scope:** `x_2320703_internma` (`sys_id: d9a1a8db960f45ce9069ceacb22ba990`)
- **ServiceNow SDK:** `@servicenow/sdk@4.14.3` (`@servicenow/glide@27.0.5`)
- **Current Stage:** Stage 7 — Final Corrective Verification & GitHub Integration (**COMPLETE**)
- **Readiness Status:** All Builds (`--frozenKeys`), Automated Portal Metadata (`41/41`), Impersonated Widget Runtime Security (`21/21`), Member 1 Regressions (`4/4` SI isolation, `11/11` invariants, `8/8` ATF), and Mandatory Manual UI Verification (`P01`–`P08`, Scenarios `A`–`E`, Retests `1`–`2`) **PASS**
- **Approval Status:** **APPROVED FOR MEMBER 3 HANDOFF — COMPLETE & INTEGRATED** (`2026-11-28`, PR #5 `074a48f39f820722200642c3f8b4d2733a101e0b`)

---

## 1. Preflight & Scope Summary

- **Preceding Member Handoff:** `project-guide/HANDOFFS/01_MEMBER_1_HANDOFF.md` verified — **APPROVED FOR MEMBER 2 HANDOFF** (`2026-11-27`), merged into `main` via PR #1 (`c3d0f246f6481be2d33cde7551eec1735d69f8b3`) and PR #2 (`a059037`).
- **Member 1 Preservation:** All 6 scoped tables (`ws_access=false`, `accessibleFrom=package_private`), 3 scoped roles, Business Rules, 83 ACLs, 4 `package_private` Script Includes, and retained synthetic users (`im_student_a`, `im_student_b`, `im_adviser_1`, `im_adviser_2`, `im_admin`), placements (`IM-PLC-*`), and verified evidence (`fe5cf16d833c13103bd6c7b6feaad34a`) preserved untouched.
- **Historical Fixture State Note:** Retained application `IMA01048` (`a48335e583f813103bd6c7b6feaad346`) transitioned to `withdrawn` during Member 2 testing (preserved as-is; never bypassed or reset; its verified evidence `fe5cf16d833c13103bd6c7b6feaad34a` remains `verified: true`). Additional corrective test applications `IMA01191` and `IMA01303` were cleanly withdrawn during verification.

---

## 2. Implemented Portal Artifacts (100% SDK-Managed)

### Original Member 2 Implementation (Rence — `feature/portal`, PR #3 & PR #4)
- `servicenow-app/src/fluent/portal/portal-shell.now.ts`: `ServicePortal` (`urlSuffix: 'internmatch'`, `sys_id: 11d402e146fa43949975104170103265`), `SPTheme`, `SPHeaderFooter` (`im-portal-header`, `im-portal-footer`).
- `servicenow-app/src/fluent/portal/home-widget.now.ts`: `im_home` (`im-role-home`) — Bento workspace overview, readiness tracker, featured placements, recent applications, and AI status sidebar.
- `servicenow-app/src/fluent/portal/student-profile.now.ts`: `im_profile` (`im-student-profile`) — Student profile form (`GlideRecordSecure`), PDF resume upload (`GlideSysAttachment`), own-attachment Remove button, and Member 4 extraction notice.
- `servicenow-app/src/fluent/portal/placements-browse.now.ts`: `im_placements` (`im-placements-browse`) — Deterministic eligibility filtering (`InternMatchEligibilityService`), mock/live recommendations, search/filter, and duplicate-safe Apply action.
- `servicenow-app/src/fluent/portal/student-applications.now.ts`: `im_applications` (`im-student-applications`) — Applications list, filter tabs, `Approved` vs. `Placement Confirmed` / `placement_outcome` distinction, `awaiting_information` resubmission panel, and `InternMatchStateGuard` withdrawal panel.
- `servicenow-app/src/fluent/portal/adviser-review.now.ts`: `im_adviser` (`im-adviser-review`) — Role-restricted assigned adviser review queue (`GlideRecordSecure`).
- `servicenow-app/src/fluent/portal/admin-dashboard.now.ts`: `im_admin` (`im-admin-dashboard`) — Server-side `.admin` enforcement, operational KPIs, state breakdown, and diagnostics.
- `servicenow-app/src/fluent/portal/login-page.now.ts`: `im_login` (`im-login`, `public: true`) — Custom public login page wired to `ServicePortal.loginPage`.

### Corrective Implementation & Hardening (Emman — `fix/portal-verification`)
- `.gitattributes`: Pins `servicenow-app/src/fluent/generated/keys.ts text eol=lf` to prevent Windows CRLF checkout drift from breaking `--frozenKeys` (`M2-DEF-01`).
- `placements-browse.now.ts`: Corrected `recGr.getValue('explanation')` -> `recGr.getValue('reasoning')` + added `matching_skills` and organization mapping (`M2-DEF-02`), fixed mock score formatting to `85% (Mock)` / `35% (Mock)` (`M2-NOTE-01`), and sorted mock preview eligible-first (`85%` before `35%`).
- `student-applications.now.ts`: Added full Application Evidence viewing, creation/update, and PDF/PNG/JPG supporting document upload/removal (`saveEvidence`, `uploadEvidenceFile`, `removeEvidenceAttachment`) enforcing `GlideRecordSecure`, ownership, placement-requirement matching, editable states (`draft`/`submitted`/`awaiting_information`), unverified lock, privileged-field rejection, and pure-JS server-side file size (5 MB) + magic-byte signature checks (`M2-GAP-02`). Removed AngularJS one-time bindings (`::`) on mutable status/notes fields so withdrawal updates immediately without refresh.
- `adviser-review.now.ts`: Enhanced read-only evidence display to include `submitted_notes` and linked `sys_attachment` file links for assigned advisers.
- `student-profile.now.ts`: Added pure-JS scoped server-side PDF validation (filename sanitization, `.pdf` extension, non-empty valid base64, 5 MB server-side cap, `%PDF-` magic-byte header verification before `GlideSysAttachment.writeBase64()`, zero orphaned attachments) (`M2-GAP-03`); eliminated duplicate error banner on server rejection.
- `home-widget.now.ts`: Updated Step 4 (`Applied`) readiness counter to use `InternMatchStateGuard.isActiveApplication()` (`X active` or `0 active (N closed)` instead of counting withdrawn apps as `"submitted"`).
- `admin-dashboard.now.ts`: Filtered `unassignedApps` to actionable states (`submitted`, `under_adviser_review`, `awaiting_information`) with `adviser` empty.
- `testing/member_2/`: Extended `01_test_portal_metadata_and_security.js` to verify `sp_page` public flags and role restrictions (`41` checks) and added `02_test_portal_runtime_security.js` (`21` impersonated widget runtime security checks via `GlideImpersonate` + `GlideScopedEvaluator`).

---

## 3. Build & Controlled Deployment History

| Order | Author | Branch | Commit SHA | Purpose | Build (`--frozenKeys`) | PDI Rollback Context |
|---|---|---|---|---|---|---|
| 1 | Rence | `feature/portal` | `316957c5efc4210839d3cec4cdc6c3993e4f3fba` | Original Member 2 Portal + Custom Login (PR #3 `8ad5a5d`, PR #4 `20a4e86`) | Historically reported PASS; failed on Windows checkout of `main` (`20a4e86`) due to CRLF on `keys.ts` (`M2-DEF-01`) | `80844d75833493103bd6c7b6feaad3a5` |
| 2 | Emman | `fix/portal-verification` | `dd37fa27057881dbfb8fe94c324196c41f8f8be3` | Corrective Pass 1 (`keys.ts` LF pin, `reasoning`, evidence upload, server PDF validation, runtime tests) | **PASS** (`0` key changes) | `a26216f1837c93103bd6c7b6feaad31d` |
| 3 | Emman | `fix/portal-verification` | `0f2547f` | Runtime test harness refinement (`GlideScopedEvaluator` + scoped cleanup; no app code change) | N/A (test utility only) | *(No PDI install)* |
| 4 | Emman | `fix/portal-verification` | `247728f2841ac711e8aca6b1b45e3bf5c1b57be6` | Corrective Pass 2 (immediate withdrawal badge, single error banner, eligible-first mock order, active/unassigned dashboard counts) | **PASS** (`exit 0`) | `75c4abfd83b4d3103bd6c7b6feaad3d4` |

All deployments used standard `npx now-sdk install -a internmatch-pdi` (never `--reinstall`). External recovery bundles were created and verified outside Git (`<USER_DOCUMENTS>\InternMatch-AI-Evidence\member_2_corrective\`).

---

## 4. Automated & Regression Verification (Final Deployed Build `247728f`)

| Check / Suite | Scope / Identity | Result | Execution / ATF Result `sys_id` |
|---|---|---|---|
| `now-sdk build` & `now-sdk build --frozenKeys` | Local SDK `4.14.3` | **PASS** (`exit 0` both) | Local build on `247728f` |
| `testing/member_2/01_test_portal_metadata_and_security.js` | `x_2320703_internma` | **41/41 PASS** (portal, 7 pages + public/role checks, 9 widgets, 6 `ws_access=false` tables, 5 retained users) | `c0f4af3183f4d3103bd6c7b6feaad3c2` |
| `testing/member_2/02_test_portal_runtime_security.js` | `global` -> `GlideImpersonate` + `GlideScopedEvaluator` (`x_2320703_internma`) | **21/21 PASS** (role denials, stored `reasoning`/`91%`, eligible-first `85% (Mock)`, 6 resume validation checks w/ 0 orphans, 6 evidence security/upload/verified-lock checks, resubmission contract, cross-student isolation, assigned vs. unassigned adviser, scoped admin) | `19f4ef3183f4d3103bd6c7b6feaad37b` (scoped teardown `4005637183f4d3103bd6c7b6feaad325`) |
| `testing/member_1/02_test_cross_scope_global.js` | `global` | **4/4 Script Includes blocked** (`package_private` preserved) | `ad05a37183f4d3103bd6c7b6feaad38d` |
| `testing/member_1/03_test_invariants_scoped.js` | `x_2320703_internma` | **11/11 PASS** | `be05ab3983b0d3103bd6c7b6feaad364` |
| `[IM-ATF-M1] 01` Impersonation Smoke Test | Impersonated ATF | **PASS** | `ee15a77183f4d3103bd6c7b6feaad35c` |
| `[IM-ATF-M1] 02` ACL & Cross-Student Isolation | Impersonated ATF | **PASS** | `0125ab7183f4d3103bd6c7b6feaad3c2` |
| `[IM-ATF-M1] 03` Adviser Scoping & Admin Authority | Impersonated ATF | **PASS** | `1435a3b183f4d3103bd6c7b6feaad385` |
| `[IM-ATF-M1] 04` StateGuard & Utils SI Checks | Impersonated ATF | **PASS** | `ae352bb183f4d3103bd6c7b6feaad3c6` |
| `[IM-ATF-M1] 05` Full Lifecycle, Confirm, Capacity & Lock | Impersonated ATF | **PASS** | `6845e3f183f4d3103bd6c7b6feaad36e` |
| `[IM-ATF-M1] 06` DEFECT-04 New-Record ACLs & Isolation | Impersonated ATF | **PASS** | `8b452ff183f4d3103bd6c7b6feaad382` |
| `[IM-ATF-M1] 07` Rejection, Not Placed, Prereqs, Capacity & Reminders | Impersonated ATF | **PASS** | `7d552f3583f4d3103bd6c7b6feaad35e` |
| `[IM-ATF-M1] 08` DEFECT-05 Evidence ACLs & Attachment Matrix | Impersonated ATF | **PASS** | `58656b7583f4d3103bd6c7b6feaad332` |
| `sn_atf.runner.enabled` Restoration | Read-only `sys_properties` query | **PASS (`"false"`)** | Verified after ATF run |

---

## 5. Mandatory Manual UI Verification History

### Original Manual Verification (`P01`–`P08` by Rence on `316957c`)
- `P01`, `P02`, `P03`, `P04` (Attachment PASS / AI Extraction BLOCKED Member 4), `P05`, `P06`, `P07`, `P08`: All reported **PASS** (`2026-11-27`).

### Corrective Manual Verification (`Scenarios A–E` on `dd37fa2`, `Retests 1–2` on `247728f` by Emman)
| Scenario | Commit Tested | Identity | Result | Actual Observed Outcome |
|---|---|---|---|---|
| **Scenario A** (Portal Access & Auth) | `dd37fa2` | `im_student_a`, `im_adviser_1`, `im_admin` | **PASS** | Student & adviser restricted pages denied; authorized adviser and scoped admin pages load cleanly. |
| **Scenario B** (Resume Upload & Validation) | `dd37fa2` | `im_student_a` | **PASS** *(minor duplicate banner fixed in `247728f`)* | `.txt` rejected; fake `.pdf` rejected by `%PDF-` header check; valid PDF uploaded & removed cleanly; original attachment preserved. |
| **Scenario C** (Application Evidence Submission) | `dd37fa2` | `im_student_a` | **PASS** *(file open confirmed in Retest 1)* | Evidence record created on `IMA01191`, PDF attached, verified evidence on `IMA01048` displayed as **Verified (Locked)**. |
| **Scenario D** (Recommendation Display) | `dd37fa2` | `im_student_a` | **PASS** *(mock order refined in `247728f`)* | Mock badge, `85% (Mock)` / `35% (Mock)` formatting, reasoning text, and eligibility badges rendered cleanly. |
| **Scenario E** (Application Workflow Regression) | `dd37fa2` | `im_student_a` | **PASS** *(badge binding fixed in `247728f`)* | Duplicate prevented; `IMA01191` withdrawn with persisted reason; active count decreased to 0; evidence became read-only. |
| **Retest 1** (Student UI Fixes & Evidence PDF Open) | `247728f` | `im_student_a` | **PASS** | Home readiness displays `0 active (5 closed)`; invalid PDF shows **single** error banner; both `85% (Mock)` eligible recs appear before `35% (Mock)` ineligible rec; created `IMA01303` + `IM-REQ-DOC-1` evidence, uploaded `LabManual.pdf`, downloaded & verified readable; after withdrawal `IMA01303` immediately displayed `Withdrawn`, active count = `0`, withdrawn count = `6`, evidence read-only. |
| **Retest 2** (Admin Unassigned Count) | `247728f` | `im_admin` | **PASS** | Admin dashboard displays `0` unassigned applications and `6` withdrawn applications. |

---

## 6. Known Limitations & Downstream Responsibilities

1. **Member 3 (Workflow & Security, `feature/workflow`):** Owns automated transitions (`submitted` -> `under_adviser_review`, `awaiting_information` -> `under_adviser_review` triggered by `resubmitted_at`/`student_resubmission_notes`), Adviser Approve/Reject/Request Info/Confirm Placement UI Actions & Flows, notifications, scheduled reminders, inbound email feasibility, and the **mandatory pre-release strict verified attachment protection** (covering advisers, scoped admins, and relevant ACL-bypassing server paths).
2. **Member 4 (AI Integration, `feature/ai`):** Owns live resume PDF extraction (`extraction_*` on `profile`) and live AI matching (`x_2320703_internma_rec` via `InternMatchEligibilityService.saveValidatedRecommendation`). Portal `im-placements-browse` automatically switches from mock preview to live recommendations (reading `reasoning`, `matching_skills`, `missing_requirements`, `score`, `eligible`) once stored `rec` records exist.
3. **File Signature Scope Note:** Server-side magic-byte header validation (`%PDF-`, PNG, JPEG) verifies declared file signatures and size limits (5 MB) without claiming full structural or malware sanitization.
4. **Non-Atomic Capacity Enforcement:** Retained from Member 1 for final team release review.
