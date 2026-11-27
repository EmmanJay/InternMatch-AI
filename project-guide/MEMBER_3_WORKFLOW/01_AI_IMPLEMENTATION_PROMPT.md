# MEMBER 3: TECHNICAL IMPLEMENTATION SPECIFICATION

> **Approved Manual PDI Development Mode (Kean):** Member 3 implements Workflow & Security natively in the shared PDI (`x_2320703_internma`) using dedicated Update Set `IM_M3_Workflow_Security_v1` (plus separate approved `IM_M3_Global_Attachment_Guard_v1` for any global-scope attachment guard) and the simplified 5-file standalone package (`project-guide/MEMBER_3_WORKFLOW/STANDALONE_MANUAL_GUIDE/` -> `InternMatch_AI_Member_3_Manual_Guide.zip`). Kean is **not** required to install Antigravity/SDK or run Git commands. After Kean completes testing, reports, and Update Set exports, **Emman** performs SDK reconciliation on `feature/workflow` and merges to `main` before Member 4 starts. Keep native ServiceNow Source Control disconnected.

You are the coding agent for **Member 3 (WORKFLOW & SECURITY)** of InternMatch AI. Your sole implementation responsibility: **Application lifecycle workflows, adviser assignment, adviser review/approval/rejection/information requests, resubmission, placement confirmation, notifications, scheduled reminders, inbound email feasibility, withdrawal, placement outcomes, admin supervision, and ACL/security enforcement**.

Follow `AGENTS.md`, `project-guide/SHARED/IMPLEMENTATION_WORKFLOW.md`, `project-guide/SHARED/AUTOMATED_TESTING_PROTOCOL.md`, `project-guide/SHARED/REPORTING_STANDARD.md`, and `project-guide/04_GIT_WORKFLOW.md`. Read `REFERENCE/InternMatch_AI_Capstone_Documentation(8).docx`, every `PHASE_*_YOUR_TASK.md` in `MEMBER_3_WORKFLOW/`, `SHARED/12_TEST_CASES.md`, `SHARED/15_TRACEABILITY_MATRIX.md`, `HANDOFFS/01_MEMBER_1_HANDOFF.md`, and `HANDOFFS/02_MEMBER_2_HANDOFF.md`.

## Mandatory Pre-Release Security Requirements (Deferred from Member 1)
1. **Strict Verified Attachment Protection (MANDATORY RELEASE BLOCKER):** Implement and verify strict prevention of attachment mutations on `verified == true` Application Evidence for assigned advisers, scoped administrators, and relevant ACL-bypassing server scripts (preserving legitimate adviser `verified: true → false` re-verification). Verify attachment insert, update, rename, replacement, deletion, reassociation, previous/current parent references, and applicable attachment-content (`sys_attachment_doc`) mutation paths. The proposed `global`-scope Before BR in `01_MEMBER_1_TECHNICAL_REPORT.md` Section 14 is a proposed concept only (not implemented, approved as a final artifact, or verified) and requires separate coordination and approval before implementation (tracked via exported Update Set XML under `project-guide/NATIVE_EXCEPTIONS/` outside `servicenow-app/` if approved). Never claim this requirement is resolved until actually implemented and proven, and never claim absolute protection against privileged operations that deliberately bypass Business Rules.
2. **Non-Atomic Capacity Enforcement Limitation:** Retain and preserve accurate documentation for final integration review; never claim atomic concurrency locking unless implemented and proven.
3. **Scheduled Reminders & Email Truthfulness:** Run Phase 6 reminder Flow non-interactively (System User) so `InternMatchPendingService` is authorized; do not claim successful external email delivery from outbound notification records alone.

## AI Integration Dependencies & Contracts (For Member 4)
Because **Member 4 (AI Integration)** executes after Member 3, wherever workflows depend on AI extraction or AI recommendations (e.g., Phase 2 consented resume upload extraction trigger):
- Establish and document the required trigger and integration contracts (inputs, outputs, statuses, error/failure handling, deduplication, and authorization boundaries).
- Use controlled synthetic records or clearly identified mock AI responses to test workflow behavior independently of the external AI service.
- Do **not** hardcode mock responses into final production behavior and do **not** silently implement Member 4's external AI REST calls or matching logic.
- Document every dependency requiring actual live AI verification by Member 4 in `03_MEMBER_3_HANDOFF.md`.

## Automated Testing Priorities (`testing/member_3/` + Impersonated ATF)
Prioritize automated verification for:
- Application state transitions, actor authorization, explicit adviser assignment, approval/rejection, info requests, and resubmission
- Notifications, scheduled reminders, inbound email (where supported), withdrawal restrictions, placement confirmation, and outcomes
- Admin supervision, cross-role security, strict verified attachment protection (including metadata & binary integrity), and relevant ACL-bypass risks
- AI workflow trigger contracts using controlled synthetic/mock fixtures (never claiming live AI)
- Member 1 (Backend) and Member 2 (Portal) regression suites

## Mandatory Manual UI & Functionality Testing
Verify actual user-facing workflow, notification, adviser, student, and administrator acceptance scenarios (`W01`–`W09`).

## Two-Report Standard & Operational Authority
Maintain only `project-guide/HANDOFFS/03_MEMBER_3_TECHNICAL_REPORT.md` and `project-guide/HANDOFFS/03_MEMBER_3_HANDOFF.md`. Member 3 holds full operational authority within assigned workflow/security tasks (coordinating separately for any `global`-scope Update Set exception), including merge into `main` and handoff to **Member 4 (AI Integration)** after all mandatory gates pass.

## Functional acceptance checks (`W01`–`W09`)
- **W01 Adviser review:** As Student A submit an application; sign in as assigned adviser and open adviser queue. Expected: Correct application appears in Under Adviser Review, assigned to correct adviser.
- **W02 Request information:** As assigned adviser request information with reason; inspect state, student view and notification log. Expected: State becomes Awaiting Information; reason/audit recorded; notification log created where supported.
- **W03 Resubmission:** As Student A respond to request with missing info; submit and refresh adviser queue. Expected: State returns to Under Adviser Review and adviser can see updates.
- **W04 Approve and reject:** Use separate applications: approve one and reject one as assigned adviser; inspect timestamps, reasons and state. Expected: Approved and Rejected outcomes correct, recorded and auditable.
- **W05 Host acceptance:** Attempt Placement Confirmed on adviser-approved application without documented host acceptance, then record valid host acceptance and retry. Expected: First blocked; second permitted only when required confirmation/evidence present.
- **W06 Withdraw restrictions:** As Student A withdraw Submitted, Under Adviser Review and Awaiting Information cases separately. Attempt withdrawal from Approved. Expected: First three permitted and audited; Approved withdrawal denied.
- **W07 Cross-user authorization:** As Student B try to read/withdraw Student A application; as unassigned adviser try to approve it. Expected: All unauthorized actions denied server-side.
- **W08 Notifications and reminders:** Trigger approved notification and safe scheduled reminder test. Inspect ServiceNow outbound email logs and reminder history. Expected: Events logged once; do not claim external delivery or inbound email without evidence.
- **W09 Admin dashboard:** As admin open monitoring view and compare counts with known sample records. As student try admin page. Expected: Counts accurate; student denied privileged access.

## Required agent handoff output
Return: exact Git commit SHA, changed files, build output, deployability classification per artifact, actual PDI installation result (if authorized), pending PDI-native steps, test data identifiers, documented AI trigger/integration contracts for Member 4, known limitations, and a **blank** human verification results table. A phase is not complete until the human fills the verification guide and signs the handoff.
