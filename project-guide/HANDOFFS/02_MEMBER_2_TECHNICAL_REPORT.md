# MEMBER 2 (PORTAL) — TECHNICAL REPORT

- **Member:** 2 (Service Portal)
- **Assigned Branch:** `feature/portal` (created from `main` at `c3d0f246f6481be2d33cde7551eec1735d69f8b3`)
- **Target PDI:** `https://dev488399.service-now.com` (auth alias: `internmatch-pdi`)
- **Application Scope:** `x_2320703_internma` (`sys_id: d9a1a8db960f45ce9069ceacb22ba990`)
- **ServiceNow SDK:** `@servicenow/sdk@4.14.3` (`@servicenow/glide@27.0.5`)
- **Current Stage:** Stage 2 — Local Implementation Complete (Ready for Stage 3 Controlled Deployment)
- **Readiness Status:** Local Implementation & `now-sdk build --frozenKeys` PASS (`internmatch-pdi` local auth pending user setup)
- **Approval Status:** Awaiting human authorization to commit deployment checkpoint, create recovery bundle, and deploy to `internmatch-pdi`

---

## 1. Preflight Verification Summary

- **Preceding Member Handoff:** `project-guide/HANDOFFS/01_MEMBER_1_HANDOFF.md` verified — **APPROVED FOR MEMBER 2 HANDOFF** (`2026-11-27`), merged into `main` via PR #1 (`c3d0f246f6481be2d33cde7551eec1735d69f8b3`).
- **Git Branch:** `feature/portal` created from fresh, fast-forwarded `main`.
- **Local Environment:**
  - Node.js `v22.13.1`, npm `11.5.2` (Note: PowerShell execution policy blocks `.ps1` shims; use `.cmd` shims or `node_modules/.bin/now-sdk.cmd`).
  - `npm ci` in `servicenow-app/` succeeded (`542` packages installed).
  - `now-sdk --version`: `4.14.3`.
  - `now-sdk build`: **PASS** (baseline Member 1 source).
  - `now-sdk build --frozenKeys`: **In verification / PASS**.
  - `now-sdk auth --list`: **No credentials found** — human operator must run `now-sdk auth --add https://dev488399.service-now.com --type basic --alias internmatch-pdi` and `now-sdk auth --use internmatch-pdi` before PDI queries or deployment.
- **Authoritative Spec Note:** Binary extraction of `project-guide/REFERENCE/InternMatch_AI_Capstone_Documentation(8).docx` was not performed directly in-tool; exact extracted phase specifications in `project-guide/MEMBER_2_PORTAL/PHASE_*_YOUR_TASK.md` and `project-guide/HANDOFFS/01_MEMBER_1_HANDOFF.md` were used as the authoritative baseline.

---

## 2. SDK `4.14.3` Capability Assessment (Member 2 Portal Scope)

Verified against `servicenow-app/node_modules/@servicenow/sdk-core/dist/service-portal/index.d.ts` and `00_GATE_0_READINESS_REPORT.md`:

| Artifact Category | Planned Fluent API | Classification | Notes / Constraints |
|---|---|---|---|
| **Service Portal & Theme** | `ServicePortal`, `SPTheme`, `SPHeaderFooter` | **SDK-supported** | Root portal (`urlSuffix: 'internmatch'`), branding, header/footer navigation |
| **Portal Pages & Layouts** | `SPPage`, `SPPageRouteMap` | **SDK-supported** | Role-aware landing/routing, student/adviser/admin pages |
| **Portal Widgets** | `SPWidget` | **SDK-supported** | Server scripts MUST use `GlideRecordSecure` and `InternMatch*` Script Includes (`ws_access=false`, no direct Table API) |
| **Portal Menus** | `SPMenu` | **SDK-supported** | Role-based header navigation items |
| **Role Visibility** | `SPPage.roles`, `SPWidget.roles`, `SPInstance.roles` | **SDK-supported** | Paired with server-side `Acl` / `GlideRecordSecure` enforcement (UI hiding alone is never sufficient) |
| **User Criteria** | `Record({ table: 'user_criteria', ... })` | **Partial** | `SPPage.d.ts` exposes `roles` directly; M2M `user_criteria` records via `Record()` or PDI-native if needed |
| **Automated Tests (ATF)** | `Test`, `TestSuite` | **SDK-supported** | Impersonated server-side / widget-server-logic / isolation tests under `testing/member_2/` |

