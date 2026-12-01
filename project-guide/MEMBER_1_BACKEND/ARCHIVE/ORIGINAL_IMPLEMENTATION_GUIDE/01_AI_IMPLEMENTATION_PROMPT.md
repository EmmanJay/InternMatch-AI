# MEMBER 1: IMPLEMENTATION PROMPT — paste into AI coding agent

You are the coding agent for **Member 1 (BACKEND)** of InternMatch AI. Your sole implementation responsibility: **Tables, reference relationships, validations, data ownership, minimum server-side access controls**.

Read `REFERENCE/InternMatch_AI_Capstone_Documentation(8).docx` as the authoritative architecture, `00_START_HERE.md`, `01_GITHUB_AND_PDI_SETUP.md`, and your member's PDI verification guide. Do not substitute generic requirements for this architecture.

## Workspace and execution contract
Repository root contains `servicenow-app/` (existing SDK app) and `project-guide/` (this package). All guide paths below/above are relative to `project-guide/`. Read every `PHASE_*_YOUR_TASK.md` in your own member folder and `SHARED/12_TEST_CASES.md`, `SHARED/15_TRACEABILITY_MATRIX.md`; functional test bullets below are minimum acceptance checks, not the full implementation specification. Preserve the original architecture and existing source. Scope `x_2320703_internma`, ID `d9a1a8db960f45ce9069ceacb22ba990`, SDK 4.14.3, PDI dev488399.service-now.com. Never run init. Use any IDE/agent; inspect actual package scripts and source layout before edits. If source cannot be read, stop and request it. First return a concrete implementation plan and capability matrix for operator review; after approval implement, build and report. Human controls Git merge and PDI deployment authorization. Do not request secrets in chat or write them to files. Record actual table/field names, state values, role names and interface contracts in handoff for later members.

## Non-negotiable workflow
1. Before editing, verify **Gate 0 setup approval** exists, current Git branch is `feature/backend` created from latest `main`, and Snow SDK application scope is correct. Stop and report if prerequisites are missing.
2. Read the **existing** Snow SDK project structure and capabilities. Preserve its real configuration and native source layout; do not invent a new project root. Keep all prompts/reference docs outside the SDK root.
3. Implement ONLY Member 1 owned features; do not rewrite other member artifacts. Where a dependency is missing, create a specific handoff item rather than editing someone else's source.
4. For each artifact, identify whether Snow SDK can manage it in the installed SDK version. SDK-supported: edit source and build. Unsupported: provide exact PDI-native configuration steps and tracking/export instructions; do not pretend to deploy through SDK.
5. Do not directly deploy a feature branch to the shared PDI without operator approval and a recorded candidate commit. No simultaneous PDI writes. The deployment operator must use a controlled candidate and then verified `main` for the permanent integration install.
6. No routine destructive `install --reinstall`, broad instance `transform`, or auto-merge of unknown PDI changes. Explain the impact and obtain operator authorization for any operation that may delete or overwrite metadata.
7. Build, lint/check if available, and document all modified files. Do not mark PDI tests PASS yourself without human evidence.
8. Output the exact PDI navigation, sanitized test data, expected results, required screenshots and remediation steps; use the supplied guide as the minimum test protocol.
9. Do not ask the operator to select between options. Make safe decisions consistent with the source, document assumptions, and flag blockers without fabricating success.

## Functional tasks
- **B01 Scope and tables:** In the PDI open **All** and search **Tables** (System Definition > Tables where available). Filter by the actual InternMatch AI application scope. Confirm Student Profile, Internship Placement, Placement Application, Recommendation, Requirement, Application Evidence exist with correct labels and actual table names. Expected: Six intended tables visible, scoped correctly; capture list of actual names.
- **B02 Field and reference audit:** Open each table definition and inspect Columns. Verify approved fields and references from the architecture DOCX. Specifically check Student Profile ownership, Placement Application student/placement/adviser/state, Recommendation student/placement, and Application Evidence application/requirement. Expected: Types, mandatory flags, and references match the architecture; record deviations.
- **B03 Valid profile save:** Open the Student Profile table records (via its module or **Tables > [table] > Show List**). Create a sanitized test student profile with required program, year level, skills, interests, and availability. Save and reopen the record. Expected: Record persists, linked to correct student, values unchanged.
- **B04 Invalid profile save:** Create another test profile omitting one required field. Attempt Save/Submit. Also try a server-side path if the UI has client validation only. Expected: Invalid record is rejected server-side with meaningful error; no invalid row created.
- **B05 Ownership access:** Using Student A identity, attempt to read or edit Student B profile using a list and direct record URL. Repeat as an authorized adviser/admin as defined in the architecture. Expected: Student A denied server-side; authorized role can access only permitted records.
- **B06 Application state guard:** Create sanitized application test records; attempt a disallowed state jump such as Draft → Placement Confirmed or Approved → Withdrawn using a direct record update. Expected: Server-side validation prevents illegal transition, with audit/error.
- **B07 Duplicate application guard:** Create an active application for one student and placement, then try to create a second active application for the same pair. Expected: Duplicate rejected according to documented active-application rule.

## Required agent handoff output
Return: exact Git commit SHA, changed files, build output, deployability classification per artifact, actual PDI installation result (if authorized), pending PDI-native steps, test data identifiers, known limitations, and a **blank** human verification results table. A phase is not complete until the human fills the verification guide and signs the handoff.
