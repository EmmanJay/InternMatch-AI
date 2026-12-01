# InternMatch AI — Portal Performance Optimization Report (Local Phase 2)

- **Date:** `2026-11-30`
- **Contribution Ownership:** **Kean (Member 3)** — credited for identifying the portal performance bottlenecks and initiating the portal performance optimization effort; **Project Lead & Antigravity** assisted with reconciliation, implementation, testing, and optimization.
- **Branch:** `feature/portal-performance` (stacked directly from Local Phase 1 checkpoint `feature/workflow-security` *(renamed from `recovery/member-3`)* at `a078c50cc3cbe622ca888fde618cb18e913fce7c`; future PR title: `perf: Portal performance and scalability optimization`)
- **Preserved `main` Baseline:** `ac83132ac912a3c668f6cfba9cc4d01434cbcadd` (unchanged)
- **Historical Audit Baseline:** [`PORTAL_PERFORMANCE_AUDIT.md`](PORTAL_PERFORMANCE_AUDIT.md) (preserved untouched)
- **Target PDI:** `https://dev488399.service-now.com` (`internmatch-pdi`, scope `x_2320703_internma`, `d9a1a8db960f45ce9069ceacb22ba990`, SDK `4.14.3`)
- **Controlled Deployment Rollback Contexts (NO `--reinstall`):**
  - Initial Phase 2 Optimization Deploy: `https://dev488399.service-now.com/sys_rollback_context.do?sys_id=29ae4e2283741b103bd6c7b6feaad33a`
  - 500-Placement Truncation Fix Deploy: `https://dev488399.service-now.com/sys_rollback_context.do?sys_id=ea9356ea83741b103bd6c7b6feaad358`
- **Acceptance Status:** **FINALIZED & ACCEPTED LOCALLY** (all automated regressions, corrective checks, and all 3 essential manual browser walkthroughs **PASS**; manual fixtures cleaned up)
- **Remote GitHub Integration:** **DEFERRED** (per Local-First Development Masterplan; zero remote Git operations performed)

---

## 1. Revalidation of `PORTAL_PERFORMANCE_AUDIT.md` Against `a078c50`

| Audit Finding | Status vs. `a078c50` | Phase 2 Disposition |
|---|---|---|
| `im_admin` 15 full-row table scans (`admin-dashboard.now.ts`) | **Still applicable** | **Implemented (P1.1):** Replaced with 6 `GlideAggregate` queries including single `groupBy('state')`. |
| Eligibility N+1 amplification (`InternMatchEligibilityService.js`, `eligibility.ts`) | **Still applicable** | **Implemented (P1.2):** Converted confirmed counts to `GlideAggregate`; added `checkEligibilityBatch()`. |
| `im_applications` eager triple-nested N+1 & no pagination (`student-applications.now.ts`) | **Still applicable** | **Implemented (P2.1):** Server-side pagination (`10`/page), tab counts via `GlideAggregate`, on-demand `loadAppDetails`, targeted mutation refresh. |
| `im_placements` `4P` loop, unused `description`, client-only filter (`placements-browse.now.ts`) | **Still applicable** | **Implemented (P2.2):** `checkEligibilityBatch`, server-side search & cross-dataset `eligibleOnly` pagination, dropped `description`, bounded recs (`10`), targeted `apply`. |
| `im_adviser` unbounded queue + eager evidence/profile N+1 (`adviser-review.now.ts`) | **Still applicable** | **Implemented (P2.3):** Server-side pagination (`10`/page), state/search filters, batched profiles, on-demand `loadReviewDetails`. |
| `im_home` unbounded placement/app scans (`home-widget.now.ts`) | **Still applicable** | **Implemented (P3.1):** `GlideAggregate` counts, `setLimit(4)` featured + `setLimit(5)` recent, batched true `eligibleCount`. |
| Missing composite database indexes (`tables/*.now.ts`) | **Still applicable** (`sys_index` confirmed 0 custom composite indexes) | **Implemented (P3.2):** Added 8 non-unique composite indexes declaratively in Fluent `Table({ index })`. |
| Missing async `.catch()` / digest count loops | **Still applicable** | **Implemented (P3.3):** Added promise rejection handlers, `FileReader.onerror`, stale-response sequence guards, and server-computed counts across all interactive widgets. |
| `InternMatchPendingService.js` cooldown query | **Requires caution (Member 3 `E-DEF-01` fix)** | **Deferred (P3.4):** Low background impact; preserved untouched to protect verified `autoSysFields(false)` reminder behavior. |
| External Google Fonts `@import` (`portal-shell.now.ts`) | **Low priority / cosmetic** | **Deferred (P3.4):** Deferred to Phase 6 UI/UX refinement. |
| Non-atomic placement capacity check (`application-before.ts`) | **Known limitation** | **Preserved & documented:** `GlideAggregate` speeds reads but does not add row-level locking. |