---

## 3. Implementation Plan (Member 2 Scope Only)

All Portal components will live under `servicenow-app/src/fluent/portal/` (and `servicenow-app/src/server/portal/` if helper modules are used), preserving all Member 1 tables, ACLs, Business Rules, and Script Includes untouched.

1. **Portal Shell, Theme, Menu & Role-Based Routing (`Phase 1`, `P01`, `P07`):**
   - `ServicePortal` (`internmatch`), `SPTheme`, `SPHeaderFooter`, and `SPMenu` with role-filtered navigation links (`Student`, `Adviser`, `Admin`).
   - Role-based home/landing widget or `SPPageRouteMap` routing `x_2320703_internma.student`, `.adviser`, and `.admin` to their respective dashboards, preventing UI16 empty-stack redirects.
2. **Student Profile & Resume Upload Page (`Phase 1`, `P02`, `P03`, `P04`):**
   - Authenticated profile form (`program`, `year_level`, `skills`, `interests`, `preferred_industry`, `preferred_location`, `availability`, `consent_given`) with client-side validation + server-side `GlideRecordSecure` persistence.
   - Resume PDF upload control (`sys_attachment` linked to student's `x_2320703_internma_profile` record) with strict ownership/type validation; AI extraction status displayed as **read-only / pending Member 4 AI integration** (labeled clearly as downstream dependency, never claimed live).
3. **Placements Browse & Recommendations Page (`Phase 3`, `P05`):**
   - Approved & active placements list filtered via `InternMatchEligibilityService.getApprovedPlacementsForStudent(profileSysId)` and `checkEligibility(...)` showing eligibility status and missing requirements.
   - Recommendations view reading `x_2320703_internma_rec` (when present) or clearly labeled **Mock / Sample Recommendation Preview** until Member 4 connects live AI matching (no auto-submit or auto-approval).
4. **Student Apply, My Applications, Resubmission & Withdrawal (`Phase 4`, `Phase 5`, `Phase 7`, `Phase 8`, `P06`):**
   - Apply modal/action creating `x_2320703_internma_app` via `GlideRecordSecure` with duplicate/eligibility feedback.
   - My Applications view clearly distinguishing `Approved` vs. `Placement Confirmed` vs. `placement_outcome` (`None`, `Placement Confirmed`, `Not Placed`, `Completed`).
   - Resubmission UI for `awaiting_information` applications (updating `student_resubmission_notes` + unverified evidence attachments; Member 3 Flow dependency noted for automatic `awaiting_information` → `under_adviser_review` transition).
   - Withdrawal confirmation UI for withdrawable states (`submitted`, `under_adviser_review`, `awaiting_information`) with mandatory `withdrawal_reason`, blocking `approved` and terminal states.
5. **Adviser Review Interface (`Phase 4`, `Phase 5`, `Phase 8`, `P07`):**
   - Restricted to `x_2320703_internma.adviser` (and `.admin`), displaying only applications where `adviser == gs.getUserID()` (or all for `.admin`) via `GlideRecordSecure`.
   - Displays student qualifications, evidence attachments, and distinct approval vs. host-confirmation status (`host_accepted`, `institutional_verified`, `placement_outcome`). Downstream Member 3 UI Actions/Flows clearly noted.
6. **Admin Supervision Dashboard (`Phase 9`, `P07`, `P08`):**
   - Restricted to `x_2320703_internma.admin`, showing operational counts (student profiles, approved/active placements, applications by state, pending adviser approvals, confirmed placements, extraction/AI status summaries) via `GlideRecordSecure` / `GlideAggregate`.
   - Responsive Bootstrap layout & clear empty/error states across all pages (`P08`).

---

## 4. Automated Testing Plan (`testing/member_2/`)

1. **Static & Build Verification:** `now-sdk build` and `now-sdk build --frozenKeys` after key generation.
2. **Read-Only PDI Metadata Audits:** `now-sdk query` on `sp_portal`, `sp_page`, `sp_widget`, `sp_header_footer`, `sp_menu`, `sp_instance`.
3. **Impersonated Server-Side / Widget Logic & Isolation Tests (`testing/member_2/` + ATF):**
   - Profile create/update persistence & invalid input rejection (`im_student_a`).
   - Cross-student isolation (`im_student_a` vs. `im_student_b` on profiles, applications, and resume attachments).
   - Approved/active placement filtering (`IM-PLC-UNAPPROVED-1` hidden from students).
   - Assigned vs. unassigned adviser isolation (`im_adviser_1` vs. `im_adviser_2`).
   - Admin dashboard access allowed for `im_admin`, denied for `im_student_a` and `im_adviser_1`.
   - Member 1 regression suite rerun (`testing/member_1/` + ATF `01`–`08`).
4. **Mandatory Manual UI Verification (`P01`–`P08`):**
   - Guided one scenario at a time in the live browser on `dev488399.service-now.com` after Stage 3 deployment.

---

## 5. Build, Deployment & Test Records

- **Baseline `now-sdk build`:** PASS (`2026-11-27`)
- **Stage 2 `now-sdk build` (with Portal artifacts):** PASS (`2026-11-27`)
- **Stage 2 `now-sdk build --frozenKeys`:** PASS (`2026-11-27`)
- **Implemented Source Artifacts (All SDK-Supported):**
  - `servicenow-app/src/fluent/portal/portal-shell.now.ts` (`im_portal_header`, `im_portal_footer`, `im_portal_theme`, `im_portal` at `/internmatch`)
  - `servicenow-app/src/fluent/portal/home-widget.now.ts` (`im_page_home` / `im_home`, `im_widget_role_home`)
  - `servicenow-app/src/fluent/portal/student-profile.now.ts` (`im_page_profile` / `im_profile`, `im_widget_student_profile`)
  - `servicenow-app/src/fluent/portal/placements-browse.now.ts` (`im_page_placements` / `im_placements`, `im_widget_placements_browse`)
  - `servicenow-app/src/fluent/portal/student-applications.now.ts` (`im_page_applications` / `im_applications`, `im_widget_student_applications`)
  - `servicenow-app/src/fluent/portal/adviser-review.now.ts` (`im_page_adviser` / `im_adviser`, `im_widget_adviser_review`)
  - `servicenow-app/src/fluent/portal/admin-dashboard.now.ts` (`im_page_admin` / `im_admin`, `im_widget_admin_dashboard`)
  - `servicenow-app/src/fluent/generated/keys.ts` (updated with new portal metadata keys)
  - `testing/member_2/01_test_portal_metadata_and_security.js` & `testing/member_2/README.md`
- **Deployments:** None yet (Stage 3 pending)
- **Defects:** None yet

---

## 6. Recommended Next Action

1. Human operator configures `internmatch-pdi` credentials locally (`.\node_modules\.bin\now-sdk.cmd auth --add https://dev488399.service-now.com --type basic --alias internmatch-pdi` and `auth --use internmatch-pdi`).
2. Human operator authorizes **Stage 3 (Controlled Deployment)**: create local recovery `.bundle` outside Git, commit the deployment checkpoint on `feature/portal`, and run `now-sdk install -a internmatch-pdi` (no `--reinstall`).
