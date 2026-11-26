# Member 1 / Phase 3: Placement, Requirement, Recommendation schemas and eligibility

This phase file includes the full shared phase for context. **Implement ONLY the Member 1 tasks**. Treat other member tasks as dependencies, not authorization to edit them.

## Scope boundary
Your assignment: Placement, Requirement, Recommendation schemas and eligibility.

## Original phase specification (reference; cross-member tasks are read-only)

# PHASE 3 — AI Matching and Requirement Checks

**Assigned workstream(s):** Member 1 + Member 4 + Member 2

## Exact source requirements (from the approved DOCX)

Step 7: Retrieve Approved Placements
After the student completes their profile, the system retrieves internship opportunities from the Internship Placement table.
A Script Include named InternMatchEligibilityService filters opportunities according to:
•  Approved and active internship status
•  Application deadline
•  Academic program and year-level requirements
•  Mandatory qualifications
•  Available placement slots, when applicable
Internships that fail mandatory eligibility conditions are excluded from eligible recommendations or clearly marked as ineligible.
Step 8: Generate Match Recommendations
The IM – Generate Internship Matches process evaluates the student's confirmed profile against eligible internship opportunities.
A Script Include named InternMatchMatchingService calculates a compatibility score using the following proposed criteria:
Mandatory requirements are checked separately and cannot be overridden by a high compatibility score.
The system then sends the relevant student qualifications, internship requirements, and calculated matching results to the configured AI service through a secure REST integration.
The AI generates a recommendation explanation that identifies matching qualifications, missing skills, and suggested areas for improvement.
The system validates the AI response and saves the recommendation score, explanation, missing requirements, and generation timestamp in the AI Recommendation table.
Step 9: Student Reviews Matches
The student opens the AI Recommendations page in the Service Portal.
Internship opportunities are displayed in descending order of compatibility score. Each recommendation includes the company name, internship position, match percentage, explanation, and identified qualification gaps.
The student may view additional placement information and choose whether to apply.
AI recommendations remain advisory. The system does not automatically submit applications or make final placement decisions.

## Implementation tasks, in dependency order

1. Member 1: create approved Placement, Requirement and Recommendation schemas; deterministic eligibility filter.
2. Member 4: build REST matching request, structured response schema, scoring explanation, missing requirements and error handling.
3. Member 2: render ranked recommendations and missing requirements; no auto-approval.
4. Test eligible/ineligible placements, empty results, malformed AI JSON, fallback and role isolation.

## Agent instructions
- Read your member’s `01_AI_IMPLEMENTATION_PROMPT.md`, `00_START_HERE.md`, setup guide and original DOCX before making changes.
- Start with inventory of records/dependencies, then name the active member, assigned Git branch and SDK/native classification.
- Edit only your assigned artifacts on your feature branch; one active PDI operator. Update Sets are approved native exceptions only.
- Produce concrete record names, scope IDs, links/IDs where available, test results and screenshots to capture.
- Mark unverified features BLOCKED, not PASSED.
- Finish with a component handoff and explicit gate PASS/FAIL.
