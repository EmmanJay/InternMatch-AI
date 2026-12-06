# Member 4 — AI Integration Technical Report (Phase 5)

- **Member:** 4 (Jeremiah) — AI Integration
- **Branch:** `feature/ai`
- **Target PDI:** `https://dev488399.service-now.com` (`x_2320703_internma`, SDK `4.14.3`)
- **AI Provider:** Google Gemini (`generativelanguage.googleapis.com`, default model `gemini-2.0-flash`)
- **Status:** **Implementation complete locally — PDI deploy/tests BLOCKED pending valid shared PDI credentials**

## 1. Summary

Implemented live Gemini integration for:

- Résumé extraction via `InternMatchDocumentProcessor.extractResumeData()` (Flow `IM – Extract Student Resume` unchanged).
- Internship matching via new `InternMatchMatchingService.generateRecommendations()` persisted through `InternMatchEligibilityService.saveValidatedRecommendation()`.
- Portal updates: `Generate Matches` on `im-placements-browse`, mock preview removed, student profile extraction display, admin/home AI status copy.

Credentials are stored on the PDI as scoped system properties (never in Git).

## 2. Changed Artifacts

| Area | Files |
|------|--------|
| Gemini client | `servicenow-app/src/server/script-includes/InternMatchAiClient.js`, `fluent/script-includes/ai-client.now.ts` |
| Matching | `servicenow-app/src/server/script-includes/InternMatchMatchingService.js`, `fluent/script-includes/matching-service.now.ts` |
| Extraction | `servicenow-app/src/server/script-includes/InternMatchDocumentProcessor.js` |
| Portal | `fluent/portal/placements-browse.now.ts`, `student-profile.now.ts`, `home-widget.now.ts`, `admin-dashboard.now.ts` |
| Keys | `fluent/generated/keys.ts` (`im_si_ai_client`, `im_si_matching_service`) |
| Tests | `testing/member_4/01_test_ai_integration_scoped.js`, `testing/member_2/02_test_portal_runtime_security.js` |
| Bootstrap | `scripts/configure-pdi-ai-from-env.mjs` |

## 3. Credential Configuration (PDI)

| Property | Purpose |
|----------|---------|
| `x_2320703_internma.gemini_api_key` | Gemini API key (`password2`) |
| `x_2320703_internma.gemini_model` | Model id (default `gemini-2.0-flash`) |
| `x_2320703_internma.ai_enabled` | Master switch |
| `x_2320703_internma.ai_force_fail` | Safe failure-mode test hook |

**Local bootstrap (authorized operators only):**

```bash
# repository root — requires .env with INTERNMATCH_GEMINI_API_KEY and working now-sdk auth
node scripts/configure-pdi-ai-from-env.mjs
```

**Rotate key:** update the property value on the PDI (same name) or re-run the bootstrap script with a new `.env` value.

## 4. Build Verification (Local)

| Check | Result |
|-------|--------|
| `npm run build` | **PASS** |
| `npx now-sdk build --frozenKeys` | **PASS** (27 stable `sys_id`s including 2 new Script Includes) |

## 5. PDI Deployment & Automated Tests

| Step | Result | Notes |
|------|--------|-------|
| `now-sdk auth` (`internmatch-pdi`) | **BLOCKED** | `User name or password invalid` using provided `.env` `PDI_USER` / `PDI_PASSWORD` |
| `now-sdk install -a internmatch-pdi` | **NOT RUN** | Requires successful auth |
| `testing/member_4/01_test_ai_integration_scoped.js` | **NOT RUN** | Requires deploy + Gemini property bootstrap |
| Member 1–3 regressions | **NOT RUN** | Blocked on same auth issue |

## 6. Known Limitations

- Matching evaluates up to **12** approved active placements per request (bounded for REST latency).
- Recommendation rows are **append-only** (`delete: false` on `x_2320703_internma_rec`); regenerate may create additional rows (portal shows top 10 by score).
- Extraction stores structured JSON in `extracted_data_json`; students still review/apply fields manually (official `program` / `year_level` remain institution-managed).

## 7. Manual UI Verification (Project Lead)

| ID | Scenario | Agent Result | Human Result |
|----|----------|--------------|--------------|
| A01 | Résumé extraction happy path | **BLOCKED** (no PDI deploy) | |
| A02 | Extraction failure handling | **BLOCKED** | |
| A03 | Approved placement dataset | **BLOCKED** | |
| A04 | Generate matches + rankings | **BLOCKED** | |
| A05 | Mandatory eligibility enforcement | **BLOCKED** | |
| A06 | AI forced-failure mode | **BLOCKED** | |
| A07 | Privacy / no secrets in logs | **BLOCKED** | |