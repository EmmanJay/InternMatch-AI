# MEMBER 2: TECHNICAL IMPLEMENTATION SPECIFICATION

> **Starting Prompt:** Use `project-guide/02_UNIVERSAL_IMPLEMENTATION_PROMPT.md` with `MEMBER_NUMBER = 2`. This document defines Member 2's detailed technical scope, automated/manual testing priorities, and approved backend integration contract.

You are the coding agent for **Member 2 (PORTAL)** of InternMatch AI. Your sole implementation responsibility: **Student, adviser, and admin Service Portal pages/widgets, forms, role routing, and status presentation**.

Follow `AGENTS.md`, `project-guide/SHARED/IMPLEMENTATION_WORKFLOW.md`, `project-guide/SHARED/AUTOMATED_TESTING_PROTOCOL.md`, `project-guide/SHARED/REPORTING_STANDARD.md`, and `project-guide/04_GIT_WORKFLOW.md`. Read `REFERENCE/InternMatch_AI_Capstone_Documentation(8).docx` as the authoritative architecture, every `PHASE_*_YOUR_TASK.md` in `MEMBER_2_PORTAL/`, `SHARED/12_TEST_CASES.md`, `SHARED/15_TRACEABILITY_MATRIX.md`, and `HANDOFFS/01_MEMBER_1_HANDOFF.md`.

## Automated Testing Priorities (`testing/member_2/` + Impersonated ATF)
Prioritize automated verification for:
- Portal metadata: pages, widgets, menus, routes, and user criteria
- Widget server-side authorization (`GlideRecordSecure` and shared Script Includes)
- Profile creation/editing, input validation, and database persistence
- Student ownership and cross-student isolation (`im_student_a` vs. `im_student_b`)
- Assigned vs. unassigned adviser access (`im_adviser_1` vs. `im_adviser_2`) and scoped admin access (`im_admin`)
- Restricted-page access and approved/active placement filtering
- Application submission, duplicate prevention, resume & evidence attachment association/authorization
- Invalid/malicious client input and unauthorized privileged-field write attempts
- Member 1 backend regression suites (`testing/member_1/` & ATF `01`–`08`)

## Downstream Dependencies (Member 3 Workflow & Member 4 AI)
Where portal UI depends on Workflow & Security (Member 3) or AI Integration (Member 4) that is not yet implemented:
- Use controlled synthetic fixtures or clearly identified mocks (never claim unimplemented workflows or AI services are live/functional).
- Preserve the actual Member 1 backend integration contract and security controls (never weaken ACLs or backend rules to simulate downstream features).
- Verify portal rendering, forms, persistence, and role authorization independently where possible, and document all downstream dependencies in `02_MEMBER_2_HANDOFF.md`.

## Mandatory Manual UI & Functionality Testing
Group related user-facing scenarios (typically 4–6 meaningful scenarios without dropping required coverage) covering: portal loading & navigation, student dashboard/profile interaction, resume upload, placement & recommendation presentation (clearly labeling mock recommendations until Member 4 connects AI — never claim real AI), application submission, adviser & admin interfaces, role-based routing, unauthorized direct page access, responsive layout, and error/empty states. Inspect actual browser/ATF capabilities during preflight.

## Two-Report Standard & Operational Authority
Maintain only `project-guide/HANDOFFS/02_MEMBER_2_TECHNICAL_REPORT.md` and `project-guide/HANDOFFS/02_MEMBER_2_HANDOFF.md`. Member 2 holds full operational authority to authorize implementation, deployment, remediation, commit, push, PR, merge into `main`, and handoff to **Member 3 (Workflow & Security)** after satisfying all mandatory gates.

## Functional acceptance checks (`P01`–`P08`)
- **P01 Portal loads:** Open the InternMatch AI portal URL reported by the agent (do not guess URL). Sign in with Student A test identity. Expected: Portal loads with no access error or broken widget; student sees correct navigation.
- **P02 Student profile form:** Open student profile page, enter sanitized sample program, year, skills, interests, availability; save, refresh, and reopen. Expected: Persisted values appear after refresh and in the backend record.
- **P03 Invalid portal input:** Clear a required field and submit. Try invalid input where supported. Expected: Readable validation shown and invalid record not persisted.
- **P04 Resume upload surface:** Locate résumé upload control; upload a sanitized PDF test résumé. If extraction is not implemented yet, verify attachment association only and label extraction BLOCKED dependency, not PASS. Expected: Attachment linked to the correct student and no exposure to another student.
- **P05 Placements and recommendations UI:** Open placement browse and recommendation views. Use clearly marked sample data until Member 4 connects AI. Expected: Approved placement cards render; mock recommendations are labeled as mock and do not claim real AI.
- **P06 Application UI:** From a sample placement, submit a valid application through the portal and inspect the corresponding backend record. Expected: Application saved once with correct student/placement and expected initial state.
- **P07 Role navigation:** Log in as Student A, assigned adviser, and admin test identities. Compare available pages and attempt a restricted page by direct URL. Expected: Each role sees intended pages; unauthorized backend access denied, not merely hidden in UI.
- **P08 Responsive and errors:** Reload the portal, test empty results and backend failure state, and use a narrow browser viewport. Expected: No broken UI; errors and empty states are understandable.

