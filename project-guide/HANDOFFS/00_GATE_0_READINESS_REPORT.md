# InternMatch AI — Revised Gate 0 Readiness Report (Member 1: Backend & Integration Lead)

> **Gate status:** Conditionally approved for **local Member 1 backend development only** (`2026-11-26`) — see `00_GATE_0.md` and Section 10 for closure status and deployment restrictions.  
> **Scope:** Gate 0 inspection, planning, and local closure only — no backend implementation, `servicenow-app/` code edits, dependency changes, test user creation, PDI changes, or GitHub pushes performed.

---

## 1. Verified Baseline Environment

| Item | Verified Value | Evidence |
|---|---|---|
| Active Git branch | `feature/backend` (at `55ed8e310d0a345469e87eb3969f0f17e5b16b9a`, matching `main`) | `git branch -a`, `git rev-parse HEAD` |
| Remote repository | `origin` → `https://github.com/EmmanJay/InternMatch-AI.git` (private; GitHub auth & push temporarily deferred) | `git remote -v` |
| Application name & scope | `InternMatch AI` / `x_2320703_internma` (`d9a1a8db960f45ce9069ceacb22ba990`), v`0.0.1` | `servicenow-app/now.config.json`, `servicenow-app/dist/app/scope/sys_app_d9a1a8db960f45ce9069ceacb22ba990.xml` |
| ServiceNow SDK CLI | `@servicenow/sdk` `4.14.3` (`@servicenow/glide` `27.0.5`) | `servicenow-app/package.json`, `npx now-sdk --version` |
| Existing SDK source | Empty base template (`servicenow-app/src/fluent/generated/keys.ts` only: `bom_json`, `package_json`) | `servicenow-app/src/` |
| Local PDI auth alias | `*[internmatch-pdi]` (`https://dev488399.service-now.com`, `basic`, `admin`, default) | `npx now-sdk auth --list` |
| Runtime | Node.js `26.13.1`, npm `11.20.0` (`@servicenow/sdk` `engines.node`: `>=20.18.0`) | `servicenow-app/node_modules/@servicenow/sdk/package.json` |

---

## 2. Locked Shared Interface Contract (Members 1–4)

### 2.1 Physical Tables (`x_2320703_internma`, all ≤ 30 chars)

| Logical Name (DOCX) | Physical Table Name | Length | Auto-Number | `allowWebServiceAccess` |
|---|---|---|---|---|
| Student Profile | `x_2320703_internma_profile` | 26 | — | `false` (default) |
| Internship Placement | `x_2320703_internma_placement` | 28 | — | `false` (default) |
| Requirement | `x_2320703_internma_req` | 22 | — | `false` (default) |
| Recommendation | `x_2320703_internma_rec` | 22 | — | `false` (default) |
| Placement Application | `x_2320703_internma_app` | 22 | `IMA` (`1000`, 5 digits) | `false` (default) |
| Application Evidence | `x_2320703_internma_evidence` | 27 | — | `false` (default) |

- **Default web service access:** Disabled (`allowWebServiceAccess: false`) on all six tables unless a documented integration explicitly requires Table API access and passes ACL review.

### 2.2 Scoped Roles (Mapping from DOCX)

| DOCX Logical Role | Physical SDK Role Name | Scope Responsibility |
|---|---|---|
| `internmatch_student` | `x_2320703_internma.student` | Own profile, view approved placements, own recommendations, apply/resubmit/withdraw own applications |
| `internmatch_adviser` | `x_2320703_internma.adviser` | Review explicitly assigned applications, request information, approve/reject, record permitted outcomes |
| `internmatch_admin` | `x_2320703_internma.admin` | Manage placements/requirements, **explicitly assign advisers**, verify institutional confirmation, admin supervision |

### 2.3 Explicit Adviser Assignment & Separate State vs. Outcome Model
- **Adviser assignment (Phase 4):** `adviser` (`ReferenceColumn` → `sys_user`) on `x_2320703_internma_app` is **explicitly assigned by `x_2320703_internma.admin`**. No automatic adviser assignment algorithm is invented.
- **Application `state` (core approval lifecycle):** `Draft`, `Submitted`, `Under Adviser Review`, `Awaiting Information`, `Approved`, `Rejected`, `Placement Confirmed`, `Withdrawn`.
- **Placement `placement_outcome` (separate field):** `None` (default), `Placement Confirmed`, `Not Placed`, `Completed`. `Not Placed` and `Completed` are **never** stored as values of `state`.

### 2.4 Role-Authorized State Transitions & Distinct Operations
State-transition validation enforces **both structural validity (`from → to`) and actor authorization** in `Before Insert/Update` Business Rules + `InternMatchStateGuard`:

