# InternMatch AI — Universal Implementation Workflow

This document defines the standardized seven-stage workflow, member authority model, sequential execution policy, and mandatory completion gates for **all members** (Members 1–4).

---

## 1. Sequential Execution & Member Authority

### Sequential Order
**Member 1 (Backend, `feature/backend`) → Member 2 (Portal, `feature/portal`) → Member 3 (Workflow & Security, `feature/workflow`) → Member 4 (AI Integration, `feature/ai`) → Final System Integration**

- Only **one** member actively implements and deploys to the shared PDI (`https://dev488399.service-now.com`) at a time.
- **Approved Member 3 Manual PDI + Reconciliation Track:** Members 1, 2, and 4 follow the SDK-first workflow. Member 3 (Kean) implements natively on the shared PDI in dedicated scoped Update Set `IM_M3_Workflow_Security_v1` (with an independent AI assistant and `InternMatch_AI_Member_3_Manual_Guide.zip`), completes mandatory testing and reports, and hands exported Update Sets + inventory to Emman. Emman reconciles Member 3's configurations into `feature/workflow`, verifies SDK build/survival/regressions, and merges into `main` **before** Member 4 (Jeremiah) begins.
- AI Integration is the **final member implementation stage** before coordinated team end-to-end verification and release.
- Succeeding members may clone the repo and prepare local tools early, but **must not** branch for implementation or write to the PDI until the preceding member's handoff is signed, merged into `main`, verified, and confirmed.

### Full Member Operational Authority
Within their assigned responsibilities, each human member has full authority to:
- Review and approve their implementation and automated testing plan.
- Implement assigned features and create `testing/member_N/` utilities.
- Execute automated tests, regressions, and mandatory manual UI/functionality tests.
- Investigate and fix defects within their assigned scope.
- Authorize controlled PDI deployments (`now-sdk install`, no routine `--reinstall`).
- Commit, push their feature branch, open a Pull Request, merge into `main` after satisfying all mandatory gates, verify integrated `main`, finalize handoff, and notify the next member.

Routine Project Manager approval is **not** required for any of the above steps. The assigned human member owns verifying actual results and signing their own handoff. AI agents must **never** fabricate human authorization or sign-off.

### Mandatory Cross-Member Coordination Triggers
Coordinate with the affected member(s) and Project Manager before:
- Modifying another member's owned implementation.
- Changing established architecture, schemas, roles, state values, or Script Include contracts.
- Running destructive PDI operations (e.g., `--reinstall`, metadata deletion).
- Introducing new `global`-scope or PDI-native security exceptions (Update Sets).
- Deferring or changing unresolved security/release requirements.

---

## 2. Seven Consecutive Implementation Stages

### Stage 1 — Preflight and Planning
1. Verify preceding-member signed handoff exists in `project-guide/HANDOFFS/` (`00_GATE_0.md` for Member 1; `NN_MEMBER_N_HANDOFF.md` for Members 2–4).
2. Verify latest integrated `main`, assigned feature branch, application scope (`x_2320703_internma` / `d9a1a8db960f45ce9069ceacb22ba990`), SDK `4.14.3`, and `internmatch-pdi` authentication.
3. Read authoritative requirements, all assigned `PHASE_*_YOUR_TASK.md` files, and preceding integration contracts.
4. Inspect actual SDK `4.14.3` capabilities for every planned artifact; classify each as **SDK-supported**, **PDI-native exception**, or **blocked/unverified**.
5. Prepare the implementation plan and automated testing plan together; create `project-guide/HANDOFFS/NN_MEMBER_N_TECHNICAL_REPORT.md` and present the plan to the assigned human member for authorization.

### Stage 2 — Local Implementation
1. Implement **only** assigned responsibilities; preserve existing integration contracts and generated `keys.ts` IDs.
2. Build reusable automated test utilities under `testing/member_N/` alongside implementation.
3. Run `npx now-sdk build` and `npx now-sdk build --frozenKeys` (after reviewing any intentional new keys).
4. Inspect source diffs, generated XML metadata, and dependency changes; document any unsupported SDK artifacts as controlled native exceptions.
5. Update the existing Technical Report.

