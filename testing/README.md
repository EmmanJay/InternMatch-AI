# InternMatch AI — Automated Testing Suite

This is the single authoritative testing entry point for **InternMatch AI** (`x_2320703_internma`) on the shared ServiceNow PDI (`internmatch-pdi`, `https://dev488399.service-now.com`).

All commands below are executed from the `servicenow-app/` directory using the local ServiceNow SDK (`4.14.3`) CLI (`.\node_modules\.bin\now-sdk.cmd` on Windows PowerShell or `npx now-sdk`).

---

## Prerequisites & Retained Baseline

- Local PDI authentication configured (`now-sdk auth --use internmatch-pdi`).
- Retained Member 1 synthetic fixtures intact: `im_student_a`, `im_student_b`, `im_adviser_1`, `im_adviser_2`, `im_admin`, `IM-PLC-*`, retained Student A profile (`fe5cf16d833c13103bd6c7b6feaad34a`), `6` placements (`5` approved active), `24` applications, `9` evidence records.
- Do **not** redeploy older branches or run `--reinstall` merely to run regression tests.

---

## Directory Overview

| Directory | Purpose | Scripts |
|---|---|---|
| [`testing/member_1/`](member_1/) | Member 1 Backend foundation: synthetic user/fixture provisioning, cross-scope Script Include isolation, backend invariants, and cleanup | `01a_provision_users_global.js`, `01b_provision_fixtures_scoped.js`, `02_test_cross_scope_global.js`, `03_test_invariants_scoped.js`, `04_cleanup_fixtures_scoped.js` |
| [`testing/member_2/`](member_2/) | Member 2 Service Portal metadata, page role restrictions, impersonated widget runtime security, resume/evidence validation, and scoped runtime cleanup | `01_test_portal_metadata_and_security.js`, `02_test_portal_runtime_security.js`, `02b_cleanup_portal_runtime_scoped.js` |
| [`testing/member_3/`](member_3/) | Member 3 Portal Performance Optimization: server-side pagination, lazy detail loading, `GlideAggregate` KPIs, cross-role security, and `checkEligibilityBatch()` parity | `01_test_portal_performance_and_pagination.js`, `02_test_batch_eligibility_parity_scoped.js` |
| [`testing/academic_architecture/`](academic_architecture/) | Phase 3 Academic & Institutional Architecture: academic periods, sections, enrollments, profile sync/lock, managed account provisioning & security, automatic adviser routing, fallback queue, reassignment, portal role hardening, and dependency-aware cleanup | `01_test_academic_and_enrollment.js`, `02_test_account_management_security.js`, `03_test_auto_assignment_and_reassignment.js`, `04a_cleanup_architecture_fixtures_scoped.js`, `04_cleanup_architecture_fixtures_global.js` |
| [`testing/portal_completion/`](portal_completion/) | Phase 4 Portal Completion: end-to-end widget runtime verification, strict ownership-scoped fixture cleanup, managed account deactivation effective-authorization suite, cleanup safeguard verification, and `MAN-01..MAN-04` evidence/verification guard verification | `01_test_portal_completion_runtime_global.js`, `02_cleanup_portal_completion_scoped.js`, `03_test_account_deactivation_auth_global.js`, `04_test_cleanup_ownership_safeguards_scoped.js`, `05_test_evidence_verification_and_guards_global.js` |

*(See [`project-guide/SHARED/AUTOMATED_TESTING_PROTOCOL.md`](../project-guide/SHARED/AUTOMATED_TESTING_PROTOCOL.md) for the full project testing standard.)*

---

## Verified Execution Commands & Required Scopes

> **Important Scope Rule:**
> - Scripts using `GlideImpersonate` + `GlideScopedEvaluator` or reading `sys_user`/`sysevent` run in `--scope global`.
> - Scripts testing scoped table invariants or deleting synthetic `x_2320703_internma_*` records run in `--scope x_2320703_internma` (required because scoped tables enforce `delete: false` from outside scope).

