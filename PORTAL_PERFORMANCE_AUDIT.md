# InternMatch AI — Performance, Scalability, and Data-Fetching Audit

- **Audit Date:** `2026-11-29`
- **Audited Baseline:** Integrated `main` at commit `ac83132` (`Merge pull request #6 from EmmanJay/docs/member-3-manual-guide`)
- **Audit Mode:** Strictly read-only static source audit (zero source, documentation, database, or PDI modifications; zero load tests executed)
- **Active Project Context:** Member 1 (Backend) Complete; Member 2 (Portal) Complete & Integrated; Member 3 (Workflow & Security) actively implementing manually on shared PDI; Member 4 (AI Integration) pending.
- **Triggering Observation:** Member 3 observed in browser developer tools that `im_applications` returns multiple application records with nested placement requirements, evidence records, and attachment metadata in a single initial network response.

---

## 1. Executive Summary

Static inspection of all **7 Service Portal pages**, **9 custom widgets** (`servicenow-app/src/fluent/portal/*.ts`), **6 scoped table schemas** (`servicenow-app/src/fluent/tables/*.ts`), **4 Business Rules**, and **4 Script Includes** confirms Member 3's observation and identifies **systemic, source-verified scalability bottlenecks** across record-heavy pages:

1. **`im_applications` (`student-applications.now.ts` — High):** Confirmed eager over-fetching. On initial load *and* after every mutation (`saveEvidence`, `uploadEvidenceFile`, `removeEvidenceAttachment`, `resubmit`, `withdraw`), the server script executes an **unbounded** query on `x_2320703_internma_app` and runs a **triple-nested N+1 query loop** fetching all `placement_requirements`, all `evidence`, and all `sys_attachment` metadata for every application — even though each detail drawer is collapsed by default (`ng-click="app._expanded = !app._expanded"` performs zero network requests). Filtering (`All` / `Active` / `Approved` / `Closed`) is client-side only.
2. **`im_placements` (`placements-browse.now.ts` — High):** Executes an unbounded query on all approved active placements and calls `InternMatchEligibilityService.checkEligibility(profileId, pid)` **inside the loop**. Because `checkEligibility()` performs **4 separate database queries per call** (re-reading the same student profile, re-reading the already-fetched placement, scanning all confirmed applications via `GlideRecord` row iteration, and querying mandatory requirements), loading `P` placements executes **`4P + 4` queries** in a single page load. Search (`c.searchText`) and `Eligible only` filtering are client-side only; unused 4000-char `description` fields are serialized in every row; and submitting an application re-runs the entire unbounded load.
3. **`im_adviser` (`adviser-review.now.ts` — High):** Executes an unbounded query on all assigned applications (or **all applications system-wide** for `isAdmin`) with a **triple-nested N+1 loop** (`profile` + `evidence` + per-evidence `sys_attachment`), no pagination, no search/filter, and no lazy-loading of details.
4. **`im_admin` (`admin-dashboard.now.ts` — High):** Implements `countTable()` using `GlideRecordSecure` + `while (gr.next()) c++` instead of `GlideAggregate`, performing **15 separate full-row table scans** (including **11 scans of `x_2320703_internma_app`**) on every dashboard load.
5. **`im_home` (`home-widget.now.ts` — Medium-High):** Queries **all** approved placements and runs `checkEligibility()` (`4` queries each) on every placement just to display **4** featured placements and an `eligibleCount`, and scans **all** visible applications row-by-row just to compute counts and display **5** recent applications.
6. **Backend & Database Layer (`eligibility.ts`, `InternMatchEligibilityService.js`, `tables/*.ts` — High):** **Zero `GlideAggregate` usage** exists anywhere in the codebase; only **2 custom indexes** (both unique) are defined across all 6 tables, with **zero non-unique composite indexes** for high-frequency filter/sort/join paths.
7. **UX & Async Resilience (Medium):** No loading skeletons/spinners during async actions beyond button label swaps, no pagination controls, no `.catch()` error handlers on any `c.server.get(...)` call (leaving `busyId` / `applyingId` / `saving` / `uploading` stuck if a network/500 error occurs), and AngularJS `$digest`-recomputed helper functions (`c.countByFilter(...)`, `c.countEligible()`, `c.countActiveApps()`) inside template bindings.

**Scheduling Recommendation:** Do **not** interrupt Member 3. Apply high-value, contract-preserving optimizations (dashboard `GlideAggregate`, batched eligibility/requirements lookup, `im_applications` / `im_adviser` / `im_placements` server-side pagination + on-demand detail loading, composite indexes, and `.catch()` error handling) during **Emman's post-Member-3 SDK reconciliation on `feature/workflow`**, before Member 4 begins.

---

## 2. Infrastructure and Load-Balancing Assessment

