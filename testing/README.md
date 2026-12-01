# InternMatch AI — Automated Testing Suite

This directory contains all reusable, non-deployable automated verification, security, regression, and fixture-cleanup scripts for **InternMatch AI** (`x_2320703_internma`) on the shared ServiceNow PDI (`internmatch-pdi`).

All commands below are executed from the `servicenow-app/` directory using the local ServiceNow SDK (`4.14.3`) CLI (`.\node_modules\.bin\now-sdk.cmd` on Windows PowerShell or `npx now-sdk`).

---

## Directory Overview

| Directory | Purpose | Scripts |
|---|---|---|
| [`testing/member_1/`](member_1/) | Member 1 Backend foundation: synthetic user/fixture provisioning, cross-scope Script Include isolation, backend invariants, and cleanup | `01a_provision_users_global.js`, `01b_provision_fixtures_scoped.js`, `02_test_cross_scope_global.js`, `03_test_invariants_scoped.js`, `04_cleanup_fixtures_scoped.js` |
| [`testing/member_2/`](member_2/) | Member 2 Service Portal metadata, page role restrictions, impersonated widget runtime security, resume/evidence validation, and scoped runtime cleanup | `01_test_portal_metadata_and_security.js`, `02_test_portal_runtime_security.js`, `02b_cleanup_portal_runtime_scoped.js`, `README.md` |
| [`testing/member_3/`](member_3/) | Member 3 Portal Performance Optimization: server-side pagination, lazy detail loading, `GlideAggregate` KPIs, cross-role security, and `checkEligibilityBatch()` parity | `03_test_portal_performance_and_pagination.js`, `03b_test_batch_eligibility_parity_scoped.js` |
| [`testing/academic_architecture/`](academic_architecture/) | Phase 3 Academic & Institutional Architecture: academic periods, sections, enrollments, profile sync/lock, managed account provisioning & security, automatic adviser routing, fallback queue, reassignment, portal role hardening, and dependency-aware cleanup | `01_test_academic_and_enrollment.js`, `02_test_account_management_security.js`, `03_test_auto_assignment_and_reassignment.js`, `04a_cleanup_phase3_scoped.js`, `04_cleanup_phase3_fixtures_global.js` |

*(See [`project-guide/SHARED/AUTOMATED_TESTING_PROTOCOL.md`](../project-guide/SHARED/AUTOMATED_TESTING_PROTOCOL.md) for the full project testing policy.)*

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

> **Do NOT run `testing/member_1/04_cleanup_fixtures_scoped.js` on the shared PDI** unless you explicitly intend to wipe the retained Member 1 synthetic baseline (`im_student_a`, `im_student_b`, `im_adviser_1`, `im_adviser_2`, `im_admin`, `IM-PLC-*`).

### 2. Member 2 — Portal Metadata & Runtime Security (`testing/member_2/`)
```powershell
cd servicenow-app

# Portal pages, widgets, role restrictions, ws_access=false, retained users (41/41)
.\node_modules\.bin\now-sdk.cmd exec --scope x_2320703_internma --reason "Member 2 portal metadata regression" --file ..\testing\member_2\01_test_portal_metadata_and_security.js -a internmatch-pdi

# Impersonated widget runtime security, resume/evidence validation, verified evidence lock (21/21)
.\node_modules\.bin\now-sdk.cmd exec --scope global --reason "Member 2 portal runtime security regression" --file ..\testing\member_2\02_test_portal_runtime_security.js -a internmatch-pdi

# Mandatory scoped cleanup immediately after 02_test_portal_runtime_security.js
.\node_modules\.bin\now-sdk.cmd exec --scope x_2320703_internma --reason "Member 2 portal runtime scoped cleanup" --file ..\testing\member_2\02b_cleanup_portal_runtime_scoped.js -a internmatch-pdi
```

### 3. Member 3 — Performance & Batch Eligibility Parity (`testing/member_3/`)
```powershell
cd servicenow-app

# Server-side pagination, lazy loading, GlideAggregate KPIs, and cross-role denial
.\node_modules\.bin\now-sdk.cmd exec --scope global --reason "Portal performance and pagination regression" --file ..\testing\member_3\03_test_portal_performance_and_pagination.js -a internmatch-pdi

# checkEligibilityBatch() vs checkEligibility() exact parity (3/3, 0 mismatches)
.\node_modules\.bin\now-sdk.cmd exec --scope x_2320703_internma --reason "Batch eligibility parity regression" --file ..\testing\member_3\03b_test_batch_eligibility_parity_scoped.js -a internmatch-pdi
```

*(Note: 7 count-threshold checks in `03_test_portal_performance_and_pagination.js` expect the temporary `>=10` placement benchmark dataset and are classified as N/A on the clean 5-approved-placement baseline; all 17 behavioral, pagination-clamp, no-duplicate, lazy-load, and security checks run against the clean baseline.)*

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
.\node_modules\.bin\now-sdk.cmd exec --scope x_2320703_internma --reason "Phase 3 scoped fixture cleanup" --file ..\testing\academic_architecture\04a_cleanup_phase3_scoped.js -a internmatch-pdi
.\node_modules\.bin\now-sdk.cmd exec --scope global --reason "Phase 3 global test user cleanup" --file ..\testing\academic_architecture\04_cleanup_phase3_fixtures_global.js -a internmatch-pdi
```

---

## Shared PDI Safety Precautions

1. **Preserve Retained Baseline:** Never delete or mutate retained fixtures (`im_student_a`, `im_student_b`, `im_adviser_1`, `im_adviser_2`, `im_admin`, `1` retained profile, `6` placements, `24` applications, `9` evidence records).
2. **Isolate Synthetic Data:** All new test fixtures must use distinct prefixes (e.g., `IM-P3TEST-*`, `IM-P4TEST-*`) and run dependency-aware cleanup (`--scope x_2320703_internma` for scoped tables, `--scope global` for synthetic `sys_user`/`sys_user_has_role` records).
3. **Never Enable External Email for Testing:** Validate notification triggers by inspecting `sysevent` rather than enabling outbound/inbound email.
4. **Never Log Secrets:** Never print generated temporary passwords, API tokens, or credentials to `gs.info`, console output, reports, or Git commits.
5. **Automated vs. Manual Verification:** Automated scripts verify invariants, ACLs, Business Rules, negative security, and regressions; presentation-critical user-facing UI workflows must still be verified manually in a live browser before closing a phase (formal screenshot collection is not mandatory).
