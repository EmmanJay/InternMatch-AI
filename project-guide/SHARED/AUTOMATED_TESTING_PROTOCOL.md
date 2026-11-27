# InternMatch AI — Automated & Manual Testing Protocol

InternMatch AI follows an **automation-first, mandatory-manual-UI** verification standard proven during Member 1 Backend verification.

---

## 1. Automation-First Testing Requirements

Wherever applicable and supported by SDK `4.14.3` and the PDI, automate:
1. **Static & Build Verification:** Source diff review, generated XML metadata inspection, `npx now-sdk build`, and `npx now-sdk build --frozenKeys`.
2. **Read-Only PDI Metadata Audits:** `npx now-sdk query` checks on tables, columns, choices, ACLs, Business Rules, Script Includes, widgets, pages, flows, and cross-scope privileges.
3. **Synthetic Fixture Provisioning:** Idempotent, `[IM-TEST-FIXTURE]`-tagged synthetic users and records only (never real student PII).
4. **Runtime Invariants & Impersonated ATF Tests:** Server-side invariants, genuine impersonated role tests (`im_student_a`, `im_student_b`, `im_adviser_1`, `im_adviser_2`, `im_admin`), positive and negative authorization paths, cross-role isolation, and privileged-field protection.
5. **Actual Persistence & Binary Integrity Checks:** Verify database state, record counts, `sys_attachment` metadata, and binary integrity (`GlideSysAttachment.getContent()`) **before and after** prohibited operations.
6. **Previous-Member Regressions:** Rerun preceding members' critical automated suites before handoff.
7. **Supported Browser Automation:** Check actual PDI capabilities (`sys_atf_agent`, `sn_atf.headless.enabled`) before assuming browser ATF is available; if unavailable, explicitly document the limitation and retain manual UI testing.
8. **Configuration Restoration:** Always restore temporary test settings (e.g., `sn_atf.runner.enabled = false`) and verify restoration via read-only query.

---

## 2. Reusable Testing Utilities & Fixture Isolation

- Member 1 utilities live in `testing/member_1/`.
- Succeeding members create their utilities in `testing/member_2/`, `testing/member_3/`, and `testing/member_4/` when their work begins. *(For Member 3's approved manual PDI workflow, Kean executes native ServiceNow tests and mandatory manual UI scenarios without requiring SDK CLI; Emman executes SDK-based Member 1/2/3 regression & ATF verification during post-Member-3 reconciliation.)*
- Every utility must document: test identifiers, prerequisites, required identities, execution commands, expected outcomes, cleanup scope, and external log paths.
- **Fixture isolation rule:** Use isolated disposable scratch fixtures (or ATF automatic rollback) for transactional/destructive tests. **Never** run cleanup scripts that delete retained shared fixtures (`im_*` test users, `[IM-TEST-FIXTURE]` placements/requirements, or preserved verification records) needed by downstream members.

---

## 3. Evidence Truthfulness & Status Definitions

Always distinguish the exact execution identity and layer in reports:
- Metadata query vs. Runtime execution
- Platform `admin` vs. Scoped `x_2320703_internma.admin` vs. `student` vs. Assigned `adviser` vs. Unassigned `adviser`
- Automated server-side test vs. Automated browser test vs. Human browser verification

**Critical truthfulness rules:**
- Never claim ordinary `GlideRecord` enforces ACLs; use `GlideRecordSecure` and explicit server-side authorization checks.
- **DEFECT-05 Lesson:** Never mark a security check PASS merely because a script returned `0` or an error banner appeared — verify the actual persisted database record, attachment metadata, and binary data remained intact.
- Use explicit statuses only: **`PASS`**, **`FAIL`**, **`BLOCKED`**, **`NOT RUN`**, **`NOT APPLICABLE`**.
- Never count `BLOCKED`, `NOT RUN`, or mock-only verification as a genuine functional `PASS`.

---

## 4. Mandatory Manual UI and Functionality Testing Policy

Automation-first does **not** mean automation-only. Every member must personally verify applicable user-facing UI and functional acceptance scenarios in a live browser on the PDI.

- **Focus on user experience:** Test actual rendering, navigation, forms, file uploads, role experiences, responsive layout, error/empty states, and critical end-to-end interactions.
- **Avoid redundant manual toil:** Do **not** repeat low-level metadata or technical checks manually when reliable automated verification already proved them.
- **Group related checks** into concise, meaningful scenarios (typically 4–6 scenarios where practical) without dropping required coverage.
- **Never fabricate** human observations, screenshots, or PASS results.

### Required Format for Every Manual Scenario
When guiding the human member (one scenario at a time), provide:
1. **Test ID**
2. **Purpose**
3. **Required user identity** (exact impersonation account)
4. **Exact URL or navigation path**
5. **Prerequisite data**
6. **Values to enter** (sanitized synthetic data only)
7. **Actions to perform**
8. **Expected behavior**
9. **Required evidence** (screenshot filename & external directory outside Git)
10. **PASS / FAIL / BLOCKED criteria**

Members may complete manual testing guided directly by their IDE AI, or optionally use `project-guide/03_OPTIONAL_AI_VERIFICATION_PROMPT.md` in a separate AI conversation.
