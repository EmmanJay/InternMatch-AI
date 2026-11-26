# Member 4 / Phase 7: Resubmission transition and inbound email feasibility

This phase file includes the full shared phase for context. **Implement ONLY the Member 4 tasks**. Treat other member tasks as dependencies, not authorization to edit them.

## Scope boundary
Your assignment: Resubmission transition and inbound email feasibility.

## Original phase specification (reference; cross-member tasks are read-only)

# PHASE 7 — Student Updates and Inbound Email

**Assigned workstream(s):** Member 2 + Member 4 + Member 1

## Exact source requirements (from the approved DOCX)

Step 16: Student Supplies Missing Information
When an application is marked Awaiting Information, the student opens My Applications and selects the affected application.
The student may update permitted information, upload missing documents, and submit a response to the adviser.
A Business Rule verifies that the student owns the application and that its current status allows additional information to be submitted.
The system records the submission timestamp and maintains the previous adviser request in the application history.
Step 17: Inbound Email Response
If inbound email processing is supported and enabled in the PDI, the IM – Process Application Reply Inbound Email Action handles authenticated responses associated with existing internship applications.
The system verifies the sender and matches the message to an application using a valid reference or correlation identifier. Authorized replies may add comments or request further review, but cannot bypass the configured approval controls.
For the capstone demonstration, the team will prioritize verifying outbound notification generation through ServiceNow email records and logs. Inbound email processing and approval through email remain conditional features and will only be presented as functional if successfully configured and tested. Adviser approval through the ServiceNow interface remains the primary supported method.
Step 18: Resume Adviser Review
After the student submits the missing information, the IM – Resume Adviser Review flow updates the application from Awaiting Information to Under Adviser Review.
The flow records the response, notifies the assigned adviser, and makes the application available in the adviser review queue.
The adviser reviews the updated requirements and proceeds with approval, rejection, or another information request.

## Implementation tasks, in dependency order

1. Member 2: build authenticated student resubmission interface.
2. Member 1: validate required new information and safe state return.
3. Member 4: implement Awaiting Information→Under Adviser Review transition; investigate inbound email only if PDI supports it.
4. Test correct return state, unauthorized submissions, attachment replacement and email fallback.

## Agent instructions
- Read your member’s `01_AI_IMPLEMENTATION_PROMPT.md`, `00_START_HERE.md`, setup guide and original DOCX before making changes.
- Start with inventory of records/dependencies, then name the active member, assigned Git branch and SDK/native classification.
- Edit only your assigned artifacts on your feature branch; one active PDI operator. Update Sets are approved native exceptions only.
- Produce concrete record names, scope IDs, links/IDs where available, test results and screenshots to capture.
- Mark unverified features BLOCKED, not PASSED.
- Finish with a component handoff and explicit gate PASS/FAIL.