---

## 2. Implemented Optimizations & Updated Contracts

### 2.1 Backend Aggregation & Batched Eligibility (P1)
- **`servicenow-app/src/fluent/portal/admin-dashboard.now.ts`:** Replaced 15 row-iterating `GlideRecordSecure` scans (11 on `x_2320703_internma_app`) with 6 `GlideAggregate` queries, collapsing 10 state scans into a single `groupBy('state')` query guarded by explicit `isAdmin` authorization.
- **`servicenow-app/src/server/script-includes/InternMatchEligibilityService.js` & `servicenow-app/src/server/lib/eligibility.ts`:**
  - Converted `getConfirmedCount()` / `getConfirmedCountForPlacement()` to `GlideAggregate('COUNT')`.
  - Added additive `checkEligibilityBatch(profileSysId, placementSysIds, excludeAppSysId)`: loads profile once (enforcing `_canAccessProfile`), placements in bounded chunks of 100 (`sys_id IN`), confirmed counts via 1 grouped `GlideAggregate`, and mandatory requirements via 1 `IN` query. Preserves exact `checkEligibility()` parity and Member 1/3/4 contracts.

### 2.2 Record-Heavy Portal Widgets & Home (P2–P3)
- **`student-applications.now.ts`:**
  - Actions: `loadPage` (`page`, `pageSize` clamped `1..25`, `statusFilter`: `all|active|approved|closed`), `loadAppDetails` (`appId`), targeted `saveEvidence` / `uploadEvidenceFile` / `removeEvidenceAttachment` (returns refreshed `detailData` without reloading list), `resubmit`, `withdraw`.
  - Deterministic ordering: `sys_created_on DESC, sys_id DESC`; initial response omits `placement_requirements`, `evidence`, and `attachments`; auto-loads details for `awaiting_information` rows on the current page.
- **`placements-browse.now.ts`:**
  - Actions: `loadPlacements` (`page`, `pageSize` clamped `1..25`, `searchText` max 100 chars, `eligibleOnly`), targeted `apply` (authoritative `checkEligibility()` + `GlideRecordSecure.canCreate()`).
  - Deterministic ordering: `deadline ASC, sys_id ASC`; evaluates `checkEligibilityBatch` across matching placements (bounded cap 500) **before** slicing `eligibleOnly` pages so total counts and pagination are accurate across the entire matching catalog; omits unused `description`; caps live recommendations at 10.
- **`adviser-review.now.ts`:**
  - Actions: `loadQueue` (`page`, `pageSize` clamped `1..25`, `stateFilter`, `searchText` max 100 chars), `loadReviewDetails` (`appId`, strictly enforcing `GlideRecordSecure` + assigned-adviser/admin check).
  - Deterministic ordering: `sys_updated_on DESC, sys_id DESC`; batches student profiles (`sys_id IN`) and evidence counts (`GlideAggregate`) for the current page only.
- **`home-widget.now.ts`:** `GlideAggregate` for attachment/placement/application counts, `setLimit(4)` featured placements, `setLimit(5)` recent applications, and batched true total `eligibleCount` (not limited to featured 4).
- **`student-profile.now.ts`:** Added promise rejection handlers and `FileReader.onerror` to `saveProfile`, `uploadResume`, and `removeAttachment`.

