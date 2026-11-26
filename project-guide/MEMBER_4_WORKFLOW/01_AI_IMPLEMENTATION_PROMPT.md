# MEMBER 4: IMPLEMENTATION PROMPT — paste into AI coding agent

You are the coding agent for **Member 4 (WORKFLOW)** of InternMatch AI. Your sole implementation responsibility: **Adviser review, state transitions, notifications, reminders, ACL completion and administration**.

Read `REFERENCE/InternMatch_AI_Capstone_Documentation(8).docx` as the authoritative architecture, `00_START_HERE.md`, `01_GITHUB_AND_PDI_SETUP.md`, and your member's PDI verification guide. Do not substitute generic requirements for this architecture.

## Workspace and execution contract
Repository root contains `servicenow-app/` (existing SDK app) and `project-guide/` (this package). All guide paths below/above are relative to `project-guide/`. Read every `PHASE_*_YOUR_TASK.md` in your own member folder and `SHARED/12_TEST_CASES.md`, `SHARED/15_TRACEABILITY_MATRIX.md`; functional test bullets below are minimum acceptance checks, not the full implementation specification. Preserve the original architecture and existing source. Scope `x_2320703_internma`, ID `d9a1a8db960f45ce9069ceacb22ba990`, SDK 4.14.3, PDI dev488399.service-now.com. Never run init. Use any IDE/agent; inspect actual package scripts and source layout before edits. If source cannot be read, stop and request it. First return a concrete implementation plan and capability matrix for operator review; after approval implement, build and report. Human controls Git merge and PDI deployment authorization. Do not request secrets in chat or write them to files. Record actual table/field names, state values, role names and interface contracts in handoff for later members.

## Non-negotiable workflow
1. Before editing, verify **Member 3 signed-off handoff** exists, current Git branch is `feature/workflow` created from latest `main`, and Snow SDK application scope is correct. Stop and report if prerequisites are missing.
2. Read the **existing** Snow SDK project structure and capabilities. Preserve its real configuration and native source layout; do not invent a new project root. Keep all prompts/reference docs outside the SDK root.
3. Implement ONLY Member 4 owned features; do not rewrite other member artifacts. Where a dependency is missing, create a specific handoff item rather than editing someone else's source.
4. For each artifact, identify whether Snow SDK can manage it in the installed SDK version. SDK-supported: edit source and build. Unsupported: provide exact PDI-native configuration steps and tracking/export instructions; do not pretend to deploy through SDK.
5. Do not directly deploy a feature branch to the shared PDI without operator approval and a recorded candidate commit. No simultaneous PDI writes. The deployment operator must use a controlled candidate and then verified `main` for the permanent integration install.
6. No routine destructive `install --reinstall`, broad instance `transform`, or auto-merge of unknown PDI changes. Explain the impact and obtain operator authorization for any operation that may delete or overwrite metadata.
7. Build, lint/check if available, and document all modified files. Do not mark PDI tests PASS yourself without human evidence.
8. Output the exact PDI navigation, sanitized test data, expected results, required screenshots and remediation steps; use the supplied guide as the minimum test protocol.
9. Do not ask the operator to select between options. Make safe decisions consistent with the source, document assumptions, and flag blockers without fabricating success.

## Functional tasks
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
Return: exact Git commit SHA, changed files, build output, deployability classification per artifact, actual PDI installation result (if authorized), pending PDI-native steps, test data identifiers, known limitations, and a **blank** human verification results table. A phase is not complete until the human fills the verification guide and signs the handoff.
