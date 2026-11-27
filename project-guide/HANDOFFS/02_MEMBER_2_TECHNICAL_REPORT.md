# MEMBER 2 (PORTAL) — TECHNICAL REPORT

- **Member:** 2 (Service Portal)
- **Assigned Branch:** `feature/portal` (created from `main` at `c3d0f246f6481be2d33cde7551eec1735d69f8b3`)
- **Target PDI:** `https://dev488399.service-now.com` (auth alias: `internmatch-pdi`)
- **Application Scope:** `x_2320703_internma` (`sys_id: d9a1a8db960f45ce9069ceacb22ba990`)
- **ServiceNow SDK:** `@servicenow/sdk@4.14.3` (`@servicenow/glide@27.0.5`)
- **Current Stage:** Stage 7 — Final Handoff and Integration
- **Readiness Status:** All Automated Checks, Regressions, and Manual UI Tests (`P01`–`P08`) **PASS**
- **Approval Status:** Human-authorized for Stage 7 Final Handoff & Integration (`2026-11-27`)

---

## 1. Preflight & Scope Summary

- **Preceding Member Handoff:** `project-guide/HANDOFFS/01_MEMBER_1_HANDOFF.md` verified — **APPROVED FOR MEMBER 2 HANDOFF** (`2026-11-27`), merged into `main` via PR #1 (`c3d0f246f6481be2d33cde7551eec1735d69f8b3`).
- **Member 1 Preservation:** All 6 scoped tables (`ws_access=false`, `accessibleFrom=package_private`), 3 scoped roles, Business Rules, ACLs, 4 `package_private` Script Includes, and retained synthetic fixtures (`im_student_a`, `im_student_b`, `im_adviser_1`, `im_adviser_2`, `im_admin`, `IM-PLC-*`, `IMA01048`, `fe5cf16d833c13103bd6c7b6feaad34a`) preserved untouched.

---

## 2. Implemented Portal Artifacts (All SDK-Supported)

- `servicenow-app/src/fluent/portal/portal-shell.now.ts`: `ServicePortal` (`urlSuffix: 'internmatch'`, `sys_id: 11d402e146fa43949975104170103265`), `SPTheme` (global `:root` CSS design tokens, `Inter` + `JetBrains Mono`, `.im-hero-banner`, `.im-card`, `.im-pill`, `.im-table`), `SPHeaderFooter` (`im-portal-header` with SVG icons, SPA `$locationChangeSuccess` active underline, profile dropdown pill; `im-portal-footer`).
- `servicenow-app/src/fluent/portal/home-widget.now.ts`: `im_home` (`im-role-home`) — Bento 2-column workspace overview with Academic Year hero header, live 4-step Internship Readiness tracker, featured approved placements, recent applications, and profile/AI status sidebar.
- `servicenow-app/src/fluent/portal/student-profile.now.ts`: `im_profile` (`im-student-profile`) — Student profile form (`GlideRecordSecure`), client/server validation, program-aware skill hints, PDF resume upload (`GlideSysAttachment`), own-attachment **Remove** button, and Member 4 AI extraction dependency notice.
- `servicenow-app/src/fluent/portal/placements-browse.now.ts`: `im_placements` (`im-placements-browse`) — Hero header with live stats, `InternMatchEligibilityService` deterministic filtering, clearly badged **MOCK PREVIEW (Member 4 AI Pending)** recommendations, search + `Eligible only` filter, and duplicate-safe Apply action.
- `servicenow-app/src/fluent/portal/student-applications.now.ts`: `im_applications` (`im-student-applications`) — Hero header with stats, status filter tabs (`All`, `Active`, `Approved`, `Withdrawn / Rejected`), distinct `Approved` vs. `Placement Confirmed` / `placement_outcome` display, expandable detail drawer, `awaiting_information` resubmission panel, and `InternMatchStateGuard` withdrawal panel.
- `servicenow-app/src/fluent/portal/adviser-review.now.ts`: `im_adviser` (`im-adviser-review`) — Restricted to `.adviser`/`.admin`, scoped via `GlideRecordSecure` to assigned applications, displaying applicant qualifications, evidence verification status, and Member 3 Workflow UI Action dependency notice.
- `servicenow-app/src/fluent/portal/admin-dashboard.now.ts`: `im_admin` (`im-admin-dashboard`) — Server-side `.admin` enforcement, operational KPIs in hero strip, applications breakdown by state, and unassigned/AI failure diagnostics.
- `servicenow-app/src/fluent/portal/login-page.now.ts`: `im_login` (`im-login`, `public: true`) — Custom full-bleed public login page wired to `ServicePortal.loginPage` with layered teal corner arcs, password visibility toggle, and standard `/login.do` authentication.
- `servicenow-app/src/fluent/generated/keys.ts`: Updated and locked via `--frozenKeys`.
- `testing/member_2/01_test_portal_metadata_and_security.js` & `testing/member_2/README.md`.