| Transition | Authorized Actor(s) | Required Conditions |
|---|---|---|
| `Draft → Submitted` | Owning student (`profile.user == currentUser`) | Placement active/approved/open, deadline valid, mandatory eligibility passes, no duplicate active application |
| `Submitted → Under Adviser Review` | `x_2320703_internma.admin` (or authorized workflow context after `adviser` is explicitly assigned) | `adviser` must be populated |
| `Under Adviser Review → Awaiting Information` *(Request Info)* | Assigned `adviser` (`current.adviser == currentUser`) | Non-empty `adviser_request_notes` / missing-info reason; kept distinct from student resubmission |
| `Awaiting Information → Under Adviser Review` *(Student Resubmit)* | Owning student (`current.student.user == currentUser`) only | Non-empty `student_resubmission_notes` or updated evidence; sets `resubmitted_at`; preserves prior adviser request |
| `Under Adviser Review → Approved` / `Rejected` | Assigned `adviser` (`current.adviser == currentUser`) | `Rejected` requires non-empty `reason`; records `decision_at` |
| `Approved → Placement Confirmed` | `x_2320703_internma.admin` or authorized staff/adviser per Phase 5 | Requires `host_accepted == true`, `host_acceptance_ref`, `institutional_verified == true`, all mandatory `Application Evidence` `verified == true`, and available placement capacity; records `confirmed_by`, `confirmed_at` |
| `{Submitted, Under Adviser Review, Awaiting Information} → Withdrawn` | Owning student (`current.student.user == currentUser`) only (student-initiated withdrawal per DOCX Phase 8 Step 19; no unrequested admin override) | Requires `withdrawal_reason`; **rejected** from `Approved`, `Placement Confirmed`, `Rejected`, `Withdrawn`, and finalized outcomes |
| `placement_outcome` (`Not Placed`, `Completed`) | `x_2320703_internma.admin` or assigned `adviser` | Blocked for students; records `outcome_at` |

### 2.5 Field-Level ACLs & Privileged Field Protection
Verified in `sdk-core/dist/app/Acl.d.ts` (`Acl({ type: 'record', table, field, operation, ... })`): field-level `write` ACLs + Business Rule immutability checks will prevent students from manipulating privileged fields via UI, lists, or scripts:
- **`profile`:** Students may write only self-editable profile/consent fields on their own record; `user`, `profile_status`, `extraction_status`, `extraction_error`, `extracted_data_json`, `last_extracted_at`, `consent_timestamp`, and `verified_by_student` (updated only through explicit verification flow) are protected by field ACLs / server logic.
- **`placement` & `req`:** Read-only for students (`approval_status = Approved` & `active = true`); write restricted to `x_2320703_internma.admin`.
- **`rec`:** Read-only for owning student (`student.user == currentUser`); `score`, `eligible`, `reasoning`, `matching_skills`, `missing_requirements`, `generated_at`, `status` write-restricted to server/admin.
- **`app`:** Students cannot write `number`, `student`, `adviser`, `state` (outside permitted transitions), `placement_outcome`, `decision_at`, `submitted_at`, `resubmitted_at`, `host_accepted`, `host_acceptance_ref`, `institutional_verified`, `confirmed_by`, `confirmed_at`, `outcome_at`, `last_reminder_at`, `reminder_count`, or `active_pair_key`.
- **`evidence`:** Students may attach/submit evidence on their own `app` when permitted; `verified`, `reviewer`, and `verified_at` are writable only by assigned `adviser` / `admin`.

### 2.6 Concurrency & Database Constraints (Verified Against SDK 4.14.3 & Glide 27.0.5)

| Risk | Verified SDK / Platform Capability | Planned Control |
|---|---|---|
| **Duplicate Student Profile (`user`)** | `Column.unique: true` (`Column.d.ts`) and `Table.index: [{ unique: true, element: 'user' }]` (`Table.d.ts`) emit `sys_index` (`unique_index: true`) in `table-plugin.js`. | DB-level **unique index on `profile.user`** + Before Insert/Update BR for readable validation error. |
| **Duplicate Active Application (`student`, `placement`)** | ServiceNow `sys_index` via `Table.index` does not provide filtered/partial unique indexes. | System-managed nullable **`active_pair_key`** (`unique: true`, max 80 chars), populated as `<student_id>:<placement_id>` **only while active** (`Draft`, `Submitted`, `Under Adviser Review`, `Awaiting Information`, `Approved`, `Placement Confirmed`) and cleared to `NULL` consistently across **all** terminal states and finalized outcomes (`Withdrawn`, `Rejected`, `Not Placed`, `Completed`). *(Verify multi-`NULL` uniqueness behavior on PDI MariaDB during Member 1 `B07` testing, paired with Before Insert/Update BR check.)* |
| **Placement Capacity Race (`capacity`)** | `@servicenow/glide@27.0.5` exposes `GlideNativeRecordMutex` (requires a target mutex record); scoped `GlideMutex` is not typed in `@servicenow/glide`. ServiceNow BRs do not issue `SELECT ... FOR UPDATE` automatically. | Enforce capacity check in Before Insert/Update BR on `app` (submission and `Placement Confirmed`). **Do not claim atomic capacity enforcement** until a supported locking/serialization implementation is verified and tested on the PDI. |

