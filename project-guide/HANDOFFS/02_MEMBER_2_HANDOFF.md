# MEMBER 2 — HANDOFF CHECKLIST AND INTEGRATION CONTRACT

- **Member:** 2 (PORTAL — Original Implementation by Rence; Corrective Verification & Hardening by Emman)
- **Original PRs Merged to `main`:** PR #3 (`8ad5a5d`), PR #4 (`20a4e8680a4bf689bee76a6f1287bf5935959c3c`, original deployed portal commit `316957c5efc4210839d3cec4cdc6c3993e4f3fba`, rollback `80844d75833493103bd6c7b6feaad3a5`)
- **Corrective Branch & Final PR:** `fix/portal-verification` — **MERGED INTO `main`** via PR #5 (`https://github.com/EmmanJay/InternMatch-AI/pull/5`, history-preserving merge commit `074a48f39f820722200642c3f8b4d2733a101e0b`; 100% source-equivalent to deployed `247728f`; post-merge read-only PDI baseline verified with zero drift)
- **Final Deployed Portal Commit SHA:** `247728f2841ac711e8aca6b1b45e3bf5c1b57be6` (`fix(portal): resolve UI state binding, duplicate error banner, mock order, and dashboard counts`)
- **PDI application scope (actual):** `x_2320703_internma` (`sys_id: d9a1a8db960f45ce9069ceacb22ba990`)
- **PDI installed build/commit:** `247728f2841ac711e8aca6b1b45e3bf5c1b57be6` (SDK `4.14.3`, `npx now-sdk install -a internmatch-pdi`, rollback context `75c4abfd83b4d3103bd6c7b6feaad3d4`)
- **Portal URL:** `https://dev488399.service-now.com/internmatch` (`sp_portal` `sys_id: 11d402e146fa43949975104170103265`)
- **Date/time:** `2026-11-28`
- **PDI-native exceptions:** None (all portal artifacts are 100% SDK-managed in `servicenow-app/src/fluent/portal/`)
- **Full Technical Audit Trail:** [`02_MEMBER_2_TECHNICAL_REPORT.md`](02_MEMBER_2_TECHNICAL_REPORT.md)

---

## 1. Verification Summary (`247728f`)

| Verification Area | Status | Evidence / Execution Reference |
|---|---|---|
| Local Builds (`now-sdk build` & `--frozenKeys`) | **PASS** | `exit 0` both on `247728f` (`.gitattributes` pins `keys.ts` to LF) |
| M2 Portal Metadata & Page Roles (`01_test_portal_metadata_and_security.js`) | **PASS (41/41)** | Exec `c0f4af3183f4d3103bd6c7b6feaad3c2` |
| M2 Impersonated Widget Runtime Security (`02_test_portal_runtime_security.js`) | **PASS (21/21)** | Exec `19f4ef3183f4d3103bd6c7b6feaad37b` (teardown `4005637183f4d3103bd6c7b6feaad325`) |
| M1 Cross-Scope & Invariant Regressions | **PASS** | `4/4` SIs blocked (`ad05a371...`), `11/11` invariants (`be05ab39...`) |
| M1 Impersonated ATF Suite (`[IM-ATF-M1] 01`–`08`) | **PASS (8/8)** | `ee15a771`, `0125ab71`, `1435a3b1`, `ae352bb1`, `6845e3f1`, `8b452ff1`, `7d552f35`, `58656b75`; `sn_atf.runner.enabled` restored to `"false"` |
| Original Manual UI (`P01`–`P08`, Rence on `316957c`) | **PASS** | `P04` AI extraction explicitly marked BLOCKED (Member 4 dependency) |
| Corrective Manual UI (`Scenarios A–E` on `dd37fa2` + `Retests 1–2` on `247728f`, Emman) | **PASS** | Verified single error banner, `85% (Mock)` before `35% (Mock)`, `0 active (5 closed)`, `IMA01303` evidence `LabManual.pdf` upload/download/readable, immediate `Withdrawn` pill update, and `0` unassigned apps on Admin dashboard |

---

## 2. Portal Routes & Integration Contracts for Members 3 & 4

