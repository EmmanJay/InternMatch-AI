# InternMatch AI — Member 3 Self-Contained Technical Reference

> **Authoritative Source:** Verified directly against integrated `main` (`074a48f39f820722200642c3f8b4d2733a101e0b`) and live deployed PDI build (`247728f2841ac711e8aca6b1b45e3bf5c1b57be6`). Do not invent any identifier outside this reference.

## Table of Contents
1. [Application Identity & Scope](#1-application-identity--scope)
2. [Physical Tables, Fields & Exact Choice Values](#2-physical-tables-fields--exact-choice-values)
3. [Scoped Roles & ACL Summary](#3-scoped-roles--acl-summary)
4. [Application State Machine & Actor Authorization Matrix](#4-application-state-machine--actor-authorization-matrix)
5. [Placement Outcomes & Confirmation Prerequisites](#5-placement-outcomes--confirmation-prerequisites)
6. [Backend Business Rule Contracts](#6-backend-business-rule-contracts)
7. [Shared Script Include API Contracts](#7-shared-script-include-api-contracts)
8. [Member 2 Service Portal Routes & Widget Contracts](#8-member-2-service-portal-routes--widget-contracts)
9. [Member 4 AI Integration Contracts (What Kean Prepares)](#9-member-4-ai-integration-contracts-what-kean-prepares)
10. [Retained Synthetic Fixtures on PDI](#10-retained-synthetic-fixtures-on-pdi)
11. [Known Limitations & Mandatory Pre-Release Security Blockers](#11-known-limitations--mandatory-pre-release-security-blockers)

---

## 1. Application Identity & Scope
- **Shared PDI URL:** `https://dev488399.service-now.com`
- **Portal URL:** `https://dev488399.service-now.com/internmatch` (`sp_portal` `sys_id: 11d402e146fa43949975104170103265`)
- **Application Name:** `InternMatch AI`
- **Application Scope:** `x_2320703_internma` (`sys_id: d9a1a8db960f45ce9069ceacb22ba990`)
- **Access Policy:** All 6 custom tables have `accessibleFrom: package_private` and `allowWebServiceAccess: false` (`ws_access = false`). **Never enable `ws_access` or broaden scope access.**
- **Native Source Control:** Disconnected by policy. Do **not** connect the PDI to GitHub.

---

## 2. Physical Tables, Fields & Exact Choice Values

### 2.1 `x_2320703_internma_profile` (Student Profile — Display: `user`, Unique index on `user`)
| Field | Type | Mandatory / Notes | Exact Choices (if dropdown) |
|---|---|---|---|
| `user` | Reference (`sys_user`) | Mandatory, Unique, default `javascript:gs.getUserID();` | — |
| `program` | String (120) | Mandatory | — |
| `year_level` | Integer (1–6) | Mandatory | — |
| `skills` | String (4000) | Mandatory | — |
| `interests` | String (2000) | Mandatory | — |
| `preferred_industry` | String (120) | Optional | — |
| `preferred_location` | String (120) | Optional | — |
| `availability` | String (200) | Mandatory | — |
| `profile_status` | String (40) | System-set `ready_for_review` on valid save | `draft`, `ready_for_review` |
| `consent_given` | Boolean | Default `false` | — |
| `consent_timestamp` | DateTime | System-stamped when `consent_given=true` | — |
| `extraction_status` | String (40) | System-managed (admin/System Flow only) | `not_started`, `processing`, `completed`, `verified`, `failed` |
| `extraction_error` | String (2000) | System-managed | — |
| `extracted_data_json` | String (16000) | System-managed | — |
| `last_extracted_at` | DateTime | System-managed | — |
| `verified_by_student` | Boolean | Default `false` | — |

### 2.2 `x_2320703_internma_placement` (Internship Placement — Display: `title`)
| Field | Type | Mandatory / Notes | Exact Choices |
|---|---|---|---|
| `organization` | String (160) | Mandatory | — |
| `title` | String (160) | Mandatory | — |
| `description` | String (4000) | Optional | — |
| `skills_required` | String (4000) | Mandatory | — |
| `program_required` | String (120) | Optional | — |
| `min_year_level` | Integer (1–6) | Default `1` | — |
| `location` | String (120) | Optional | — |
| `deadline` | Date | Mandatory | — |
| `capacity` | Integer (>=1) | Mandatory, default `1` | — |
| `approval_status` | String (40) | Default `draft`; students only read `approved` + `active=true` | `draft`, `approved`, `closed` |
| `active` | Boolean | Default `true` | — |

### 2.3 `x_2320703_internma_req` (Requirement — Display: `name`)
| Field | Type | Mandatory / Notes | Exact Choices |
|---|---|---|---|
| `placement` | Reference (`x_2320703_internma_placement`) | Mandatory | — |
| `name` | String (160) | Mandatory | — |
| `mandatory` | Boolean | Default `true` | — |
| `description` | String (2000) | Optional | — |
| `requirement_type` | String (40) | Default `other` | `skill`, `program`, `year_level`, `document`, `other` |
| `min_value` | String (200) | Optional threshold | — |

### 2.4 `x_2320703_internma_rec` (Recommendation — Display: `placement`)
- Fields: `student` (Ref `profile`), `placement` (Ref `placement`), `score` (Decimal), `eligible` (Boolean), `reasoning` (String 4000), `matching_skills` (String 2000), `missing_requirements` (String 2000), `generated_at` (DateTime), `status` (`generated`, `failed`), `error_message` (String 2000).
- **Write Rule:** Must ONLY be persisted through `InternMatchEligibilityService.saveValidatedRecommendation(payload)` (Member 4).

### 2.5 `x_2320703_internma_app` (Placement Application — Display: `number`, Auto-number `IMA` 1000/5 digits)
| Field | Type | Notes | Exact Choices / Rules |
|---|---|---|---|
| `number` | String (40) | Read-only auto-number `IMA#####` | System-managed |
| `student` | Reference (`profile`) | Mandatory, insert-only | — |
| `placement` | Reference (`placement`) | Mandatory, insert-only | — |
| `adviser` | Reference (`sys_user`) | **Admin-only write** | — |
| `state` | String (40) | Default `draft` | `draft`, `submitted`, `under_adviser_review`, `awaiting_information`, `approved`, `rejected`, `placement_confirmed`, `withdrawn` |
| `placement_outcome` | String (40) | Default `none` (separate from `state`) | `none`, `placement_confirmed`, `not_placed`, `completed` |
| `reason` | String (2000) | Adviser/Admin decision or rejection reason | Required on `rejected` |
| `adviser_request_notes` | String (2000) | Assigned Adviser/Admin | Required on `under_adviser_review -> awaiting_information` |
| `student_resubmission_notes` | String (2000) | Owning Student only | Required on `awaiting_information -> under_adviser_review` |
| `withdrawal_reason` | String (2000) | Owning Student only | Required on `withdrawn` |
| `submitted_at` | DateTime | System-managed (BR stamps on first `submitted`) | — |
| `decision_at` | DateTime | System-managed (BR stamps on `approved`/`rejected`) | — |
| `resubmitted_at` | DateTime | System-managed (BR stamps on `awaiting_information -> under_adviser_review`) | — |
| `host_accepted` | Boolean | Assigned Adviser/Admin | Required `true` for `placement_confirmed` |
| `host_acceptance_ref` | String (200) | Assigned Adviser/Admin | Required non-empty for `placement_confirmed` |
| `institutional_verified` | Boolean | Assigned Adviser/Admin | Required `true` for `placement_confirmed` |
| `confirmed_by` / `confirmed_at` | Ref / DateTime | System-managed (BR stamps on `placement_confirmed`) | — |
| `outcome_at` | DateTime | System-managed (BR stamps on outcome change) | — |
| `last_reminder_at` / `reminder_count` | DateTime / Int | System-managed (updated by `InternMatchPendingService.recordReminderSent()`) | — |
| `active_pair_key` | String (80) | Unique index `idx_im_app_active_pair_unique`; cleared on terminal states/outcomes | System-managed |

### 2.6 `x_2320703_internma_evidence` (Application Evidence — Display: `requirement`)
- Fields: `application` (Ref `app`, insert-only), `requirement` (Ref `req`, insert-only), `submitted_notes` (String 2000, student-writable when unverified & editable state), `verified` (Boolean, default `false`, Adviser/Admin write), `reviewer` (Ref `sys_user`, BR-stamped), `verified_at` (DateTime, BR-stamped), `notes` (String 2000, Adviser/Admin reviewer notes).

---

## 3. Scoped Roles & ACL Summary
- **`x_2320703_internma.student`:** Own Profile (create/read/write), approved+active Placements & Requirements (read), own Recommendations (read), own Applications (create/read/write permitted fields), own Evidence (create/read; write **only** when `verified` is `'0'`/`'false'` AND parent app `state` in `draft`/`submitted`/`awaiting_information`).
- **`x_2320703_internma.adviser`:** Placements & Requirements (read), assigned students' Profiles & Recommendations (read), **explicitly assigned** Applications (`adviser == gs.getUserID()`) & linked Evidence (read/write).
- **`x_2320703_internma.admin`:** Full catalog management, explicit adviser assignment (`adviser` field), administrative oversight, and `InternMatchPendingService` execution.

---

## 4. Application State Machine & Actor Authorization Matrix

**CRITICAL (Verified in `application-before.ts`):** Every transition below is strictly enforced server-side even if ACLs are bypassed. **Never use a System-context Flow to attempt transitions restricted to the owning student or assigned adviser!**

| From State | To State | Allowed Actor (`application-before.ts`) | Required Field(s) | Auto-Stamped by BR |
|---|---|---|---|---|
| *(New)* | `draft` or `submitted` | Owning Student (or Platform Admin) | Eligible profile + active approved placement + no duplicate active app | `submitted_at` (if `submitted`), `active_pair_key` |
| `draft` | `submitted` | **Owning Student ONLY** | Re-checks eligibility | `submitted_at` |
| `submitted` | `under_adviser_review` | **InternMatch Admin ONLY** (`isAdmin`) | `adviser` must be populated | — |
| `under_adviser_review` | `awaiting_information` | **Explicitly Assigned Adviser ONLY** (`previous.adviser == gs.getUserID()`) | `adviser_request_notes` non-empty | — |
| `awaiting_information` | `under_adviser_review` | **Owning Student ONLY** (`isOwnerStudent`) | `student_resubmission_notes` non-empty | `resubmitted_at` |
| `under_adviser_review` | `approved` | **Explicitly Assigned Adviser ONLY** | — | `decision_at` |
| `under_adviser_review` | `rejected` | **Explicitly Assigned Adviser ONLY** | `reason` non-empty | `decision_at`, clears `active_pair_key` |
| `approved` | `placement_confirmed` | **Assigned Adviser OR InternMatch Admin** | `host_accepted=true`, `host_acceptance_ref` non-empty, `institutional_verified=true`, ALL mandatory `document` & `other` evidence `verified=true`, re-checks eligibility & capacity | `confirmed_by`, `confirmed_at`, `placement_outcome='placement_confirmed'`, `outcome_at` |
| `submitted` / `under_adviser_review` / `awaiting_information` | `withdrawn` | **Owning Student ONLY** | `withdrawal_reason` non-empty *(blocked from `approved` & terminal states!)* | Clears `active_pair_key` |

---

## 5. Placement Outcomes & Confirmation Prerequisites
- `placement_outcome` is **strictly separate** from `state` (`not_placed` and `completed` are **rejected** if set on `state`).
- **Actor:** Assigned Adviser or InternMatch Admin.
- **Rules:**
  - `placement_confirmed` outcome is set **only** via `approved -> placement_confirmed` transition.
  - `completed` outcome is allowed **only** when `state == 'placement_confirmed'`.
  - `not_placed` outcome is allowed when `state` is in `under_adviser_review`, `approved`, `rejected`, or `placement_confirmed`.
  - Once `not_placed` or `completed` is recorded, it is **non-reversible** (cannot change `state` or revert `placement_outcome`), and `active_pair_key` is cleared.

---

## 6. Backend Business Rule Contracts
- **Fail-Closed:** All Member 1 Before BRs catch exceptions and abort the write.
- **Evidence BR (`evidence-before.ts`):** Requires `requirement.placement == application.placement`; blocks reassigning `application`/`requirement`; blocks students from editing verified evidence or setting `verified`/`reviewer`/`verified_at`/`notes`; stamps/clears `reviewer` & `verified_at` automatically when adviser/admin toggles `verified`; blocks student/adviser record deletion.
- **Inactive Attachment Guard:** Scoped BR `IM - Protect Verified Evidence Attachmen` (`aae15368860f490d961132ea2c800d4e`) is intentionally **`active: false`** because ServiceNow refuses cross-scope `setAbortAction(true)` on global `sys_attachment`. **Do NOT reactivate it.**

---

## 7. Shared Script Include API Contracts (`package_private`, `clientCallable: false`)
All 4 Script Includes are callable **only** from inside scope `x_2320703_internma`:

1. **`InternMatchUtils`**:
   - `getConstants()` -> returns `{ TABLES, ROLES, PROFILE_STATUS, EXTRACTION_STATUS, PLACEMENT_APPROVAL, APP_STATE, PLACEMENT_OUTCOME }`
   - `getProfileForUser(userSysId?)` -> returns `{ sys_id, user, program, year_level, ... }` or `null`
2. **`InternMatchEligibilityService`**:
   - `checkEligibility(profileSysId, placementSysId, excludeAppSysId?)` -> `{ eligible, missingRequirements[], remainingCapacity }`
   - `getApprovedPlacementsForStudent(profileSysId)` -> array of approved+active placements with eligibility
   - `getConfirmedCount(placementSysId, excludeAppSysId?)` -> integer count of `placement_confirmed` apps
   - `saveValidatedRecommendation(payload)` -> validates eligibility & persists `x_2320703_internma_rec` (Member 4)
3. **`InternMatchStateGuard`**:
   - `isTransitionStructurallyValid(fromState, toState)` -> boolean
   - `isOutcomeTransitionValid(fromOutcome, toOutcome, currentState)` -> boolean
   - `canWithdrawFromState(currentState)` -> boolean
   - `isActiveApplication(state, outcome)` -> boolean
   - `computeActivePairKey(profileId, placementId, state, outcome)` -> string
4. **`InternMatchPendingService`** *(requires Admin or System User non-interactive context)*:
   - `getPendingAdviserReviewApplications(staleDays?, reminderCooldownHours?)` -> defaults: `staleDays=3`, `cooldownHours=24`; returns array of pending `under_adviser_review` app descriptors
   - `getAwaitingInformationApplications(staleDays?, reminderCooldownHours?)` -> defaults: `staleDays=3`, `cooldownHours=24`; returns array of pending `awaiting_information` app descriptors
   - `recordReminderSent(appSysId)` -> stamps `last_reminder_at` and increments `reminder_count`

---

## 8. Member 2 Service Portal Routes & Widget Contracts (Integrated `074a48f`, Deployed `247728f`)
- **Portal URL Suffix:** `/internmatch` — **7 pages, 9 widgets** (verified against `servicenow-app/src/fluent/portal/*.ts` at `074a48f`):
  | Page ID (`sp_page.id`) | Widget ID (`sp_widget.id`) | Access / Role |
  |---|---|---|
  | `im_home` | `im-role-home` | Authenticated role-aware landing |
  | `im_profile` | `im-student-profile` | `.student`, `.admin` |
  | `im_placements` | `im-placements-browse` | `.student`, `.adviser`, `.admin` |
  | `im_applications` | `im-student-applications` | `.student`, `.admin` |
  | `im_adviser` | `im-adviser-review` | `.adviser`, `.admin` |
  | `im_admin` | `im-admin-dashboard` | `.admin` |
  | `im_login` | `im-login` | `public: true` |
  - **Shell Widgets:** `im-portal-header`, `im-portal-footer` (no page named `im_student` exists).
- **Key Handoff Hooks for Member 3:**
  1. `im-placements-browse` (`apply` action) inserts `x_2320703_internma_app` with `state = 'submitted'`.
  2. `im-student-applications` (`resubmit` action) writes `student_resubmission_notes` while `state == 'awaiting_information'` *(note: `resubmitted_at` is admin-only by ACL, so `GlideRecordSecure` skips it for students and Member 1's BR stamps `resubmitted_at` automatically when `state` transitions `awaiting_information -> under_adviser_review` under the owning student's session!)*.
  3. `im-student-applications` already supports student Application Evidence CRUD + PDF/PNG/JPG attachment upload/remove (editable in `draft`/`submitted`/`awaiting_information`; verified evidence locked) and student withdrawal (`withdrawal_reason` + `state = 'withdrawn'`).
  4. `im-adviser-review` displays assigned applications, student qualifications, `student_resubmission_notes`, evidence verification status, `submitted_notes`, and attachment download links.
  5. `im-admin-dashboard` counts actionable unassigned apps (`adviser` empty AND `state IN (submitted, under_adviser_review, awaiting_information)`).

---

## 9. Member 4 AI Integration Contracts (What Kean Prepares)
- **Phase 2 Trigger Contract (`IM – Extract Student Resume` Flow):**
  - Trigger: `x_2320703_internma_profile` resume attachment upload / extraction request when `consent_given == true` and `extraction_status != 'processing'`.
  - Runs as **System User** (so it can update system-managed `extraction_status`, `extraction_error`, `extracted_data_json`, `last_extracted_at`).
  - Calls scoped Script Include hook **`InternMatchDocumentProcessor.processResume(profileSysId, attachmentSysId)`**.
  - Kean creates a **clearly marked non-production contract stub** (returning structured `{ success: false, status: 'failed', error: 'AI extraction service pending Member 4 integration', data: null }` by default, plus a controlled synthetic test mode for verifying Processing -> Completed / Failed transitions without hardcoding fake student qualifications into production!).

---

## 10. Retained Synthetic Fixtures on PDI (DO NOT DELETE OR RESET)
- **Users (`sys_user`):**
  - `im_student_a` (`cb9a8ded837413103bd6c7b6feaad3d7`) — `x_2320703_internma.student`
  - `im_student_b` (`df9acded837413103bd6c7b6feaad311`) — `x_2320703_internma.student`
  - `im_adviser_1` (`579acded837413103bd6c7b6feaad31b`) — `x_2320703_internma.adviser`
  - `im_adviser_2` (`df9acded837413103bd6c7b6feaad324`) — `x_2320703_internma.adviser`
  - `im_admin` (`579acded837413103bd6c7b6feaad32e`) — `x_2320703_internma.admin`
- **Placements & Requirements (`[IM-TEST-FIXTURE]`):**
  - `IM-PLC-ELIGIBLE-1` (`b8aa012183b413103bd6c7b6feaad367`) + `IM-REQ-DOC-1` (`38aa012183b413103bd6c7b6feaad36a`, mandatory `document`) + `IM-REQ-OTHER-1` (`34aa012183b413103bd6c7b6feaad36c`, mandatory `other`)
  - `IM-PLC-ELIGIBLE-2` (`f0aa012183b413103bd6c7b6feaad36d`)
  - `IM-PLC-INELIGIBLE-1` (`b0aa012183b413103bd6c7b6feaad36e`) + `IM-REQ-YR4`
  - `IM-PLC-UNAPPROVED-1` (`30aa012183b413103bd6c7b6feaad370`)
- **Retained Records (Do NOT reset or reuse as active workflow test apps):**
  - `im_student_a` Profile `4142792583f813103bd6c7b6feaad3a4`
  - Withdrawn historical apps: `IMA01048` (`a48335e583f813103bd6c7b6feaad346`), `IMA01191`, `IMA01303`
  - Retained verified **Application Evidence record (`x_2320703_internma_evidence`)**: `fe5cf16d833c13103bd6c7b6feaad34a` (`verified: true`, linked to `IMA01048`), with linked **`sys_attachment` record**: `7e5cf16d833c13103bd6c7b6feaad363` (`file_name: IM_S03_Synthetic_Evidence.pdf`)
  - Historical failed `S03` **Application Evidence record (`x_2320703_internma_evidence`)** (DO NOT use as valid fixture): `f314752983f813103bd6c7b6feaad3e1` (has no attachment)

---

## 11. Known Limitations & Mandatory Pre-Release Security Blockers
1. **MANDATORY PRE-RELEASE BLOCKER (Owned by Member 3):** Strict verified `sys_attachment` protection blocking unauthorized upload, replacement, rename, reassociation, deletion, and attachment-content (`sys_attachment_doc`) mutations on `verified == true` Application Evidence for assigned advisers, scoped admins, and relevant ACL-bypassing server scripts (preserving adviser `verified: true -> false` re-verification). Requires separate Emman approval before creating any `global`-scope Business Rule in `IM_M3_Global_Attachment_Guard_v1`. Never claim absolute protection against privileged operations that deliberately call `setWorkflow(false)`.
2. **Non-Atomic Capacity Enforcement:** Single-request capacity blocking is verified; concurrent atomic locking is retained for final team release review.
3. **PDI Email Limitations:** Verify outbound notifications via `sys_email` logs — never assume external email delivery. Inbound email is conditional on PDI email support.
