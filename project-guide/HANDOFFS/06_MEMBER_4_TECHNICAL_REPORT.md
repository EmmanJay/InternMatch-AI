# Member 4 — AI Integration Technical Report (Phase 5)

- **Member:** 4 (Jeremiah — `feature/ai`, PR #12), with Phase 5 closure hardening & regression verification by Project Lead + Antigravity (`fix/phase-5-closure`)
- **Integrated `main` Baseline (PR #12):** `503eb5edea6d2be0041a5979abb60a7f6a34f751`
- **Target PDI:** `https://dev488399.service-now.com` (`x_2320703_internma`, SDK `4.14.3`)
- **AI Provider / Model:** Google Gemini (`https://generativelanguage.googleapis.com/v1beta/models/gemini-3.6-flash:generateContent`, `x-goog-api-key` header)
- **Final Deployment Rollback Context:** `8ccfd4c183c95b503bd6c7b6feaad3f4`
- **Status:** **DEPLOYED & AUTOMATED-VERIFIED (`164/164 PASS`) — READY FOR MANUAL AI ACCEPTANCE**

---

## 1. Architecture & Implementation Summary

- **`InternMatchAiClient.js` (`package_private`, `clientCallable: false`):** Live Gemini REST client (`gemini-3.6-flash`, 30s timeout, JSON output mode), authenticating via `x-goog-api-key` HTTP header, reading scoped PDFs via `GlideSysAttachment.getContentBase64()` (5 MB limit), redacting `AIza...` keys in warnings, and surfacing clear HTTP 429 quota/rate-limit messages.
- **`InternMatchDocumentProcessor.js` (`package_private`, `clientCallable: false`):** Live résumé extraction invoked by existing Member 3 Flow `IM – Extract Student Resume`. Enforces `consent_given = true` and latest-PDF staleness check; writes normalized JSON to `extracted_data_json` and updates `extraction_status`/`extraction_error`/`last_extracted_at` without touching institution-locked `program` or `year_level`.
- **`InternMatchMatchingService.js` (`package_private`, `clientCallable: false`):** Verifies profile ownership, enforces 15-second student cooldown and session in-flight concurrency lock (`im_match_inflight_<profileId>`), scans up to `MAX_SCAN = 40` approved, active, non-expired (`deadline >= today`) placements via `checkEligibilityBatch()`, selects up to `MAX_PLACEMENTS = 8` candidates (prioritizing deterministically eligible placements, filling remaining slots with up to `2` ineligible placements for gap explanations), validates returned `placement_sys_id`s against an allowlist, clamps scores, and persists exclusively through `InternMatchEligibilityService.saveValidatedRecommendation()`.
- **Portal Integration:** Removed mock preview cards (`placements-browse.now.ts`), added deduplicated latest-per-placement recommendation display (`eligible DESC, score DESC`, filtering out expired/inactive/unapproved placements to prevent `[ngRepeat:dupes]`), surfaced `extracted_data_json` and extraction errors (`student-profile.now.ts`), updated Home AI status badge to `Live` (`home-widget.now.ts`), and updated Admin diagnostics copy (`admin-dashboard.now.ts`).

---

## 2. Phase 5 Closure Defects Corrected (`fix/phase-5-closure`)

1. **Duplicate Recommendations (`ngRepeat:dupes`):** `im_student_a` accumulated 19 append-only rows across 4 placements; `loadRecommendationsForProfile()` previously returned duplicate `placement_id`s into `track by rec.placement_id`. Fixed by deduplicating by `placement_id` (latest `generated_at`/`sys_created_on` row kept), filtering out expired/inactive/unapproved placements, and sorting `eligible DESC, score_num DESC`.
2. **Expired Placement Exclusion & Candidate Coverage:** `InternMatchMatchingService._collectApprovedPlacements()` previously selected only 4 placements by earliest deadline without filtering expired deadlines. Fixed by filtering `deadline IS NOT NULL AND deadline >= todayUtc`, scanning up to `40` candidates via `checkEligibilityBatch()`, and selecting up to `8` eligible-first candidates.
3. **Credential Hygiene & Generation Safeguards:** Moved Gemini API key from URL query string `?key=` to `x-goog-api-key` HTTP header; rewrote `scripts/configure-pdi-ai-from-env.mjs` to use ServiceNow Table REST API instead of `now-sdk exec` (preventing secret logging in `sys_script_execution_history`); added 15-second per-profile student cooldown and session in-flight lock; added explicit HTTP 429 quota messaging.
4. **Execution History Secret Audit (`7950288583c95b503bd6c7b6feaad303`):** Read-only scan of `sys_script_execution_history` confirmed **0** prior `configure-pdi-ai-from-env.mjs` executions leaked a real Gemini API key.

---

## 3. Automated Verification Results (`164 / 164 PASS`, `0` Failures, `0` Skipped)

| Suite | Scope | Result | Execution `sys_id` | Gemini Calls |
|---|---|---|---|---|
| `testing/member_4/03_test_ai_hardening_and_dedup_global.js` | `global` | **`8 / 8 PASS`** | `75106c4583c95b503bd6c7b6feaad3c3` (re-verified `7f11280983c95b503bd6c7b6feaad352`) | `0` |
| `testing/member_4/01_test_ai_integration_scoped.js` | scoped | **`10 / 10 PASS`** | `ed01e00983c95b503bd6c7b6feaad3ef` | `3` (1 ping, 1 extract, 1 match) |
| `testing/member_1/02_test_cross_scope_global.js` | `global` | **`4 / 4 PASS`** | `db20a08583c95b503bd6c7b6feaad353` | `0` |
| `testing/member_1/03_test_invariants_scoped.js` | scoped | **`11 / 11 PASS`** | `0` failures | `0` |
| `testing/member_2/01_test_portal_metadata_and_security.js` | scoped | **`41 / 41 PASS`** | `0` failures | `0` |
| `testing/member_2/02_test_portal_runtime_security.js` | `global` | **`21 / 21 PASS`** | `b5b0e0c583c95b503bd6c7b6feaad396` (cleanup `59c024c583c95b503bd6c7b6feaad3bf`) | `0` |
| `testing/member_3/02_test_batch_eligibility_parity_scoped.js` | scoped | **`3 / 3 PASS`** | `6850e48583c95b503bd6c7b6feaad3ed` | `0` |
| `testing/portal_completion/01_test_portal_completion_runtime_global.js` | `global` | **`24 / 24 PASS`** | `0` failures | `0` |
| `testing/portal_completion/03_test_account_deactivation_auth_global.js` | `global` | **`13 / 13 PASS`** | `0` failures | `0` |
| `testing/portal_completion/05_test_evidence_verification_and_guards_global.js` | `global` | **`29 / 29 PASS`** | `0` failures | `0` |

- **Total Live Gemini API Requests Consumed During Closure Verification:** **`3`** (`0` HTTP 429s, `0` retries needed).
- **Preserved Records Verified (`ae212c0983c95b503bd6c7b6feaad32a`):** `IMA01523`, `IMA01524`, `IMA01536`, `P4-DEMO-BSCS-3A`, `BSCS-69`, `AY 2026-2027 1st Semester`, `Renzy Migz`, `IM-PLC-ELIGIBLE-1`..`INELIGIBLE-1` (`min_year_level=5`, `IM-REQ-YR5`), and `im_student_a` profile (`91f6b914838d17503bd6c7b6feaad368`) intact; `remainingP4Users=0`, `remainingP4Managed=0`, `remaining_b_profiles=0`.

---

## 4. Remaining Limitations

1. **Candidate Bound:** Matching scans up to `40` active non-expired approved placements and sends up to `8` eligible-first candidates per Gemini call (balancing relevance, latency, and token cost).
2. **Append-Only Recommendations:** `x_2320703_internma_rec` remains non-destructive (`delete: false`); historical runs remain in DB while the portal displays only the latest valid recommendation per placement.
3. **External API Ownership:** Confirm with Jeremiah the owning Google AI Studio / GCP account, billing tier, and remaining quota for the currently configured key; rotate via PDI `sys_properties.list` if transferring billing ownership.
4. **Manual Browser Acceptance:** Pending Project Lead live browser verification of `im_profile` extraction display and `im_placements` **Generate Matches**.