---

## 3. Build & Controlled Deployment History

- **Final `now-sdk build` & `now-sdk build --frozenKeys`:** **PASS** (`2026-11-27`)
- **Final Deployed Candidate SHA:** `316957c5efc4210839d3cec4cdc6c3993e4f3fba`
- **Deployment Method:** `npx now-sdk install -a internmatch-pdi` (no `--reinstall`)
- **Final Rollback Context:** `80844d75833493103bd6c7b6feaad3a5`
- **External Recovery Bundles:** `C:\Users\Florence\Documents\InternMatch-AI-Backups\member2-pre-deploy-*.bundle` (verified OK; stored outside Git)
- **Earlier Checkpoint History on `feature/portal`:** `16381b4` (initial portal deploy, rollback `a3700b2d...`) → `d2b37e6` (remove attachment) → `c2e17e9` (initial UI overhaul) → `9c83a17` (Bento workspace) → `2a442f9` (profile dropdown) → `3313a3a` (white bg & navbar) → `a4237c3` (SPA active underline) → `e1156a6` (dashboard icons) → `0be345b` (academic hero headers, rollback `88b67879...`) → `40a8160` (custom login page) → `1e0a1f4` (full-bleed login) → `316957c` (layered teal corner arcs & password toggle).

---

## 4. Automated & Regression Verification (Final Build `316957c`)

| Check | Scope / Identity | Result | Execution Record (`sys_script_execution_history`) |
|---|---|---|---|
| `testing/member_2/01_test_portal_metadata_and_security.js` | `x_2320703_internma` | **26/26 PASS** (`internmatch` portal, 7 pages incl. `im_login`, 7 widgets incl. `im-login`, 6 `ws_access=false` tables, 5 retained users) | `a8b481f5833493103bd6c7b6feaad31b` |
| `testing/member_1/02_test_cross_scope_global.js` | `global` | **4/4 Script Includes blocked** (`package_private` isolation preserved) | `8ab441bd83f093103bd6c7b6feaad353` |
| `testing/member_1/03_test_invariants_scoped.js` | `x_2320703_internma` | **11/11 PASS** (Member 1 BRs, eligibility, unique constraints, state guards) | `dfb4c1f5833493103bd6c7b6feaad3ef` |

---

## 5. Mandatory Manual UI Verification (`P01`–`P08`)

Tested live on `https://dev488399.service-now.com/internmatch` by the human operator (`2026-11-27`):

| Test ID | Scenario | Identities | Result | Notes |
|---|---|---|---|---|
| **P01** | Portal loads | `im_student_a` | **PASS** | Portal loads cleanly with student navigation and zero errors |
| **P02** | Student profile form | `im_student_a` | **PASS** | Profile saves (`Ready for Review`) and persists after refresh |
| **P03** | Invalid portal input | `im_student_a` | **PASS** | Missing required fields blocked with readable validation; valid data preserved |
| **P04** | Resume upload surface | `im_student_a`, `im_student_b` | **PASS (Attachment)** / **BLOCKED (AI Extraction)** | PDF attaches to own profile, Remove works, isolated from `im_student_b`; AI extraction is Member 4 downstream dependency |
| **P05** | Placements & recommendations UI | `im_student_a` | **PASS** | Approved placements render, unapproved hidden, eligibility accurate, mock recommendations clearly badged |
| **P06** | Application UI | `im_student_a` | **PASS** | Application created once with `IMA` number and `Submitted` state; visible in Applications |
| **P07** | Role navigation | `im_student_a`, `im_adviser_1`, `im_admin` | **PASS** | Role-specific menus/pages work; restricted direct URLs denied |
| **P08** | Responsive & errors | `im_student_a`, `im_student_b` | **PASS** | Mobile viewport & empty/search states render cleanly |

---

## 6. Known Limitations & Downstream Dependencies

1. **Member 3 (Workflow & Security):** Automated transitions (`submitted` → `under_adviser_review`, `awaiting_information` → `under_adviser_review`), adviser Approve/Reject/Request Info/Confirm Placement UI Actions & Flows, scheduled reminders, notifications, and mandatory pre-release verified attachment protection remain owned by Member 3.
2. **Member 4 (AI Integration):** Live resume PDF extraction (`extraction_*` fields on `profile`) and AI recommendation generation (`x_2320703_internma_rec`) remain owned by Member 4; the Portal currently displays clearly labeled deterministic/mock previews.
