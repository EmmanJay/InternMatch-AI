# InternMatch AI — Local Phase 3 Technical Handoff for Phase 4 (Portal Completion)

- **Audience:** Rence (Phase 4 — Portal Completion) & Project Lead
- **Preceding Completed Phase:** Local Phase 3 — Architecture and Business Logic Enhancement (Project Lead Contribution, `feature/section-assignment`)
- **Target PDI:** `https://dev488399.service-now.com` (`x_2320703_internma`, SDK `4.14.3`)
- **Mandatory Principle:** Ordinary Students, Advisers, and Institutional Administrators must perform **100% of their daily workflows inside `/internmatch`**. Do **not** redesign backend business logic, weaken ACLs/Business Rules, or bypass the 4 Phase 3 Script Includes from widget scripts.

---

## 1. Final Application Schema (11 Total Scoped Tables)

All 11 scoped tables enforce `allowWebServiceAccess: false`, `accessibleFrom: 'package_private'`, and `actions.delete: false`.

### 1.1 Existing 6 Tables (Preserved; Additive Columns on `app` Only)
- `x_2320703_internma_profile`, `x_2320703_internma_placement`, `x_2320703_internma_req`, `x_2320703_internma_rec`, `x_2320703_internma_evidence` (unchanged)
- `x_2320703_internma_app` — 5 additive nullable columns:
  - `academic_period` (Ref → `x_2320703_internma_academic_period`)
  - `section` (Ref → `x_2320703_internma_section`)
  - `assignment_mode` (`none` | `automatic` | `manual` | `manual_fallback` | `reassigned`, default `none`)
  - `assignment_exception_reason` (String 500)
  - `assigned_at` (DateTime)

### 1.2 New 5 Phase 3 Tables
1. **`x_2320703_internma_academic_period` (`Academic Period`):** `name`, `academic_year` (`YYYY-YYYY`, `y2 == y1 + 1`), `semester` (`1st_semester` | `2nd_semester` | `summer`), `period_key` (unique `academic_year::semester`), `start_date`, `end_date` (`end_date > start_date`), `status` (`draft` | `active` | `closed`), `is_current` (Boolean), `current_period_lock` (unique `'CURRENT'` when current, `''` otherwise).
2. **`x_2320703_internma_section` (`Academic Section`):** `name`, `academic_period` (Ref), `program` (String 120), `year_level` (Int 1–6), `primary_adviser` (Ref `sys_user`, must be active user with active `x_2320703_internma.adviser` role), `active` (Boolean), `section_key` (unique `academic_period::lowercase(name)`).
3. **`x_2320703_internma_enrollment` (`Student Enrollment`):** `student` (Ref `x_2320703_internma_profile`), `section` (Ref `x_2320703_internma_section`), `academic_period` (Ref, synced from section), `status` (`active` | `transferred` | `dropped` | `completed`), `enrolled_at`, `enrolled_by`, `status_reason`, `active_enrollment_key` (unique `student::academic_period` when `active`, `''` otherwise).
4. **`x_2320703_internma_assignment_log` (`Adviser Assignment Log` — Append-Only):** `application`, `action_type` (`auto_assigned` | `manual_fallback` | `manual_assigned` | `reassigned`), `previous_adviser`, `new_adviser`, `section`, `academic_period`, `acted_by`, `acted_at`, `reason`. (`update: false`, `delete: false`).
5. **`x_2320703_internma_managed_account` (`Managed Account`):** `user` (Ref `sys_user`, unique, immutable), `account_type` (`student` | `adviser`), `ownership_source` (`provisioned` | `associated`, immutable), `status` (`active` | `inactive`), `managed_by`, `managed_at`, `last_action_reason`. **Service-only mutations** (direct GlideRecord writes are blocked by `managed-account-before.ts`).

---

## 2. Server-Side Service Contracts (Call from Portal Widget `serverScript`s)

All 4 Script Includes are `package_private` and `clientCallable: false`. Instantiate them directly inside scoped Service Portal widget `serverScript`s (`new InternMatchAcademicService()`, etc.). Every method returns `{ ok: true, data|... }` or `{ ok: false, error: '...' }`. Pagination defaults to `page = 1`, `pageSize = 20` (clamped `1..50`).