### 2.7 Documented Schema Extensions (Preserving Original Capstone Scope)
All original DOCX Section 5.1 tables and core fields are preserved without introducing unrequested functional features. Minimal extensions directly required by the DOCX phase rules are:

| Table | Proposed Extension Field(s) | Purpose & Authoritative Phase Link |
|---|---|---|
| `profile` | `profile_status`, `preferred_industry`, `preferred_location` | Phase 1 Steps 2–3 (`Ready for Review`, preferences) |
| `profile` | `consent_given`, `consent_timestamp`, `extraction_error`, `extracted_data_json`, `last_extracted_at`, `verified_by_student` | Phase 2 Steps 4–6 (consent audit, failure logging, student review before matching) |
| `placement` | `description`, `min_year_level`, `location`, `active` | Phase 3 Step 7 (deterministic eligibility filtering) |
| `req` | `requirement_type`, `min_value` | Phase 3 Step 7 & Phase 4 Step 10 (deterministic mandatory rule checks) |
| `rec` | `eligible`, `status` | Phase 3 Steps 7–8 (ineligible flagging, failed AI run audit) |
| `app` | `number`, `placement_outcome`, `outcome_at`, `adviser_request_notes`, `student_resubmission_notes`, `resubmitted_at`, `withdrawal_reason`, `host_accepted`, `host_acceptance_ref`, `institutional_verified`, `confirmed_by`, `confirmed_at`, `last_reminder_at`, `reminder_count`, `active_pair_key` | Phase 4 (`number`), Phase 5 (`host_accepted`, `institutional_verified`, `confirmed_by/at`), Phase 6 (reminder deduplication), Phase 7 (separate resubmission notes/timestamp), Phase 8 (withdrawal reason, separate `placement_outcome`), DB uniqueness lock (`active_pair_key`) |
| `evidence` | `verified_at`, `notes` | Phase 4–5 (evidence audit trail) |

---

## 3. SDK Capability Matrix (`@servicenow/sdk@4.14.3`)

Classifications are verified directly against installed `@servicenow/sdk-core/dist/` `.d.ts` files, `@servicenow/sdk-build-plugins/dist/`, and `npx now-sdk explain`.