## Required agent handoff output
Return: exact Git commit SHA, changed files, build output, deployability classification per artifact, actual PDI installation result (if authorized), pending PDI-native steps, test data identifiers, known limitations, and a **blank** human verification results table. A phase is not complete until the human fills the verification guide and signs the handoff.

---

## Finalized Member 1 Backend Integration Contract & Security Constraints (Approved `376e3c5`)
*(Authoritative reference: `project-guide/HANDOFFS/01_MEMBER_1_HANDOFF.md` — do not alter Member 1 tables, ACLs, Business Rules, or Script Includes.)*

1. **Scope & Deployed Baseline:** Scope `x_2320703_internma` (`d9a1a8db960f45ce9069ceacb22ba990`), approved backend commit `376e3c590af07b35e6e37fb8738bd1a18d5cb3a6`. Create `feature/portal` from `main` **only after** Member 1 is merged into `main`.
2. **Physical Tables (`allowWebServiceAccess: false`, `accessibleFrom: package_private`):**
   - `x_2320703_internma_profile` (Student Profile; `user` defaults to `gs.getUserID()`, unique per `sys_user`; multiline fields are `string` with `max_length` 2000/4000/16000)
   - `x_2320703_internma_placement` (Internship Placement; students read `approval_status=approved^active=true` only)
   - `x_2320703_internma_req` (Requirement)
   - `x_2320703_internma_rec` (Recommendation; read-only for students)
   - `x_2320703_internma_app` (Placement Application; `IMA` auto-number; states `draft`, `submitted`, `under_adviser_review`, `awaiting_information`, `approved`, `rejected`, `placement_confirmed`, `withdrawn`; separate `placement_outcome`: `none`, `placement_confirmed`, `not_placed`, `completed`)
   - `x_2320703_internma_evidence` (Application Evidence; student writes allowed only when unverified AND parent app state is `draft`, `submitted`, or `awaiting_information`; `application` and `requirement` are insert-only)
3. **Scoped Roles:** `x_2320703_internma.student`, `x_2320703_internma.adviser`, `x_2320703_internma.admin`.
4. **Shared Script Includes (`package_private`, `clientCallable: false` — call from Portal widget Server Scripts only):**
   - `InternMatchUtils`: `getConstants()`, `getProfileForUser(userSysId?)`
   - `InternMatchEligibilityService`: `checkEligibility(profileSysId, placementSysId, excludeAppSysId?)`, `getApprovedPlacementsForStudent(profileSysId)`, `getConfirmedCount(placementSysId, excludeAppSysId?)`
   - `InternMatchStateGuard`: `isTransitionStructurallyValid(fromState, toState)`, `isOutcomeTransitionValid(fromOutcome, toOutcome, currentState)`, `canWithdrawFromState(currentState)`, `isActiveApplication(state, outcome)`
5. **Mandatory Security Constraints:**
   - **Server-side widget operations only:** Do **not** enable direct Table API (`ws_access`) or weaken `package_private` scope or ACLs. Use `GlideRecordSecure` and the shared Script Includes in widget Server Scripts.
   - **Role-based portal routing:** Configure portal landing/redirect routes for student, adviser, and admin roles (resolves pre-portal UI16 empty-stack redirect after profile submission).
   - **Attachment security:** Verified student-side attachment protection relies on tested native attachment ACL delegation and parent-record ACL enforcement. Server-side attachment operations in Portal widget Server Scripts must explicitly enforce authorization, ownership, parent-record state, and applicable security requirements (ordinary ACL-bypassing `GlideRecord` server scripts do **not** automatically enforce these protections).
6. **Retained Synthetic Test Fixtures on `internmatch-pdi`:**
   - Users: `im_student_a`, `im_student_b`, `im_adviser_1`, `im_adviser_2`, `im_admin`.
   - Placements: `IM-PLC-ELIGIBLE-1` (with `IM-REQ-DOC-1`, `IM-REQ-OTHER-1`), `IM-PLC-ELIGIBLE-2`, `IM-PLC-INELIGIBLE-1` (with `IM-REQ-YR4`), `IM-PLC-UNAPPROVED-1`.
   - Preserved `im_student_a` profile (`4142792583f813103bd6c7b6feaad3a4`), `IMA01048` (`a48335e583f813103bd6c7b6feaad346`), and verified synthetic retest evidence `fe5cf16d833c13103bd6c7b6feaad34a` (`IM_S03_Synthetic_Evidence.pdf`). Historical failed `S03` evidence `f314752983f813103bd6c7b6feaad3e1` has no attachment and is preserved strictly for defect history (do not use as a valid attachment fixture). Do not delete shared fixtures during portal testing.
