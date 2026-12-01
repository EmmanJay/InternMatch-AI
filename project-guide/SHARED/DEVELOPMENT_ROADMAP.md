# InternMatch AI — Finalized Development Roadmap & Architecture Direction

**Status:** Permanent Project Reference (Established `2026-11-30`)  
**Scope:** InternMatch AI (`x_2320703_internma`, `d9a1a8db960f45ce9069ceacb22ba990`)

> **Important Distinction:** Sections 1–2 summarize **completed & verified** baselines (Members 1–3). Sections 3–6 define the **approved future design direction and execution sequence** — do not treat future requirements as already implemented until their corresponding phase is completed and verified.

---

## 1. Current Completed Baseline

- **Member 1 (Backend):** Complete & integrated into `main` (`536d51d` / PR #1). 6 tables (`ws_access=false`, `package_private`), Business Rules, Script Includes, baseline ACLs.
- **Member 2 (Portal):** Complete & integrated into `main` (`074a48f` / PR #5). Service Portal `/internmatch`, student/adviser/admin widgets, custom login page, server-validated resume & evidence uploads.
- **Member 3 (Workflow & Security):** Complete & verified locally on `recovery/member-3` (following accepted disaster recovery R0–R6 on `C:\Users\emman\Videos\InternMatch-AI` after `D:` drive failure). Includes 25 reconciled SDK artifacts, 12 validated native exception XMLs (`project-guide/NATIVE_EXCEPTIONS/`), `InternMatchPendingService.js` timestamp fix, `application-before.ts` active-adviser role validation, Global verified-evidence attachment protection, and pre-Phase-F authorization investigation confirming zero backend authorization defects for `im_admin`. Remote GitHub integration is **DEFERRED** until authorized.

---

## 2. Finalized Development Sequence (Non-Negotiable)

Phases 1–3 execute locally on stacked branches while GitHub access is deferred, each verified with tests, local commits, and an external Git bundle before requesting approval for the next phase. Once GitHub access is authorized, Phases 1–3 integrate sequentially via three separate history-preserving PRs into `main` before Phases 4–7 proceed.

| Phase | Branch | Base | Responsible | Core Scope |
|---|---|---|---|---|
| **1. Member 3 Final Integration** | `feature/workflow-security` *(renamed from `recovery/member-3`)* | `main` (`ac83132`) | **Kean (Member 3)** *(reconciled/tested with Project lead + Antigravity)* | **COMPLETE & REPORTED MERGED REMOTELY (PR #7 → `62a7e02`)** — Workflow & security reconciliation, authorization investigation, Phase F docs, local commits & bundle |
| **2. Portal Performance Optimization** | `feature/portal-performance` | Final Member 3 commit (`a078c50`) | **Kean (Member 3 initiative)** *(implemented/tested with Project lead + Antigravity)* | **COMPLETE & REPORTED MERGED REMOTELY (PR #8 → `2a25ad2`)** — Server-side pagination, lazy detail loading, `GlideAggregate`, `checkEligibilityBatch`, 8 composite indexes, bounded chunked catalog evaluation, `3/3` manual browser pages PASS (`project-guide/MEMBER_3_WORKFLOW/PERFORMANCE/PORTAL_PERFORMANCE_OPTIMIZATION_REPORT.md`) |
| **3. Architecture & Business Logic Enhancement** | `feature/section-assignment` | Final performance commit (`cc26eeb`) | **Project lead** *(with Antigravity)* | **COMPLETE & VERIFIED LOCALLY (READY FOR PHASE 4)** — 5 new scoped tables (11 total: `academic_period`, `section`, `enrollment`, `assignment_log`, `managed_account`), 4 package-private backend services, hybrid automatic section-adviser assignment + manual fallback/reassignment, Decision 2 profile sync/lock, Decision 5 portal hardening, `69/69` automated + `3/3` manual browser PASS (`project-guide/HANDOFFS/04_ACADEMIC_ARCHITECTURE_TECHNICAL_REPORT.md`, `project-guide/HANDOFFS/04_ACADEMIC_ARCHITECTURE_HANDOFF.md`, `project-guide/ACADEMIC_ARCHITECTURE/ARCHITECTURE_AND_IMPLEMENTATION_PLAN.md`). Future PR #3: `feat: Academic architecture and automated adviser assignment` |
| **Deferred Remote Integration** | 3 Sequential PRs (`#1` → `#2` → `#3`) | Remote `main` | Project lead + Antigravity | Reconnect `origin` (`bundle-backup` preserved), fetch safely, push & merge `feature/workflow-security` → `feature/portal-performance` → `feature/section-assignment` individually with history-preserving merges; preserve accurate Git authorship vs. contribution ownership |
| **4. Portal Completion** | `feature/portal-completion` | Integrated `main` | Rence | Full portal-only Admin, Adviser, and updated Student interfaces reusing Phase 3 backend; remove outdated M3 notices; preserve Phase 2 performance gains. Future handoff filenames: `05_PORTAL_COMPLETION_HANDOFF.md` & `05_PORTAL_COMPLETION_TECHNICAL_REPORT.md` |
| **5. AI Implementation & Integration** | Verified Member 4 branch | Latest stable `main` | Jeremiah (Member 4) | Live résumé extraction, qualification parsing, internship matching, AI explanations, stub/mock replacement, validation, consent & error handling. Future handoff filenames: `06_MEMBER_4_HANDOFF.md` & `06_MEMBER_4_TECHNICAL_REPORT.md` |
| **6. Final Group UI/UX & System Review** | `feature/ui-ux-refinement` | Latest stable `main` | Entire group (Project lead + ChatGPT + Antigravity) | Collective student/adviser/admin review; implement only approved functional/UI/UX refinements with regression testing |
| **7. Final Validation & Presentation Readiness** | — | Latest stable `main` | Entire group | Full automated functional/security/integration/regression suite, essential manual browser workflows, final performance check, demo accounts/data, documentation, rehearsal |

---

## 3. Approved Future Architecture — Hybrid Section-Based Adviser Assignment (Phase 3)

Replaces routine per-application manual adviser assignment with **section-based automatic adviser assignment + manual administrative fallback and exceptional reassignment**:

- **Academic Setup (Admin):** Manage academic years/semesters, create sections per semester, enroll students (one active internship section per term; students cannot self-change sections), assign one primary adviser per section (advisers may handle multiple sections).
- **Automatic Routing on Student Submission:** Validate student role & profile ownership → resolve student's official active section → resolve section's active primary adviser (`x_2320703_internma.adviser`) → assign adviser & transition into existing review workflow → emit assignment notification once without recursive triggers or skipped validations.
- **Manual Fallback:** If enrollment, section, or primary adviser is missing/invalid/inactive, preserve the valid submitted application, leave `adviser` unassigned, route to the administrative exception queue, and allow authorized manual assignment.
- **Exceptional Reassignment:** Restricted to authorized institutional admins; requires active adviser role; logs previous/new adviser, actor, timestamp, and reason; changing a section's primary adviser never silently overwrites existing application assignments; terminal applications cannot be reopened; previous advisers lose unauthorized access immediately.
- **Scoped Institutional Account Management:** Admin-managed student and adviser onboarding/activation/section enrollment through scoped backend contracts — **never** exposing unrestricted `sys_user`/`sys_user_has_role` access, platform `admin` grants, unrelated role grants, or self-escalation.

---

## 4. Intended Role Permission Matrix (Target Architecture)

| Function | Student | Adviser | Institutional Admin |
|---|---|---|---|
| Create academic semesters & sections | No | No | Yes |
| Enroll students into sections & assign primary advisers | No | No | Yes |
| Manage legitimate scoped student/adviser accounts | No | No | Yes |
| Manage internship listings & requirements | No | No | Yes |
| Complete own student profile & receive AI recommendations | Yes | No | No |
| Submit internship applications | Yes | No | No |
| Review assigned applications / request info | No | Yes | Administrative oversight |
| Submit requested information / withdraw eligible app | Yes | No | No |
| Verify evidence / approve / reject / confirm placement / record outcomes | No | Yes | Existing authorized admin exceptions |
| Manually assign or reassign advisers & view institutional reports | No | No | Yes |

*Note: Reconcile against existing authorized administrative ACLs/Business Rules in Phase 3 without silently breaking existing capabilities. AI remains strictly advisory and never approves applications or confirms placements.*

---

## 5. Mandatory Portal-Only User Experience & Streamlined Testing Policy

- **Portal-Only UX:** All ordinary Student, Adviser, and Institutional Admin daily workflows must execute completely inside `/internmatch`. Native ServiceNow UI is reserved strictly for technical development, maintenance, and authorized troubleshooting.
- **Streamlined Testing Policy:** Maintain comprehensive automated testing (functional, authorization, negative security, integration, regression, data integrity, and performance benchmarks). Focus manual browser testing on essential presentation-critical workflows; formal screenshot collection is not mandatory. Always distinguish `PASS`, `FAIL`, `BLOCKED`, `NOT RUN`, and accepted platform limitations.

---

## 6. Git, Backup & Shared PDI Governance

- **Stacked Local Branches (During Deferred Remote Period):** Keep local `main` untouched at `ac83132`; create each new phase branch from the preceding verified checkpoint commit; use explicit file staging (never `git add .`); never force-push or rewrite shared history.
- **Backup Policy:** Create and verify an external Git bundle at every stable local checkpoint (prefer separate physical/secure storage; disclose single-drive residual risk if stored only on `C:`). Never commit bundles, credentials, tokens, or full transcripts.
- **Shared PDI Coordination:** Avoid simultaneous deployments; never run `--reinstall` without explicit approval; preserve `sys_id`s, `keys.ts`, ACLs, native exceptions, and rollback contexts; do not redeploy older branches over newer live PDI configuration during deferred PR merges.
