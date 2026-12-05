# InternMatch AI — AI-Assisted Internship Placement

InternMatch AI is a scoped **ServiceNow** academic internship placement application (`x_2320703_internma`) built with the **ServiceNow Fluent SDK**. It enables educational institutions to manage internship opportunities, student profiles, deterministic eligibility validation, official academic enrollment, automated section-based adviser assignment, evidence verification, and placement outcomes through a unified Service Portal (`/internmatch`).

Planned AI-assisted résumé extraction and internship matching capabilities are architected with defined backend contracts and deterministic eligibility guardrails, and are scheduled for live integration in Phase 5 (currently using controlled stubs/mock previews where live AI is not yet connected).

## Table of Contents

- [Overview](#overview)
- [User Roles](#user-roles)
- [Key Features](#key-features)
- [Technology Stack](#technology-stack)
- [System Architecture](#system-architecture)
- [SDK Development Workflow](#sdk-development-workflow)
- [Repository Structure](#repository-structure)
- [Getting Started](#getting-started)
- [Testing](#testing)
- [Development Status](#development-status)
- [Documentation](#documentation)
- [Team Contributions](#team-contributions)
- [Known Limitations](#known-limitations)

---

## Overview

Academic internship programs typically struggle with manual spreadsheet tracking, inconsistent eligibility checks, ad-hoc adviser assignment, and fragmented document verification. InternMatch AI centralizes the end-to-end internship lifecycle on ServiceNow:

- **Structured Data & Security:** 11 package-private scoped tables with web service access disabled (`allowWebServiceAccess: false`), non-destructive lifecycle controls (`delete: false`), least-privilege ACLs, and server-side Business Rules.
- **Automated Institutional Routing:** When an enrolled student submits an eligible internship application, the backend automatically resolves the active academic period, official section enrollment, and section primary adviser, transitioning the application into adviser review and triggering the approval notification workflow.
- **Deterministic Eligibility & Planned AI:** Eligibility is always enforced server-side (`InternMatchEligibilityService`). Planned Phase 5 AI services will assist with résumé parsing and ranked explanations while remaining strictly advisory.

---

## User Roles

| Role | Scope Role | Responsibilities & Portal Workflows |
|---|---|---|
| **Student** | `x_2320703_internma.student` | Manage own student profile and résumé PDF, browse approved placements with deterministic eligibility checks, submit applications, upload supporting evidence, respond to adviser information requests, and withdraw eligible applications. |
| **Adviser** | `x_2320703_internma.adviser` | View assigned sections and assigned applications, request missing information, verify or reverse supporting evidence before confirmation, endorse (approve) or reject applications, and confirm actual external host placements (`Placement Confirmed` is the final successful state). |
| **Institutional Administrator** | `x_2320703_internma.admin` | Manage academic periods, academic sections, section primary advisers, official student enrollments and transfers, student/adviser user accounts, approved internship listings & requirements, manual assignment exception queues, exceptional adviser reassignments, and outcome-aware institutional oversight dashboards. |

---

## Key Features

### Implemented Backend & Portal Foundation
- **Student Profiles & Résumé Management:** 1:1 user-owned profiles (`x_2320703_internma_profile`), server-side PDF validation (extension, `%PDF-` header signature, 5 MB cap), consent tracking, and official `program`/`year_level` synchronization & edit-locking while actively enrolled.
- **Approved Placements & Deterministic Eligibility:** Placement catalog (`x_2320703_internma_placement`) with structured requirements (`x_2320703_internma_req`), server-side `checkEligibility()` and batched `checkEligibilityBatch()` validation, and duplicate active application prevention.
- **Internship Applications & Adviser Review Workflow:** Placement-focused state machine (`draft` → `submitted` → `under_adviser_review` ↔ `awaiting_information` → `approved` [institutional endorsement] / `rejected` / `withdrawn` → `placement_confirmed` [final successful state after external company acceptance]). Ordinary post-confirmation tracking (`Mark Completed`, post-confirmation `Mark Not Placed`) is retired while preserving historical outcomes for backward compatibility.
- **Evidence Submission & Verified Evidence Immutability:** Student evidence uploads (`x_2320703_internma_evidence`) with per-record independent file selection, server-validated attachments, mandatory document attachment enforcement on resubmission/verification/approval/confirmation, authorized pre-confirmation verification reversal, and a Global Verified Evidence Attachment Guard preventing tampering after adviser verification.
- **Academic Period, Section & Enrollment Lifecycle:** Normalized `academic_period`, `section`, and `enrollment` tables with DB-enforced uniqueness (`period_key`, `current_period_lock`, `section_key`, `active_enrollment_key`), compensating section transfers, and historical record preservation.
- **Managed Account Provisioning:** Scoped `InternMatchAccountService` backed by an explicit `managed_account` ownership registry, strict role allowlist (`.student` and `.adviser` only), PBKDF2 salted temporary passwords with mandatory reset, and protection against modifying privileged or unrelated platform accounts.
- **Hybrid Automatic Adviser Assignment & Audited Reassignment:** Automatic routing on student submit via single-use verified server context, manual fallback exception queue (`manual_fallback`), exceptional adviser reassignment with mandatory reason, immediate previous-adviser ACL revocation, and append-only `assignment_log` audit history.
- **Portal Performance Optimization:** Server-side pagination, `GlideAggregate` dashboard KPIs, batched eligibility checks, lazy detail loading, bounded chunked catalog evaluation, and composite database indexes.
- **Role-Based Access Control:** Scoped table/field ACLs, explicit student-role portal hardening, role-specific header navigation (`im-portal-header`), and package-private Script Include boundaries.
- **Complete Portal-Only Daily Workflows (Phase 4):** Full 6-tab Institutional Administrator portal (`/internmatch?id=im_admin`: `Overview`, `Academic Setup`, `User Accounts`, `Enrollments`, `Internship Listings`, `Applications`), full Adviser review/evidence-verification/confirmation workflow (`/internmatch?id=im_adviser`) with outcome-aware filtering, dynamic current academic period banners, and official student enrollment visibility/field-locking inside `/internmatch`.

### Capabilities Awaiting Phase 5 Implementation
- Live external AI résumé extraction (`InternMatchDocumentProcessor` / `IM – Extract Student Resume`) and live AI-assisted internship matching explanations (`x_2320703_internma_rec`), replacing current stub/mock previews while preserving deterministic eligibility and official enrollment field locks.

---

## Technology Stack

- **Platform:** ServiceNow (Scoped Application `x_2320703_internma`)
- **SDK & Metadata-as-Code:** ServiceNow SDK (`@servicenow/sdk` `4.14.3`), ServiceNow Fluent API
- **Languages:** TypeScript (Fluent metadata & server Business Rules/modules), JavaScript (Script Includes, Service Portal widget scripts, automated verification scripts)
- **UI Framework:** ServiceNow Service Portal (`/internmatch`)
- **Version Control:** Git & GitHub

---

## System Architecture

```mermaid
flowchart TB
    subgraph Portal["Service Portal (/internmatch)"]
        STU["Student Portal<br/>Profile · Browse · Applications"]
        ADV["Adviser Portal<br/>Review Queue · Evidence · Outcomes"]
        ADM["Institutional Admin Portal<br/>Dashboard · Academic & Account UI (Phase 4)"]
    end

    subgraph Widgets["Portal Widget Server Scripts (GlideRecordSecure)"]
        W["im-role-home · im-student-profile · im-placements-browse<br/>im-student-applications · im-adviser-review · im-admin-dashboard"]
    end

    subgraph Services["Package-Private Services & Business Rules"]
        SVC["InternMatchAcademicService · InternMatchEnrollmentService<br/>InternMatchAccountService · InternMatchAssignmentService<br/>InternMatchEligibilityService · InternMatchStateGuard · InternMatchPendingService"]
        BR["Before/After Business Rules<br/>Validation · Official Sync Lock · Auto-Assign · Audit Protection"]
    end

    subgraph Security["Authorization & Isolation"]
        ACL["Scoped Table/Field ACLs · Package-Private Scope<br/>ws_access=false · Global Verified Attachment Guard"]
    end

    subgraph Data["11 Scoped ServiceNow Tables"]
        T1["Core: profile · placement · req · rec · app · evidence"]
        T2["Academic & Governance: academic_period · section<br/>enrollment · assignment_log · managed_account"]
    end

    subgraph Workflow["Workflow & Notifications"]
        WF["Approval Flow · Notifications · Scheduled SLA Reminders"]
    end

    subgraph PlannedAI["Planned AI Integration (Phase 5 — Pending)"]
        AI["External AI Service (Pending)<br/>Résumé Extraction · Matching Explanations<br/>(Stub / Mock Preview Only)"]
    end

    Portal --> Widgets
    Widgets --> Services
    Services --> Security
    Security --> Data
    BR --> Workflow
    Services -. "Defined Contracts (Phase 5)" .-> PlannedAI
```

---

## SDK Development Workflow

InternMatch AI uses a **code-first ServiceNow SDK workflow**:

```text
Local Source Code (servicenow-app/src/)
        │
        ▼
ServiceNow SDK Build (npm run build / now-sdk build --frozenKeys)
        │
        ▼
Controlled SDK Deployment (now-sdk install -a internmatch-pdi)
        │
        ▼
ServiceNow PDI (dev488399 — executes metadata, ACLs, Business Rules, Flows)
        │
        ▼
InternMatch Service Portal (/internmatch)
```

The ServiceNow SDK compiles TypeScript/Fluent metadata into deployable ServiceNow application artifacts and deploys them to the Personal Developer Instance (PDI); ServiceNow itself executes all runtime database operations, ACLs, Business Rules, Flows, and Service Portal widgets.

---

## Repository Structure

```text
InternMatch-AI/
├── README.md                                 # Public project overview & developer entry point
├── AGENTS.md                                 # Authoritative AI coding-agent rules & boundaries
├── servicenow-app/                           # ServiceNow Fluent SDK application source
│   ├── now.config.json                       # Fixed scope (x_2320703_internma) & app sys_id
│   ├── package.json                          # SDK 4.14.3 dependencies & build/deploy scripts
│   └── src/
│       ├── fluent/                           # Tables, ACLs, Business Rules, Script Includes, Portal, Workflow
│       └── server/                           # TypeScript Business Rule modules & JS Script Includes
├── testing/                                  # Reusable automated verification & cleanup scripts
│   ├── README.md                             # Testing index, commands, scopes & safety rules
│   ├── member_1/                             # Backend provisioning, cross-scope & invariant suites
│   ├── member_2/                             # Portal metadata, runtime security & cleanup suites
│   ├── member_3/                             # Portal performance, pagination & batch parity suites
│   ├── academic_architecture/                # Phase 3 academic, account, auto-assign & cleanup suites
│   └── portal_completion/                    # Phase 4 full portal runtime & scoped cleanup suites
└── project-guide/                            # Authoritative documentation, handoffs & references
    ├── 00_START_HERE.md                      # Team onboarding guide
    ├── 01_GITHUB_AND_PDI_SETUP.md            # GitHub, SDK & PDI setup instructions
    ├── 04_GIT_WORKFLOW.md                    # Branching, commit, PR & merge standards
    ├── CHANGELOG.md                          # Revision & milestone history
    ├── ACADEMIC_ARCHITECTURE/                # Phase 3 architecture plan & implementation report
    ├── FINAL_INTEGRATION_TESTS/              # End-to-end test plan & release checklist
    ├── HANDOFFS/                             # Gate 0 & Member 1–3 / Phase 3-to-4 handoffs
    ├── MEMBER_1_BACKEND/                     # Verification guide + archived original tasks
    ├── MEMBER_2_PORTAL/                      # Verification guide, Phase 4 pointer + archived tasks
    ├── MEMBER_3_WORKFLOW/                    # Verification guide, PERFORMANCE/ reports + ARCHIVE/
    ├── MEMBER_4_AI/                          # Active Phase 5 AI integration specifications
    ├── NATIVE_EXCEPTIONS/                    # 12 tracked PDI-native XML artifacts & README
    ├── REFERENCE/                            # Original capstone documentation & masterplan
    └── SHARED/                               # Roadmap, workflow, testing, reporting & traceability
```

---

## Getting Started

### Prerequisites
- Node.js (LTS) and npm
- Git
- Authorized access to the shared ServiceNow PDI (`internmatch-pdi` auth alias configured locally via `now-sdk auth`)

### Local Setup & Build
```bash
git clone https://github.com/EmmanJay/InternMatch-AI.git
cd InternMatch-AI/servicenow-app
npm install
npm run build
```

Verify key stability before any deployment:
```bash
npx now-sdk build --frozenKeys
```

> Never run `now-sdk init` or `now-sdk install --reinstall` against the shared PDI. Follow the full onboarding and workflow guides before making changes:
> - [Team Onboarding Guide](project-guide/00_START_HERE.md)
> - [GitHub, SDK & PDI Setup](project-guide/01_GITHUB_AND_PDI_SETUP.md)
> - [Git Workflow Standards](project-guide/04_GIT_WORKFLOW.md)

---

## Testing

InternMatch AI combines **comprehensive automated server-side verification** with **essential presentation-critical manual browser verification**:

- **Automated Suites ([`testing/README.md`](testing/README.md)):** Cover backend invariants, cross-scope isolation, portal metadata/role security, impersonated widget runtime security, pagination and batch eligibility parity, academic period/section/enrollment lifecycles, managed account security, and automatic adviser assignment.
- **Manual Browser Verification:** Focused on end-to-end user-facing portal workflows (student browsing/submission, adviser review queue, and role restrictions) rather than repetitive low-level checks.
- **Testing Standard:** See [`project-guide/SHARED/AUTOMATED_TESTING_PROTOCOL.md`](project-guide/SHARED/AUTOMATED_TESTING_PROTOCOL.md).

---

## Development Status

| Milestone | Branch / Reference | Status |
|---|---|---|
| **Member 1 — Backend Foundation** | `feature/backend` (PR #1) | **Completed & Integrated** |
| **Member 2 — Portal Foundation** | `feature/portal` (PR #3–#5) | **Completed & Integrated** |
| **Member 3 — Workflow & Security** | `feature/workflow-security` (PR #7) | **Completed & Integrated** |
| **Portal Performance Optimization** | `feature/portal-performance` (PR #8) | **Completed & Integrated** |
| **Academic Architecture & Business Logic (Phase 3)** | `feature/section-assignment` (PR #9) | **Completed & Integrated** |
| **Portal Completion (Phase 4)** | `feature/portal-completion` (PR #10) | **Completed & Integrated** |
| **AI Integration (Phase 5)** | `feature/ai` | **Pending** |
| **Final UI/UX & System Integration Testing** | `feature/ui-ux-refinement` | **Pending** |

---

## Documentation

- [Development Roadmap](project-guide/SHARED/DEVELOPMENT_ROADMAP.md)
- [Changelog](project-guide/CHANGELOG.md)
- [Technical Handoffs (Gate 0, Members 1–3, Phase 3 → Phase 4)](project-guide/HANDOFFS/)
- [Academic Architecture Plan & Implementation Report](project-guide/ACADEMIC_ARCHITECTURE/)
- [Portal Performance Audit & Optimization Report](project-guide/MEMBER_3_WORKFLOW/PERFORMANCE/)
- [Automated Testing Guide](testing/README.md)
- [Tracked Native PDI Exceptions (12 XML Artifacts)](project-guide/NATIVE_EXCEPTIONS/README.md)

---

## Team Contributions

- **Member 1 (Backend Foundation) & Project Lead (Emman):** Core 6-table backend schema, deterministic eligibility service, Business Rules, ACLs, Member 3 SDK reconciliation & testing support, and Phase 3 Academic Architecture & Business Logic Enhancement (with Antigravity).
- **Member 2 (Portal Foundation & Phase 4 Portal Completion — Rence):** Service Portal `/internmatch` foundation, student/adviser/admin widgets, custom login page, and upcoming Phase 4 full portal completion.
- **Member 3 (Workflow, Security & Portal Performance Initiative — Kean):** Approval Flow, notifications, scheduled SLA reminders, UI Actions, Global Verified Evidence Attachment Guard, and the Portal Performance Optimization initiative (reconciled and verified with Project Lead & Antigravity).
- **Member 4 (AI Integration — Jeremiah):** Upcoming Phase 5 live résumé extraction, AI-assisted matching explanations, prompt-injection/failure handling, and end-to-end AI integration.

---

## Known Limitations

- **AI Integration Pending (Phase 5):** Résumé extraction and AI match recommendations currently rely on defined backend contracts, stubs, and mock previews until live AI integration is implemented.
- **Concurrency Stress Testing Not Performed:** Compensating recovery for enrollment transfers and current-period switching is verified functionally; high-concurrency multi-thread stress testing has not been performed.
- **Manual Verification Scope:** Student account provisioning, temporary password login, and first-login password reset are developer-confirmed by Rence; managed-account deactivation and core portal workflows are verified automatically. Full end-to-end team release verification is scheduled in Phase 7.