### 1. Member 1 — Backend Regression (`testing/member_1/`)
```powershell
cd servicenow-app

# Cross-scope Script Include isolation (4/4 package_private SI checks)
.\node_modules\.bin\now-sdk.cmd exec --scope global --reason "Member 1 cross-scope security regression" --file ..\testing\member_1\02_test_cross_scope_global.js -a internmatch-pdi

# Backend invariants, eligibility, and duplicate active pair lock (11/11)
.\node_modules\.bin\now-sdk.cmd exec --scope x_2320703_internma --reason "Member 1 invariants regression" --file ..\testing\member_1\03_test_invariants_scoped.js -a internmatch-pdi
```

> **ATF Regression & Cleanup Rules:**
> - When running the impersonated ATF suite `[IM-ATF-M1] 01` through `[IM-ATF-M1] 08`, always restore `sn_atf.runner.enabled = false` immediately afterward.
> - **Never** run `testing/member_1/04_cleanup_fixtures_scoped.js` against the shared PDI unless you explicitly intend to wipe the retained Member 1 synthetic fixtures needed by all downstream phases.

### 2. Member 2 — Portal Metadata & Runtime Security (`testing/member_2/`)
```powershell
cd servicenow-app

# Portal metadata, public flags, page role restrictions, ws_access=false, and retained users (41/41)
.\node_modules\.bin\now-sdk.cmd exec --scope x_2320703_internma --reason "Member 2 portal metadata regression" --file ..\testing\member_2\01_test_portal_metadata_and_security.js -a internmatch-pdi

# Impersonated widget runtime security, resume/evidence validation, verified evidence lock (21/21)
.\node_modules\.bin\now-sdk.cmd exec --scope global --reason "Member 2 portal runtime security regression" --file ..\testing\member_2\02_test_portal_runtime_security.js -a internmatch-pdi

# Mandatory scoped cleanup of synthetic Student B runtime records immediately after 02_test_portal_runtime_security.js
.\node_modules\.bin\now-sdk.cmd exec --scope x_2320703_internma --reason "Member 2 portal runtime scoped cleanup" --file ..\testing\member_2\02b_cleanup_portal_runtime_scoped.js -a internmatch-pdi
```

### 3. Member 3 — Performance & Batch Eligibility Parity (`testing/member_3/`)
```powershell
cd servicenow-app

# Server-side pagination, lazy detail loading, GlideAggregate KPIs, and cross-role denial
.\node_modules\.bin\now-sdk.cmd exec --scope global --reason "Portal performance and pagination regression" --file ..\testing\member_3\01_test_portal_performance_and_pagination.js -a internmatch-pdi

# checkEligibilityBatch() vs checkEligibility() exact parity (3/3, 0 mismatches)
.\node_modules\.bin\now-sdk.cmd exec --scope x_2320703_internma --reason "Batch eligibility parity regression" --file ..\testing\member_3\02_test_batch_eligibility_parity_scoped.js -a internmatch-pdi
```

*(Note: 7 count-threshold checks in `01_test_portal_performance_and_pagination.js` expect the temporary `>=10` placement benchmark dataset and are classified as N/A on the clean 5-approved-placement baseline; all 17 behavioral, pagination-clamp, no-duplicate, lazy-load, and security checks run against the clean baseline.)*