| Artifact | Supported Implementation Method | Classification | Supporting Evidence (SDK 4.14.3) | Fallback / Exception Method |
|---|---|---|---|---|
| **Scoped App Metadata** | `now.config.json` + `src/fluent/generated/keys.ts` | **SDK-supported** | `servicenow-app/now.config.json`, `dist/app/scope/sys_app_d9a1a8db960f45ce9069ceacb22ba990.xml` | N/A (already initialized) |
| **6 Custom Tables, Columns, Unique Indexes, Auto-Number, Choices** | Fluent `Table(...)`, typed columns, `unique`, `index`, `autoNumber`, `ChoiceSet` | **SDK-supported** | `sdk-core/dist/db/Table.d.ts`, `Column.d.ts`, `table-plugin.js`, `now-sdk explain table-guide` | Native dictionary edit only if emergency hotfix; sync back via `now-sdk transform` |
| **Forms, Lists & Views** | Fluent `Form(...)`, `List(...)` (`table-guide` requires a default `Form` view for new tables) | **SDK-supported** | `sdk-core/dist/ui/index.d.ts`, `now-sdk explain form-layout-guide` | PDI Form Designer + named exception Update Set |
| **Application Menus & Modules** | Fluent `ApplicationMenu(...)` | **SDK-supported** | `sdk-core/dist/app/index.d.ts`, `now-sdk explain applicationmenu-api` | PDI System Definition > Application Menus |
| **Scoped Roles** | Fluent `Role(...)` (`<scope>.<name>`) | **SDK-supported** | `sdk-core/dist/app/Role.d.ts` | PDI `sys_user_role` |
| **Table & Field-Level ACLs** | Fluent `Acl(...)` (`type: 'record'`, `field`, `read`/`create`/`write`/`delete`, `script`, `condition`, `roles`) | **SDK-supported** | `sdk-core/dist/app/Acl.d.ts` | PDI `sys_security_acl` (exception Update Set if uncaptured) |
| **Business Rules & Data Policies** | Fluent `BusinessRule(...)` & `DataPolicy(...)` | **SDK-supported** | `sdk-core/dist/app/BusinessRule.d.ts`, `sdk-core/dist/ui/index.d.ts` | PDI `sys_script` / `sys_data_policy2` |
| **Script Includes & Server Modules** | Fluent `ScriptInclude(...)` + `src/server/` ES modules / `Now.include()` | **SDK-supported** | `sdk-core/dist/sys/ScriptInclude.d.ts`, `now-sdk explain script-include-guide` | PDI `sys_script_include` |
| **Client Scripts & UI Policies** | Fluent `ClientScript(...)`, `UiPolicy(...)` | **SDK-supported** | `sdk-core/dist/clientscript/index.d.ts`, `sdk-core/dist/ui/index.d.ts` | PDI `sys_script_client` / `sys_ui_policy` |
| **UI Actions** | Fluent `UiAction(...)` | **SDK-supported** | `sdk-core/dist/ui/UiAction.d.ts` | PDI `sys_ui_action` |
| **Service Portal (Portal, Pages, Widgets, Menus, Themes)** | Fluent `ServicePortal`, `SPPage`, `SPWidget`, `SPMenu`, `SPTheme`, `SPHeaderFooter`, `SPAngularProvider`, `SPWidgetDependency`, `SPPageRouteMap` | **SDK-supported** | `sdk-core/dist/service-portal/index.d.ts`, `ServicePortal.d.ts`, `SPPage.d.ts`, `SPWidget.d.ts` | PDI Service Portal Designer + exception Update Set |
| **User Criteria & Portal Visibility** | `Record({ table: 'user_criteria', ... })`; `SPPage.roles`, `SPInstance.roles`, `SPWidget.roles` | **Partial (`user_criteria` records & `SP*` `roles` SDK-supported; portal M2M via `Record` or PDI-native)** | `now-sdk explain user-criteria-guide`, `SPPage.d.ts` (exposes `roles`, no `userCriteria` property) | Use `roles` on `SPPage`/`SPInstance`/`SPWidget` + server-side `Acl`s; if `sp_page`/`sp_widget` `user_criteria` M2M is needed, manage via `Record()` or PDI-native + exception Update Set |
| **Outbound REST Definitions & Aliases** | Fluent `RestMessage(...)`, `Alias(...)`, `AliasTemplate(...)`, `RetryPolicy(...)`, `Property(...)` | **SDK-supported (metadata only)** | `sdk-core/dist/rest/RestMessage.d.ts`, `sdk-core/dist/alias/Alias.d.ts` | PDI Outbound REST Message (`sys_rest_message`) if instance-bound |
| **API Keys, Credentials & HTTP Connections** | Secret values (`basic_auth_credentials`, `oauth_entity`, `http_connection`, `password2` values) | **PDI-native (Required)** | `00_START_HERE.md` (no secrets in Git); `RestMessage.d.ts` accepts pre-existing profile `sys_id`s | Configure credentials/connections directly on PDI by admin; record alias names & `sys_id`s privately (never commit secrets) |
| **Flow Designer Flows, Subflows & Custom Script Actions** | Fluent `Flow(...)`, `Subflow(...)`, `Action(...)` with `wfa.trigger(...)`, `action.core.*`, `actionStep.script`, `askForApproval`, `sendNotification`, `sendEmail`, `fireEvent` | **SDK-supported** | `sdk-core/dist/flow/index.d.ts`, `external/flow/built-ins/action-steps/index.d.ts`, `external/flow/built-ins/` | PDI Flow Designer + named exception Update Set |
| **IntegrationHub Outbound REST Flow Step** | `actionStep.rest` / IntegrationHub spoke step | **Not supported in SDK 4.14.3 / Unverified PDI license** | Absent from `action-steps/index.d.ts` and `built-ins/actions/core/` | **SDK-supported fallback:** `RestMessage` + `sn_ws.RESTMessageV2` inside a `ScriptInclude` or custom `Action` using `actionStep.script` |
| **Event Registry (`sysevent_register`)** | `Record({ table: 'sysevent_register', ... })` | **SDK-supported (via `Record` API)** | `now-sdk explain registering-events-guide` (hard 40-char `event_name` limit) | PDI System Policy > Events > Registry |
| **Outbound Email Notifications** | Fluent `EmailNotification(...)` + `Flow` `action.core.sendNotification` / `sendEmail` | **SDK-supported (definition); PDI-limited (delivery)** | `sdk-core/dist/notification/EmailNotification.d.ts` | Verify outbound `sys_email` records/logs on PDI; do not claim external SMTP delivery |
| **Inbound Email Actions / Triggers** | Fluent `InboundEmailAction(...)` or `trigger.application.inboundEmail` | **SDK-supported (metadata); PDI-native / Unverified (runtime)** | `sdk-core/dist/notification/InboundEmailAction.d.ts`, `triggers/inbound-email-trigger.now.d.ts` | Conditional on PDI email reader support; primary supported path is authenticated Portal resubmission & UI Actions |
| **Scheduled Jobs / Scheduled Flows** | Fluent `ScheduledScript(...)` (`sysauto_script`) & `Flow` `trigger.scheduled.*` (`daily`, `weekly`, `monthly`, `repeat`, `runOnce`) | **SDK-supported** | `sdk-core/dist/sys/ScheduledScript.d.ts`, `built-ins/triggers/` | PDI System Definition > Scheduled Jobs |
| **Dashboards & Reports** | Fluent `Dashboard(...)` (`par_dashboard`) & `SPWidget(...)` (Portal admin dashboard) | **SDK-supported (`par_dashboard`, Portal widgets); PDI-native (classic `sys_report`)** | `sdk-core/dist/dashboard/Dashboard.d.ts`, `now-sdk explain dashboard-guide`; no `Report` API in `sdk-core` | Use `Dashboard` (`par_dashboard`) + custom `SPWidget` counts/charts; if classic `sys_report` is created on PDI, track via exception Update Set |
| **Automated Tests (ATF)** | Fluent `Test(...)`, `TestSuite(...)` | **SDK-supported** | `sdk-core/dist/app/Test.d.ts`, `TestSuite.d.ts`, `now-sdk explain atf-guide` | Manual PDI verification per `SHARED/12_TEST_CASES.md` |
| **Test Users & Role Assignments** | `sys_user` / `sys_user_has_role` records | **PDI-native (recommended for synthetic test identities)** | `01_GITHUB_AND_PDI_SETUP.md` (lead-authorized test users; no credentials in Git) | Create on PDI after Member 1 deploys roles; export XML backup locally without passwords |
| **Update Sets (Exception Tracking)** | `now-sdk install` is **not** captured in Update Sets | **PDI-native (exception-only)** | `00_START_HERE.md`, `now-sdk install --help` | Capture only PDI-native exceptions in a named Update Set (`IM_Exceptions_<member>`) and export XML |

