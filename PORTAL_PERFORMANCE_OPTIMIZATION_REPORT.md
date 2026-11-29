# InternMatch AI — Portal Performance Optimization Report (Local Phase 2)

- **Date:** `2026-11-30`
- **Branch:** `feature/portal-performance` (stacked directly from Local Phase 1 checkpoint `recovery/member-3` at `a078c50cc3cbe622ca888fde618cb18e913fce7c`)
- **Preserved `main` Baseline:** `ac83132ac912a3c668f6cfba9cc4d01434cbcadd` (unchanged)
- **Historical Audit Baseline:** [`PORTAL_PERFORMANCE_AUDIT.md`](PORTAL_PERFORMANCE_AUDIT.md) (preserved untouched)
- **Target PDI:** `https://dev488399.service-now.com` (`internmatch-pdi`, scope `x_2320703_internma`, `d9a1a8db960f45ce9069ceacb22ba990`, SDK `4.14.3`)
- **Controlled Deployment Rollback Context:** `https://dev488399.service-now.com/sys_rollback_context.do?sys_id=29ae4e2283741b103bd6c7b6feaad33a` (NO `--reinstall`)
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
All 8 non-unique composite indexes were added declaratively via Fluent `Table({ index })` (preserving both existing unique indexes and all `keys.ts` IDs):
1. `x_2320703_internma_app`: `idx_im_app_student_created` `(student, sys_created_on)`, `idx_im_app_adviser_updated` `(adviser, sys_updated_on)`, `idx_im_app_placement_state` `(placement, state)`, `idx_im_app_state_updated` `(state, sys_updated_on)`
2. `x_2320703_internma_placement`: `idx_im_plc_status_active_dl` `(approval_status, active, deadline)`
3. `x_2320703_internma_req`: `idx_im_req_plc_mandatory` `(placement, mandatory)`
4. `x_2320703_internma_evidence`: `idx_im_ev_app_req` `(application, requirement)`
5. `x_2320703_internma_rec`: `idx_im_rec_student_score` `(student, score)`

---

## 3. Measured Before-and-After Runtime Benchmark (Phase P0 vs. P5)

Measured on the identical isolated synthetic dataset (`IM-PERF-BENCH-*`: `35` placements, `70` requirements, `25` applications, `50` evidence records; total active catalog = `40` approved placements, `49` applications) via `GlideScopedEvaluator` impersonated widget execution (`1` cold + `3` warm runs, reporting warm median).
- **Before Execution:** `44bcc22683f8d7103bd6c7b6feaad389` (pre-optimization `a078c50`)
- **After Execution:** `0efec6a283741b103bd6c7b6feaad352` (post-deploy `29ae4e2283741b103bd6c7b6feaad33a`)

| Page (Actor) | Metric | Before | After | Improvement | Measurement Method |
|---|---|---:|---:|---:|---|
| `im_applications` (`im_student_a`) | Warm median server time | `490 ms` | `53 ms` | **-89.2%** | `GlideScopedEvaluator` (3 warm runs) |
| `im_applications` (`im_student_a`) | Initial JSON payload | `50,601 B` | `5,248 B` | **-89.6%** | `JSON.stringify(data).length` |
| `im_applications` (`im_student_a`) | Eager nested children (reqs/ev/atts) | `72 / 59 / 4` | `0 / 0 / 0` | **-100%** | Response DTO inspection (`10` rows/page) |
| `im_placements` (`im_student_a`) | Warm median server time | `274 ms` | `67 ms` | **-75.5%** | `GlideScopedEvaluator` (3 warm runs) |
| `im_placements` (`im_student_a`) | Initial JSON payload | `74,875 B` | `6,112 B` | **-91.8%** | `JSON.stringify(data).length` |
| `im_placements` (`im_student_a`) | Initial rendered rows / `description` | `40` / `true` | `10` / `false` | **-75.0% rows** | Response DTO inspection (`32` eligible accurate) |
| `im_adviser` (`im_adviser_1`) | Warm median server time | `199 ms` | `31 ms` | **-84.4%** | `GlideScopedEvaluator` (3 warm runs) |
| `im_adviser` (`im_adviser_1`) | Initial JSON payload | `18,728 B` | `4,795 B` | **-74.4%** | `JSON.stringify(data).length` (`0` eager evidence) |
| `im_adviser` (`im_admin`) | Warm median server time | `348 ms` | `26 ms` | **-92.5%** | `GlideScopedEvaluator` (3 warm runs) |
| `im_adviser` (`im_admin`) | Initial JSON payload | `30,838 B` | `4,751 B` | **-84.6%** | `JSON.stringify(data).length` (`0` eager evidence) |
| `im_admin` (`im_admin`) | Warm median server time | `25 ms` | `9 ms` | **-64.0%** | `GlideScopedEvaluator` (exact same KPIs/diag) |
| `im_home` (`im_student_a`) | Warm median server time | `223 ms` | `42 ms` | **-81.2%** | `GlideScopedEvaluator` (exact `32` eligible) |
| `im_home` (`im_admin`) | Warm median server time | `41 ms` | `16 ms` | **-61.0%** | `GlideScopedEvaluator` (exact KPIs) |

