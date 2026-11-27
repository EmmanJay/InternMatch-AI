# InternMatch AI — Member 3 (Kean) Start Here Guide

Welcome, **Kean**! You are **Member 3 — Workflow & Security** for the **InternMatch AI** capstone project.

This standalone 5-file package gives you everything you need to complete your work **natively inside the shared ServiceNow PDI** with the help of your preferred AI assistant (ChatGPT, Gemini, or Claude) — **without** installing Antigravity, installing the ServiceNow SDK, cloning GitHub, or running Git commands.

---

## 1. What Is Already Complete (Do NOT Rebuild or Break)

- **Member 1 (Emman — Backend, COMPLETE):** 6 scoped tables (`x_2320703_internma_*`), 3 scoped roles, 83 ACLs, fail-closed Before Business Rules, 4 `package_private` Script Includes, and retained synthetic test users/fixtures on `https://dev488399.service-now.com`.
- **Member 2 (Rence + Emman Corrective Verification — Service Portal, COMPLETE & INTEGRATED at `main` `074a48f`, deployed `247728f`):** Live `/internmatch` portal with 7 pages (`im_home`, `im_profile`, `im_placements`, `im_applications`, `im_adviser`, `im_admin`, `im_login`), 9 widgets, custom theme, student profile & server-validated PDF resume upload, approved placement catalog, deterministic eligibility, mock recommendation preview, application submission, duplicate prevention, student Application Evidence creation & PDF/PNG/JPG upload, verified evidence lock, student resubmission notes, withdrawal, adviser read-only queue with evidence attachment links, and admin supervision dashboard.

---

## 2. Your Assigned Responsibilities (Member 3 — Workflow & Security)

Working inside Application Scope **`InternMatch AI` (`x_2320703_internma`)** and dedicated Update Set **`IM_M3_Workflow_Security_v1`**, you will implement and verify:

1. **Phase 1 — Student Portal: Profile Submission (Steps 1–3) & Phase 9 — Admin Supervision (Steps 21–22):** Audit and harden student ownership ACLs and role boundaries without weakening Member 1 controls.
2. **Phase 4 — Application Submission and Adviser Approval (Steps 10, 11, 12a, 12b):** Admin-authorized adviser assignment & `submitted` → `under_adviser_review` routing, `IM – Internship Application Approval` notification flow, and assigned-adviser UI Actions (`Approve Application`, `Reject Application`, `Request Information`) + outbound notifications.
3. **Phase 7 — Student Updates and Inbound Email (Steps 16, 17, 18):** Actor-authorized `IM – Resume Adviser Review` resubmission transition (`awaiting_information` → `under_adviser_review`, requiring runtime actor-context verification) + restricted inbound email feasibility check (`IM – Process Application Reply`).
4. **Phase 5 — Placement Confirmation and Communication (Steps 13–14):** Authorized `Confirm Placement` UI Action (enforcing host acceptance, acceptance reference, institutional verification, mandatory verified evidence, capacity, and the distinction between Adviser Approval and Placement Confirmation) + `IM – Placement Confirmation Notification`.
5. **Phase 8 — Withdrawal and Placement Outcome (Steps 19–20):** Native `Withdraw Application` UI Action + withdrawal notifications + authorized final outcome recording (`Not Placed`, `Completed`).
6. **Phase 6 — Scheduled Follow-ups (Step 15):** `IM – Application Follow-up Reminders` scheduled follow-up job/flow running as **System User** calling `InternMatchPendingService` with duplicate suppression.
7. **Phase 2 — Back-End: Document Extraction (Steps 4–6):** `IM – Extract Student Resume` flow trigger, consent/attachment checks, deduplication, status/error handling, and `InternMatchDocumentProcessor` contract stub for Member 4 (tested with synthetic/mock data — **do not build live external AI calls**).
8. **Phase 9 — Admin Supervision (Steps 21–22):** Operational ServiceNow reports/dashboards, flow-health checks, Update Set export, and deployment evidence.
9. **Mandatory Pre-Release Security Requirement — Strict Verified Attachment Protection:** Block unauthorized attachment mutations on verified Application Evidence for assigned advisers, scoped admins, and relevant ACL-bypassing server scripts (**coordinate with Emman for approval before creating any `global`-scope Business Rule** in separate Update Set `IM_M3_Global_Attachment_Guard_v1`).

