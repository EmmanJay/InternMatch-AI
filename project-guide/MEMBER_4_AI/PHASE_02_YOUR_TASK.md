# Member 4 / Phase 2: Secure document extraction and parsing

This phase file includes the full shared phase for context. **Implement ONLY the Member 4 tasks**. Treat other member tasks as dependencies, not authorization to edit them.

## Scope boundary
Your assignment: Secure document extraction and parsing.

## Original phase specification (reference; cross-member tasks are read-only)

# PHASE 2 — Back-End: Document Extraction

**Assigned workstream(s):** Member 1 + Member 4; Member 3 flow

## Exact source requirements (from the approved DOCX)

Step 4: Trigger Extraction Flow
When a student uploads a resume and requests document extraction, the system initiates the IM – Extract Student Resume Flow Designer process.
The flow performs the following actions:
1. Retrieves the student's profile and associated resume attachment.
2. Verifies that the attachment is available and the student has consented to processing.
3. Creates an extraction request record with a Processing status.
4. Invokes a server-side REST integration to the configured document extraction service.
The integration uses a ServiceNow credential or connection alias to protect API credentials.
Step 5: Extract and Verify
The document extraction service processes the resume and returns structured information, including identified skills, academic qualifications, certifications, and relevant experience.
A Script Include named InternMatchDocumentProcessor validates the returned data before storing the extracted information in the student's profile or associated extraction record.
The student reviews the suggested information and confirms or corrects it before the information becomes part of their verified matching profile.
The system records the extraction timestamp and processing status for tracking.
Step 6: Handle Failure
If document extraction fails because of an unsupported file, API timeout, invalid response, or unavailable service, the system updates the extraction request to Failed.
An error message is displayed on the student's profile, and the student may retry the extraction or manually enter their qualifications.
Failed extraction attempts are recorded in an integration log for administrator review. The system does not generate or save fabricated qualification data.

## Implementation tasks, in dependency order

1. Member 1: define extraction status and error fields/records with consent audit.
2. Member 4: create server-side document extraction request, attachment retrieval, safe content transfer and structured parsing.
3. Member 3: trigger processing from consented upload with flow; avoid duplicate triggers.
4. Test valid PDF, missing attachment, invalid type, extraction failure, retry and privacy controls.

## Agent instructions
- Read your member’s `01_AI_IMPLEMENTATION_PROMPT.md`, `00_START_HERE.md`, setup guide and original DOCX before making changes.
- Start with inventory of records/dependencies, then name the active member, assigned Git branch and SDK/native classification.
- Edit only your assigned artifacts on your feature branch; one active PDI operator. Update Sets are approved native exceptions only.
- Produce concrete record names, scope IDs, links/IDs where available, test results and screenshots to capture.
- Mark unverified features BLOCKED, not PASSED.
- Finish with a component handoff and explicit gate PASS/FAIL.
