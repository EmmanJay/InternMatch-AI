# Member 1 / Phase 4: Application/Evidence schema, duplicate checks and transitions

This phase file includes the full shared phase for context. **Implement ONLY the Member 1 tasks**. Treat other member tasks as dependencies, not authorization to edit them.

## Scope boundary
Your assignment: Application/Evidence schema, duplicate checks and transitions.

## Original phase specification (reference; cross-member tasks are read-only)

# PHASE 4 — Application Submission and Adviser Approval

**Assigned workstream(s):** Member 1 + Member 2 + Member 3

## Exact source requirements (from the approved DOCX)

Step 10: Student Applies
The student selects an internship and clicks the Apply button.
The Apply for Internship UI Action invokes server-side validation and creates an Internship Application record linked to the student and selected placement.
A Before Insert Business Rule verifies that:
•  The internship is active and accepting applications.
•  The application deadline has not passed.
•  The student meets mandatory eligibility requirements.
•  No duplicate active application exists for the same student and placement.
Once validated, the application receives a unique application number and is assigned the Submitted status. The system then routes the application to the assigned adviser and updates its status to Under Adviser Review.
Step 11: Adviser Notification
When an application enters the Under Adviser Review status, the IM – Internship Application Approval Flow Designer process is triggered.
The flow identifies the assigned adviser, creates the appropriate approval record or review task, and generates an outbound email notification containing the application number, internship position, permitted student details, and a secure ServiceNow link.
The team verifies notification generation through ServiceNow's outbound email records and logs within the PDI. Successful delivery to external email addresses is not assumed. Advisers can review applications and record approval decisions directly within ServiceNow.
Step 12a: Adviser Approves
The adviser opens the application and selects Approve through an authorized UI Action or configured ServiceNow approval mechanism.
The system verifies the adviser's permissions, records the decision and timestamp, and updates the application to Approved.
Flow Designer sends an approval notification to the student and updates the application history.
Adviser approval represents institutional endorsement and does not automatically confirm acceptance by the internship host.
Step 12b: Adviser Rejects or Requests Information
If the student does not meet the necessary conditions, the adviser may select Reject or Request Information.
For rejection, the adviser must provide a reason. The application status changes to Rejected, and the student receives a notification.
For incomplete requirements, the adviser specifies the missing information or documents. The application changes to Awaiting Information, and the student receives instructions for completing the requirements.
Both decisions are recorded in the application's activity history.

## Implementation tasks, in dependency order

1. Member 1: create Application and Evidence schema; enforce duplicate/ownership/valid state transitions.
2. Member 2: create Apply and adviser review interfaces.
3. Member 3: adviser assignment, request information, approve/reject UI Actions, Flow Designer routing, ACLs, audit and notifications.
4. Test complete and incomplete applications, unauthorized approvals, no Approved→Withdrawn, rejection and information loop.

## Agent instructions
- Read your member’s `01_AI_IMPLEMENTATION_PROMPT.md`, `00_START_HERE.md`, setup guide and original DOCX before making changes.
- Start with inventory of records/dependencies, then name the active member, assigned Git branch and SDK/native classification.
- Edit only your assigned artifacts on your feature branch; one active PDI operator. Update Sets are approved native exceptions only.
- Produce concrete record names, scope IDs, links/IDs where available, test results and screenshots to capture.
- Mark unverified features BLOCKED, not PASSED.
- Finish with a component handoff and explicit gate PASS/FAIL.