### 2.1 `InternMatchAcademicService`
| Method | Allowed Roles | Input DTO / Args | Output / Behavior |
|---|---|---|---|
| `listPeriods(filters)` | Admin (all), Adviser/Student (`active`/`closed` only) | `{ status?, academic_year?, page?, pageSize? }` | `{ ok, data: { items[], total, page, pageSize, totalPages } }` |
| `getCurrentPeriod()` | Any InternMatch role | none | `{ ok: true, data: period \| null, ambiguous: false }` or `{ ok: false, ambiguous: true, error }` |
| `createPeriod(dto)` | Admin only | `{ name?, academic_year, semester, start_date, end_date, status?, is_current? }` | `{ ok, data: period }` |
| `updatePeriod(periodId, dto)` | Admin only | `periodId`, `{ name?, start_date?, end_date? }` | `{ ok, data: period }` (blocked if `closed`) |
| `setPeriodStatus(periodId, status, isCurrent)` | Admin only | `periodId`, `'draft'\|'active'\|'closed'`, `boolean` | Switches `is_current` safely with compensating restore if update fails |
| `listSections(periodId, filters)` | Admin (all), Adviser (assigned only), Student (enrolled only) | `periodId?`, `{ active?, search?, page?, pageSize? }` | `{ ok, data: { items[], total, page, pageSize, totalPages } }` |
| `createSection(dto)` | Admin only | `{ name, academic_period, program, year_level, primary_adviser?, active? }` | `{ ok, data: section }` |
| `updateSection(sectionId, dto)` | Admin only | `sectionId`, `{ name?, program?, year_level?, primary_adviser?, active? }` | `{ ok, data: section }` |
| `assignPrimaryAdviser(sectionId, adviserUserId)` | Admin only | `sectionId`, `adviserUserId` | Updates section only; **never** rewrites existing applications |

### 2.2 `InternMatchEnrollmentService`
| Method | Allowed Roles | Input DTO / Args | Output / Behavior |
|---|---|---|---|
| `listEnrollments(filters)` | Admin (all), Adviser (assigned sections), Student (own) | `{ academic_period?, section?, status?, student?, page?, pageSize? }` | `{ ok, data: { items[], total, page, pageSize, totalPages } }` |
| `getActiveEnrollmentForStudent(profileId, periodId?)` | Admin, Owning Student, Assigned Adviser | `profileId`, `periodId?` (defaults to current active period) | `{ ok, data: enrollment \| null }` |
| `enrollStudent(profileId, sectionId)` | Admin only | `profileId`, `sectionId` | Creates `active` enrollment + syncs `profile.program` & `profile.year_level` (`{ ok, profileSynced, syncedProgram, syncedYearLevel, data }`) |
| `transferStudent(enrollmentId, newSectionId, reason)` | Admin only | `enrollmentId`, `newSectionId`, non-empty `reason` | Pre-validates, marks old `transferred`, inserts new `active` (with compensating restore on failure), re-syncs profile without rewriting existing apps |
| `deactivateEnrollment(enrollmentId, targetStatus, reason)` | Admin only | `enrollmentId`, `'dropped'\|'completed'`, `reason` | Marks inactive, clears `active_enrollment_key`, unlocks student self-edits to `program`/`year_level` |

### 2.3 `InternMatchAccountService`
| Method | Allowed Roles | Input DTO / Args | Output / Behavior |
|---|---|---|---|
| `listManagedUsers(filters)` | Admin only | `{ account_type?, status?, ownership_source?, search?, page?, pageSize? }` | `{ ok, data: { items[], total, page, pageSize, totalPages } }` (never returns passwords) |
| `createManagedUser(dto)` | Admin only | `{ user_name, first_name, last_name, email, targetRole: 'student'\|'adviser', initializeProfile?, program?, year_level?, skills?, interests?, availability? }` | `{ ok, userId, userName, managedAccountId, profileId, accountType, ownershipSource: 'provisioned', passwordNeedsReset: true, temporaryPassword }` *(display `temporaryPassword` **once only** in UI modal; never store/log it!)* |
| `associateExistingUser(userId, accountType, reason)` | Admin only | `userId`, `'student'\|'adviser'`, `reason` | Blocks privileged & unrelated-role users; registers `ownership_source = 'associated'` |
| `assignAllowedRole(userId, roleName)` | Admin only | `userId`, `'x_2320703_internma.student'\|'x_2320703_internma.adviser'` | Requires existing `managed_account` record; hard-denies all other roles |
| `setUserActive(userId, active, reason)` | Admin only | `userId`, `boolean`, `reason` | `provisioned`: toggles `sys_user.active` + `managed_account.status`; `associated`: toggles `managed_account.status` **only** (`globalAccountModified: false`) |