### 4. Academic Architecture & Institutional Logic (`testing/academic_architecture/`)
```powershell
cd servicenow-app

# Suite 1: Academic periods, sections, enrollments, DB uniqueness, transfer & profile sync/lock (34/34)
.\node_modules\.bin\now-sdk.cmd exec --scope global --reason "Phase 3 Suite 1: Academic & Enrollment" --file ..\testing\academic_architecture\01_test_academic_and_enrollment.js -a internmatch-pdi

# Suite 2: Managed account provisioning, ownership registry, credential hash, escalation denials (15/15)
.\node_modules\.bin\now-sdk.cmd exec --scope global --reason "Phase 3 Suite 2: Account Management & Security" --file ..\testing\academic_architecture\02_test_account_management_security.js -a internmatch-pdi

# Suite 3: Auto-assignment, fallback queue, reassignment, ACL revocation, audit immutability & portal hardening (20/20)
.\node_modules\.bin\now-sdk.cmd exec --scope global --reason "Phase 3 Suite 3: Auto-Assignment & Portal Hardening" --file ..\testing\academic_architecture\03_test_auto_assignment_and_reassignment.js -a internmatch-pdi

# Mandatory dependency-aware cleanup (scoped first, then global)
.\node_modules\.bin\now-sdk.cmd exec --scope x_2320703_internma --reason "Phase 3 scoped fixture cleanup" --file ..\testing\academic_architecture\04a_cleanup_architecture_fixtures_scoped.js -a internmatch-pdi
.\node_modules\.bin\now-sdk.cmd exec --scope global --reason "Phase 3 global test user cleanup" --file ..\testing\academic_architecture\04_cleanup_architecture_fixtures_global.js -a internmatch-pdi
```

### 5. Phase 4 Portal Completion (`testing/portal_completion/`)
```powershell
cd servicenow-app

# 1. Impersonated runtime verification of P4-1..P4-4 across Admin, Adviser, and Student widgets (24/24)
.\node_modules\.bin\now-sdk.cmd exec --scope global --reason "Phase 4 Portal Completion runtime verification" --file ..\testing\portal_completion\01_test_portal_completion_runtime_global.js -a internmatch-pdi

# 2. MANDATORY companion scoped cleanup immediately afterward (scoped tables enforce delete=false from global)
.\node_modules\.bin\now-sdk.cmd exec --scope x_2320703_internma --reason "Phase 4 Portal Completion scoped fixture cleanup" --file ..\testing\portal_completion\02_cleanup_portal_completion_scoped.js -a internmatch-pdi

# 3. Managed account deactivation & effective authorization verification (13/13: associated/provisioned student & adviser, inherited-role fail-closed, admin protection)
.\node_modules\.bin\now-sdk.cmd exec --scope global --reason "Phase 4 managed account deactivation effective authorization verification" --file ..\testing\portal_completion\03_test_account_deactivation_auth_global.js -a internmatch-pdi

# 4. Scoped cleanup ownership safeguard verification (5/5: synthetic removal, unrelated orphan log/account preservation, idempotency)
.\node_modules\.bin\now-sdk.cmd exec --scope x_2320703_internma --reason "Phase 4 scoped cleanup ownership safeguard verification" --file ..\testing\portal_completion\04_test_cleanup_ownership_safeguards_scoped.js -a internmatch-pdi

# 5. Final Phase 4 suite: résumé prerequisite, separate location/work_setup, evidence uniqueness, withdrawal matrix, Approved->Not Placed reason, effective status pills & reconciled Admin/Adviser filters (29/29; follow with 02_cleanup_portal_completion_scoped.js)
.\node_modules\.bin\now-sdk.cmd exec --scope global --reason "Phase 4 final evidence, résumé prerequisite, withdrawal matrix, and scope alignment verification" --file ..\testing\portal_completion\05_test_evidence_verification_and_guards_global.js -a internmatch-pdi
```

