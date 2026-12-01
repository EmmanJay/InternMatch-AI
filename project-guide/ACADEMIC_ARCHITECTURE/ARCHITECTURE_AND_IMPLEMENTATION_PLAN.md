# InternMatch AI — Local Phase 3 Architecture & Implementation Plan

- **Phase:** Local Phase 3 — Architecture and Business Logic Enhancement (Project Lead Contribution)
- **Branch:** `feature/section-assignment` (branched directly from `feature/portal-performance` at `cc26eeb280169a54b6a63fc0dbcec62ff29183d7`)
- **Preserved Preceding Checkpoints:**
  - `main`: `ac83132ac912a3c668f6cfba9cc4d01434cbcadd`
  - `feature/workflow-security`: `a078c50cc3cbe622ca888fde618cb18e913fce7c` (Kean — Workflow & Security)
  - `feature/portal-performance`: `cc26eeb280169a54b6a63fc0dbcec62ff29183d7` (Kean — Portal Performance Initiative)
- **Target PDI:** `https://dev488399.service-now.com` (`internmatch-pdi`, scope `x_2320703_internma`, `d9a1a8db960f45ce9069ceacb22ba990`, SDK `4.14.3`)
- **Status:** **COMPLETE & VERIFIED LOCALLY (5 NEW SCOPED TABLES / 11 TOTAL; 69/69 PHASE 3 AUTOMATED + 3/3 MANUAL BROWSER PASS)**
- **Remote GitHub Operations:** **DEFERRED** (zero remote operations performed)

---

## 1. Executive Summary

Local Phase 3 establishes the normalized institutional backend architecture for **academic years & semesters, academic sections, official student enrollment, scoped institutional account provisioning, and hybrid section-based automatic adviser assignment with manual administrative fallback and audited reassignment**.

All changes are designed to be **100% additive and non-destructive** to Members 1–3 and Phase 2:
- Zero modifications to existing record `sys_id`s, `keys.ts` entries, or existing application assignments.
- Zero Flow Designer edits required (`IM – Internship Application Approval` `93a3568a83b817103bd6c7b6feaad3a6` is reused natively via a controlled `submitted → under_adviser_review` transition).
- Zero unrestricted platform `admin`/`user_admin` privileges granted to institutional admins (`x_2320703_internma.admin`).
- Clean, versioned server-side service contracts prepared for **Phase 4 (Rence — Portal Completion)** and fully compatible with **Phase 5 (Jeremiah — AI Integration)**.

---

## 2. Current Architecture Findings (Phase 3A Discovery)

Read-only inspection of source code (`servicenow-app/src/`) and live PDI (`ff8b587e83345b103bd6c7b6feaad32e`):

1. **Existing 6 Scoped Tables:** `x_2320703_internma_profile` (`1` active record), `x_2320703_internma_placement` (`6` records; `5` approved active), `x_2320703_internma_req` (`3` records), `x_2320703_internma_app` (`24` records: `approved=1, placement_confirmed=1, rejected=1, submitted=1, under_adviser_review=2, withdrawn=18`; `13` with adviser, `11` without adviser), `x_2320703_internma_evidence` (`9` records), `x_2320703_internma_rec` (`0` records). All enforce `allowWebServiceAccess: false` and `accessibleFrom: 'package_private'`.
2. **Existing Roles & Users:** `x_2320703_internma.student` (`2`: `im_student_a`, `im_student_b`), `x_2320703_internma.adviser` (`2`: `im_adviser_1`, `im_adviser_2`), `x_2320703_internma.admin` (`1`: `im_admin`). None contain child roles.
3. **Profile Ownership & Academic Fields:** `x_2320703_internma_profile` has unique `user` (`sys_user`), free-text `program` (`maxLength: 120`), and integer `year_level` (`1–6`). Students create/edit their own profile (`profile-before.ts` enforces ownership and mandatory fields).
4. **Application Creation & Approval Flow Trigger:**
   - `application-before.ts` enforces student-only creation (`!isOwnerStudent && !isSysAdmin`), eligibility, duplicate active prevention (`active_pair_key`), `submitted_at` stamping, and active-user + active-`x_2320703_internma.adviser` validation whenever `adviser` is set/changed.
   - `flow_approval_93a3568a.xml` (`IM – Internship Application Approval`) triggers **exclusively** on **`on_update=true`** with condition `stateCHANGESFROMsubmitted^stateCHANGESTOunder_adviser_review^adviserISNOTEMPTY` — firing `x_2320703_internma.adviser_review_assign` → `IM - Adviser Review Assigned` notification.
5. **Cross-Scope Platform Capabilities for Account Management:**
   - On `dev488399`, `sys_user` and `sys_user_has_role` have table-level `read=1, create=1, update=1, delete=0`. `sys_user_role` has `read=1, create=0, update=0, delete=0` (existing `sys_scope_privilege` currently has `sys_user_role` `read=denied`, `sys_user` `read=allowed`, `sys_user_has_role` `read=allowed`).
   - Scoped `GlideRecord` can create/update `sys_user` and `sys_user_has_role` once narrow `CrossScopePrivilege` records are declared, **without** granting `im_admin` direct `user_admin` ACLs — though `delete=0` means role revocation uses `state = 'inactive'` (or requires a narrow Global helper only if hard deletion of `sys_user_has_role` is required).
6. **Permissive Portal Role Checks Identified in Phase 1:**
   - `placements-browse.now.ts:362` (`if (!isStudent && !isAdmin)`) and `student-profile.now.ts:399` (`data.authorized = isStudent || isAdmin`) allow `im_admin` past initial widget checks before backend ACLs deny creation.

---

## 3. Proposed Architecture

Introduce **5 minimal normalized scoped tables** (bringing the application to **11 total scoped tables**) + **5 additive nullable fields** on `x_2320703_internma_app` + **4 package-private backend Script Include services**:

1. **`x_2320703_internma_academic_period`** — Unified Academic Year + Semester table (with DB-enforced unique `period_key` and unique `current_period_lock`).
2. **`x_2320703_internma_section`** — Official Academic Section bound to an `academic_period` with one active `primary_adviser` (`sys_user`).
3. **`x_2320703_internma_enrollment`** — Official Student-to-Section Enrollment bound to `student` (`x_2320703_internma_profile`), `section`, and `academic_period`.
4. **`x_2320703_internma_assignment_log`** — Immutable append-only audit trail for every automatic assignment, manual fallback assignment, and exceptional adviser reassignment.
5. **`x_2320703_internma_managed_account`** — Explicit Managed Account Ownership Registry distinguishing InternMatch-provisioned and explicitly associated student/adviser accounts from unrelated or privileged platform identities.
6. **Additive nullable columns on `x_2320703_internma_app`:** `academic_period`, `section`, `assignment_mode` (`none` | `automatic` | `manual` | `manual_fallback` | `reassigned`), `assignment_exception_reason`, `assigned_at`.
7. **Backend Service Layer (package-private, non-client-callable Script Includes):**
   - `InternMatchAcademicService` — Academic period & section lifecycle management.
   - `InternMatchEnrollmentService` — Official enrollment, compensating transfer, deactivation, profile synchronization, and active-enrollment lookup.
   - `InternMatchAccountService` — Scoped student/adviser account provisioning, explicit association, managed-account ownership enforcement, strict role allowlist, and activation/deactivation.
   - `InternMatchAssignmentService` — Automatic section-adviser routing on submit, manual fallback assignment, and audited exceptional reassignment.

---

## 4. Entity Relationship Diagram

```mermaid
erDiagram
    SYS_USER ||--o| MANAGED_ACCOUNT : "governed_by (1:1 unique)"
    SYS_USER ||--o| PROFILE : "owns (1:1 unique)"
    SYS_USER ||--o{ SECTION : "primary_adviser (1:N)"
    ACADEMIC_PERIOD ||--o{ SECTION : "contains (1:N)"
    ACADEMIC_PERIOD ||--o{ ENROLLMENT : "scopes (1:N)"
    SECTION ||--o{ ENROLLMENT : "enrolls (1:N)"
    PROFILE ||--o{ ENROLLMENT : "enrolled_in (1:N)"
    PROFILE ||--o{ APPLICATION : "submits (1:N)"
    PLACEMENT ||--o{ APPLICATION : "receives (1:N)"
    ACADEMIC_PERIOD ||--o{ APPLICATION : "snapshot_period (0..1:N)"
    SECTION ||--o{ APPLICATION : "snapshot_section (0..1:N)"
    APPLICATION ||--o{ ASSIGNMENT_LOG : "audited_by (1:N)"
    APPLICATION ||--o{ EVIDENCE : "supported_by (1:N)"
    PLACEMENT ||--o{ REQUIREMENT : "defines (1:N)"
    PROFILE ||--o{ RECOMMENDATION : "matched_to (1:N)"
```

---

## 5. Proposed Tables and Field Definitions

### Design Decision: Unified `academic_period` vs. Separate `academic_year` + `semester` Tables
- **Recommended:** **Unified `x_2320703_internma_academic_period`** with structured `academic_year` (e.g., `2026-2027`), `semester` choice (`1st_semester`, `2nd_semester`, `summer`), `code` (unique composite key `2026-2027::1st_semester`), `start_date`, `end_date`, `status` (`draft`, `active`, `closed`).
- **Tradeoff:** Avoids an extra join/table and extra ACL/maintenance surface while still normalizing academic periods, supporting multiple semesters per year, enforcing unique `(academic_year, semester)`, and preventing hardcoded dates. *(If separate `academic_year` master records with year-level attributes are later needed, a parent table can be added without breaking `academic_period` references.)*

### 5.1 `x_2320703_internma_academic_period` (`Academic Period`)
- `allowWebServiceAccess: false`, `accessibleFrom: 'package_private'`, `audit: true`, `actions: { read: true, create: true, update: true, delete: false }`
- Fields: `name` (String 120, display, e.g. `AY 2026-2027 - 1st Semester`), `academic_year` (String 20, mandatory, format `YYYY-YYYY`), `semester` (Choice: `1st_semester`, `2nd_semester`, `summer`, mandatory), `period_key` (String 60, unique, system-computed `academic_year::semester`), `start_date` (Date, mandatory), `end_date` (Date, mandatory), `status` (Choice: `draft`, `active`, `closed`, default `draft`), `is_current` (Boolean, default `false`), `current_period_lock` (String 20, unique, readOnly, system-computed `'CURRENT'` when `is_current == true` else `''` — enforces single-current-period at the database level).

### 5.2 `x_2320703_internma_section` (`Academic Section`)
- `allowWebServiceAccess: false`, `accessibleFrom: 'package_private'`, `audit: true`, `actions: { read: true, create: true, update: true, delete: false }`
- Fields: `name` (String 80, display, e.g. `BSIT 4-G1`, mandatory), `academic_period` (Ref → `x_2320703_internma_academic_period`, mandatory), `program` (String 120, mandatory), `year_level` (Integer 1–6, mandatory), `primary_adviser` (Ref → `sys_user`, nullable during draft setup; must be active user with active `x_2320703_internma.adviser` role when set), `active` (Boolean, default `true`), `section_key` (String 160, unique, system-computed `academic_period::lowercase(name)`).

### 5.3 `x_2320703_internma_enrollment` (`Student Enrollment`)
- `allowWebServiceAccess: false`, `accessibleFrom: 'package_private'`, `audit: true`, `actions: { read: true, create: true, update: true, delete: false }`
- Fields: `student` (Ref → `x_2320703_internma_profile`, mandatory), `section` (Ref → `x_2320703_internma_section`, mandatory), `academic_period` (Ref → `x_2320703_internma_academic_period`, system-synced from `section.academic_period`, read-only to non-admins), `status` (Choice: `active`, `transferred`, `dropped`, `completed`, default `active`), `enrolled_at` (DateTime, system-stamped), `enrolled_by` (Ref → `sys_user`, system-stamped), `status_reason` (String 500), `active_enrollment_key` (String 100, unique when `status == 'active'`: `student::academic_period`; cleared to `''` on `transferred`/`dropped`/`completed`).

### 5.4 `x_2320703_internma_assignment_log` (`Adviser Assignment Audit Log`)
- `allowWebServiceAccess: false`, `accessibleFrom: 'package_private'`, `audit: false` (append-only log), `actions: { read: true, create: true, update: false, delete: false }`
- Fields: `application` (Ref → `x_2320703_internma_app`, mandatory), `action_type` (Choice: `auto_assigned`, `manual_fallback`, `manual_assigned`, `reassigned`), `previous_adviser` (Ref → `sys_user`), `new_adviser` (Ref → `sys_user`), `section` (Ref → `x_2320703_internma_section`), `academic_period` (Ref → `x_2320703_internma_academic_period`), `acted_by` (Ref → `sys_user`, mandatory), `acted_at` (DateTime, mandatory), `reason` (String 1000).