### 2.4 `InternMatchAssignmentService`
| Method | Allowed Roles | Input DTO / Args | Output / Behavior |
|---|---|---|---|
| `listExceptionQueue(page, pageSize)` | Admin only | `page`, `pageSize` | Paginated `submitted` + `manual_fallback` applications with `assignment_exception_reason` |
| `manualAssignAdviser(appId, adviserId, reason)` | Admin only | `appId`, `adviserId`, `reason` | Transitions `submitted -> under_adviser_review`, logs `manual_assigned`, triggers Approval Flow event once |
| `reassignAdviser(appId, newAdviserId, reason)` | Admin only | `appId`, `newAdviserId`, mandatory non-empty `reason` | Permitted only in `under_adviser_review`, `awaiting_information`, `approved` (blocks terminal states/outcomes); logs `reassigned`, emits 1 event for new adviser, revokes old adviser access immediately |
| `getAssignmentHistory(appId)` | Admin (all), Assigned Adviser (assigned apps only) | `appId` | `{ ok, data: logItems[] }` ordered by `acted_at` desc |

---

## 3. Mandatory Phase 4 Portal Scope & Observations from Phase 3 Manual Testing

### 3.1 Five Specific UI Observations Recorded During Phase 3 Browser Testing (Must Fix in Phase 4)
1. **Role-Appropriate Portal Navigation (`portal-shell.now.ts`):** Institutional Admin navigation currently still displays student-specific **Profile** and **Applications** links (even though `im_profile` now denies access server-side). Hide student-only nav links for `im_admin` / `im_adviser` and expose role-specific navigation while preserving all server-side authorization checks.
2. **Dynamic Academic Period Context (No Hardcoded `2026–2027`):** Academic year labels currently display hardcoded `2026–2027` even when another academic period (e.g., `2099–2100`) is active. Replace all hardcoded term strings with `InternMatchAcademicService.getCurrentPeriod()`.
3. **Remove Outdated Member 3 Downstream Notice:** `adviser-review.now.ts` still displays the legacy Member 3 downstream workflow placeholder notice; remove it once full adviser actions are wired in the portal.
4. **Complete Adviser Portal Actions:** Integrate **Request Information**, **Approve**, **Reject** (mandatory reason), **Evidence Verification**, **Placement Confirmation** (`host_accepted`, `host_acceptance_ref`, `institutional_verified`), and **Placement Outcomes** (`completed`, `not_placed`) directly into `im_adviser` using `GlideRecordSecure` (reusing existing `application-before.ts` and `evidence-before.ts` guards).
5. **Complete Institutional Administrator Portal Interfaces:** Build portal views (inside `/internmatch`, preserving Phase 2 server-side pagination, `GlideAggregate`, and lazy detail loading) for:
   - Academic Period management (create, edit, activate, switch current, close)
   - Section management & Primary Adviser assignment
   - Managed Student & Adviser Account management (create with one-time temporary password modal, associate eligible existing users, activate/deactivate)
   - Student Enrollment, Section Transfer (mandatory reason), and Enrollment Deactivation
   - Manual Assignment Exception Queue (`listExceptionQueue` + `manualAssignAdviser`)
   - Exceptional Adviser Reassignment (`reassignAdviser` with mandatory reason + `getAssignmentHistory` audit viewer)
   - Application oversight and institutional reports/KPI dashboard

### 3.2 Student Portal Updates
- Display read-only official academic context (current Academic Period, enrolled Section, and Primary Adviser) on `im_profile` and `im_home`.
- Disable `program` and `year_level` inputs on `im_profile` with a clear institutional badge when an active official enrollment exists (matching the server-side lock already enforced by `profile-before.ts`), while keeping `skills`, `interests`, `availability`, resume upload, consent, and all browsing/application/evidence/resubmission/withdrawal workflows intact.

---

## 4. Compatibility & Boundaries for Phase 4 & Phase 5

- **Phase 2 Performance Preservation:** Every new list/table view in Phase 4 must use server-side pagination (`page`, `pageSize <= 50`), `GlideAggregate` counts, and lazy detail loading (never unbounded `GlideRecord` loops).
- **Phase 5 AI Compatibility (Jeremiah):** Preserve all `x_2320703_internma_profile` extraction fields, `InternMatchDocumentProcessor`, `IM – Extract Student Resume` flow, `InternMatchEligibilityService.checkEligibility()` / `checkEligibilityBatch()` / `saveValidatedRecommendation()`, and `x_2320703_internma_rec` unchanged.
- **Known Limitations Carried Into Phase 4:**
  - Interactive first-login password-reset browser flow for a newly `createManagedUser()`-provisioned account should be verified in Phase 4 when the Admin Account Provisioning modal is built.
  - `transferStudent()` and `setPeriodStatus()` use compensating recovery rather than atomic multi-table DB transactions; Phase 4 UI must display any returned `warning` or compensation error message clearly to the administrator.
  - Do not run `now-sdk install --reinstall` or weaken `ws_access=false`, `package_private`, or `delete=false` constraints.