| Capability | Classification | Source-Verified Evidence / Assessment | Additional Infra Needed? |
|---|---|---|---|
| **HTTP Load Balancing & Multi-Node Routing** | **Platform-Managed** (Unverified PDI topology) | InternMatch AI is a 100% ServiceNow-native scoped application (`x_2320703_internma`) running on ServiceNow's managed cloud platform. No custom reverse proxy, external web tier, or custom load balancer exists in the repository. Production ServiceNow instances use platform-managed load balancing and multi-node clusters; specific PDI (`dev488399`) node count and load-balancer topology are **not verifiable from repository source** and are not assumed. | **No** (managed by ServiceNow) |
| **Application Server Scaling & Concurrent Requests** | **Platform-Managed** (App-level bottlenecks present) | ServiceNow manages HTTP worker threads and session routing. However, **application-level scalability is currently constrained by our code**: synchronous N+1 widget queries (`im_applications`, `im_placements`, `im_adviser`, `im_home`) and full-table row-counting loops (`im_admin`) hold DB connections and worker threads longer per request, reducing effective concurrency under load. | **No infra changes; fix app-level queries** |
| **Database Engine & Query Optimization** | **Platform-Managed + App-Owned Schema** | ServiceNow manages the underlying relational database. However, **custom composite indexes and query patterns (`GlideAggregate`, `chooseWindow`, batched `IN` queries)** are application-owned and currently under-implemented in `servicenow-app/`. | **Add composite indexes in Fluent schema** |
| **Caching Mechanisms** | **Not Implemented** (App-level) / **Platform-Managed** (Static assets & platform caches) | Zero custom application-level caching (e.g., request-scoped lookup maps, `GlideCacheManager`, or memoized requirement/capacity maps) is implemented in `servicenow-app/src/`. ServiceNow provides built-in platform caching for metadata/static widget definitions, but dynamic `GlideRecordSecure` queries execute live on every page load and widget action. | **Add request-scoped in-memory batch maps; avoid stale cross-user caching on ACL-protected data** |
| **External Font Dependency** | **App-Owned** | `portal-shell.now.ts:370` uses CSS `@import url('https://fonts.googleapis.com/...')`, which adds an external network dependency on cold browser caches (Low severity; gracefully falls back to system fonts). | **Optional (Low)** |

---

## 3. Feature Implementation Status Matrix

*Statuses used strictly as defined: `Implemented`, `Partially Implemented`, `Not Implemented`, `Platform-Managed`, `Not Applicable`, `Unverified`.*

| Feature / Capability | Status | Scope / Affected Files | Original Capstone Requirement vs. Quality Improvement |
|---|---|---|---|
| Load balancing & HTTP clustering | **Platform-Managed** (`Unverified` on PDI) | ServiceNow platform | Platform-managed (not an app deliverable) |
| Server-side pagination (`chooseWindow` / `setLimit`) | **Not Implemented** | `student-applications.now.ts`, `placements-browse.now.ts`, `adviser-review.now.ts` | Quality / scalability improvement (not explicitly mandated in original capstone DOCX) |
| Client-side pagination | **Not Implemented** | All record-list widgets | Not recommended alone (must pair with server-side pagination) |
| Unbounded query protection (`setLimit`) | **Partially Implemented** | Only single-record lookups (`profile`, `dupGr`, `evGr`) use `setLimit(1)`; all list/dashboard queries are unbounded | Quality / scalability improvement |
| Stable deterministic ordering (tie-breaker `sys_id`) | **Partially Implemented** | Primary `orderBy`/`orderByDesc` exists (`sys_created_on`, `sys_updated_on`, `deadline`, `score`), but **no secondary `sys_id` tie-breaker** | Required for safe pagination (quality improvement) |
| Server-side search & filtering | **Not Implemented** | `placements-browse.now.ts` (client filter L306–313), `student-applications.now.ts` (client tab filter L370–377), `adviser-review.now.ts` (no filter) | Quality / scalability improvement |
| On-demand / lazy loading of detail drawers | **Not Implemented** | `student-applications.now.ts:102, 746–791`, `adviser-review.now.ts:122–163` | Quality / scalability improvement |
| Response payload minimization | **Partially Implemented** | Explicit DTO mapping is used (good — no raw `GlideRecord` dumps), but eager nested arrays (`placement_requirements`, `evidence`, `attachments`) and unused `description` (L426) bloat initial payloads | Quality / scalability improvement |
| N+1 query avoidance | **Not Implemented** | `student-applications.now.ts`, `placements-browse.now.ts`, `adviser-review.now.ts`, `home-widget.now.ts`, `eligibility.ts`, `InternMatchEligibilityService.js` | Quality / scalability improvement |
| `GlideAggregate` for counts & dashboard metrics | **Not Implemented** | `admin-dashboard.now.ts`, `home-widget.now.ts`, `eligibility.ts`, `InternMatchEligibilityService.js` | Quality / scalability improvement |
| Custom database indexes (composite) | **Partially Implemented** | Only 2 unique indexes (`profile.user`, `app.active_pair_key`); 0 composite query indexes | Quality / scalability improvement |
| Async error handling (`.catch()`) & loading states | **Partially Implemented** | Button busy flags exist (`busyId`, `applyingId`, `saving`, `uploading`), but **zero `.catch()` handlers** on `c.server.get(...)` and no list/drawer loading spinners | Quality / UX resilience improvement |
| Role-based security & `GlideRecordSecure` | **Implemented** | All portal widgets use `GlideRecordSecure` + explicit role/owner checks; `ws_access=false` preserved | Explicitly required by capstone documentation (must be preserved) |

---

