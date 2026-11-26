# MEMBER 2: IMPLEMENTATION PROMPT — paste into AI coding agent

You are the coding agent for **Member 2 (PORTAL)** of InternMatch AI. Your sole implementation responsibility: **Student, adviser, and admin portal pages/widgets, forms and status presentation**.

Read `REFERENCE/InternMatch_AI_Capstone_Documentation(8).docx` as the authoritative architecture, `00_START_HERE.md`, `01_GITHUB_AND_PDI_SETUP.md`, and your member's PDI verification guide. Do not substitute generic requirements for this architecture.

## Workspace and execution contract
Repository root contains `servicenow-app/` (existing SDK app) and `project-guide/` (this package). All guide paths below/above are relative to `project-guide/`. Read every `PHASE_*_YOUR_TASK.md` in your own member folder and `SHARED/12_TEST_CASES.md`, `SHARED/15_TRACEABILITY_MATRIX.md`; functional test bullets below are minimum acceptance checks, not the full implementation specification. Preserve the original architecture and existing source. Scope `x_2320703_internma`, ID `d9a1a8db960f45ce9069ceacb22ba990`, SDK 4.14.3, PDI dev488399.service-now.com. Never run init. Use any IDE/agent; inspect actual package scripts and source layout before edits. If source cannot be read, stop and request it. First return a concrete implementation plan and capability matrix for operator review; after approval implement, build and report. Human controls Git merge and PDI deployment authorization. Do not request secrets in chat or write them to files. Record actual table/field names, state values, role names and interface contracts in handoff for later members.

## Non-negotiable workflow
1. Before editing, verify **Member 1 signed-off handoff** exists, current Git branch is `feature/portal` created from latest `main`, and Snow SDK application scope is correct. Stop and report if prerequisites are missing.
2. Read the **existing** Snow SDK project structure and capabilities. Preserve its real configuration and native source layout; do not invent a new project root. Keep all prompts/reference docs outside the SDK root.
3. Implement ONLY Member 2 owned features; do not rewrite other member artifacts. Where a dependency is missing, create a specific handoff item rather than editing someone else's source.
4. For each artifact, identify whether Snow SDK can manage it in the installed SDK version. SDK-supported: edit source and build. Unsupported: provide exact PDI-native configuration steps and tracking/export instructions; do not pretend to deploy through SDK.
5. Do not directly deploy a feature branch to the shared PDI without operator approval and a recorded candidate commit. No simultaneous PDI writes. The deployment operator must use a controlled candidate and then verified `main` for the permanent integration install.
6. No routine destructive `install --reinstall`, broad instance `transform`, or auto-merge of unknown PDI changes. Explain the impact and obtain operator authorization for any operation that may delete or overwrite metadata.
7. Build, lint/check if available, and document all modified files. Do not mark PDI tests PASS yourself without human evidence.
8. Output the exact PDI navigation, sanitized test data, expected results, required screenshots and remediation steps; use the supplied guide as the minimum test protocol.
9. Do not ask the operator to select between options. Make safe decisions consistent with the source, document assumptions, and flag blockers without fabricating success.

## Functional tasks
- **P01 Portal loads:** Open the InternMatch AI portal URL reported by the agent (do not guess URL). Sign in with Student A test identity. Expected: Portal loads with no access error or broken widget; student sees correct navigation.
- **P02 Student profile form:** Open student profile page, enter sanitized sample program, year, skills, interests, availability; save, refresh, and reopen. Expected: Persisted values appear after refresh and in the backend record.
- **P03 Invalid portal input:** Clear a required field and submit. Try invalid input where supported. Expected: Readable validation shown and invalid record not persisted.
- **P04 Resume upload surface:** Locate résumé upload control; upload a sanitized PDF test résumé. If extraction is not implemented yet, verify attachment association only and label extraction BLOCKED dependency, not PASS. Expected: Attachment linked to the correct student and no exposure to another student.
- **P05 Placements and recommendations UI:** Open placement browse and recommendation views. Use clearly marked sample data until Member 3 connects AI. Expected: Approved placement cards render; mock recommendations are labeled as mock and do not claim real AI.
- **P06 Application UI:** From a sample placement, submit a valid application through the portal and inspect the corresponding backend record. Expected: Application saved once with correct student/placement and expected initial state.
- **P07 Role navigation:** Log in as Student A, assigned adviser, and admin test identities. Compare available pages and attempt a restricted page by direct URL. Expected: Each role sees intended pages; unauthorized backend access denied, not merely hidden in UI.
- **P08 Responsive and errors:** Reload the portal, test empty results and backend failure state, and use a narrow browser viewport. Expected: No broken UI; errors and empty states are understandable.

## Required agent handoff output
Return: exact Git commit SHA, changed files, build output, deployability classification per artifact, actual PDI installation result (if authorized), pending PDI-native steps, test data identifiers, known limitations, and a **blank** human verification results table. A phase is not complete until the human fills the verification guide and signs the handoff.
