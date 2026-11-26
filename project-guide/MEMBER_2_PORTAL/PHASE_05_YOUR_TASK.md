# Member 2 / Phase 5: Approval vs confirmation status display

This phase file includes the full shared phase for context. **Implement ONLY the Member 2 tasks**. Treat other member tasks as dependencies, not authorization to edit them.

## Scope boundary
Your assignment: Approval vs confirmation status display.

## Original phase specification (reference; cross-member tasks are read-only)

# PHASE 5 — Placement Confirmation and Communication

**Assigned workstream(s):** Member 1 + Member 4 + Member 2

## Exact source requirements (from the approved DOCX)

Step 13: Placement Confirmation
After adviser endorsement, authorized staff verify whether the internship host has accepted the student and whether institutional placement requirements have been completed.
The Confirm Placement UI Action is available only to authorized users and only for eligible endorsed applications.
A server-side Business Rule checks that the necessary confirmation details are present before updating the application to Placement Confirmed.
The system records the confirmed internship, host organization, confirmation date, and authorized decision-maker.
Step 14: Send Outcome Notifications
When the application status changes to Placement Confirmed, Flow Designer triggers the IM – Placement Confirmation Notification process.
The system sends an outbound email to the student containing the internship position, company name, confirmation status, and any documented next steps.
The student's My Applications page also displays the updated status.
Notification activity is recorded to support monitoring and prevent unintended duplicate messages.

## Implementation tasks, in dependency order

1. Member 1: enforce host acceptance and institutional requirement checks before placement confirmation.
2. Member 4: implement authorized confirmation and outcome notification; email log verification.
3. Member 2: display distinct Approved vs Placement Confirmed states.
4. Test adviser approval without company acceptance does not imply confirmed placement.

## Agent instructions
- Read your member’s `01_AI_IMPLEMENTATION_PROMPT.md`, `00_START_HERE.md`, setup guide and original DOCX before making changes.
- Start with inventory of records/dependencies, then name the active member, assigned Git branch and SDK/native classification.
- Edit only your assigned artifacts on your feature branch; one active PDI operator. Update Sets are approved native exceptions only.
- Produce concrete record names, scope IDs, links/IDs where available, test results and screenshots to capture.
- Mark unverified features BLOCKED, not PASSED.
- Finish with a component handoff and explicit gate PASS/FAIL.