## 4. Per-Widget Performance Findings

### 4.1 `im_applications` (`im-student-applications`) — **HIGH SEVERITY**
- **File:** [student-applications.now.ts](file:///d:/GitHub%20Repositories/InternMatch-AI/servicenow-app/src/fluent/portal/student-applications.now.ts)
- **Status:** Server-side pagination `Not Implemented`; Lazy detail loading `Not Implemented`; Server-side filtering `Not Implemented`.
- **Source Evidence:**
  - Unbounded query: `L733–738` (`appGr.orderByDesc('sys_created_on'); appGr.query();` — no `chooseWindow`/`setLimit`, no `sys_id` tie-breaker). Note: for `isAdmin`, `if (profileId && !isAdmin)` (`L734`) is false, so **every application in the entire table** is queried!
  - Triple-nested N+1 eager fetch: `L740–791` — inside `while (appGr.next())`, queries `x_2320703_internma_req` (`L748–759`), queries `x_2320703_internma_evidence` (`L763–766`), and inside `while (evGr.next())` queries `sys_attachment` (`L770–781`).
  - Client-only detail toggle: `L102` (`ng-click="app._expanded = !app._expanded"`) — clicking **View Details** makes **zero network calls** because all nested requirements, evidence, and attachment metadata were already downloaded in the initial response.
  - Client-only tab filtering & digest recomputation: `L70–73` and `L358–377` (`c.countByFilter(...)` runs on every AngularJS `$digest` cycle; `filter:c.filterApp` filters in-browser).
  - Full re-fetch after every mutation: `L596–731` fall through to `L733–815`, re-fetching all applications and all nested children after saving one evidence note, uploading one file, or withdrawing one application.
  - Missing async `.catch()`: `L387–398`, `L441–452`, `L462–472`, `L483–493`, `L504–514` lack `.catch()`, so a failed HTTP request leaves `c.busyId` permanently locked.
- **Expected Impact at Scale:** For `A` applications with `E` evidence records each, initial load and every single action executes **`2 + 2A + A*E`** queries and transfers duplicated `placement_requirements` (repeated across applications to the same placement) and full evidence/attachment trees. For an admin viewing 200 applications with 2 evidence items each, that is **~802 DB queries per page load/action** and a large JSON payload.
- **Recommended Optimization:**
  1. Add server-side pagination (`chooseWindow`, default page size `10`, stable order `sys_created_on DESC, sys_id DESC`) and server-side status filter (`all` | `active` | `approved` | `closed`) + `GlideAggregate` tab counts.
  2. Return lightweight summary rows initially (application metadata + `evidence_count` via aggregate/batch map — **omit** `placement_requirements`, `evidence`, and `attachments` from the list payload).
  3. Add an on-demand `action: 'loadAppDetails'` (`appId`) endpoint invoked when the student clicks **View Details** (or automatically for `awaiting_information` rows), returning `placement_requirements`, `evidence`, and `attachments` only for that single application, with a loading spinner and `.catch()` handler.
  4. On mutations (`saveEvidence`, `uploadEvidenceFile`, `removeEvidenceAttachment`), refresh only the affected application's details (or current page) instead of all applications.
- **Requirement Classification:** Quality & scalability improvement (not explicitly required in original capstone DOCX).

### 4.2 `im_placements` (`im-placements-browse`) — **HIGH SEVERITY**
- **File:** [placements-browse.now.ts](file:///d:/GitHub%20Repositories/InternMatch-AI/servicenow-app/src/fluent/portal/placements-browse.now.ts)
- **Status:** Server-side pagination `Not Implemented`; Server-side search/filter `Not Implemented`; N+1 eligibility loop present.
- **Source Evidence:**
  - Unbounded active applications scan (`L396–408`), unbounded approved placements query (`L412–416`), and unbounded recommendations query (`L448–451`).
  - N+1 eligibility loop: `L418–420` calls `eligSvc.checkEligibility(profileId, pid)` for every placement. Each call executes **4 DB queries** (`InternMatchEligibilityService.js:64–158`), totaling **`4P` queries** for `P` placements.
  - Unused field in payload: `L426` sends `description` (up to `4000` chars per placement), which is **never referenced** in `htmlTemplate` (`L11–171`).
  - Client-side search/filter only: `L120–124`, `L130`, `L306–313`.
  - Digest-cycle count loops: `L40`, `L44`, `L292–304` (`c.countEligible()`, `c.countActiveApps()`).
  - Redundant full reload on `apply`: `L361–391` calls `checkEligibility` (4 queries) -> `appGr.insert()` fires `application-before.ts` which calls `evaluateEligibility` again (4 queries) -> falls through to `L394–498` reloading all `P` placements (`4P` queries) and all recommendations.
  - Missing `.catch()` on `c.server.get` (`L321–332`).
- **Expected Impact at Scale:** With 100 approved placements, initial load executes **~404 DB queries** and serializes up to ~400 KB of unused `description` text. Clicking **Apply** triggers another **~412 DB queries**.
- **Recommended Optimization:**
  1. Remove unused `description` from the list DTO (fetch on-demand only if a placement detail modal is ever added).
  2. Add server-side search (`title`, `organization`, `skills_required`) and pagination (`chooseWindow`, page size `10–20`, stable order `deadline ASC, sys_id ASC`) on `x_2320703_internma_placement`.
  3. Add a batched eligibility helper (e.g., `checkEligibilityBatch(profileSysId, placementIds[])`) that loads the student profile **once**, confirmed counts **once** via `GlideAggregate` (`GROUP BY placement`), and mandatory requirements **once** via `placement IN (...)` — reducing `4P` queries to **`3` constant queries per page**!
  4. Bound `x_2320703_internma_rec` query (e.g., top `10` or paginated) and compute KPI counts server-side.
  5. Add `.catch()` error handling and debounced search input.
- **Requirement Classification:** Quality & scalability improvement (preserves Member 4's `saveValidatedRecommendation` and live/mock recommendation contract).

### 4.3 `im_adviser` (`im-adviser-review`) — **HIGH SEVERITY**
- **File:** [adviser-review.now.ts](file:///d:/GitHub%20Repositories/InternMatch-AI/servicenow-app/src/fluent/portal/adviser-review.now.ts)
- **Status:** Server-side pagination `Not Implemented`; Lazy loading `Not Implemented`; Search/filter `Not Implemented`.
- **Source Evidence:**
  - Unbounded query: `L113–118` (`if (!isAdmin) appGr.addQuery('adviser', uid); appGr.orderByDesc('sys_updated_on'); appGr.query();` — for `isAdmin`, fetches **every application in the system**).
  - Triple-nested N+1 loop: `L120–181` queries `x_2320703_internma_profile` (`L129`), `x_2320703_internma_evidence` (`L138–140`), and per-evidence `sys_attachment` (`L144–148`).
  - No `clientScript` at all: every card is rendered fully expanded with `student_skills` (up to `4000` chars), `student_resubmission_notes` (`2000` chars), all evidence records, and all attachment links upfront.
- **Expected Impact at Scale:** For an adviser with 50 assigned applications or an admin with 500 applications (each with 2 evidence items), page load executes **`1 + 2A + A*E`** queries (`~201` to `~2,001` queries) and renders hundreds of heavy DOM cards at once.
- **Recommended Optimization:**
  1. Add server-side pagination (`chooseWindow`, page size `10–15`, stable order `sys_updated_on DESC, sys_id DESC`) and state/search filters (`under_adviser_review`, `awaiting_information`, `approved`, etc.).
  2. Batch-fetch student profiles (`sys_id IN (...)`) for the current page instead of per-row `profGr.get(profId)`.
  3. Lazy-load per-application evidence and attachment metadata via an on-demand `loadReviewDetails` action when an adviser expands a card (retaining `GlideRecordSecure` + assigned-adviser ACL enforcement).
- **Requirement Classification:** Quality & scalability improvement (compatible with Member 3's native UI Actions and Adviser Queue link `/internmatch?id=im_adviser`).

### 4.4 `im_admin` (`im-admin-dashboard`) — **HIGH SEVERITY**
- **File:** [admin-dashboard.now.ts](file:///d:/GitHub%20Repositories/InternMatch-AI/servicenow-app/src/fluent/portal/admin-dashboard.now.ts)
- **Status:** Efficient aggregation `Not Implemented`; Pagination `Not Applicable` (KPI/summary dashboard).
- **Source Evidence:**
  - `L114–121`: `countTable()` creates `new GlideRecordSecure(tableName)` and iterates **`while (gr.next()) c++`**, transferring every matching row from the DB into Rhino/JS memory solely to count records.
  - Called **15 separate times** (`L123–171`): 1 profile scan, 1 placement scan, 2 application KPI scans (`under_adviser_review`, `placement_confirmed`), **8 separate per-state scans** (`L153–160`), 1 unassigned apps scan (`L162–165`), 1 extraction-failure profile scan (`L166–168`), and 1 matching-failure recommendation scan (`L169–171`) — **11 separate full scans of `x_2320703_internma_app`**, including counting `under_adviser_review` and `placement_confirmed` **twice** (once for KPIs at `L128–133`, and again inside the `states` loop at `L153–160`)!
- **Expected Impact at Scale:** Linear memory and DB I/O degradation as total profiles, placements, applications, and recommendations grow into the thousands.
- **Recommended Optimization:**
  1. Replace `countTable()` with **`GlideAggregate`** (`addAggregate('COUNT')`) guarded by the existing `isAdmin` check (`L102–112`).
  2. Collapse the 8 per-state scans + 2 duplicate KPI counts (`under_adviser_review`, `placement_confirmed`) into **a single `GlideAggregate` query with `groupBy('state')`** — cutting 11 application table scans down to **2 lightweight SQL `COUNT` queries** (1 grouped by `state`, 1 for unassigned actionable apps).
  3. Do **not** add pagination to KPI summary cards (not applicable).
- **Requirement Classification:** Quality & scalability improvement.

### 4.5 `im_home` (`im-role-home`) — **MEDIUM-HIGH SEVERITY**
- **File:** [home-widget.now.ts](file:///d:/GitHub%20Repositories/InternMatch-AI/servicenow-app/src/fluent/portal/home-widget.now.ts)
- **Status:** Bounded preview queries `Not Implemented`; Efficient aggregation `Not Implemented`; Pagination `Not Applicable` (overview workspace).
- **Source Evidence:**
  - `L372–376`: Iterates `sys_attachment` rows with `while (attGr.next()) data.attachmentCount++` instead of `GlideAggregate`.
  - `L381–404`: Queries **all** approved active placements and calls `eligSvc.checkEligibility(profileId, pid)` (`4` queries each) on **every single placement** just to compute `totalApprovedPlacements`, `eligibleCount`, and slice the first **4** `featuredPlacements`!
  - `L409–427`: Queries **all** visible applications (for `isAdmin`: the entire table) row-by-row just to compute `totalApps`, `activeAppCount`, `pendingReviewCount`, and slice the first **5** `recentApps`!
- **Expected Impact at Scale:** Every user landing on `/internmatch` triggers `4P + 4` queries and scans all visible applications, making the home page one of the heaviest endpoints in the portal as data grows.
- **Recommended Optimization:**
  1. Use `GlideAggregate` for `attachmentCount`, `totalApprovedPlacements`, `totalApps`, `activeAppCount`, and `pendingReviewCount`.
  2. Query `featuredPlacements` with `setLimit(4)` and `recentApps` with `setLimit(5)` (using batched eligibility for the 4 featured rows; for Step 3 `Eligibility` readiness, either check batched eligibility or stop at the first eligible match).
  3. Do **not** add pagination to the overview widget (links already navigate to `im_placements`, `im_applications`, `im_adviser`).
- **Requirement Classification:** Quality & scalability improvement.

### 4.6 `im_profile` (`im-student-profile`) — **LOW SEVERITY**
- **File:** [student-profile.now.ts](file:///d:/GitHub%20Repositories/InternMatch-AI/servicenow-app/src/fluent/portal/student-profile.now.ts)
- **Status:** Single-record bounded lookup `Implemented` (`setLimit(1)` at `L415`); Pagination `Not Applicable`; Async error handling `Partially Implemented`.
- **Source Evidence:**
  - `loadOwnProfile()` (`L412–421`) cleanly uses `addQuery('user', uid)` + `setLimit(1)` (backed by unique index `idx_im_profile_user_unique`).
  - Minor findings: `saveProfile` (`L507`) re-queries `loadOwnProfile()` + `sys_attachment` after saving; `c.server.get` calls (`L302–315`, `L356–371`, `L381–393`) lack `.catch()` handlers (risking stuck `c.saving` / `c.uploading` / `c.removingId` on network failure); base64 upload (`L351–373`) encodes up to 5 MB (~6.67 MB base64 JSON payload) through `c.server.get`, which is functionally validated and bounded by the 5 MB server cap (`L519`).
- **Recommended Optimization:** Add `.catch()` handlers to all 3 `c.server.get` calls. Do **not** paginate (single profile + handful of resume PDFs).
- **Requirement Classification:** Quality / UX resilience improvement.

### 4.7 `im_login` (`im-login`), `im-portal-header`, `im-portal-footer` — **LOW / NOT APPLICABLE**
- **Files:** [login-page.now.ts](file:///d:/GitHub%20Repositories/InternMatch-AI/servicenow-app/src/fluent/portal/login-page.now.ts), [portal-shell.now.ts](file:///d:/GitHub%20Repositories/InternMatch-AI/servicenow-app/src/fluent/portal/portal-shell.now.ts)
- **Status:** Zero database queries (`Implemented` cleanly); Pagination `Not Applicable`.
- **Source Evidence:**
  - `im-login` (`L250–252`): Only calls `gs.isLoggedIn()`.
  - `im-portal-header` (`L301–319`): `static: true`; only calls session/role helpers (`gs.isLoggedIn()`, `gs.getUserDisplayName()`, `gs.hasRole()`). Properly cleans up `$rootScope` and `$document` listeners in `$destroy` (`L296–299`).
  - `im-portal-footer` (`L322–359`): `static: true`, pure static HTML/CSS.
  - `imPortalTheme` (`L370`): `@import url('https://fonts.googleapis.com/...')` is a minor render-blocking external font import (Low severity).
- **Recommended Optimization:** No pagination or query changes needed. Optionally replace `@import` with a non-blocking `<link>` or system font stack in final polish.

---

## 5. Backend and Database Performance Findings

### 5.1 N+1 Query Amplification in Eligibility Services — **HIGH SEVERITY**
- **Files:** [InternMatchEligibilityService.js](file:///d:/GitHub%20Repositories/InternMatch-AI/servicenow-app/src/server/script-includes/InternMatchEligibilityService.js#L44-L196), [eligibility.ts](file:///d:/GitHub%20Repositories/InternMatch-AI/servicenow-app/src/server/lib/eligibility.ts#L21-L155)
- **Source Evidence:**
  - `getConfirmedCount()` (`InternMatchEligibilityService.js:44–60`) and `getConfirmedCountForPlacement()` (`eligibility.ts:21–37`) use `new GlideRecord(APP_TABLE)` + `while (gr.next()) count++` instead of `GlideAggregate('COUNT')`.
  - `checkEligibility()` (`InternMatchEligibilityService.js:62–167`) executes **4 DB queries per call** (`profileGr.get`, `placementGr.get`, `getConfirmedCount`, `reqGr.query`), and `getApprovedPlacementsForStudent()` (`L169–196`) calls `this.checkEligibility()` in an unbounded placement loop (also re-querying `profileGr` that it already fetched at `L170`!).
  - Same pattern in `eligibility.ts:142–155` (`getEligiblePlacementIdsForStudent`).
- **Recommended Optimization:**
  - Convert `getConfirmedCount` / `getConfirmedCountForPlacement` to `GlideAggregate` (`addAggregate('COUNT')`).
  - Add an additive batch method `checkEligibilityBatch(profileSysId, placementSysIds[])` on `InternMatchEligibilityService` (preserving the exact existing `checkEligibility` signature for Member 1/3/4 callers!) that loads the profile once, grouped confirmed counts once (`GlideAggregate` `groupBy('placement')`), and mandatory requirements once (`placement IN placementSysIds`).

### 5.2 Missing Non-Unique Composite Database Indexes — **MEDIUM-HIGH SEVERITY**
- **Files:** [application.now.ts](file:///d:/GitHub%20Repositories/InternMatch-AI/servicenow-app/src/fluent/tables/application.now.ts#L29-L35), [profile.now.ts](file:///d:/GitHub%20Repositories/InternMatch-AI/servicenow-app/src/fluent/tables/profile.now.ts#L24-L30), [placement.now.ts](file:///d:/GitHub%20Repositories/InternMatch-AI/servicenow-app/src/fluent/tables/placement.now.ts), [requirement.now.ts](file:///d:/GitHub%20Repositories/InternMatch-AI/servicenow-app/src/fluent/tables/requirement.now.ts), [evidence.now.ts](file:///d:/GitHub%20Repositories/InternMatch-AI/servicenow-app/src/fluent/tables/evidence.now.ts), [recommendation.now.ts](file:///d:/GitHub%20Repositories/InternMatch-AI/servicenow-app/src/fluent/tables/recommendation.now.ts)
- **Source Evidence:** Only 2 custom indexes exist across all 6 tables (`idx_im_profile_user_unique` on `profile(user)` and `idx_im_app_active_pair_unique` on `app(active_pair_key)`). No composite indexes are declared for frequent filter+sort queries. *(Note: ServiceNow auto-indexes `sys_id` and typically creates single-column reference indexes; actual DB index presence on `internmatch-pdi` is unverified from source and should be inspected on `sys_index` before adding.)*
- **Recommended Composite Indexes (Additive, Zero Breaking Impact):**
  1. `x_2320703_internma_app`: `(student, sys_created_on)` (student applications list), `(adviser, sys_updated_on)` (adviser queue), `(placement, state)` (confirmed capacity counts), `(state, sys_updated_on)` (`InternMatchPendingService` & admin dashboard).
  2. `x_2320703_internma_placement`: `(approval_status, active, deadline)` (approved placement catalog & home widget).
  3. `x_2320703_internma_req`: `(placement, mandatory)` (eligibility & confirmation evidence checks).
  4. `x_2320703_internma_evidence`: `(application, requirement)` (`saveEvidence` duplicate check & `hasAllMandatoryEvidenceVerified`).
  5. `x_2320703_internma_rec`: `(student, score)` (student recommendation ordering).

### 5.3 Business Rules & Scheduled Service — **MEDIUM / LOW SEVERITY**
- **`application-before.ts` (`L73–95` `hasAllMandatoryEvidenceVerified`):** Runs 1 query on `requirement` + 1 `setLimit(1)` query on `evidence` per mandatory `document`/`other` requirement. Only fires on the rare `approved -> placement_confirmed` transition (`L329`), so runtime impact is **Low**; adding the `(application, requirement)` index makes it negligible.
- **`application-before.ts` (`L338` non-atomic capacity check):** Previously documented concurrency limitation — simultaneous confirmations on the last slot can race because `getConfirmedCountForPlacement()` is not protected by a row-level lock. Retained for final integration review.
- **`InternMatchPendingService.js` (`L24–54`):** `_queryPendingByState()` queries `state` + `sys_updated_on <= cutoff` without `setLimit` and filters `last_reminder_at` in JS (`L38–41`). Impact is **Low-Medium** (runs daily in background); adding an encoded OR condition (`last_reminder_atISEMPTY^ORlast_reminder_at<=cutoff`) + `(state, sys_updated_on)` index avoids scanning recently reminded records.
- **`evidence-before.ts`, `profile-before.ts`, `catalog-rec-before.ts`:** Bounded single-record lookups (`get()`, `setLimit(1)`). **Low** performance overhead; no optimization required.

---

## 6. Prioritized Optimization Plan

All proposed optimizations strictly preserve the 6 tables, all 83 ACLs, `ws_access=false`, `package_private` scope, Business Rules, Member 2 UI design, Member 3 workflow hooks (`resubmitted_at`, `im_adviser`, `im_admin`), and Member 4 AI contracts (`saveValidatedRecommendation`, `InternMatchDocumentProcessor`).

| Priority | Target | Optimization | Expected Benefit | Member 3 / 4 Compatibility |
|---|---|---|---|---|
| **P1 (High)** | `admin-dashboard.now.ts` | Replace 15 `GlideRecordSecure` row loops with `GlideAggregate` (`COUNT` + `groupBy('state')`) | Eliminates 11 full-table scans on `app` and 4 on other tables; O(1) memory | Zero conflict; preserves `im_admin` KPIs & diagnostics |
| **P1 (High)** | `InternMatchEligibilityService.js` + `eligibility.ts` | Convert `getConfirmedCount*` to `GlideAggregate`; add additive `checkEligibilityBatch(profileId, placementIds[])` | Reduces `4P` queries to `3` constant queries per page | Additive only; existing `checkEligibility` contract unchanged for M1/M3/M4 |
| **P1 (High)** | `student-applications.now.ts` | Server-side pagination (`chooseWindow`, page size `10`, `sys_created_on DESC, sys_id DESC`), server-side tab filter + `GlideAggregate` tab counts, lightweight summary rows, and on-demand `loadAppDetails` when clicking **View Details** | Eliminates Member 3's observed initial payload bloat & `2 + 2A + A*E` N+1 queries | Preserves `resubmit`, `withdraw`, and evidence CRUD; auto-loads details for `awaiting_information` rows |
| **P1 (High)** | `placements-browse.now.ts` | Server-side pagination (`10–20`/page, `deadline ASC, sys_id ASC`), server-side search + `eligibleOnly` filter, `checkEligibilityBatch`, drop unused `description` from list DTO, cap/paginate `recommendations` | Cuts `~404` queries (at 100 placements) to `~6` queries per page | Preserves live/mock `x_2320703_internma_rec` display (`reasoning`, `matching_skills`, `score`, `eligible`) for M4 |
| **P1 (High)** | `adviser-review.now.ts` | Server-side pagination (`10–15`/page, `sys_updated_on DESC, sys_id DESC`), state/search filter, batch student profile lookup, on-demand `loadReviewDetails` for evidence/attachments | Prevents admin/adviser OOM & `1 + 2A + A*E` query explosion | Preserves `/internmatch?id=im_adviser` queue & `GlideRecordSecure` adviser isolation for M3 |
| **P2 (Medium)** | `home-widget.now.ts` | Use `GlideAggregate` for counts and `setLimit(4)` / `setLimit(5)` + `checkEligibilityBatch` for preview cards | Eliminates full-table placement/app scans on every portal login | Zero conflict |
| **P2 (Medium)** | `servicenow-app/src/fluent/tables/*.ts` | Add non-unique composite indexes (after checking existing `sys_index` on PDI) | Accelerates paginated sorts, capacity counts, and pending-reminder queries | Additive schema metadata; zero breaking impact |
| **P2 (Medium)** | All interactive portal widgets | Add `.catch()` error handlers to all `c.server.get(...)` calls, add loading spinners for paginated fetches/detail drawers, and replace `$digest` count functions with server-provided counts | Prevents stuck buttons on network errors and eliminates unnecessary `$digest` CPU work | Zero conflict |
| **P3 (Low)** | `InternMatchPendingService.js` & `portal-shell.now.ts` | Push `last_reminder_at` cooldown filter into DB query; optionally optimize external Google Fonts `@import` | Minor background & cold-load gains | Coordinate with M3 `M3-08` reminder flow if touching `InternMatchPendingService` |

---

## 7. Proposed Testing and Verification Plan

*(Planning only — no load tests or synthetic records were created during this audit.)*

### 7.1 Automation-First Verification (`testing/member_2/` & Reconciliation Suite)
1. **Pagination & Stable Ordering:** Seed a controlled, removable synthetic dataset (e.g., `35` placements, `25` applications, `50` evidence records) in an isolated test run; verify page sizes (`10`), `totalPages`, zero duplicates and zero missing records across pages `1..N`, and identical ordering on ties (`sys_id` tie-breaker). Clean up all temporary load-test fixtures afterward (preserving all retained fixtures: `im_*`, `IM-PLC-*`, `IMA01048`, `IMA01191`, `IMA01303`, `fe5cf16d833c13103bd6c7b6feaad34a`).
2. **Server-Side Search & Filtering:** Verify `im_placements` search (`title`, `organization`, `skills_required`) + `eligibleOnly`, `im_applications` tab filters (`all`/`active`/`approved`/`closed`), and `im_adviser` state filter return exact counts matching direct DB queries.
3. **Authorization & Negative Security:** Verify `loadAppDetails` (`im_applications`) and `loadReviewDetails` (`im_adviser`) reject cross-student (`im_student_b` requesting `im_student_a`'s `appId`) and unassigned-adviser (`im_adviser_2` requesting `im_adviser_1`'s `appId`) requests via `GlideRecordSecure`.
4. **Regression Suites:** Re-run full Member 1 (`02_test_cross_scope_global.js`, `03_test_invariants_scoped.js`, ATF `01`–`08`), Member 2 (`01_test_portal_metadata_and_security.js`, `02_test_portal_runtime_security.js`), and Member 3 workflow checks.

### 7.2 Measurable Before-and-After Metrics (Runtime Verification)
Capture in browser DevTools Network tab + ServiceNow Transaction/SQL Debug (`Session Debug -> Debug SQL`) on the same synthetic dataset before and after optimization:
- **Initial JSON response payload size (KB)** for `im_applications`, `im_placements`, `im_adviser`, `im_home`, `im_admin`.
- **SQL query count per page load** (e.g., `im_applications`, `im_placements`, `im_adviser`, `im_admin`).
- **On-demand detail request verification:** Confirm `im_applications` initial response contains zero `placement_requirements`/`evidence`/`attachments` arrays, and clicking **View Details** fires exactly 1 `loadAppDetails` request for that `appId`.
- **Server transaction time (ms)** before vs. after on 25+ applications / 35+ placements.

### 7.3 Targeted Manual UI Verification
- Navigate pages (`Previous`/`Next`), filter tabs, search with debounce, expand/collapse **View Details** (confirming spinner -> evidence/attachments load -> upload/remove works), and verify empty states and simulated network-error recovery (button unblocks cleanly).

---

## 8. Implementation Scheduling and Ownership

| Timing Window | Owner | Optimizations to Execute | Rationale |
|---|---|---|---|
| **Now (Member 3 Active)** | **Kean (Member 3)** | **None — do NOT interrupt Member 3.** Continue `IM_M3_Workflow_Security_v1` as planned. | Preserves single-operator PDI discipline and avoids editing SDK-managed portal/backend files mid-stream. |
| **Post-Member-3 SDK Reconciliation (`feature/workflow`, before Member 4)** | **Emman** | **P1 & P2 Portal + Backend Batch/Aggregate/Index optimizations:** `admin-dashboard.now.ts`, `InternMatchEligibilityService.js` + `eligibility.ts`, `student-applications.now.ts`, `placements-browse.now.ts`, `adviser-review.now.ts`, `home-widget.now.ts`, `.catch()` error handling, and composite indexes. | Emman already deploys and runs full M1/M2/M3 regression during reconciliation; Member 4 inherits a fast, paginated `im_placements` & `InternMatchEligibilityService` baseline. |
| **During Member 4 (`feature/ai`)** | **Jeremiah (Member 4)** | Bound/paginate AI recommendation generation & ensure `im_placements` live recommendations work seamlessly with the paginated view. | Directly coupled to live AI recommendation volume. |
| **Final System Integration** | **Full Team (Coordinated)** | Revisit non-atomic placement capacity concurrency limitation; run full E2E regression + before/after DevTools/SQL benchmarks. | Requires all 4 workstreams integrated. |
| **Optional Future Enhancements** | Optional | Replace Google Fonts `@import`; optimize `InternMatchPendingService` cooldown query (`P3`). | Low impact; non-blocking for capstone release. |
| **Excluded (Platform-Managed)** | ServiceNow | HTTP load balancing, cluster node scaling, platform static-asset caching. | Managed natively by ServiceNow. |

---

## 9. Risks, Limitations, and Unverified Assumptions

1. **Static Audit Only (No Runtime Metrics):** Exact millisecond latencies, live SQL execution plans, actual DB indexes on `internmatch-pdi` (`sys_index`), and PDI cluster/node topology were **not** measured or queried during this read-only audit and must be verified at runtime before/after optimization.
2. **Client-Side Pagination vs. `eligibleOnly` on `im_placements`:** Because deterministic eligibility depends on `profile` + `placement` + `capacity` + mandatory `requirement` rows (not a single indexed column), filtering `eligibleOnly = true` purely in SQL is non-trivial. Batched eligibility evaluation (`3` queries total) plus server-side slicing is the practical, accurate approach unless an eligibility cache/index is later introduced.
3. **Member 3 `resubmit` Compatibility on `im_applications`:** When switching `im_applications` to lazy-loaded drawers, applications in `awaiting_information` state should still auto-expand and auto-fetch their details so students immediately see `adviser_request_notes` and the resubmission form (preserving `student-applications.now.ts:109` UX).
4. **Non-Atomic Capacity Check:** Converting `getConfirmedCount*` to `GlideAggregate` improves read speed, but does **not** solve concurrent confirmation race conditions; that remains a documented limitation for final integration review.

---

## 10. Final Recommendations

1. **Confirm to Member 3 (Kean):** His DevTools observation on `im_applications` is **100% accurate and source-confirmed**, and does **not** block his Member 3 Workflow & Security tasks. He should continue uninterrupted using his standalone guide and Update Set `IM_M3_Workflow_Security_v1`.
2. **Prioritize P1 Fixes During Post-Member-3 Reconciliation:** Address `admin-dashboard.now.ts` (`GlideAggregate`), `InternMatchEligibilityService` (`checkEligibilityBatch` + `GlideAggregate`), and server-side pagination + on-demand detail loading on `im_applications`, `im_placements`, and `im_adviser` in one controlled SDK reconciliation pass before Member 4 begins.
3. **Avoid Overengineering:** Do not introduce external caching servers, custom load balancers, or pagination on single-record/static widgets (`im_profile`, `im_login`, `im-portal-header`, `im-portal-footer`, or `im_admin` KPI cards).
4. **Verify Measurably:** Capture DevTools payload sizes and ServiceNow SQL query counts before and after the reconciliation optimization pass, and run full Member 1, 2, and 3 regression suites before handing off to Member 4.