### 5.5 `x_2320703_internma_managed_account` (`Managed Account`)
- `allowWebServiceAccess: false`, `accessibleFrom: 'package_private'`, `audit: true`, `actions: { read: true, create: true, update: true, delete: false }`
- Fields: `user` (Ref → `sys_user`, mandatory, unique, immutable after insert), `account_type` (Choice: `student`, `adviser`, mandatory), `ownership_source` (Choice: `provisioned`, `associated`, mandatory, immutable after insert), `status` (Choice: `active`, `inactive`, default `active`), `managed_by` (Ref → `sys_user`, mandatory, system-stamped), `managed_at` (DateTime, mandatory, system-stamped), `last_action_reason` (String 500).
- **Security Policy:** Only `InternMatchAccountService` (verified via trusted request context) may insert or mutate managed-account records; direct arbitrary inserts/edits are blocked by `managed-account-before.ts`. Associated accounts (`ownership_source = 'associated'`) are **never** globally deactivated (`sys_user.active = false`) — deactivating an associated account marks `managed_account.status = 'inactive'` only, preserving any external platform access, while `provisioned` accounts (owned exclusively by InternMatch with no unrelated roles) may be activated/deactivated on `sys_user.active`.

### 5.6 Additive Columns on `x_2320703_internma_app` (All Nullable for Backward Compatibility)
- `academic_period` (Ref → `x_2320703_internma_academic_period`)
- `section` (Ref → `x_2320703_internma_section`)
- `assignment_mode` (Choice: `none`, `automatic`, `manual`, `manual_fallback`, `reassigned`, default `none`)
- `assignment_exception_reason` (String 500)
- `assigned_at` (DateTime)

---

## 6. Relationships and Cardinalities

- `academic_period` (1) → `section` (N)
- `sys_user` (Adviser, 1) → `section` (N) *(an adviser may handle multiple sections; each section has at most 1 `primary_adviser`)*
- `section` (1) → `enrollment` (N); `profile` (1) → `enrollment` (N), constrained to **at most 1 `active` enrollment per `(student, academic_period)`**
- `application` (N) → `academic_period` (0..1) and `section` (0..1) *(point-in-time snapshot at routing; preserved historically even if student later enrolls in a new semester)*
- `application` (1) → `assignment_log` (N) *(immutable audit history)*

