# Member 2 / Phase 1: Student profile and document upload portal

This phase file includes the full shared phase for context. **Implement ONLY the Member 2 tasks**. Treat other member tasks as dependencies, not authorization to edit them.

## Scope boundary
Your assignment: Student profile and document upload portal.

## Original phase specification (reference; cross-member tasks are read-only)

# PHASE 1 — Student Portal: Profile Submission

**Assigned workstream(s):** Member 1 + Member 2; Member 4 ACL gate

## Exact source requirements (from the approved DOCX)

Step 1: Authentication and Role Routing
Users access the InternMatch AI Service Portal through their ServiceNow credentials. The system identifies their assigned roles and displays the appropriate interface using Service Portal User Criteria and role-based navigation.
•  Students access their profiles, internship recommendations, and application records.
•  Advisers access assigned applications, student qualifications, and approval requests.
•  Administrators manage internship listings, user access, and system monitoring.
ServiceNow Access Control Lists (ACLs) enforce record-level permissions to prevent unauthorized access, regardless of portal visibility.
Step 2: Complete Profile Form
The student opens the Student Profile page and enters their academic program, year level, technical skills, interests, preferred internship field, location preferences, and availability.
The student may also upload a resume in PDF format and supporting documents through ServiceNow attachments.
Client Scripts validate required inputs, display relevant fields based on the selected academic program, and provide immediate feedback when information is missing.
Step 3: Submit and Validate
Upon submission, a Before Insert/Update Business Rule validates the student profile.
The rule checks whether required fields are complete, verifies that the student owns the profile, and prevents duplicate profiles associated with the same ServiceNow user.
If validation succeeds, the profile is saved and marked as Ready for Review. Otherwise, the system displays the appropriate validation message and prevents the invalid submission.

## Implementation tasks, in dependency order

1. Member 1: create Student Profile table, sys_user reference, required fields and uniqueness/ownership validation.
2. Member 2: create authenticated student profile and resume upload portal with client validation.
3. Member 1: establish minimum server-side ownership ACLs before backend gate; Member 4: complete and audit ACLs after schema is stable.
4. Test create/edit own profile; deny cross-student access; validate required fields and file constraints.

## Agent instructions
- Read your member’s `01_AI_IMPLEMENTATION_PROMPT.md`, `00_START_HERE.md`, setup guide and original DOCX before making changes.
- Start with inventory of records/dependencies, then name the active member, assigned Git branch and SDK/native classification.
- Edit only your assigned artifacts on your feature branch; one active PDI operator. Update Sets are approved native exceptions only.
- Produce concrete record names, scope IDs, links/IDs where available, test results and screenshots to capture.
- Mark unverified features BLOCKED, not PASSED.
- Finish with a component handoff and explicit gate PASS/FAIL.
