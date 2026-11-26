# Member 2 / Phase 8: Withdrawal UI and outcome history

This phase file includes the full shared phase for context. **Implement ONLY the Member 2 tasks**. Treat other member tasks as dependencies, not authorization to edit them.

## Scope boundary
Your assignment: Withdrawal UI and outcome history.

## Original phase specification (reference; cross-member tasks are read-only)

# PHASE 8 — Withdrawal and Placement Outcome

**Assigned workstream(s):** Member 1 + Member 4 + Member 2

## Exact source requirements (from the approved DOCX)

Step 19: Student Withdraws
A student may withdraw an application in Submitted, Under Adviser Review, or Awaiting Information status through the Withdraw Application UI Action in the Service Portal. Applications in Approved, Placement Confirmed, Rejected, or other finalized states cannot be withdrawn through this action.
After confirmation, the application status changes to Withdrawn, the withdrawal reason is recorded, and the assigned adviser receives a notification.
Confirmed placements require an authorized administrative or adviser process rather than unrestricted student withdrawal.
Step 20: Adviser Records Outcome
Authorized advisers or placement staff record the final placement outcome through the application record.
Depending on the actual placement result, the system may record Placement Confirmed, Not Placed, or Completed.
The Application State Model in Figure 3 illustrates the core application approval lifecycle. Not Placed and Completed are additional placement outcomes managed separately from the core approval states.
A server-side Business Rule validates the selected outcome and prevents unauthorized or invalid state transitions.
Flow Designer records the outcome date, updates the application history, and sends the appropriate notification.
The final outcome becomes available for administrative reporting.

## Implementation tasks, in dependency order

1. Member 4: implement Withdraw UI Action and authorized outcome recording.
2. Member 1: enforce withdrawal only from Submitted, Under Adviser Review, Awaiting Information; reject from Approved and terminal states.
3. Member 2: show withdrawal confirmation and outcome history.
4. Test all three allowed withdrawal origins, disallowed states, audit trail and separate Not Placed/Completed outcomes.

## Agent instructions
- Read your member’s `01_AI_IMPLEMENTATION_PROMPT.md`, `00_START_HERE.md`, setup guide and original DOCX before making changes.
- Start with inventory of records/dependencies, then name the active member, assigned Git branch and SDK/native classification.
- Edit only your assigned artifacts on your feature branch; one active PDI operator. Update Sets are approved native exceptions only.
- Produce concrete record names, scope IDs, links/IDs where available, test results and screenshots to capture.
- Mark unverified features BLOCKED, not PASSED.
- Finish with a component handoff and explicit gate PASS/FAIL.
