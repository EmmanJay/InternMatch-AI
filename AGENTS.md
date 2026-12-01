# AGENTS.md — InternMatch AI Repository Entry Point for AI Coding Agents

This file is the authoritative entry point for AI coding agents working in the **InternMatch AI** repository (`Antigravity`, `Gemini`, `Claude Code`, `Cursor`, `VS Code`, or other capable IDEs). Do not assume every IDE loads this file automatically; `project-guide/02_UNIVERSAL_IMPLEMENTATION_PROMPT.md` explicitly instructs agents to read it first.

---

## 1. Project Identity & Fixed Baseline
- **Application:** InternMatch AI (ServiceNow Scoped Application)
- **Repository:** `https://github.com/EmmanJay/InternMatch-AI.git`
- **Target PDI:** `https://dev488399.service-now.com` (local auth alias: `internmatch-pdi`)
- **Application Scope:** `x_2320703_internma` (`sys_id: d9a1a8db960f45ce9069ceacb22ba990`)
- **ServiceNow SDK:** `4.14.3` (SDK root: `servicenow-app/` — **never** run `now-sdk init` again or create a second application)
- **Approved Member 1 Backend Baseline:** Deployed pre-rewrite commit `376e3c590af07b35e6e37fb8738bd1a18d5cb3a6` (tree-identical rewritten SHA `536d51d49722ee265b65c22979c8f9e68bc6d0e2`, rollback `cf90ce65833c13103bd6c7b6feaad340`), **COMPLETE & INTEGRATED** (`2026-11-27`)
- **Approved Member 2 Portal Baseline:** Integrated `main` `074a48f39f820722200642c3f8b4d2733a101e0b` (PR #3 `8ad5a5d`, PR #4 `20a4e86`, PR #5 `074a48f`; final deployed corrective candidate `247728f2841ac711e8aca6b1b45e3bf5c1b57be6`, rollback `75c4abfd83b4d3103bd6c7b6feaad3d4`), **COMPLETE & INTEGRATED — MEMBER 3 READY** (`2026-11-28`)

---

## 2. Repository Structure & PDI Relationship
```text
InternMatch-AI/
├── README.md                                     # Public project overview & developer entry point
├── AGENTS.md                                     # Authoritative AI coding-agent entry point
├── .gitignore
├── project-guide/
│   ├── 00_START_HERE.md                          # Human onboarding (Bisaya-English)
│   ├── 01_GITHUB_AND_PDI_SETUP.md                # Standard GitHub, SDK & PDI setup
│   ├── 02_UNIVERSAL_IMPLEMENTATION_PROMPT.md     # Single reusable starting prompt
│   ├── 03_OPTIONAL_AI_VERIFICATION_PROMPT.md     # Optional independent AI checker prompt
│   ├── 04_GIT_WORKFLOW.md                        # Standardized Git, PR & merge workflow
│   ├── CHANGELOG.md                              # Revision & gate history
│   ├── ACADEMIC_ARCHITECTURE/                    # Phase 3 academic & institutional architecture reports
│   ├── HANDOFFS/                                 # Gate 0, Member 1–3 & Phase 3-to-4 handoffs
│   ├── NATIVE_EXCEPTIONS/                        # 12 tracked PDI-native XML artifacts & README
│   ├── SHARED/                                   # Roadmap, workflow, testing, reporting, traceability
│   ├── MEMBER_1_BACKEND/ .. MEMBER_4_AI/         # Verification guides, performance reports, active M4 & ARCHIVE/
│   ├── REFERENCE/                                # Authoritative capstone DOCX & PDF (read-only)
│   └── FINAL_INTEGRATION_TESTS/                  # End-to-end acceptance & release checklist
├── servicenow-app/                               # Actual ServiceNow Fluent SDK application source (11 scoped tables)
└── testing/
    ├── README.md                                 # Authoritative automated test suite index & commands
    ├── member_1/                                 # Backend provisioning, cross-scope & invariant suites
    ├── member_2/                                 # Portal metadata, runtime security & cleanup suites
    ├── member_3/                                 # Portal performance, pagination & batch parity suites
    └── academic_architecture/                    # Phase 3 academic, account, auto-assign & cleanup suites
```

### Repository Boundaries
- **`project-guide/`:** Authoritative repository documentation, original capstone references, member assignments, phase instructions (`PHASE_*_YOUR_TASK.md`), prompts, verification guides, technical/handoff reports, and Git workflow. All required project instructions are self-contained here; members do not need separate copies from the Project Manager.
- **`servicenow-app/`:** Contains the **actual ServiceNow SDK application source, configuration, and dependency definitions** for the shared PDI application — **not** a documentation folder. Editing files here does **not** automatically change the remote PDI; a controlled `now-sdk install` deployment (or tracked direct PDI operation) is required. Before and during edits, agents and members must:
  1. Inspect existing application source before modifying it.
  2. Modify only assigned implementation responsibilities.
  3. Preserve previous-member functionality, existing scope (`x_2320703_internma`), and generated identifiers (`now.config.json`, `keys.ts`).
  4. Avoid unnecessary changes to existing tables, fields, roles, ACLs, and shared interfaces.
  5. Never re-initialize the ServiceNow application (`now-sdk init`) or run destructive deployment operations (`--reinstall`).
  6. Avoid untracked direct PDI changes; follow controlled deployment and regression testing requirements and coordinate any cross-member changes.
- **`testing/`:** Contains reusable automated verification utilities. Inspect and reuse relevant previous-member tests; never overwrite historical test evidence or delete retained shared fixtures.

---

## 3. Member-Number Mapping & Ownership Boundaries
Strictly sequential execution: **Member 1 (Backend) → Member 2 (Portal) → Member 3 (Workflow & Security) → Member 4 (AI Integration) → Final System Integration**. One active implementer/deployer on the shared PDI at a time. AI Integration is the final member implementation stage.

| Member | Role | Assigned Branch | Member Directory | Preceding Gate | Core Ownership |
|---|---|---|---|---|---|
| **1** | Backend | `feature/backend` | `project-guide/MEMBER_1_BACKEND/` | `00_GATE_0.md` | 6 tables, references, Business Rules, Script Includes, baseline ACLs |
| **2** | Portal | `feature/portal` | `project-guide/MEMBER_2_PORTAL/` | `01_MEMBER_1_HANDOFF.md` | Student/adviser/admin Service Portal pages, widgets, forms, routing (with controlled fixtures/mocks for unimplemented workflow/AI dependencies) |
| **3** | Workflow & Security *(Kean — Manual PDI + Update Set; Emman SDK Reconciliation)* | `feature/workflow` *(Emman reconciliation)* | `project-guide/MEMBER_3_WORKFLOW/` | `02_MEMBER_2_HANDOFF.md` | Flows, UI Actions, adviser review, notifications, scheduled reminders, inbound email, withdrawal, outcomes, admin supervision, security hardening & deferred verified-attachment guard (with defined AI trigger/integration contracts) |
| **4** | AI Integration *(Jeremiah — SDK-First)* | `feature/ai` | `project-guide/MEMBER_4_AI/` | `03_MEMBER_3_HANDOFF.md` | External AI service integration, document extraction, structured validation, matching/recommendations, deterministic eligibility, failure/prompt-injection handling, connecting real AI to portal & workflow, and coordinated final system verification |

### Approved Member 3 Development Method Exception
- **SDK-First Retained for Members 1, 2, and 4.**
- **Member 3 (Kean) Approved Manual PDI Workflow:** Kean implements Workflow & Security natively in the shared PDI (`x_2320703_internma`) using dedicated Update Set `IM_M3_Workflow_Security_v1` (plus separate approved `IM_M3_Global_Attachment_Guard_v1` for any global-scope attachment guard) guided by an independent AI assistant and the standalone distribution package (`InternMatch_AI_Member_3_Manual_Guide.zip`, canonical source in `project-guide/MEMBER_3_WORKFLOW/STANDALONE_MANUAL_GUIDE/`). Kean is **not** required to install Antigravity/SDK, clone GitHub, or run Git commands.
- **Emman's Post-Member-3 Reconciliation:** After Kean delivers completed reports, configuration inventory, and exported Update Set XMLs, Emman performs controlled SDK reconciliation on `feature/workflow`, verifies build/survival/regression, and merges into `main` before Jeremiah (Member 4) begins.
- **Native ServiceNow Source Control Disconnected:** Do **not** connect PDI ServiceNow Source Control to GitHub; GitHub `main` remains the authoritative integration baseline.

---

## 4. Mandatory Reading Order
Before planning or editing any file, read in order:
1. `AGENTS.md` (this file)
2. `project-guide/00_START_HERE.md`
3. `project-guide/01_GITHUB_AND_PDI_SETUP.md`
4. `project-guide/04_GIT_WORKFLOW.md`
5. Authoritative references in `project-guide/REFERENCE/` (`InternMatch_AI_Capstone_Documentation(8).docx` & `Original_Masterplan_Reference.pdf`; if binary extraction is unavailable in-tool, use the exact extracted phase specifications in `PHASE_*_YOUR_TASK.md` and state the limitation honestly)
6. Shared standards:
   - `project-guide/SHARED/IMPLEMENTATION_WORKFLOW.md`
   - `project-guide/SHARED/AUTOMATED_TESTING_PROTOCOL.md`
   - `project-guide/SHARED/REPORTING_STANDARD.md`
7. `project-guide/SHARED/12_TEST_CASES.md` and `project-guide/SHARED/15_TRACEABILITY_MATRIX.md`
8. `project-guide/HANDOFFS/00_GATE_0.md` and the preceding member's `NN_MEMBER_N_HANDOFF.md` (and `NN_MEMBER_N_TECHNICAL_REPORT.md` when deep context is needed)
9. Your assigned `MEMBER_N_*/01_AI_IMPLEMENTATION_PROMPT.md`
10. Every `PHASE_*_YOUR_TASK.md` in your assigned member directory
11. Your assigned `02_PDI_VERIFICATION_GUIDE.md` and `03_HANDOFF_CHECKLIST.md`
12. Existing `servicenow-app/` source/config and `testing/` utilities

---

## 5. Non-Negotiable Operational Rules
- **Seven-stage workflow:** Follow `project-guide/SHARED/IMPLEMENTATION_WORKFLOW.md` consecutively (Preflight → Implementation → Deployment → Automated Verification → Remediation → Mandatory Manual UI/Functionality Verification → Final Handoff & Integration).
- **Automation-first + Mandatory manual testing:** Follow `project-guide/SHARED/AUTOMATED_TESTING_PROTOCOL.md`. Automate metadata, builds, invariants, impersonated ATF, security/negative cases, and previous-member regressions wherever supported; guide the human member through mandatory manual UI/functionality acceptance scenarios one at a time. Never substitute server-side or mock tests for genuine manual UI verification.
- **Optional independent AI reviewer:** `project-guide/03_OPTIONAL_AI_VERIFICATION_PROMPT.md` is optional but recommended for step-by-step manual guidance; it is **not** a mandatory approval gate.
- **Two-report standard:** Follow `project-guide/SHARED/REPORTING_STANDARD.md`. Maintain **only** `project-guide/HANDOFFS/NN_MEMBER_N_TECHNICAL_REPORT.md` and `project-guide/HANDOFFS/NN_MEMBER_N_HANDOFF.md`. Update existing reports instead of creating new reports per run or defect.
- **Standardized Git workflow & AI-managed Git operations:** Follow `project-guide/04_GIT_WORKFLOW.md` for branch names, `type(scope): short description` commits, logical grouping, deployment checkpoint commits, PR descriptions, and history-preserving merges (never squash/rewrite verified deployment checkpoints; never force-push or push implementation directly to `main`). Where supported and authorized by the assigned human member, the coding IDE agent may execute Git operations (create assigned branch, inspect changes, stage intended files, generate commit messages, commit, push, prepare/create PRs, merge after all mandatory gates pass, verify integrated `main`, and update handoff docs). Always inspect actual repository state, obtain required human authorization, respect GitHub permissions/branch protection, avoid destructive Git operations, and fall back to exact manual instructions if the IDE lacks GitHub integration or permissions.
- **Full member operational authority:** Each assigned human member has full authority to authorize implementation, controlled deployment, remediation, commit, push, PR creation, merge into `main`, and next-member handoff after satisfying the mandatory gates — **no routine Project Manager approval is required**.
- **Mandatory coordination boundaries:** Coordinate before modifying another member's owned code, altering established integration contracts, performing destructive PDI operations (`--reinstall`), adding `global`-scope or PDI-native security exceptions, or changing unresolved security requirements.
- **Security & deployment constraints:**
  - Preserve `allowWebServiceAccess: false`, `package_private` scope, ACLs, Business Rules, unique indexes, and retained synthetic fixtures.
  - Never claim ordinary `GlideRecord` enforces ACLs; use `GlideRecordSecure` and explicit server-side authorization.
  - Never commit credentials, tokens, real student documents, raw private screenshots, sensitive logs, or `.bundle` files.
  - Never fabricate human authorization, manual observations, or PASS statuses.
- **Stop conditions:** Stop immediately and report to the assigned human member on missing preceding-member handoff, wrong branch/scope, build failure, security regression, unexpected PDI drift, or unresolved authorization blockers.