### 2.3 Validated Composite Database Indexes (P3.2)
All 8 non-unique composite indexes were added declaratively via Fluent `Table({ index })` (preserving both existing unique indexes `idx_im_profile_user_unique` and `idx_im_app_active_pair_unique`, plus all existing `keys.ts` IDs):
1. `x_2320703_internma_app`: `idx_im_app_student_created` `(student, sys_created_on)`, `idx_im_app_adviser_updated` `(adviser, sys_updated_on)`, `idx_im_app_placement_state` `(placement, state)`, `idx_im_app_state_updated` `(state, sys_updated_on)`
2. `x_2320703_internma_placement`: `idx_im_plc_status_active_dl` `(approval_status, active, deadline)`
3. `x_2320703_internma_req`: `idx_im_req_plc_mandatory` `(placement, mandatory)`
4. `x_2320703_internma_evidence`: `idx_im_ev_app_req` `(application, requirement)`
5. `x_2320703_internma_rec`: `idx_im_rec_student_score` `(student, score)`

**Index Verification Distinction:**
- **Compiled Dictionary Metadata & Deployment (VERIFIED):** All 10 `<index>` definitions (2 unique + 8 new composite) are verified present in `servicenow-app/dist/app/dictionary/x_2320703_internma_*.xml`, registered in `servicenow-app/src/fluent/generated/keys.ts`, and deployed via `29ae4e2283741b103bd6c7b6feaad33a`.
- **Live `sys_index` & Physical Query-Plan Verification (NOT RUN / Platform Behavior):** On this PDI, `sys_index` returns `0` rows for dictionary-XML-installed scoped indexes (including the verified-active Member 1 unique indexes). Actual database query-plan (`EXPLAIN`) execution was **not** run.

---

## 3. Measured Before-and-After Runtime Benchmark (Phase P0 vs. P5)

**Measurement Definitions (Strict Accuracy):**
- **Server-side widget execution time (ms):** Measured directly via `GlideScopedEvaluator` executing live `sp_widget.script` (`1` cold + `3` warm runs; warm median reported). This is **not** end-to-end browser latency.
- **Serialized JSON string length (chars):** Measured directly via `JSON.stringify(data).length` (JavaScript UTF-16 string length, equal to UTF-8 byte size for ASCII benchmark payloads). This is **not** actual HTTP network transfer size (headers/compression excluded).
- **End-to-end browser latency, actual network transfer size, and measured SQL query counts:** **NOT RUN** (query count reductions stated in Section 2 are source-derived from code structure, not SQL-trace measured).

Dataset: `IM-PERF-BENCH-*` (`35` placements, `70` requirements, `25` applications, `50` evidence records; total active catalog = `40` approved placements, `49` applications).
- **Before Execution:** `44bcc22683f8d7103bd6c7b6feaad389` (pre-optimization `a078c50`)
- **After Execution:** `0efec6a283741b103bd6c7b6feaad352` (post-deploy `29ae4e2283741b103bd6c7b6feaad33a`)