### 6. Member 4 — Live AI Integration (`testing/member_4/`)
```powershell
cd servicenow-app

# One-time: configure Gemini key on the PDI via ServiceNow Table REST API (reads repository-root .env locally; avoids sys_script_execution_history secret logging; never commit .env)
node ../scripts/configure-pdi-ai-from-env.mjs

# Live AI connectivity, résumé extraction, matching, and eligibility guardrails (10/10; uses ~3 live Gemini API calls)
npx now-sdk exec --scope x_2320703_internma --reason "Member 4 AI integration regression" --file ../testing/member_4/01_test_ai_integration_scoped.js -a internmatch-pdi

# Zero-quota Phase 5 hardening & dedup check (10/10: x-goog-api-key header auth, cross-scope AI SI isolation, latest-batch dedup, eligible-first sorting, cooldown, fallback diagnostic logging, non-student denial, zero secret leakage)
npx now-sdk exec --scope global --reason "Phase 5 AI hardening and deduplication verification" --file ../testing/member_4/03_test_ai_hardening_and_dedup_global.js -a internmatch-pdi

# Zero-quota Final System Refinement suite (7/7: 5/page recommendation pagination, hybrid 40/25/20/15 weights, independent eligibility, single active résumé + readable extraction, no-op save skip, dedicated adviser review + authorized résumé download + denials, enhanced admin diagnostics, portal hierarchy)
npx now-sdk exec --scope global --reason "Final system refinement verification (0 quota)" --file ../testing/member_4/04_test_final_refinement_global.js -a internmatch-pdi
npx now-sdk exec --scope x_2320703_internma --reason "Final refinement scoped cleanup" --file ../testing/member_4/04b_cleanup_final_refinement_scoped.js -a internmatch-pdi

# Dry-run preview of reusable idempotent Cebu demo dataset seed (DRY_RUN = true by default; 0 Gemini calls)
npx now-sdk exec --scope x_2320703_internma --reason "Cebu demo dataset dry-run preview" --file ../scripts/seed-cebu-demo-dataset.js -a internmatch-pdi

# One-time (if IM-PLC-INELIGIBLE-1 is eligible for Student A after enrollment sync)
npx now-sdk exec --scope x_2320703_internma --reason "Repair ineligible placement fixture" --file ../testing/member_4/02_repair_ineligible_fixture_scoped.js -a internmatch-pdi
```

Scoped AI credentials (set via the bootstrap script above or manually in **System Properties**):
- `x_2320703_internma.gemini_api_key` (`password2`)
- `x_2320703_internma.gemini_model` (default `gemini-3.6-flash`)
- `x_2320703_internma.ai_enabled` (`true`/`false`)
- `x_2320703_internma.ai_force_fail` (test-only forced failure switch)

---

## Shared PDI Safety Precautions & Verification Policy

1. **Preserve Retained Baseline:** Never delete or mutate retained fixtures (`im_student_a`, `im_student_b`, `im_adviser_1`, `im_adviser_2`, `im_admin`, restored `im_student_a` profile `91f6b914838d17503bd6c7b6feaad368`, `[IM-TEST-FIXTURE]` placements `IM-PLC-*` & requirements `IM-REQ-*`). **WARNING:** Never run `testing/member_1/04_cleanup_fixtures_scoped.js` during unrelated development phases; it now enforces a default-off safety guard (`ALLOW_RETAINED_FIXTURE_WIPE = false`) to prevent accidental baseline wipes.
2. **Isolate Synthetic Data & Always Run Scoped Cleanup:** All new test fixtures must use distinct prefixes (e.g., `IM-P3TEST-*`, `P4 Test *`, `IM-P5TEST-*`) and run dependency-aware cleanup (`--scope x_2320703_internma` for scoped tables, `--scope global` for synthetic `sys_user`/`sys_user_has_role` records). Never ignore failed `deleteRecord()` calls.
3. **Never Enable External Email for Testing:** Validate notification triggers by inspecting `sysevent` rather than enabling outbound/inbound email.
4. **Never Log Secrets:** Never print generated temporary passwords, API tokens, or credentials to `gs.info`, console output, reports, or Git commits.
5. **Automated vs. Essential Manual Verification:** Automated scripts verify invariants, ACLs, Business Rules, negative security, and regressions; presentation-critical user-facing portal workflows must still be verified manually in a live browser before closing a phase (formal screenshot collection is not mandatory).