- **Synthetic Fixture Cleanup (`745f06e283741b103bd6c7b6feaad3ad`):** Scoped cleanup deleted all `50` evidence, `25` apps, `70` reqs, and `35` placements, restoring exact pre-seed table counts (`profile=2, placement=6, req=3, app=24, evidence=9, rec=0`).

---

## 4. Automated Verification & Manual Browser Status

| Suite | Result | Execution Reference |
|---|---|---|
| `now-sdk build` & `now-sdk build --frozenKeys` (`4.14.3`) | **PASS** | Local CLI (`exit 0`, all `keys.ts` & `sys_id`s preserved) |
| Phase 2 Performance, Pagination & Authorization (`03_test_portal_performance_and_pagination.js`) | **PASS (24/24)** | `f83fcea283741b103bd6c7b6feaad364` |
| Scoped Batch-vs-Single Eligibility Parity (`03b_test_batch_eligibility_parity_scoped.js`) | **PASS (3/3; 22 placements, 0 mismatches)** | `f23f02e283741b103bd6c7b6feaad360` |
| Member 2 Portal Metadata & Security (`01_test_portal_metadata_and_security.js`) | **PASS (41/41)** | `8b5f86e283741b103bd6c7b6feaad3e0` |
| Member 2 Impersonated Runtime Security (`02_test_portal_runtime_security.js` + `02b` cleanup) | **PASS (21/21; 0 cleanup failures)** | `fdaf022683741b103bd6c7b6feaad386` / `a4bf422683741b103bd6c7b6feaad3f4` |
| Member 1 Cross-Scope SI Isolation (`02_test_cross_scope_global.js`) | **PASS (4/4 SIs blocked)** | `747f4ae283741b103bd6c7b6feaad3fe` |
| Member 1 Backend Invariants (`03_test_invariants_scoped.js`) | **PASS (11/11)** | `0a7f8ae283741b103bd6c7b6feaad3dc` |
| Native Exception XML Validation (`project-guide/NATIVE_EXCEPTIONS/*.xml`) | **PASS (12/12)** | Local Python XML validation |
| Manual Browser DevTools / Visual Walkthrough | **NOT RUN** | Optional browser spot-check instructions below |

### Optional Manual Browser Verification Instructions (No Screenshots Required)
1. Log in as `im_student_a` at `/internmatch?id=im_applications` → open DevTools Network tab → confirm initial payload contains no nested `evidence`/`placement_requirements`, click **View Details** to confirm 1 `loadAppDetails` call, and test tab switching & Previous/Next pagination.
2. Open `/internmatch?id=im_placements` → test debounced search input, toggle **Eligible only**, and test pagination.
3. Log in as `im_adviser_1` at `/internmatch?id=im_adviser` → test state dropdown filter, search, pagination, and clicking **View Evidence**.

---

## 5. Compatibility & Remaining Limitations
- **Phase 3–5 Compatibility:** All Member 1–3 ACLs (`ws_access=false`, `package_private`), Business Rules, `checkEligibility()` / `saveValidatedRecommendation()` contracts, and all 12 native exceptions remain intact.
- **Limitations:** `im_placements` caps matching catalog evaluation at 500 approved active placements per request (more than sufficient for institutional scale; revisit if catalog exceeds 500); non-atomic capacity confirmation concurrency remains a documented architectural limitation; manual browser DevTools latency was not separately timed (server-side `GlideScopedEvaluator` times and exact JSON byte sizes were measured directly).