---

## 4. Test Identities, Roles, and Synthetic Test Fixture Plan

> **Gate 0 rule:** Do **not** create test identities without lead authorization, and never store passwords/secrets in Git. Role assignments (`x_2320703_internma.*`) occur during Member 1 testing once scoped roles are deployed.

### 4.1 Test Identities & Role Matrix

| Alias | Purpose | Assigned Role(s) | Must Be Denied |
|---|---|---|---|
| `im_student_a` (Student A) | Primary student workflow, profile, extraction, matching, apply, resubmit, withdraw | `x_2320703_internma.student` | Student B records, privileged fields, adviser approve/reject, confirm placement, admin dashboard |
| `im_student_b` (Student B) | Cross-student isolation & negative security tests (`T02`, `T23`, `B05`) | `x_2320703_internma.student` | Student A profile & applications (list and direct `sys_id` URL) |
| `im_adviser_1` (Assigned Adviser) | Assigned adviser review, request info, approve, reject, outcome (`T11`, `T13`, `T15`) | `x_2320703_internma.adviser` | Modifying Student A profile ownership fields; unpermitted admin config |
| `im_adviser_2` (Unassigned Adviser) | Negative adviser authorization test (`T14`, `W07`) | `x_2320703_internma.adviser` | Approving/rejecting/confirming applications not assigned to them |
| `im_admin` (InternMatch Admin) | Placement catalog CRUD, **explicit adviser assignment**, confirmation verification, admin dashboard (`T24`, `A03`) | `x_2320703_internma.admin` | Not used as proof of student/adviser ACL enforcement |
| `admin` (`internmatch-pdi`) | **Development & deployment operator only** | Platform `admin` | Never used to claim ACL pass |

### 4.2 Synthetic Test Fixture Plan (100% Sanitized — No Real PII/Resumes)

1. **Student Profiles (`x_2320703_internma_profile`):**
   - `IM-PROF-TEST-A`: BS Computer Science, Year 3, skills `["ServiceNow", "JavaScript", "SQL"]`, interests `["Backend Engineering"]`, availability `Full-time May-Aug`, consent `true` (linked to `im_student_a`).
   - `IM-PROF-TEST-B`: BS Information Technology, Year 2, skills `["UI Design"]`, linked to `im_student_b` (isolation target).
   - Negative fixture: Incomplete submission missing mandatory `program` / `availability` (`B04` / `T03`).
2. **Resume Attachments (Phase 2/3 prep):**
   - `synthetic_resume_student_a.pdf`: 1-page synthetic PDF with fictional project/skill keywords only (no real phone/address/ID).
   - `invalid_resume.txt` (or zero-byte `.pdf`): Triggers safe failure & retry path (`T05` / `A02`).
3. **Approved & Unapproved Placements + Requirements:**
   - `IM-PLC-ELIGIBLE-1`: Approved & Active, future deadline, capacity 2, BS CS Year >=3, mandatory requirement `Minimum Year 3 Standing`.
   - `IM-PLC-INELIGIBLE-1`: Approved & Active, mandatory requirement `Year 4 Standing` (unmet by Student A for `T07`/`A05`).
   - `IM-PLC-UNAPPROVED-1`: `approval_status = Draft/Pending` — must never appear to students (`TC-03`).
4. **Applications & Evidence:**
   - Duplicate check pair: Active application for `(Student A, IM-PLC-ELIGIBLE-1)` → second active application blocked (`B07`/`T10`).
   - Transition & Withdrawal fixtures: Separate synthetic applications parked in `Draft`, `Submitted`, `Under Adviser Review`, `Awaiting Information`, and `Approved` to test role-authorized transitions (`B06`, `T16`–`T23`).

---

## 5. Local Source Code, Borrowed-Laptop Backup & Verified Recovery Strategy

### 5.1 Verified SDK CLI Commands (`npx now-sdk <cmd> --help`, Read-Only Check)

