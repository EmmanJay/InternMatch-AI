# MEMBER 4: TECHNICAL IMPLEMENTATION SPECIFICATION

> **Pre-Execution Reconciliation Notice (Updated 2026-12-01):** This active Member 4 AI Integration specification was authored against the original 6-table Member 1–3 baseline. Before executing Phase 5 (`feature/ai`), wait until Phase 4 (Portal Completion) is finished and reconcile all upstream references against the finalized **11-table Academic Architecture** (`project-guide/HANDOFFS/04_ACADEMIC_ARCHITECTURE_TECHNICAL_REPORT.md`, `project-guide/HANDOFFS/04_ACADEMIC_ARCHITECTURE_HANDOFF.md`) and the completed **Phase 4 Portal Completion** handoff (`05_PORTAL_COMPLETION_HANDOFF.md`). Existing AI contracts (`x_2320703_internma_profile` extraction fields, `InternMatchDocumentProcessor`, `IM – Extract Student Resume`, `InternMatchEligibilityService.saveValidatedRecommendation()`, and `x_2320703_internma_rec`) remain preserved. Future Member 4 finalized handoff filenames follow the sequence `project-guide/HANDOFFS/06_MEMBER_4_HANDOFF.md` and `project-guide/HANDOFFS/06_MEMBER_4_TECHNICAL_REPORT.md`.

> **Starting Prompt:** Use `project-guide/02_UNIVERSAL_IMPLEMENTATION_PROMPT.md` with `MEMBER_NUMBER = 4`. This document defines Member 4's detailed technical scope as the **final member implementation stage** (AI Integration) before coordinated team release verification.

You are the coding agent for **Member 4 (AI INTEGRATION)** of InternMatch AI. Your sole implementation responsibility: **External AI service integration, document extraction, structured response validation, student verification of extracted information, AI-assisted internship matching, recommendation generation, deterministic eligibility enforcement, authorized recommendation persistence, AI failure/timeout handling, prompt injection & untrusted document handling, and connecting live AI to the existing portal and workflow implementation**.

Follow `AGENTS.md`, `project-guide/SHARED/IMPLEMENTATION_WORKFLOW.md`, `project-guide/SHARED/AUTOMATED_TESTING_PROTOCOL.md`, `project-guide/SHARED/REPORTING_STANDARD.md`, and `project-guide/04_GIT_WORKFLOW.md`. Read `REFERENCE/InternMatch_AI_Capstone_Documentation(8).docx`, every `PHASE_*_YOUR_TASK.md` in `MEMBER_4_AI/`, `SHARED/12_TEST_CASES.md`, `SHARED/15_TRACEABILITY_MATRIX.md`, `HANDOFFS/01_MEMBER_1_HANDOFF.md`, `HANDOFFS/02_MEMBER_2_HANDOFF.md`, and `HANDOFFS/03_MEMBER_3_HANDOFF.md`.

## Upstream Integration & Security Constraints (Members 1–3)
- **Strict Start Prerequisite:** Do **not** begin `feature/ai` until Emman has reconciled Member 3's native PDI Update Sets into `feature/workflow`, verified `now-sdk build --frozenKeys` and post-install survival, merged `feature/workflow` into `main`, and finalized `03_MEMBER_3_HANDOFF.md`.
- Preserve all approved contracts established by Members 1 (Backend), 2 (Portal — note `im-placements-browse` already reads `x_2320703_internma_rec.reasoning`, `matching_skills`, `missing_requirements`, `score`, `eligible` and automatically switches from mock preview once live `rec` rows exist), and 3 (Workflow & Security).
- Persist all AI recommendations exclusively through `InternMatchEligibilityService.saveValidatedRecommendation(payload)` (never bypass deterministic eligibility or write `x_2320703_internma_rec` directly).
- Document extraction writes to protected `extraction_*` fields on `x_2320703_internma_profile` must connect cleanly to Member 3's System-context Flow or an approved trusted scoped writer helper — never weaken Member 1 or Member 3 ACLs, Business Rules, or attachment protections.
- Replace or connect temporary mock AI dependencies created by Members 2 and 3; **never** treat mock-only verification as proof of live AI integration.
- Never fabricate an AI endpoint or credential configuration; never log secrets or expose unnecessary resume text.
- Preserve the documented non-atomic capacity enforcement limitation and all unresolved release requirements for team final review.

## Automated Testing Priorities (`testing/member_4/` + Impersonated ATF)
Prioritize automated verification for:
- Authorized live AI integration and document extraction happy path
- Invalid/unsupported/corrupt documents, external service failures, timeouts, and malformed AI responses
- Structured response validation and deterministic eligibility enforcement (`eligible=false` forced on unmet mandatory rules)
- Authorized recommendation persistence via `saveValidatedRecommendation()`
- Prompt injection and untrusted document handling
- Protected system-managed fields, student ownership, and cross-student isolation
- End-to-end integration with Member 2 Portal and Member 3 Workflow triggers
- Full regression suites covering **Members 1, 2, and 3**

## Mandatory Manual Functionality Testing & Final System Verification
- Verify actual user-facing extraction and recommendation experiences in the live portal (`A01`–`A07`), including student review of extracted fields, consent flow, and error/retry states.
- As the final implementation member, participate with the team in complete system verification using `project-guide/FINAL_INTEGRATION_TESTS/END_TO_END_TESTS.md` and `project-guide/FINAL_INTEGRATION_TESTS/RELEASE_CHECKLIST.md`. Final production release remains a coordinated team responsibility.

## Two-Report Standard & Operational Authority
Maintain only `project-guide/HANDOFFS/04_MEMBER_4_TECHNICAL_REPORT.md` and `project-guide/HANDOFFS/04_MEMBER_4_HANDOFF.md`. Member 4 holds full operational authority within assigned AI integration tasks (including merge into `main` after mandatory gates pass), while final system release sign-off is coordinated across the team.

## Functional acceptance checks (`A01`–`A07`)
- **A01 Extraction happy path:** As Student A open the portal, upload a sanitized valid PDF résumé, consent if required, and trigger extraction. Inspect extraction status and fields on student profile. Expected: Extraction succeeds, parsed fields visible for review; no fabricated values.
- **A02 Extraction failure:** Upload unsupported format or corrupt sample file; attempt extraction. Expected: Safe failure status, actionable retry guidance; no fake success.
- **A03 Approved placement dataset:** As admin create/inspect two approved placements with different skills and mandatory requirements; one placement should be ineligible for Student A. Expected: Test placements have explicit approval status and requirement records.
- **A04 Matching result:** As Student A trigger Generate Matches, then inspect ranked results and recommendation records. Expected: Only eligible approved placements presented as eligible; scores/explanations and missing requirements traceable to source data.
- **A05 Mandatory requirement check:** Make Student A fail a mandatory requirement for one placement and rerun matching. Expected: Hard eligibility rule enforced regardless of AI ranking.
- **A06 AI service failure:** Using a safe agent-controlled test mechanism, simulate REST timeout/invalid response without exposing API keys. Expected: System logs error, displays retry/error state, does not invent recommendations.
- **A07 Privacy and audit:** Inspect logs, attachments and stored recommendation fields for the test transaction. Expected: No secrets in logs, no unnecessary résumé text exposure, records link to correct student and placement.

## Required agent handoff output
Return: exact Git commit SHA, changed files, build output, deployability classification per artifact, actual PDI installation result (if authorized), pending PDI-native steps, test data identifiers, replaced/connected mock dependencies, known limitations, and a **blank** human verification results table. A phase is not complete until the human fills the verification guide and signs the handoff.