### Stage 3 — Controlled Deployment
1. Review `git status`, `git diff`, and scan for secrets, credentials, real PII, and raw screenshots.
2. Create and verify a local recovery bundle outside Git (`git bundle create ... && git bundle verify ...`).
3. Commit the reviewed deployment checkpoint on the assigned feature branch and record the exact candidate SHA.
4. Confirm target PDI (`dev488399.service-now.com`) and scope (`x_2320703_internma`), and obtain explicit authorization from the assigned human member.
5. Deploy via standard `npx now-sdk install -a internmatch-pdi` (never routine `--reinstall`).
6. Record deployment output, rollback context `sys_id`, and verify deployed metadata live on the PDI.

### Stage 4 — Automated PDI Verification
1. Run read-only metadata audits (`now-sdk query`).
2. Provision approved synthetic fixtures if needed (never colliding with or deleting retained shared fixtures).
3. Run runtime invariants, impersonated ATF tests, authorization/negative-path tests, actual DB/attachment persistence checks, and relevant previous-member regression suites.
4. Restore temporary test runner properties (e.g., `sn_atf.runner.enabled = false`) and verify restoration.
5. Record exact test IDs, result `sys_id`s, expected vs. actual outcomes, and external sanitized log paths in the Technical Report.

### Stage 5 — Defect Remediation
For every failed automated or manual test:
1. Record the actual failure and preserve historical evidence.
2. Investigate root cause (local source + read-only PDI queries).
3. Classify severity (`P0`/`P1`/`P2`) and ownership.
4. Propose the smallest secure correction; obtain human authorization for consequential changes.
5. Apply fix, rebuild (`now-sdk build` + `--frozenKeys`), create recovery bundle, commit checkpoint, and redeploy if needed.
6. Rerun failed tests and affected regression suites; update the existing Technical Report.

### Stage 6 — Mandatory Manual UI and Functionality Verification
1. Manual verification of applicable user-facing UI and functional acceptance scenarios is **mandatory** for every member.
2. Provide exact step-by-step instructions (one scenario at a time) per `project-guide/SHARED/AUTOMATED_TESTING_PROTOCOL.md`.
3. Record actual human observations and external screenshot paths in the Technical Report; never fabricate human results.
4. If any defect is discovered, return to Stage 5 and retest affected scenarios.

### Stage 7 — Final Handoff and Integration
1. Confirm all mandatory automated, regression, and manual tests PASS (or have explicitly documented, non-blocking downstream dependencies).
2. Finalize `NN_MEMBER_N_TECHNICAL_REPORT.md` and `NN_MEMBER_N_HANDOFF.md`.
3. Complete the pre-merge handoff checklist and obtain the assigned human member's sign-off.
4. Review Git changes, commit, push the feature branch, and open a Pull Request into `main` following `project-guide/04_GIT_WORKFLOW.md`.
5. Merge into `main` (preserving deployment checkpoint history), pull latest `main`, and verify deployed PDI baseline matches integrated `main` source (redeploy only if deployable source differs; documentation-only commits do not require redundant redeployment).
6. Record final integration status and notify the next member.

---

## 3. Mandatory Completion Gates

| Gate | Required Evidence Before Passing |
|---|---|
| **Implementation Gate** | Assigned requirements built, SDK capabilities verified, `now-sdk build` + `--frozenKeys` PASS, contracts preserved. |
| **Deployment Gate** | Candidate SHA committed, recovery bundle verified, human deployment approval obtained, standard install PASS, rollback context & live metadata verified. |
| **Testing Gate** | Required automated tests PASS, previous-member regressions PASS, mandatory manual UI/functionality tests PASS, no unresolved blocking defects, legitimate downstream dependencies documented. |
| **Pre-Merge Handoff Gate** | Technical Report & Handoff Report finalized, secret/screenshot scan clean, Git diff reviewed, assigned human member signs pre-merge handoff. |
| **Integration Gate** | Feature branch pushed, PR merged into latest `main` preserving checkpoint history, integrated `main` vs. deployed PDI equivalence verified (or integrated deploy + regression executed), final integration status recorded, next member notified. |