| Command | Verified Syntax | Purpose & Constraints |
|---|---|---|
| `download` | `now-sdk download <directory> [--source <path>] [--incremental] [--timeout <sec>] [--connect-timeout <sec>]` | Downloads application metadata from instance into `<directory>`. **Note:** Does **not** accept `-a/--auth`; uses the active default alias (`now-sdk auth --use internmatch-pdi`). |
| `query` | `now-sdk query <table> -q <query> [-f <fields>] [--limit <n>] [--offset <n>] [-a <alias>] [-o json\|raw] [-s <path>]` | Read-only Table API inspection for drift checks and pre-deploy verification. |
| `transform` | `now-sdk transform [--table <tables>] [--force] [--from <local_path>] [--directory <path>] [-a <alias>] [-f]` | Converts instance or local XML records into Fluent source; never run blindly over unreviewed PDI edits. |
| `install` | `now-sdk install [--source <path>] [-a <alias>] [-b\|--open-browser] [-i\|--info] [--async] [--demoData] [--skip-flow-activation]` | Installs/updates app. **Never** use `-r/--reinstall` by default (deletes instance-only metadata). |
| `exec` | `now-sdk exec [script] [-f <file>] [--scope <scope>] [--reason <text>] [--record-for-rollback] [-a <alias>]` | Executes server diagnostic/remediation script with rollback context enabled (`--record-for-rollback` defaults `true`). |
| `cicd rollback` | `now-sdk cicd rollback --app-version <ver> [--app-sys-id <id> \| --scope <scope>] [-a <alias>]` | **Only** applies to Application Repository (`sn_cicd`) installs — **not** available for direct `now-sdk install` PDI deployments. |

