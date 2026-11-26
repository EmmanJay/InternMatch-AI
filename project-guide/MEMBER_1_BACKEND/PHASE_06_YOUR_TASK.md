# Member 1 / Phase 6: Pending-state query and reminder audit support

This phase file includes the full shared phase for context. **Implement ONLY the Member 1 tasks**. Treat other member tasks as dependencies, not authorization to edit them.

## Scope boundary
Your assignment: Pending-state query and reminder audit support.

## Original phase specification (reference; cross-member tasks are read-only)

# PHASE 6 — Scheduled Follow-ups

**Assigned workstream(s):** Member 3

## Exact source requirements (from the approved DOCX)

Step 15: Deadline and Pending-Review Reminders
A scheduled Flow Designer process named IM – Application Follow-up Reminders checks applications requiring attention.
The flow identifies applications approaching their review deadlines, applications awaiting student information, and adviser approvals that have remained pending beyond the configured review period.
Notifications are sent to the appropriate student or adviser.
The system checks previous reminder records before sending messages to avoid repeated notifications for the same reminder interval.
Administrators may review pending applications and notification history through the administrative dashboard.

## Implementation tasks, in dependency order

1. Member 3: create scheduled follow-up checks for pending adviser reviews and missing-information requests, deduplicate reminders.
2. Member 1: expose safe pending-state filters and reminder audit fields as needed.
3. Test due/not-due cases, duplicate suppression and outbound notification record; no assumption of real email delivery.

## Agent instructions
- Read your member’s `01_AI_IMPLEMENTATION_PROMPT.md`, `00_START_HERE.md`, setup guide and original DOCX before making changes.
- Start with inventory of records/dependencies, then name the active member, assigned Git branch and SDK/native classification.
- Edit only your assigned artifacts on your feature branch; one active PDI operator. Update Sets are approved native exceptions only.
- Produce concrete record names, scope IDs, links/IDs where available, test results and screenshots to capture.
- Mark unverified features BLOCKED, not PASSED.
- Finish with a component handoff and explicit gate PASS/FAIL.