### Source-of-Truth Rule for `program` & `year_level` (Avoiding Conflict)
- **`x_2320703_internma_section`** defines the official institutional `program` and `year_level` of the section.
- **`x_2320703_internma_profile`** continues to hold `program` and `year_level` (required by existing `InternMatchEligibilityService`, Member 1–3 tests, and Member 4 AI matching).
- **Synchronization Rule:** When an admin creates/activates an official enrollment, `InternMatchEnrollmentService` optionally syncs `profile.program` and `profile.year_level` from `section` (configurable; recommended default = sync on official enrollment while preserving manual student edits ONLY when unenrolled, or making `program`/`year_level` read-only once an official active enrollment exists — see Decision #2 in Section 23).

---

## 7. Uniqueness and Indexing Strategy

| Table | Index Name | Unique | Columns | Purpose |
|---|---|---:|---|---|
| `academic_period` | `idx_im_period_key_unique` | `true` | `period_key` | Prevent duplicate `(academic_year, semester)` |
| `academic_period` | `idx_im_period_current_unique` | `true` | `current_period_lock` | Enforce at most 1 current academic period at DB level |
| `academic_period` | `idx_im_period_status_curr` | `false` | `status, is_current` | Fast lookup of current active period |
| `section` | `idx_im_section_key_unique` | `true` | `section_key` | Prevent duplicate section name within a period |
| `section` | `idx_im_section_period_adv` | `false` | `academic_period, primary_adviser, active` | Adviser's assigned sections & period filtering |
| `enrollment` | `idx_im_enr_active_unique` | `true` | `active_enrollment_key` | Enforce max 1 active enrollment per `(student, academic_period)` |
| `enrollment` | `idx_im_enr_student_status` | `false` | `student, status, academic_period` | Fast O(1) active enrollment lookup on application submit |
| `enrollment` | `idx_im_enr_section_status` | `false` | `section, status` | Section student roster queries |
| `assignment_log` | `idx_im_alog_app_acted` | `false` | `application, acted_at` | Application assignment audit history |
| `managed_account` | `idx_im_macc_user_unique` | `true` | `user` | Enforce 1:1 managed-account ownership record per `sys_user` |
| `managed_account` | `idx_im_macc_type_status` | `false` | `account_type, status` | Admin managed account listing & filtering |
| `app` (additive) | `idx_im_app_assign_mode` | `false` | `assignment_mode, state` | Admin exception queue (`manual_fallback`) |

*(Note: Preserve all 10 existing indexes across the original 6 tables untouched.)*

---

## 8. Academic Lifecycle Rules

- `end_date > start_date` enforced server-side.
- `academic_year` validated against `^\d{4}-\d{4}$` where second year = first year + 1.
- Transitions: `draft → active → closed` (no reopening `closed` except platform `admin` maintenance; no deleting periods that have sections/enrollments/applications).
- **Single Current Active Period Rule:** Setting `is_current = true` requires `status = 'active'` and automatically validates (or clears) any prior `is_current = true` period so automatic routing resolves deterministically without hardcoding dates.
- Closing a period blocks new enrollments into its sections while preserving all historical sections, enrollments, and applications read-only.

---

## 9. Enrollment Lifecycle Rules

- **Admin-Only Mutation:** Only `x_2320703_internma.admin` (or platform `admin`) may create, transfer, or deactivate enrollments. Students and advisers have **read-only** access (students: own enrollments only; advisers: enrollments for their assigned sections only).
- **Server-Side Validation:**
  - `section` must be `active = true` and belong to an `active` `academic_period`.
  - `academic_period` is auto-populated from `section.academic_period` (cannot diverge).
  - `active_enrollment_key = student + '::' + academic_period` while `status == 'active'`; cleared to `''` on `transferred`/`dropped`/`completed` (mirroring `app.active_pair_key` multi-NULL pattern).
- **Authorized Transfer (`InternMatchEnrollmentService.transferStudent()`):** Atomically marks old enrollment `transferred` (with `status_reason`) and creates new `active` enrollment in target section of the same period — **without** silently rewriting advisers on already-submitted applications.

---

## 10. Account Management Design (`InternMatchAccountService`)

- **Core Security Principle:** `x_2320703_internma.admin` NEVER receives `user_admin`, `admin`, or direct write ACLs on `sys_user` / `sys_user_has_role`. All operations run through package-private, non-client-callable `InternMatchAccountService` invoked only by authorized scoped portal widgets/endpoints.
- **Explicit Server-Side Guardrails:**
  1. Caller MUST hold `x_2320703_internma.admin` (or platform `admin`).
  2. **Strict Role Allowlist:** ONLY `x_2320703_internma.student` (`ac0e0af4a7f54c9b88af1c7cff0e22bf`) and `x_2320703_internma.adviser` (`ac96a3d0b2ba4c1fa0fb9314521cc4e6`) may be granted. Requests for `admin`, `user_admin`, `maint`, `security_admin`, `x_2320703_internma.admin`, or any other role are hard-rejected.
  3. **Protected Platform User Guard:** Any target `sys_user` holding `admin`, `maint`, `security_admin`, or `user_admin` is hard-blocked from modification or deactivation by `InternMatchAccountService`.
  4. **Explicit Managed Account Ownership (`x_2320703_internma_managed_account`):** Institutional admins may only activate, deactivate, or update users who have a verified record in `x_2320703_internma_managed_account` (`provisioned` or explicitly `associated`). Accounts holding unrelated or incompatible platform roles are hard-blocked from association or modification. Associated accounts (`ownership_source = 'associated'`) are never globally deactivated on `sys_user.active` (only their `managed_account.status` is marked `inactive`).
  5. **No Plaintext Passwords Stored/Exposed:** New accounts are created with `GlideSecureRandomUtil`-generated temporary passwords hashed via `userGr.user_password.setDisplayValue(tempPwd)` (92-char platform one-way hash verified in scoped probe) and `password_needs_reset = true`. Plaintext credentials are NEVER stored in custom tables, logged, or retrievable after creation; the temporary credential is returned once only in the protected creation response to the creating institutional admin.
  6. **Auditability:** All account creations, role grants, and activations/deactivations are logged via `gs.info` structured audit events and ServiceNow table auditing.
- **Platform Capability & Fallback Check:** Discovery confirmed `sys_user` and `sys_user_has_role` have `create=1, update=1, delete=0`. Implementation requires explicit SDK `CrossScopePrivilege` entries (`sys_user`: `create`, `update`; `sys_user_has_role`: `create`, `update`; `sys_user_role`: `read`). Because `delete=0`, deactivating an account sets `sys_user.active = false` (or `sys_user_has_role.state = 'inactive'`). If PDI runtime testing shows any platform Business Rule blocking scoped `sys_user_has_role` insert under an `im_admin` session, we will **stop and request approval** before introducing a narrow Global helper script.

---

## 11. Automatic Adviser Assignment Sequence

To preserve `application-before.ts` invariants AND trigger the existing published Flow `IM – Internship Application Approval` (`93a3568a83b817103bd6c7b6feaad3a6`, which triggers on `on_update=true`, `stateCHANGESFROMsubmitted^stateCHANGESTOunder_adviser_review^adviserISNOTEMPTY`) **exactly once without Flow Designer edits**:

1. Student submits application (`insert` in `state = 'submitted'`, or `draft → submitted` update).
2. `application-before.ts` runs all authoritative checks: student ownership, eligibility, duplicate active check, `active_pair_key`, and stamps `submitted_at`.
3. **After-Insert / After-Update Business Rule** (`application-auto-assign-after.ts`, firing ONLY when `current.state == 'submitted' && !current.adviser && current.assignment_mode == 'none'`) calls `InternMatchAssignmentService.autoAssignOnSubmit(current.getUniqueValue())`.
4. `autoAssignOnSubmit(appId)`:
   - Queries `x_2320703_internma_enrollment` for `student = app.student`, `status = 'active'`, `academic_period.status = 'active'`, `academic_period.is_current = true`.
   - Validates: exactly 1 matching active enrollment → section is `active = true` → `section.primary_adviser` is non-empty → adviser `sys_user.active == true` AND active `x_2320703_internma.adviser` role in `sys_user_has_role`.
   - **Success Path:** Sets request-scoped trusted session token (`im_auto_assign_trusted = appId`), updates application (`adviser = primaryAdviser`, `section = sectionId`, `academic_period = periodId`, `assignment_mode = 'automatic'`, `assigned_at = now()`, `state = 'under_adviser_review'`), clears token in `finally`, and writes an `auto_assigned` row to `x_2320703_internma_assignment_log`.
   - `application-before.ts` permits `submitted → under_adviser_review` when either `isAdmin` OR the verified request-scoped `im_auto_assign_trusted === current.getUniqueValue()` token is present (still enforcing active adviser role validation!).
   - `IM – Internship Application Approval` fires naturally on the `submitted → under_adviser_review` update, emitting `x_2320703_internma.adviser_review_assign` **exactly once**.
   - **Fallback Path:** Updates only `assignment_mode = 'manual_fallback'` and `assignment_exception_reason = '<reason>'` (leaving `state = 'submitted'` and `adviser = ''`), and writes a `manual_fallback` audit row. Recursion is impossible because `assignment_mode !== 'none'`.

---

## 12. Missing or Invalid Assignment Behavior

| Condition | Recommended Behavior | Operational Consequence |
|---|---|---|
| Student has no active enrollment | **Retain in `submitted` (`manual_fallback`)** | Student does not lose deadline/application; app enters Admin Exception Queue with reason `"No active official section enrollment for current academic period."` |
| Enrollment is inactive (`transferred`/`dropped`/`completed`) | **Retain in `submitted` (`manual_fallback`)** | Treated same as no active enrollment; never routes to an old section's adviser. |
| No current active academic period (or period is closed) | **Retain in `submitted` (`manual_fallback`)** | Prevents silently routing to closed-term advisers; admin activates period or manually assigns. |
| Section has no `primary_adviser` | **Retain in `submitted` (`manual_fallback`)** | Admin assigns section adviser or manually assigns application; never silently picks another adviser. |
| Section's `primary_adviser` is inactive or lacks `.adviser` role | **Retain in `submitted` (`manual_fallback`)** | Existing adviser-role guard blocks invalid reviewer; app enters Admin Exception Queue with clear diagnostic. |
| Multiple conflicting active enrollments exist | **Retain in `submitted` (`manual_fallback`)** | Prevented by unique `active_enrollment_key` per period; if >1 active period exists, refuses to guess and routes to Admin Exception Queue. |

*Alternative (blocking submission completely when unenrolled) is NOT recommended because it would break existing student test fixtures and penalize students for administrative enrollment delays. See Decision #1 in Section 23.*

---

## 13. Manual Assignment and Reassignment Rules

- **Manual Fallback Assignment (`InternMatchAssignmentService.manualAssignAdviser(appId, adviserId, reason)`):**
  - Restricted to `x_2320703_internma.admin` (and platform `admin`).
  - Allowed when `state == 'submitted'`. Validates active `sys_user` + active `x_2320703_internma.adviser` role.
  - Updates `adviser`, `assignment_mode = 'manual'`, `assignment_exception_reason = ''`, `assigned_at = now()`, `state = 'under_adviser_review'`, logs `manual_assigned` in `assignment_log`, and triggers existing Approval Flow notification once.
- **Exceptional Reassignment (`InternMatchAssignmentService.reassignAdviser(appId, newAdviserId, reason)`):**
  - Restricted to `x_2320703_internma.admin` (and platform `admin`).
  - **Permitted States:** `under_adviser_review`, `awaiting_information`, `approved` (strictly **blocked** on terminal states `rejected`, `withdrawn`, `placement_confirmed`, or terminal outcomes `not_placed`, `completed`).
  - **Mandatory Reason:** Non-empty `reason` required.
  - **Validation:** `newAdviserId !== current.adviser`, active `sys_user`, active `x_2320703_internma.adviser` role.
  - **Preservation:** Changing a section's `primary_adviser` NEVER silently overwrites existing applications. Reassignment updates `adviser`, `assignment_mode = 'reassigned'`, `assigned_at = now()`, writes `reassigned` row (`previous_adviser`, `new_adviser`, `acted_by`, `acted_at`, `reason`) in `assignment_log`, immediately revokes previous adviser's ACL access (existing adviser ACL checks `current.adviser == gs.getUserID()`), preserves all prior review/evidence history, and emits a single targeted `x_2320703_internma.adviser_review_assign` event for the **new** adviser without re-triggering state transitions.

---

## 14. Role and Authorization Matrix

| Operation | Student | Assigned Adviser | Unassigned Adviser | Institutional Admin | No-Role User | Platform `admin` |
|---|---|---|---|---|---|---|
| Manage Academic Periods (Create/Read/Update/Lifecycle; no delete) | Read active | Read active | Read active | **CRU + Lifecycle** | Deny | Maintenance |
| Manage Sections & Assign Primary Adviser (no delete) | Read own section | Read assigned sections | Deny | **CRU + Lifecycle** | Deny | Maintenance |
| Enroll / Transfer / Deactivate Students (no delete) | Read own only | Read assigned sections | Deny | **CRU + Lifecycle** | Deny | Maintenance |
| Managed Account Registry & Student/Adviser Provisioning | Deny | Deny | Deny | **Allowlisted via Service** | Deny | Maintenance |
| Grant Platform / Admin / Unrelated Roles | Deny | Deny | Deny | **HARD DENY** | Deny | Maintenance |
| Submit Internship Application | **Own eligible only** | Deny | Deny | **Deny** | Deny | Maintenance |
| Automatic Adviser Routing (on submit) | Triggered via trusted BR | N/A | N/A | N/A | Deny | N/A |
| Manual Adviser Assignment (fallback) | Deny | Deny | Deny | **Allow** | Deny | Maintenance |
| Exceptional Adviser Reassignment (non-terminal) | Deny | Deny | Deny | **Allow (reason req)** | Deny | Maintenance |
| View Assignment Audit Log | Deny | Read assigned apps | Deny | **Read all** | Deny | Maintenance |
| Review / Request Info / Approve / Reject / Confirm | Own read/resub/withdraw | **Assigned only** | Deny | Existing admin exceptions | Deny | Maintenance |
| Verified Evidence Immutability | Locked | Locked | Deny | Locked (Global Guard) | Deny | Maintenance |

### Hardening Phase 1 Permissive Portal Role Checks
- **`placements-browse.now.ts:362`:** Change `if (!isStudent && !isAdmin)` → `if (!isStudent || isAdmin)` (or `if (!isStudent)` when `!isSysAdmin`) so institutional admin-only users (`im_admin`) are rejected immediately at the widget layer too (still preserving read-only placement browsing).
- **`student-profile.now.ts:399`:** Restrict `saveProfile` / `uploadResume` / `removeAttachment` actions to `isStudent` (preventing institutional admin-only users from attempting self-profile creation; admin profile viewing remains via admin oversight endpoints).

---

## 15. Existing Data Migration Strategy (Non-Destructive)

Current live PDI records (`ff8b587e83345b103bd6c7b6feaad32e`): `1` profile (`im_student_a`), `6` placements, `24` applications (`13` with adviser, `11` without adviser), `9` evidence records, `5` retained users.

1. **Zero Destructive Changes:** All new fields on `x_2320703_internma_app` are nullable (`assignment_mode` defaults to `none` for pre-Phase-3 historical rows).
2. **Preserve All 24 Existing Applications:** Existing `adviser`, `state`, `placement_outcome`, `evidence`, `attachments`, and `sys_id`s remain **100% untouched**.
3. **Do NOT Fabricate Official Academic Records for Existing Users:** No fake enrollments will be auto-inserted for retained users during schema deployment. Any synthetic academic period/section/enrollment created during automated testing will use a distinct `IM-P3TEST-*` prefix and be cleaned up afterward (unless you explicitly approve seeding a clean demo academic period/section for `im_student_a` — see Decision #3 in Section 23).
4. **Rollback:** Because all schema additions are additive tables and nullable columns, standard ServiceNow `sys_rollback_context` cleanly rolls back Phase 3 without touching Member 1–3 records.

---

## 16. SDK and Native Artifact Strategy

| Component | Delivery Mechanism | Notes |
|---|---|---|
| 5 New Scoped Tables + Additive Fields on `app` | **100% Fluent SDK** (`src/fluent/tables/*.now.ts`) | Preserves all existing `keys.ts` & `sys_id`s (11 total scoped tables) |
| Composite & Unique Indexes | **100% Fluent SDK** (`Table({ index })`) | Additive `sys_index` keys generated cleanly |
| Scoped ACLs for 5 New Tables + New `app` Fields | **100% Fluent SDK** (`src/fluent/acls/academic-acls.now.ts`) | Zero weakening of existing 83 ACLs |
| Business Rules (`academic-period-before`, `section-before`, `enrollment-before`, `managed-account-before`, `assignment-log-before`, `application-auto-assign-after`, `profile-before` & `application-before` updates) | **100% Fluent SDK** (`src/fluent/business-rules/` + `src/server/business-rules/`) | Reuses existing `application-before.ts` & `profile-before.ts` safely |
| 4 Service Script Includes (`InternMatchAcademicService`, `InternMatchEnrollmentService`, `InternMatchAccountService`, `InternMatchAssignmentService`) | **100% Fluent SDK** (`src/fluent/script-includes/` + `src/server/script-includes/`) | `package_private`, non-client-callable |
| Cross-Scope Privileges (`sys_user` create/update, `sys_user_has_role` create/update, `sys_user_role` read) | **100% Fluent SDK** (`events-and-privileges.now.ts`) | Narrowest required operations only |
| Existing 12 Native Exceptions (`project-guide/NATIVE_EXCEPTIONS/`) | **Unchanged** | Zero Flow Designer modifications needed! |
| Global Helper for `sys_user_has_role` (Conditional Fallback ONLY) | **Not Planned / Approval-Gated** | Only proposed if PDI runtime testing blocks scoped role insert under `im_admin` |

---

## 17. Phase 4 Portal Integration Contracts (For Rence)

Rence will invoke these 4 package-private server-side Script Includes from Service Portal widget `serverScript`s (never rewriting business logic client-side):

| Service | Method | Caller Role | Key Inputs → Outputs |
|---|---|---|---|
| `InternMatchAcademicService` | `listPeriods(filters)`, `createPeriod(dto)`, `updatePeriod(id, dto)`, `setPeriodStatus(id, status, isCurrent)` | Admin (read: all roles) | `{ academic_year, semester, start_date, end_date }` → `{ ok, data, error }` |
| `InternMatchAcademicService` | `listSections(periodId, filters)`, `createSection(dto)`, `updateSection(id, dto)`, `assignPrimaryAdviser(sectionId, adviserUserId)` | Admin (read: adviser/student scoped) | `{ name, academic_period, program, year_level, primary_adviser }` → `{ ok, data, error }` |
| `InternMatchEnrollmentService` | `listEnrollments(filters)`, `enrollStudent(profileId, sectionId)`, `transferStudent(enrollmentId, newSectionId, reason)`, `deactivateEnrollment(enrollmentId, status, reason)`, `getActiveEnrollmentForStudent(profileId)` | Admin (read: student own / adviser sections) | `{ profileId, sectionId, reason }` → `{ ok, data, error }` |
| `InternMatchAccountService` | `listManagedUsers(roleFilter, search, page)`, `createManagedUser(dto)`, `associateExistingUser(userId, accountType, reason)`, `assignAllowedRole(userId, roleName)`, `setUserActive(userId, active, reason)` | Admin ONLY | `{ user_name, first_name, last_name, email, targetRole: 'student'|'adviser' }` → `{ ok, userId, managedAccountId, temporaryPassword?, error }` |
| `InternMatchAssignmentService` | `listExceptionQueue(page, pageSize)`, `manualAssignAdviser(appId, adviserId, reason)`, `reassignAdviser(appId, newAdviserId, reason)`, `getAssignmentHistory(appId)` | Admin (history read: assigned adviser) | `{ appId, adviserId, reason }` → `{ ok, data, error }` |

*Phase 3 will also update `admin-dashboard.now.ts` minimally (or expose exception-queue count) only if approved; Rence's full Phase 4 Admin, Adviser, and Student portal UI work remains strictly deferred to Phase 4.*

---

## 18. Member 4 AI Compatibility (For Jeremiah)

- **Zero Breaking Changes:** `x_2320703_internma_profile` extraction fields (`consent_given`, `extraction_status`, `extracted_data_json`, `last_extracted_at`, `extraction_error`), `InternMatchDocumentProcessor`, `IM – Extract Student Resume` flow/action, `InternMatchEligibilityService.checkEligibility()` / `checkEligibilityBatch()` / `saveValidatedRecommendation()`, and `x_2320703_internma_rec` remain **100% unchanged**.
- **Future Value for AI Matching:** Official `section.program`, `section.year_level`, and `academic_period` provide verified institutional context that Jeremiah may optionally read in Phase 5 without altering existing contracts.

---

## 19. Implementation Milestones (Staged After Approval)

- **Milestone M3-1 (Schema & Security):** Add 5 new tables (`academic_period`, `section`, `enrollment`, `assignment_log`, `managed_account`), additive `app` fields, composite/unique indexes, ACLs, and narrow `CrossScopePrivilege` entries; verify `now-sdk build` + `--frozenKeys`.
- **Milestone M3-2 (Academic & Enrollment Business Logic):** Implement `academic-period-before`, `section-before`, `enrollment-before` Business Rules + `InternMatchAcademicService` and `InternMatchEnrollmentService`.
- **Milestone M3-3 (Account Management & Assignment Services):** Implement `InternMatchAccountService`, `InternMatchAssignmentService`, `application-auto-assign-after`, `application-before.ts` trusted-token hook, and Phase 1 portal role-check hardening (`placements-browse.now.ts`, `student-profile.now.ts`).
- **Milestone M3-4 (Controlled Deploy & Comprehensive Automated Testing):** Deploy to `internmatch-pdi` (NO `--reinstall`), run new Phase 3 automated functional/security/negative suites + targeted M1/M2/M3/Phase 2 regressions + clean up all `IM-P3TEST-*` fixtures.
- **Milestone M3-5 (Documentation, Handoff for Rence, Local Commits & Verified Bundle):** Produce `project-guide/HANDOFFS/04_ACADEMIC_ARCHITECTURE_HANDOFF.md` and `project-guide/HANDOFFS/04_ACADEMIC_ARCHITECTURE_TECHNICAL_REPORT.md`, update `CHANGELOG.md` and `DEVELOPMENT_ROADMAP.md`, commit logically on `feature/section-assignment`, and generate verified external Git bundle containing `main`, `feature/workflow-security`, `feature/portal-performance`, and `feature/section-assignment`.

---

## 20. Automated and Essential Manual Testing Plan

- **New Automated Suites (`testing/academic_architecture/`):**
  1. `01_test_academic_and_enrollment.js` — Period lifecycle, single-current enforcement, section uniqueness, adviser validation, active enrollment uniqueness, student transfer, non-admin mutation denials.
  2. `02_test_account_management_security.js` — `im_admin` creating student/adviser accounts & granting allowlisted roles; hard denials for `admin`/`user_admin`/`x_2320703_internma.admin` escalation, modifying native `admin`/unrelated platform users, and non-admin callers.
  3. `03_test_auto_assignment_and_reassignment.js` — Auto-assignment on student submit (`submitted → under_adviser_review` + single notification event), all 6 missing/invalid fallback cases, manual fallback assignment, exceptional reassignment (including verifying previous adviser loses ACL read access immediately and terminal applications block reassignment), section adviser change NOT overwriting existing apps.
- **Targeted Regressions:** Member 1 invariants (`11/11`) & cross-scope (`4/4`), Member 2 metadata (`41/41`) & runtime security (`21/21`), Phase 2 pagination/batch parity (`24/24` + `3/3`), and targeted Member 3 workflow regression (`12/12`).
- **Essential Manual Verification:** Minimal browser spot-check verifying student submit triggers auto-assignment and appears in the assigned adviser's `im_adviser` queue (no formal screenshots required).

---

## 21. Deployment and Rollback Strategy

- Pre-deploy: `now-sdk build` + `now-sdk build --frozenKeys` (verifying 0 regenerated existing keys) + pre-deploy local commit.
- Controlled deploy: `now-sdk install -a internmatch-pdi` (NO `--reinstall`), recording exact `sys_rollback_context` URL.
- Post-deploy: Verify all 12 native exceptions untouched, run automated suites, and clean up all `IM-P3TEST-*` synthetic records in `--scope x_2320703_internma`.

---

## 22. Risks and Unresolved Decisions

1. **Scoped `sys_user_has_role` Write Runtime Behavior:** Although `sys_db_object` shows `create=1, update=1` on `sys_user_has_role`, ServiceNow platform Business Rules or role-grant security policies may restrict scoped role inserts under an impersonated `im_admin` session. **Mitigation:** Test immediately in Milestone M3-3; if blocked, stop and request approval for a narrow Global helper.
2. **Duplicate Notification Risk During Reassignment:** `flow_approval_93a3568a` triggers ONLY on `stateCHANGESFROMsubmitted^stateCHANGESTOunder_adviser_review`, so reassignment (where state stays `under_adviser_review`) will NOT trigger the flow; `reassignAdviser()` will emit `x_2320703_internma.adviser_review_assign` directly once for the new adviser.
3. **Profile `program` / `year_level` Drift:** If students can edit `program`/`year_level` after official enrollment, profile eligibility could diverge from their official section. Resolved via Decision #2 below.

---

## 23. Approved Project Lead Decisions & Technical Design Corrections (Updated 2026-11-30)

### 23.1 Approved Decisions Summary
1. **Decision 1 — Missing/Invalid Enrollment on Submit:** **APPROVED** — Manual assignment fallback (`state = 'submitted'`, `assignment_mode = 'manual_fallback'`, clear `assignment_exception_reason`, no adviser notification until valid adviser assigned).
2. **Decision 2 — Official `program` & `year_level` Synchronization:** **APPROVED** — Sync `profile.program` and `profile.year_level` from official `section` on enrollment/transfer; lock student self-edits to those two fields server-side (`profile-before.ts`) while the student has an active enrollment in an active academic period. When enrollment becomes inactive (`dropped`/`completed`/`transferred` with no replacement) or the academic period closes, student self-editing of `program`/`year_level` automatically unlocks while preserving all other profile fields and eligibility/AI contracts.
3. **Decision 3 — Persistent Demo Academic Data:** **APPROVED (Deferred)** — Preserve all retained users/records untouched; test exclusively with isolated `IM-P3TEST-*` fixtures and clean them up completely after testing.
4. **Decision 4 — Initial Account Credential Strategy:** **VERIFIED & READY (No Global Helper Required)** — Live scoped PDI probe (`64a0e8b683745b103bd6c7b6feaad3cd`, `af40a0b683745b103bd6c7b6feaad3a5`) confirmed:
   - `GlideSecureRandomUtil.getSecureRandomIntBound()` and `getSecureRandomString()` are available in `x_2320703_internma` scope for cryptographically secure temporary password generation.
   - `GlideRecord.setDisplayValue('user_password', ...)` is fenced in scoped mode, and `GlideRecord.setValue('user_password', ...)` does **not** hash.
   - **`userGr.user_password.setDisplayValue(tempPwd)` (on the `GlideElement`) IS allowed in scoped `x_2320703_internma` and produces a 92-character platform one-way password hash**, paired with `password_needs_reset = true`.
   - Plaintext credentials are never stored in custom tables, logs, commits, or reports, and are returned **once only** in the protected creation response to the authorized creating `x_2320703_internma.admin`.
5. **Decision 5 — Portal Authorization Hardening:** **APPROVED** — Tighten `placements-browse.now.ts` and `student-profile.now.ts` using explicit scoped role validation (`hasExplicitRole(userId, ROLES.STUDENT)` without relying on `gs.hasRole()` admin inheritance) so institutional admin-only users (`im_admin`) cannot submit student applications or create/edit their own student profiles.
6. **Decision 6 — Implementation Authorization:** **APPROVED** for Milestones M3-1 through M3-5, subject to the 6 technical corrections below and explicit approval for the minimal 5th scoped table (`x_2320703_internma_managed_account`).

### 23.2 Targeted Technical Design Corrections (Sections 4.1–4.6)

#### 4.1 Secure Automatic Assignment Authorization
- Replace the plain string session token with a strict single-use, request-scoped JSON context (`im_auto_assign_ctx`) containing: `{ appId, studentProfileId, sectionId, periodId, adviserId, actorUserId, expectedPrevState: 'submitted', targetState: 'under_adviser_review', nonce }`.
- `application-before.ts` validates ALL of the following before honoring the trusted transition:
  1. Context matches `current.getUniqueValue()`, `current.student`, `previous.state === 'submitted'`, `current.state === 'under_adviser_review'`, `current.adviser === ctx.adviserId`, `current.section === ctx.sectionId`, `current.academic_period === ctx.periodId`, and `gs.getUserID() === ctx.actorUserId`.
  2. Active enrollment in `x_2320703_internma_enrollment` and active `primary_adviser` with active `x_2320703_internma.adviser` role are re-verified server-side.
  3. **Strict Changed-Field Allowlist:** Only `adviser`, `section`, `academic_period`, `assignment_mode`, `assignment_exception_reason`, `assigned_at`, and `state` may change during the trusted update; any other field mutation aborts.
  4. **Single-Use & Exception-Safe Cleanup:** Context is cleared immediately on first read in `application-before.ts` AND in `finally` inside `InternMatchAssignmentService`, preventing cross-request or cross-application reuse.
- All new application columns (`academic_period`, `section`, `assignment_mode`, `assignment_exception_reason`, `assigned_at`) are added to `SYSTEM_MANAGED_APP_FIELDS` so students/advisers cannot supply arbitrary assignment metadata.

#### 4.2 Explicit Managed Account Ownership *(APPROVED — 5th Scoped Table)*
- An existing `x_2320703_internma.student` or `.adviser` role alone is insufficient to prove InternMatch ownership (e.g., an unrelated platform user could have been manually granted a role, and newly provisioned advisers have no profile or section yet).
- **Proposed Minimal 5th Scoped Table: `x_2320703_internma_managed_account` (`Managed Account`)**
  - `allowWebServiceAccess: false`, `accessibleFrom: 'package_private'`, `audit: true`, `actions: { read: true, create: true, update: true, delete: false }`
  - Columns:
    - `user` (Ref → `sys_user`, mandatory, unique index `idx_im_macc_user_unique`)
    - `account_type` (Choice: `student`, `adviser`, mandatory)
    - `ownership_source` (Choice: `provisioned`, `associated`, mandatory)
    - `status` (Choice: `active`, `inactive`, default `active`)
    - `managed_by` (Ref → `sys_user`, mandatory, system-stamped)
    - `managed_at` (DateTime, mandatory, system-stamped)
    - `last_action_reason` (String 500)
  - ACLs: `x_2320703_internma.admin` read/create/update (no delete); students, advisers, and no-role users denied.
  - **Server-Side Ownership & Role Boundary Enforcement in `InternMatchAccountService`:**
    - `createManagedUser`: creates `sys_user`, grants allowlisted role (`student` or `adviser`), and inserts `managed_account` (`ownership_source = 'provisioned'`).
    - `associateExistingUser`: allowed ONLY when target `sys_user` is NOT privileged (`admin`, `maint`, `security_admin`, `user_admin`, `x_2320703_internma.admin`), holds NO unrelated/incompatible platform roles (only zero roles or existing allowlisted `.student`/`.adviser` role), and inserts `managed_account` (`ownership_source = 'associated'`).
    - `setUserActive` / `assignAllowedRole`: requires an existing `x_2320703_internma_managed_account` record for `userId` AND re-verifies no privileged/incompatible roles were added externally; hard-blocks unrelated platform accounts even if they hold an InternMatch role.

#### 4.3 Enrollment Transfer Consistency
- `InternMatchEnrollmentService.transferStudent(enrollmentId, newSectionId, reason)`:
  1. Pre-validates old enrollment (`status == 'active'`), target section (`active == true`, different from current section), target period (`status == 'active'`, matches or valid active period), and checks no conflicting active enrollment exists for `(student, targetPeriod)`.
  2. Transitions old enrollment to `status = 'transferred'`, clearing `active_enrollment_key` to `''` and recording `status_reason`.
  3. Attempts insert of new `active` enrollment with `active_enrollment_key = student::targetPeriod`.
  4. **Compensating Recovery:** If step 3 fails for any reason (validation, DB error, concurrent duplicate), immediately restores the old enrollment to `status = 'active'` with its original `active_enrollment_key` and returns `{ ok: false, error }` so the student is never silently left unenrolled or duplicated.
  5. Only after step 3 succeeds does it synchronize `profile.program` and `profile.year_level` from the new section (historical enrollment row remains preserved in `transferred` state).

#### 4.4 Single Current Academic Period Concurrency Protection
- Live scoped PDI probe (`bc30ec7683745b103bd6c7b6feaad343`) confirmed `GlideMutex` is **not allowed in scoped applications**.
- **Database-Enforced Uniqueness:** Add system-managed column `current_period_lock` (String 20, `unique: true`, `readOnly: true`, index `idx_im_period_current_unique`) on `x_2320703_internma_academic_period`.
  - When `is_current == true` (which requires `status == 'active'`), `academic-period-before.ts` sets `current_period_lock = 'CURRENT'`.
  - When `is_current == false` (or `status !== 'active'`), `current_period_lock = ''` (empty string / NULL allows unlimited non-current rows).
  - The database unique index atomically prevents two concurrent requests from marking two periods current simultaneously.
  - When switching the current period via `InternMatchAcademicService.setPeriodStatus(id, 'active', true)`, the service clears the prior current period first and then activates the target (with compensating restore if the second update fails).
  - Defensively, `InternMatchAssignmentService` queries for `is_current = true` with `setLimit(2)` and falls back to `manual_fallback` if count !== 1 (never guessing).

#### 4.5 Notification & Assignment Idempotency
- Verified via `sysevent` table queries (`name = 'x_2320703_internma.adviser_review_assign'`, `instance = appId`) without enabling outbound/inbound email:
  - Automatic assignment on submit: 1 event + 1 `auto_assigned` log row.
  - Manual fallback on submit: 0 events + 1 `manual_fallback` log row.
  - Manual fallback assignment (`submitted → under_adviser_review`): 1 event + 1 `manual_assigned` log row.
  - Retried/repeated `autoAssignOnSubmit(appId)` or `manualAssignAdviser()`: idempotent no-op (0 duplicate events, 0 duplicate logs).
  - Student resubmission (`awaiting_information → under_adviser_review`): emits `student_resubmitted` only, 0 `adviser_review_assign` events.
  - Exceptional reassignment: 1 `adviser_review_assign` event for the new adviser + 1 `reassigned` log row.
  - Section `primary_adviser` update: 0 events, 0 application modifications.

#### 4.6 Deployment, Lifecycle Terminology & Rollback Strategy
- **Lifecycle Terminology Clarification (Section 14):** Institutional Admin permissions on `academic_period`, `section`, `enrollment`, and `managed_account` are **Create, Read, Update, and Non-Destructive Lifecycle Management (`delete: false`)** — historical records and `assignment_log` rows cannot be hard-deleted.
- **Concrete Rollback Plan:**
  - Pre-deploy: clean `now-sdk build`, `now-sdk build --frozenKeys` (confirming zero mutation of existing `keys.ts` entries), local Git commit, and pre-deploy external bundle.
  - Deploy: `now-sdk install -a internmatch-pdi` (no `--reinstall`), recording exact `sys_rollback_context` ID/URL.
  - Rollback scope covers: the 4 (or 5 with `managed_account`) new scoped tables, 5 additive nullable `app` columns, additive `sys_index` keys, new ACLs & `CrossScopePrivilege` records, new/updated Business Rules & Script Includes, and portal role-check edits.
  - Account provisioning side effects during testing are isolated to `IM-P3TEST-*` users/records and cleaned up deterministically via dependency-aware cleanup; existing Member 1–3 records and all 12 native exceptions remain untouched. Destructive rollback will NOT be executed on the shared PDI.