---

## 3. Strict Boundaries (What You Must NOT Do)

- **Do NOT** modify Member 1 tables, ACLs, Business Rules, or Script Includes, or Member 2 portal widgets, without coordinating with Emman first (subsequent SDK deployments overwrite untracked edits to SDK-managed records).
- **Do NOT** connect native ServiceNow Source Control to GitHub.
- **Do NOT** implement Member 4's live external AI REST integration or hardcode fake AI results into production.
- **Do NOT** delete retained synthetic test users (`im_student_a`, `im_student_b`, `im_adviser_1`, `im_adviser_2`, `im_admin`), placements (`IM-PLC-*`), retained verified Application Evidence record `fe5cf16d833c13103bd6c7b6feaad34a` (and its linked `sys_attachment` `7e5cf16d833c13103bd6c7b6feaad363`, `IM_S03_Synthetic_Evidence.pdf`), or reset withdrawn historical apps (`IMA01048`, `IMA01191`, `IMA01303`).
- **Do NOT** import your own Update Set back into the same PDI (your changes are already live on the shared PDI; Update Sets are for audit and export to Emman).

---

## 4. Exact Onboarding Steps (Follow in Order)

1. **Extract** `InternMatch_AI_Member_3_Manual_Guide.zip` to a folder on your computer.
2. **Read** `00_START_HERE.md` (this file) yourself — **you do NOT need to upload `00_START_HERE.md` or `01_MASTER_PROMPT.md` to your AI assistant**.
3. **Open a new dedicated conversation** in your preferred AI assistant (ChatGPT, Gemini, or Claude).
4. **Upload ONLY these three reference files** into that conversation:
   - `02_IMPLEMENTATION_GUIDE.md`
   - `03_TECHNICAL_REFERENCE.md`
   - `04_TESTING_AND_HANDOFF.md`
   *(If your AI platform has an attachment-count or file-size limit, upload these three files across separate messages in the same conversation before pasting the master prompt.)*
5. **Open `01_MASTER_PROMPT.md`**, copy its **entire** prompt text, and paste it directly into the AI conversation.
6. **Follow the AI's instructions sequentially** — one task or manageable substep at a time, sending actual PDI observations or screenshots when requested.
7. **Complete implementation, testing, Update Set XML exports, and your two final reports** (`03_MEMBER_3_TECHNICAL_REPORT.md` and `03_MEMBER_3_HANDOFF.md`).
8. **Send your handoff deliverables to Emman:** exported Update Set XML(s), any uncaptured Report/Dashboard XML backups, completed `03_MEMBER_3_TECHNICAL_REPORT.md`, completed `03_MEMBER_3_HANDOFF.md`, and sanitized verification screenshots.

---

## 5. Authority, Escalation & What Happens Next

- **Your Authority:** You have full authority to implement, test, troubleshoot, and fix defects within your assigned Workflow & Security scope without waiting for Emman's approval at every step.
- **When to Escalate to Emman:** Destructive operations, edits to existing Member 1/2 records, any `global`-scope Business Rule/Update Set (such as the verified attachment guard), backend authorization contract changes, or unresolved critical security blockers.
- **After Your Handoff:** Emman reconciles your exported Update Sets into the ServiceNow SDK on branch `feature/workflow`, verifies build/survival/regressions, and merges to GitHub `main`. **Jeremiah (Member 4 — AI Integration) begins ONLY after Emman completes reconciliation and verification.**
