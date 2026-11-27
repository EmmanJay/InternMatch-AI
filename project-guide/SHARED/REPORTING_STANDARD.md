# InternMatch AI — Two-Report Documentation Standard

To prevent report sprawl while preserving complete auditability, every member maintains **exactly two primary reports** under `project-guide/HANDOFFS/`:

1. `NN_MEMBER_N_TECHNICAL_REPORT.md` — Comprehensive engineering, testing, defect, and deployment record.
2. `NN_MEMBER_N_HANDOFF.md` — Concise operational handoff, integration contract, and human sign-off.

| Member | Technical Report | Handoff Report |
|---|---|---|
| Member 1 (Backend) | `project-guide/HANDOFFS/01_MEMBER_1_TECHNICAL_REPORT.md` | `project-guide/HANDOFFS/01_MEMBER_1_HANDOFF.md` |
| Member 2 (Portal) | `project-guide/HANDOFFS/02_MEMBER_2_TECHNICAL_REPORT.md` *(create at Stage 1)* | `project-guide/HANDOFFS/02_MEMBER_2_HANDOFF.md` *(finalize at Stage 7)* |
| Member 3 (Workflow & Security) | `project-guide/HANDOFFS/03_MEMBER_3_TECHNICAL_REPORT.md` *(authored by Kean during manual dev; reconciliation & GitHub integration appended by Emman)* | `project-guide/HANDOFFS/03_MEMBER_3_HANDOFF.md` *(drafted by Kean at manual handoff; finalized by Emman after reconciliation & PR merge)* |
| Member 4 (AI Integration) | `project-guide/HANDOFFS/04_MEMBER_4_TECHNICAL_REPORT.md` *(create at Stage 1)* | `project-guide/HANDOFFS/04_MEMBER_4_HANDOFF.md` *(finalize at Stage 7)* |

Do **not** create empty or premature reports for future members before their work begins.

---

## 1. Technical Report (`NN_MEMBER_N_TECHNICAL_REPORT.md`)
Created during **Stage 1 (Preflight)** and updated continuously through **Stage 7** — never create separate standalone reports for individual test runs, defects, audits, or remediations.

Required sections:
- Current stage, readiness status, and approval status
- Implementation plan & automated testing plan
- SDK capability assessment (SDK-supported vs. PDI-native exceptions)
- Implemented artifacts & source inventory
- Build results (`now-sdk build` & `--frozenKeys`)
- Deployment history (candidate SHAs, rollback contexts, live metadata audits)
- Complete historical automated & regression test results (preserve earlier FAIL/PARTIAL results alongside later PASS runs)
- Defect history (root causes, severity, exact remediations, retest evidence)
- Manual UI & functionality verification instructions and actual human observations
- Security findings, evidence references (external sanitized logs/screenshots), and known limitations
- Recommended next action

---

## 2. Handoff Report (`NN_MEMBER_N_HANDOFF.md`)
Finalized during **Stage 7** as the concise operational bridge to the next member (do **not** duplicate the full Technical Report here).

Required sections:
- Human completion sign-off & gate decision
- Final approved source commit SHA, deployed PDI SHA, and rollback context
- Functional & security verification summary table
- Integration contracts (tables, fields, roles, states, Script Includes, portal routes, flows/endpoints as applicable)
- Retained synthetic test fixtures
- Outstanding dependencies, release blockers, and known limitations
- Next-member instructions & GitHub integration/merge status

---

## 3. External Supporting Evidence (Outside Git)
Raw logs, screenshots, machine-readable JSON outputs, and `.bundle` recovery checkpoints belong **outside** the Git repository (e.g., `<USER_DOCUMENTS>\InternMatch-AI-Evidence\member_N_<role>\`). Never hardcode personal machine paths as team requirements, and never commit raw screenshots, credentials, sensitive logs, or recovery bundles to Git.