| Page (Actor) | Metric | Before | After | Improvement | Measurement Method |
|---|---|---:|---:|---:|---|
| `im_applications` (`im_student_a`) | Server-side warm median time | `490 ms` | `53 ms` | **-89.2%** | `GlideScopedEvaluator` (3 warm runs) |
| `im_applications` (`im_student_a`) | Serialized JSON string length | `50,601 chars` | `5,248 chars` | **-89.6%** | `JSON.stringify(data).length` |
| `im_applications` (`im_student_a`) | Eager nested children (reqs/ev/atts) | `72 / 59 / 4` | `0 / 0 / 0` | **-100%** | Response DTO inspection (`10` rows/page) |
| `im_placements` (`im_student_a`) | Server-side warm median time | `274 ms` | `67 ms` | **-75.5%** | `GlideScopedEvaluator` (3 warm runs) |
| `im_placements` (`im_student_a`) | Serialized JSON string length | `74,875 chars` | `6,112 chars` | **-91.8%** | `JSON.stringify(data).length` |
| `im_placements` (`im_student_a`) | Initial rendered rows / `description` | `40` / `true` | `10` / `false` | **-75.0% rows** | Response DTO inspection (`32` eligible accurate) |
| `im_adviser` (`im_adviser_1`) | Server-side warm median time | `199 ms` | `31 ms` | **-84.4%** | `GlideScopedEvaluator` (3 warm runs) |
| `im_adviser` (`im_adviser_1`) | Serialized JSON string length | `18,728 chars` | `4,795 chars` | **-74.4%** | `JSON.stringify(data).length` (`0` eager evidence) |
| `im_adviser` (`im_admin`) | Server-side warm median time | `348 ms` | `26 ms` | **-92.5%** | `GlideScopedEvaluator` (3 warm runs) |
| `im_adviser` (`im_admin`) | Serialized JSON string length | `30,838 chars` | `4,751 chars` | **-84.6%** | `JSON.stringify(data).length` (`0` eager evidence) |
| `im_admin` (`im_admin`) | Server-side warm median time | `25 ms` | `9 ms` | **-64.0%** | `GlideScopedEvaluator` (exact same KPIs/diag) |
| `im_home` (`im_student_a`) | Server-side warm median time | `223 ms` | `42 ms` | **-81.2%** | `GlideScopedEvaluator` (exact `32` eligible) |
| `im_home` (`im_admin`) | Server-side warm median time | `41 ms` | `16 ms` | **-61.0%** | `GlideScopedEvaluator` (exact KPIs) |

- **Synthetic Fixture Cleanup (`745f06e283741b103bd6c7b6feaad3ad`):** Scoped cleanup deleted all `50` evidence, `25` apps, `70` reqs, and `35` placements, restoring exact pre-seed table counts (`profile=2, placement=6, req=3, app=24, evidence=9, rec=0`).

---

## 4. Automated Verification & Manual Browser Status

| Suite | Result | Execution Reference |
|---|---|---|
| `now-sdk build` & `now-sdk build --frozenKeys` (`4.14.3`) | **PASS** | Local CLI (`exit 0`, all `keys.ts` & `sys_id`s preserved) |
| Phase 2 Performance, Pagination & Authorization (`03_test_portal_performance_and_pagination.js`) | **PASS (24/24)** | `f83fcea283741b103bd6c7b6feaad364` |
| Scoped Batch-vs-Single Eligibility Parity (`03b_test_batch_eligibility_parity_scoped.js`) | **PASS (3/3; 22 placements, 0 mismatches)** | `f23f02e283741b103bd6c7b6feaad360` |
| Targeted Member 3 Workflow Regression (Fresh post-Phase-2: apply elig, dup, capacity, req-info, resub, evidence, verified guard, withdraw, adviser isolation, approve/confirm) | **PASS (12/12; clean teardown)** | `907192e683741b103bd6c7b6feaad3a2` / cleanup `ca7116e683741b103bd6c7b6feaad30b` |
| Member 2 Portal Metadata & Security (`01_test_portal_metadata_and_security.js`) | **PASS (41/41)** | `8b5f86e283741b103bd6c7b6feaad3e0` |
| Member 2 Impersonated Runtime Security (Post-Fix Re-Run, `02` + `02b` cleanup) | **PASS (21/21; 0 cleanup failures)** | `c3f3126e83741b103bd6c7b6feaad3c8` / `f904926e83741b103bd6c7b6feaad3af` |
| Member 1 Cross-Scope SI Isolation (`02_test_cross_scope_global.js`) | **PASS (4/4 SIs blocked)** | `747f4ae283741b103bd6c7b6feaad3fe` |
| Member 1 Backend Invariants (`03_test_invariants_scoped.js`) | **PASS (11/11)** | `0a7f8ae283741b103bd6c7b6feaad3dc` |
| 500-Placement Fix — Local Simulated Boundary Test (`N=0, 100, 500, 625` normal & `eligibleOnly`) | **PASS (5/5 simulated)** | Local Node.js simulation (`0` duplicates, `0` skipped) — *distinct from live PDI testing* |
| 500-Placement Fix — Live PDI Corrective Verification (12 placements across 2 pages, `eligibleOnly`, `im_home`, `CloudOps` search, mock recs) | **PASS (4/4 live)** | `65f3de2e83741b103bd6c7b6feaad3ca` |
| Native Exception XML Validation (`project-guide/NATIVE_EXCEPTIONS/*.xml`) | **PASS (12/12)** | Local Python XML validation |
| Essential Manual Browser Testing (`im_applications`, `im_placements`, `im_adviser` + DevTools pagination/lazy-load check) | **PASS (3/3 pages)** | Human operator manual walkthrough (`2026-11-30`) |