- **Portal Entry:** `/internmatch` (`sp_portal` `internmatch`)
- **Pages (`sp_page.id`):**
  - `im_home` (`im-role-home`, roles: `.student`, `.adviser`, `.admin`) — Workspace Overview & active-application readiness tracker
  - `im_profile` (`im-student-profile`, roles: `.student`, `.admin`) — Profile & server-validated PDF resume upload/remove (`.pdf`, 5 MB, `%PDF-` signature)
  - `im_placements` (`im-placements-browse`, roles: `.student`, `.adviser`, `.admin`) — Approved placements, deterministic eligibility, live `x_2320703_internma_rec` (`reasoning`, `matching_skills`, `score`, `eligible`) or eligible-first mock preview, and duplicate-safe Apply (`state = 'submitted'`)
  - `im_applications` (`im-student-applications`, roles: `.student`, `.admin`) — Applications, outcomes, **Application Evidence creation/update & PDF/PNG/JPG attachment upload/removal** (editable in `draft`/`submitted`/`awaiting_information`; verified evidence locked), resubmission (`student_resubmission_notes` + `resubmitted_at`), and withdrawal (`withdrawal_reason` + `state = 'withdrawn'`)
  - `im_adviser` (`im-adviser-review`, roles: `.adviser`, `.admin`) — Assigned Adviser Review Queue displaying student profile, resubmission notes, evidence verification status, student evidence notes, and attachment links
  - `im_admin` (`im-admin-dashboard`, roles: `.admin`) — Admin Supervision Dashboard (KPIs, state counts, actionable unassigned applications, AI failure diagnostics)
  - `im_login` (`im-login`, `public: true`) — Custom public login page wired to `ServicePortal.loginPage`
- **Security Contract Preserved:** All widgets use server-side `GlideRecordSecure` and `InternMatch*` Script Includes (`allowWebServiceAccess: false` and `package_private` preserved on all 6 tables).

---

## 3. Downstream Responsibilities

- **Member 3 (Workflow & Security — Kean / Emman Reconciliation, `feature/workflow`):**
  - Trigger routing Flow when `x_2320703_internma_app` is created/updated in `state = 'submitted'`.
  - Trigger `IM – Resume Adviser Review` Flow when `state = 'awaiting_information'` and `resubmitted_at` / `student_resubmission_notes` updates, transitioning back to `under_adviser_review`.
  - Implement Adviser Approve, Reject, Request Information, and Confirm Placement UI Actions & Flows, notifications, scheduled reminders (System User calling `InternMatchPendingService`), inbound email feasibility check, admin reports/ACL audit, and Phase 2 extraction trigger contract for Member 4.
  - **Mandatory Pre-Release Security Requirement:** Implement and verify strict verified `sys_attachment` protection for advisers, scoped admins, and relevant ACL-bypassing server scripts (separate coordination/approval required for any `global`-scope artifact).
- **Member 4 (AI Integration — Jeremiah, `feature/ai`):**
  - Connect live PDF resume extraction (`extraction_*` on `profile`) and AI matching (`x_2320703_internma_rec` via `InternMatchEligibilityService.saveValidatedRecommendation`). Portal automatically switches from mock preview to live recommendations (displaying `reasoning`, `matching_skills`, `score`, `eligible`) once stored records exist.

---

## 4. Retained Fixtures Note
- Active retained users: `im_student_a`, `im_student_b`, `im_adviser_1`, `im_adviser_2`, `im_admin`.
- Retained verified evidence: `fe5cf16d833c13103bd6c7b6feaad34a` (`verified: true`, `IM_S03_Synthetic_Evidence.pdf`).
- Historical withdrawn applications (`IMA01048`, `IMA01191`, `IMA01303`): Do **not** reset; use fresh synthetic applications for Member 3 workflow tests.

---

## 5. Mandatory Sign-Off

- [x] Standard & `--frozenKeys` builds PASS (`247728f`)
- [x] Automated portal metadata (`41/41`) & impersonated runtime security (`21/21`) PASS
- [x] Member 1 regressions PASS (`4/4` SI isolation, `11/11` invariants, `8/8` ATF; `sn_atf.runner.enabled = false`)
- [x] Mandatory manual UI verification PASS (`P01`–`P08`, Scenarios `A`–`E`, Retests `1`–`2`)
- [x] Portal widgets use server-side `GlideRecordSecure` / shared Script Includes only (`ws_access=false` preserved)
- [x] Git changes reviewed; no secrets or raw screenshots in repository
- [x] Retained synthetic fixtures preserved on `internmatch-pdi`
- [x] `fix/portal-verification` merged into `main` (PR #5 `074a48f39f820722200642c3f8b4d2733a101e0b`) and synchronized with `origin/main`

**Human gate decision:** **APPROVED FOR MEMBER 3 HANDOFF — COMPLETE & INTEGRATED**
**Approver/date:** Human Operator (Emman) — `2026-11-28`