### 5.2 Borrowed-Laptop Backup & Local Git Strategy
- **External-only storage:** Keep all source bundles, PDI downloads/XML exports, and raw verification screenshots **outside** `InternMatch-AI/` (e.g., `C:\Users\User\Documents\InternMatch-AI-Backups\` and `C:\Users\User\Documents\InternMatch-AI-Evidence\`).
- **Mandatory off-device backup (borrowed laptop):** Before the first backend PDI deployment, copy the local Git bundle (`git bundle create ... --all`), pre-deploy `now-sdk download` / PDI XML exports, and any private evidence to a **separate secure external location** (private team cloud drive or encrypted external storage), excluding credentials, `node_modules/`, `dist/`, and `target/`.
- **GitHub deferral & sequencing:** Keep GitHub authentication and pushing deferred. Only **after explicit human Gate 0 approval**, record Gate 0 approval locally on `main` and synchronize `feature/backend` with `main`.
- **Controlled deployment & recovery:** Only the authorized operator deploys a reviewed local commit via `now-sdk build` + `now-sdk install --auth internmatch-pdi --open-browser`. Never assume `now-sdk install` is captured in Update Sets, and never use `--reinstall` as rollback. On failure: stop → record install output & PDI errors → inventory drift via `now-sdk query` → obtain lead approval for targeted remediation (fix forward in Fluent source, clean up orphaned PDI metadata, or restore exported XML backups).

---

## 6. Corrected Dependency Audit Disposition

Inspected `npm audit` and `npm audit --omit=dev` in `servicenow-app/` without modifying any dependency versions:

| Check | Result |
|---|---|
| `npm audit --omit=dev` (production) | **0 vulnerabilities** (`package.json` has zero production `dependencies`) |
| `npm audit` (all `devDependencies`) | **21 vulnerabilities**: **1 low, 11 moderate, 9 high, 0 critical** |
| Affected packages | All 21 are transitive build/CLI `devDependencies` under `@servicenow/sdk@4.14.3` (`undici`, `zod`, `joi`, `fast-xml-parser`, `minimatch`, `glob`, `@fastify/static`, `@ts-morph/common`, `ts-morph`, `node-gyp`, `make-fetch-happen`, `cacache`, `libxmljs2`, `@cyclonedx/cyclonedx-library`, and `@servicenow/*` wrappers) |
| Suggested `npm audit fix --force` | Proposes downgrading `@servicenow/sdk` from `4.14.3` → `4.12.2` |

### Risk Assessment & Disposition
- Having zero npm production dependencies **does not** establish zero runtime or development security exposure.
- The suggested `npm audit fix --force` target (`4.12.2`) is a **minor-version downgrade** within `4.x` (not a major-version downgrade), though npm reports it as a potentially breaking remediation (`isSemVerMajor: true`) that breaks parity with the documented `4.14.3` baseline and global `now-sdk@4.14.3` CLI.
- **Disposition:** **Retain `@servicenow/sdk@4.14.3`** and defer remediation with documented development restrictions:
  1. Run `now-sdk` CLI commands only on trusted, reviewed local repository files.
  2. Do not expose `now-sdk` local dev/preview tooling to untrusted external inputs or networks.
  3. Re-evaluate non-breaking `@servicenow/sdk` patch updates before final release (`RELEASE_CHECKLIST.md`), and switch to Node 20/22 LTS (`>=20.18.0`) if Node `26.13.1` causes any CLI/rollup error.

---

## 7. Proposed Private Location for PDI Verification Screenshots & Evidence

- **Rule:** Raw screenshots must **never** be committed to GitHub or placed inside `servicenow-app/`.
- **Local private folder (outside repository root):**
  `C:\Users\User\Documents\InternMatch-AI-Evidence\`
  - `gate_0/`
  - `member_1_backend/` (`B01_scope_and_tables.png` … `B07_duplicate_application_guard.png`)
  - `member_2_portal/`
  - `member_3_ai/`
  - `member_4_workflow/`
  - `final_e2e/` (`E01_profile.png` … `E13_release.png`, `T##_*.png`)
- **Off-device shared team location (required for borrowed laptop):** Mirror this folder to a private team-only cloud drive (or encrypted external storage) accessible only to the 4 members and authorized evaluators, redact any personal/instance secrets before saving, and commit **only** sanitized test logs, record IDs, and filenames into `project-guide/HANDOFFS/`.

---

## 8. Member 1 Implementation Plan (Ordered by Dependencies)

Scope strictly limited to **Member 1 (Backend)**: tables, relationships, validations, data ownership, table/field-level ACLs, and backend schema/query/guard support across Phases 1–9. No Member 2, 3, or 4 artifacts will be modified.

1. **Step 0 — Gate 0 Closure & Local Branch Reconciliation (Executed)**
   - Recorded conditional Gate 0 approval locally in `project-guide/HANDOFFS/00_GATE_0.md` and `project-guide/HANDOFFS/00_GATE_0_READINESS_REPORT.md` on `main` (GitHub push deferred), and synchronized `feature/backend` with `main` via fast-forward.
2. **Step 1 — Scoped Roles & Interface Contract (`src/fluent/roles/`)**
   - Define `Role` records (`x_2320703_internma.student`, `x_2320703_internma.adviser`, `x_2320703_internma.admin`) and lock physical table/column/state/outcome constants.
3. **Step 2 — Data Model: 6 Tables, Constraints, Default Forms & Admin Menu (`src/fluent/tables/`, `src/fluent/ui/`)**
   - Define the 6 tables (`allowWebServiceAccess: false` default, `audit: true` where audited, `unique` DB index on `profile.user` and `app.active_pair_key`, `autoNumber` `IMA` on `app`), default `Form` views (`table-guide` requirement), and `ApplicationMenu` modules.
4. **Step 3 — Server-Side Validation, State Guard, Eligibility & Concurrency Controls (`src/server/`, `src/fluent/business-rules/`, `src/fluent/script-includes/`)**
   - **Phase 1 BR (`profile` Before Insert/Update):** Required fields, 1-profile-per-`sys_user` check, student ownership check, `Ready for Review` status handling.
   - **Phase 3 `InternMatchEligibilityService` (`ScriptInclude`):** Deterministic filter (`approval_status = Approved`, `active = true`, deadline, capacity, program/year, mandatory `Requirement` rules).
   - **Phase 4/5/7/8 `InternMatchStateGuard` + BRs (`app` Before Insert/Update):** Active/approved/deadline/eligibility insert guard; `active_pair_key` active-duplicate lock (cleared on `Withdrawn`, `Rejected`, `Not Placed`, `Completed`); role-authorized state transition matrix keeping **Request Information** (assigned adviser) distinct from **Student Resubmission** (student owner); Phase 5 confirmation guard (`host_accepted`, `host_acceptance_ref`, `institutional_verified`, verified mandatory `evidence`, capacity check — without claiming atomic capacity enforcement until verified and tested); Phase 8 student-initiated withdrawal restriction (`Submitted`/`Under Adviser Review`/`Awaiting Information` only) and separate `placement_outcome` guard (`Not Placed`/`Completed`).
   - **Phase 6 helper:** Safe pending-state query/filter helper and reminder audit field support for Member 4.
5. **Step 4 — Table & Field-Level Access Controls (`src/fluent/acls/`)**
   - Implement table-level and field-level `Acl`s protecting ownership, `adviser` assignment, `state`/`approval_status`, `placement_outcome`, `evidence.verified`/`reviewer`, `rec` scores/explanations, `profile` extraction fields, and all system-managed timestamps/audit columns. Document handoff for Member 4's Phase 4/9 full ACL audit.
6. **Step 5 — Build, Off-Device Backup, Controlled Deploy & Verification**
   - Run `npm run build` (`now-sdk build`), verify generated XMLs and `keys.ts`, create local + separate off-device backup before first deployment, obtain explicit human/lead deployment authorization, run `now-sdk install --auth internmatch-pdi --open-browser`, execute human PDI verification `B01`–`B07` using synthetic test identities, save screenshots externally, and complete `project-guide/MEMBER_1_BACKEND/03_HANDOFF_CHECKLIST.md` for Member 2.

---

## 9. Inconsistencies, Unsupported Requirements & Remaining Open Blockers

| # | Category | Finding & Evidence | Disposition / Blocker Status |
|---|---|---|---|
| 1 | **Gate 0 Conditional Approval** | Conditionally approved locally for Member 1 backend development only (`00_GATE_0.md`). | **Resolved locally**; GitHub push remains deferred until auth is configured. |
| 2 | **Borrowed-Laptop Off-Device Backup** | Secure external/cloud backup location must be completed before first deployment. | **Blocker** for first PDI deployment (must also have explicit human deployment authorization). |
| 3 | **Table & Event Name Length Limits** | Scope `x_2320703_internma_` (19 chars) leaves 11 chars under `table-guide` 30-char table limit and 21 chars under `registering-events-guide` 40-char `event_name` limit. | **Resolved for tables** via locked 22–28 char names; event suffixes must stay `<= 21` chars. |
| 4 | **Role Naming Mismatch** | DOCX lists `internmatch_*` vs. SDK `<scope>.<name>`. | **Resolved** via locked `x_2320703_internma.*` contract. |
| 5 | **Update Set Conflict in Docs** | `00_START_HERE.md` / `CHANGELOG.md` supersede DOCX/PDF 4-Update-Set workflow, while `T27` / `END_TO_END_TESTS.md` still mention Update Sets. | Interpret `T27` as Git-tracked SDK sources + exception Update Sets only for PDI-native artifacts. |
| 6 | **Unsupported IntegrationHub REST Step** | SDK 4.14.3 lacks `actionStep.rest`; PDI IntegrationHub licensing unverified. | Flag for Member 3/4: use `RestMessage` + `RESTMessageV2` via `ScriptInclude` / `actionStep.script`. |
| 7 | **Missing External AI Spec** | DOCX/guides omit AI endpoint, auth type, and JSON contract. | Flag for Member 3 + lead before Phase 2/3 (does not block Member 1 schema). |
| 8 | **Service Portal User Criteria vs. `roles` & `sys_report`** | `SPPage`/`SPWidget` expose `roles` directly (`SPPage.d.ts`), not `userCriteria`; SDK supports `Dashboard` (`par_dashboard`) and `SPWidget`, not classic `sys_report`. | Flag for Member 2/4. |
| 9 | **PDI Email Limitations** | Outbound SMTP delivery and inbound email actions (`T26`, Phase 7) depend on PDI settings. | Verify `sys_email` logs; keep inbound email conditional. |
| 10 | **PDI `active_pair_key` Multi-`NULL` Index & Node `26.13.1`** | Multi-`NULL` unique index behavior on PDI DB must be verified in `B07`; Node `26.13.1` is non-LTS (`engines.node >=20.18.0`). | Verify `active_pair_key` in `B07`; switch to Node 20/22 LTS if CLI issues arise. |

---

## 10. Gate 0 Closure Results (Local Repository)

- **Original baseline SHA:** `55ed8e310d0a345469e87eb3969f0f17e5b16b9a`
- **Gate 0 approval commit on `main`:** `c315dee354a4bf2922d9554fbfaaa08101752414` (`docs(gate-0): record conditional Gate 0 approval and readiness report`)
- **Files updated under `project-guide/HANDOFFS/`:**
  - `project-guide/HANDOFFS/00_GATE_0.md`
  - `project-guide/HANDOFFS/00_GATE_0_READINESS_REPORT.md`
- **Source & PDI state:** `servicenow-app/` untouched; no backend code implemented; no dependency versions modified; no test users created; no PDI modifications; no GitHub pushes performed.
- **Commands executed for Gate 0 inspection & closure:**
  1. `git status --short; git branch -a; git rev-parse main; git rev-parse feature/backend` (verified clean baseline `55ed8e310d0a345469e87eb3969f0f17e5b16b9a`)
  2. `git switch main; if ($?) { git status --short; git branch --show-current }`
  3. `git add project-guide/HANDOFFS/00_GATE_0.md project-guide/HANDOFFS/00_GATE_0_READINESS_REPORT.md; if ($?) { git diff --cached --stat; git commit -m "docs(gate-0): record conditional Gate 0 approval and readiness report"; if ($?) { git rev-parse HEAD; git log -n 2 --oneline } }` → created `c315dee354a4bf2922d9554fbfaaa08101752414`
  4. Closure record append & fast-forward synchronization (`main` → `feature/backend`):
     `git add project-guide/HANDOFFS/00_GATE_0_READINESS_REPORT.md`, `git commit -m "docs(gate-0): append Gate 0 closure log"`, `git switch feature/backend`, `git merge --ff-only main`, `git status --short`
- **Target branch & status after closure:** `feature/backend` fast-forwarded to `main` with a clean working tree (`servicenow-app/` unmodified).
- **Remaining blockers before PDI deployment & downstream phases:**
  1. Off-device secure backup on the borrowed laptop must be completed before the first backend PDI deployment.
  2. Explicit human deployment authorization is required before running `now-sdk install` or creating test users on the PDI.
  3. GitHub authentication and pushing remain temporarily deferred.
  4. External AI endpoint/credentials (Member 3/lead), PDI outbound/inbound email verification (Member 4), and PDI verification of multi-`NULL` unique index behavior on `active_pair_key` (`B07`) remain open.
