# Member 3 / Phase 9: AI integration diagnostics and verification

This phase file includes the full shared phase for context. **Implement ONLY the Member 3 tasks**. Treat other member tasks as dependencies, not authorization to edit them.

## Scope boundary
Your assignment: AI integration diagnostics and verification.

## Original phase specification (reference; cross-member tasks are read-only)

# PHASE 9 — Admin Supervision

**Assigned workstream(s):** Member 2 + Member 4; all verify

## Exact source requirements (from the approved DOCX)

Step 21: Admin Dashboard
The administrator accesses the InternMatch AI administrative dashboard through the Service Portal or authorized ServiceNow application interface.
The dashboard displays operational information such as:
•  Total registered student profiles
•  Approved and active internship opportunities
•  Submitted applications by status
•  Pending adviser approvals
•  Confirmed placements
•  Common missing qualifications
•  AI extraction and matching failures
ServiceNow reports and configured dashboard widgets retrieve information from the relevant application tables.
Administrators can manage approved internship listings, review system activity, and investigate processing errors according to their assigned permissions.
Step 22: Deployment Evidence
The development team maintains one InternMatch AI scoped application within the shared ServiceNow PDI.
Configuration changes are organized in Git for SDK-managed artifacts; designated Update Sets are used only for approved PDI-native exceptions. Each workstream verifies its assigned Business Rules, Client Scripts, UI Actions, Flow Designer processes, portal components, and access controls.
Before final deployment verification, the team reviews Git changes and any captured native customer updates, tests the integrated application, and exports supported configuration backups.
The team also verifies that AI credentials are protected, access restrictions are enforced, and the student-to-adviser workflow functions correctly.

## Implementation tasks, in dependency order

1. Member 2: admin dashboard/widgets and status views.
2. Member 4: reporting, audit/ACL review, flow health and deployment evidence.
3. All: run end-to-end regression, inspect Git history and any native exception Update Sets, export backups and verify uncaptured artifacts.
4. Test full student→AI→adviser→company confirmation path, failure paths, permissions and release checklist.

## Agent instructions
- Read your member’s `01_AI_IMPLEMENTATION_PROMPT.md`, `00_START_HERE.md`, setup guide and original DOCX before making changes.
- Start with inventory of records/dependencies, then name the active member, assigned Git branch and SDK/native classification.
- Edit only your assigned artifacts on your feature branch; one active PDI operator. Update Sets are approved native exceptions only.
- Produce concrete record names, scope IDs, links/IDs where available, test results and screenshots to capture.
- Mark unverified features BLOCKED, not PASSED.
- Finish with a component handoff and explicit gate PASS/FAIL.