### 4.1 Manual Browser Testing Summary (Completed `2026-11-30`, Accepted)
1. **Student Applications (`im_applications` as `im_student_a`) — PASS:** `24` applications, `10`/page across `3` pages; forward/backward pagination; `Active`, `Approved`, `Withdrawn / Rejected`, and `All` filters; detail expansion with lazy-loaded evidence section and applicable withdrawal controls.
2. **Browse Placements (`im_placements` as `im_student_a`) — PASS:** `12` approved active placements (`9` eligible, `3` ineligible) during manual test with `4` mock recommendations; forward/backward pagination (`10` on Page 1, `2` on Page 2); `CloudOps` search returned `1` match; combined search + `Eligible only` passed; clearing search with `Eligible only` returned `9` matches; eligible/ineligible controls and existing application statuses displayed properly without duplicate Apply buttons.
3. **Adviser Review (`im_adviser` as `im_adviser_1`) — PASS (with DevTools verification):** `13` assigned applications; forward/backward pagination; application number search; `Under Adviser Review` state filter returned `2` matches; empty evidence state and actual evidence expansion (`IMA01316` / `IM-REQ-DOC-1`) passed. **Browser DevTools confirmed:** initial collection had exactly `10` records (`pageSize=10`, `totalPages=2` despite `13` total); clicking **View Evidence** fired a separate widget request returning the requested `appId` + evidence details with `applications: []` (confirming the list was not resent) and empty `errorMsg`.
4. **Manual Fixture Cleanup (`6b89dea683b41b103bd6c7b6feaad3e1`):** Scoped cleanup deleted all `7` temporary `IM-MANUAL-P2-PLC-01..07` placements (`0` remaining, `0` dependent synthetic records), restoring `approved_active_plcs=5`, `retained_verified_ev=true` (`fe5cf16d833c13103bd6c7b6feaad34a`), and exact table counts (`profile=1, placement=6, req=3, app=24, evidence=9, rec=0`).

---

## 5. 500-Placement Truncation Resolution & Remaining Limitations

- **500-Placement Hard Truncation — RESOLVED (`ea9356ea83741b103bd6c7b6feaad358`):**
  - Removed `setLimit(500)` from both `placements-browse.now.ts` and `home-widget.now.ts`.
  - **Normal browsing (`eligibleOnly === false`):** Uses `GlideAggregate` for exact total count + `chooseWindow(startRow, startRow + pageSize)` for the current page only + `checkEligibilityBatch()` on the current page's rows, plus bounded 100-record chunked evaluation for exact catalog-wide `eligibleCount`.
  - **Eligible-only browsing (`eligibleOnly === true`) and `im_home` `eligibleCount`:** Streams matching placements in bounded 100-record `chooseWindow` chunks via `checkEligibilityBatch()`, retaining only IDs until slicing the requested page (zero silent truncation, zero full-catalog DTO accumulation).
  - **Computational Cost Note:** Computing exact catalog-wide eligibility counts still requires evaluating all matching placements; bounded 100-record chunking caps per-batch memory and query size but does not eliminate total evaluation cost at very large catalog sizes.
- **Scope of Techniques:** All Phase 2 improvements are application-level optimizations (**server-side pagination, lazy loading, batched queries, `GlideAggregate` aggregation, and declarative database index definitions**) — **not** infrastructure-level load balancing.
- **Unverified / Remaining Limitations:** Attachment downloads in-browser, measured SQL query counts, physical database query plans (`EXPLAIN`), comprehensive end-to-end browser latency benchmarks, and non-atomic placement capacity confirmation concurrency remain unverified/documented limitations. Low-priority items (`InternMatchPendingService` cooldown query and Google Fonts `@import`) remain intentionally deferred.
