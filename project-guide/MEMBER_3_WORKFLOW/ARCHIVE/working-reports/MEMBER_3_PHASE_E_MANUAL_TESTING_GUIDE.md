# InternMatch AI — Member 3 Phase E: Manual Browser Validation & Screenshot Guide (E-R6 Updated)

- **Date:** `2026-11-29`
- **Target PDI:** `https://dev488399.service-now.com`
- **Application Scope:** `InternMatch AI` (`x_2320703_internma`)
- **Screenshot Storage Directory (External — NEVER commit to Git):**
  `C:\Users\emman\Documents\InternMatch-AI-Evidence\member_3_handoff\screenshots\`
- **Total Manual Tests:** **9** (`W01`–`W09`, all currently **NOT RUN**)
- **Total Mandatory Screenshots:** **9** (`W01_adviser_review.png` through `W09_admin_dashboard.png`)
- **Recommended Supporting Screenshots (for negative/multi-screen proof):** **3** (`W05_negative_guards.png`, `W07_download_denied.png`, `W09_unauthorized_denied.png`)
- **Hygiene & Fixture Protection Rules:**
  - Never capture credentials, session tokens, real student resumes, or unnecessary personal data.
  - **NEVER mutate retained fixtures:** `IMA01048`, `IMA01191`, `IMA01303`, `IMA01311`, `IMA01316`, `IMA01317`, `IMA01318`, `IM-PLC-ELIGIBLE-1`, `IM-PLC-ELIGIBLE-2`, `IM-PLC-INELIGIBLE-1`, `IM-PLC-UNAPPROVED-1`, evidence `fe5cf16d833c13103bd6c7b6feaad34a`, attachment `7e5cf16d833c13103bd6c7b6feaad363` (`IM_S03_Synthetic_Evidence.pdf`).
  - Always end impersonation when finished and confirm `sn_atf.runner.enabled = false`.

---

## 1. Exact Scratch-Fixture Inventory for `W01`–`W06` & `W08` (Zero Active-Pair & Retained-Fixture Collisions)

Because `im_student_a` already has retained applications on `IM-PLC-ELIGIBLE-1` and `IM-PLC-ELIGIBLE-2` (`IMA01311`, `IMA01317`, `IMA01318`) and the duplicate-active-application Business Rule blocks two simultaneous active applications for the same `(student, placement)` pair, each `im_student_a` synthetic application uses its own **independent synthetic placement** (`IM-MANUAL-PLC-A` through `IM-MANUAL-PLC-E`):

- **Student Profiles Prerequisite:** `im_student_a` already has retained profile `4142792583f813103bd6c7b6feaad3a4` (do NOT modify). Before creating `APP-M3`, create 1 temporary scratch `x_2320703_internma_profile` for `im_student_b` (since `im_student_b` has `0` profiles on the clean PDI).
- **Preparation Ordering:** Prepare `APP-M3` (`im_student_b` on `IM-MANUAL-PLC-A`, `capacity=1`) **before** `APP-M1` transitions to `Placement Confirmed` in `W05` so `APP-M3` is ready in `Approved` state with verified `IM-MANUAL-REQ-A` evidence when testing capacity-full rejection. Prepare `APP-M6` **immediately before `W08`** (not during `W01`–`W07`) after refreshing the live W08 stale-application inventory.

| Fixture Label | Table | Count | Configuration / Starting State (via Supported Lifecycle) | Used By |
|---|---|---|---|---|
| `PROF-B-SCRATCH` | `x_2320703_internma_profile` | 1 | User: `im_student_b`, `year_level=3`, valid program/skills/availability | `APP-M3` (`W05` capacity check) |
| `IM-MANUAL-PLC-A` | `x_2320703_internma_placement` | 1 | `status=approved`, `is_active=true`, `min_year_level=1`, `capacity=1`, deadline `2027-12-31` | `APP-M1` (`im_student_a`) & `APP-M3` (`im_student_b`, distinct student) |
| `IM-MANUAL-PLC-B` | `x_2320703_internma_placement` | 1 | `status=approved`, `is_active=true`, `min_year_level=1`, `capacity=5`, deadline `2027-12-31` | `APP-M2` (`im_student_a`, `W04` Reject) |
| `IM-MANUAL-PLC-C` | `x_2320703_internma_placement` | 1 | `status=approved`, `is_active=true`, `min_year_level=1`, `capacity=5`, deadline `2027-12-31` | `APP-M4` (`im_student_a`, `W06` Draft/Submitted/Withdrawn) |
| `IM-MANUAL-PLC-D` | `x_2320703_internma_placement` | 1 | `status=approved`, `is_active=true`, `min_year_level=1`, `capacity=5`, deadline `2027-12-31` | `APP-M5` (`im_student_a`, `W06` Approved withdraw blocked -> `Not Placed`) |
| `IM-MANUAL-PLC-E` | `x_2320703_internma_placement` | 1 | `status=approved`, `is_active=true`, `min_year_level=1`, `capacity=5`, deadline `2027-12-31` | `APP-M6` (`im_student_a`, created immediately before `W08`) |
| `IM-MANUAL-REQ-A` | `x_2320703_internma_req` | 1 | Linked to `IM-MANUAL-PLC-A`, `req_type=document`, `is_mandatory=true` | `W05` mandatory verified evidence (`APP-M1` & `APP-M3`) |
| `APP-M1` | `x_2320703_internma_app` | 1 | `im_student_a` on `IM-MANUAL-PLC-A`; Start `Submitted` -> `W01`..`W06` | `W01`, `W02`, `W03`, `W04` (Approve), `W05` (Confirm), `W06` (Complete) |
| `APP-M2` | `x_2320703_internma_app` | 1 | `im_student_a` on `IM-MANUAL-PLC-B`; `Submitted -> Under Adviser Review` (`im_adviser_1`) | `W04` (Reject) |
| `APP-M3` | `x_2320703_internma_app` | 1 | `im_student_b` on `IM-MANUAL-PLC-A`; `Submitted -> Under Adviser Review -> Approved` + verified `IM-MANUAL-REQ-A` (prepared BEFORE `APP-M1` confirms) | `W05` Negative (f) Full Capacity (`confirmed == capacity`) |
| `APP-M4` | `x_2320703_internma_app` | 1 | `im_student_a` on `IM-MANUAL-PLC-C`; Start `Draft` -> `Submitted` -> `Withdrawn` | `W06` (Draft withdraw blocked; active withdraw permitted) |
| `APP-M5` | `x_2320703_internma_app` | 1 | `im_student_a` on `IM-MANUAL-PLC-D`; `Submitted -> Under Adviser Review -> Approved` (`im_adviser_1`) | `W06` (Approved withdraw blocked; `Mark Not Placed`) |
| `APP-M6` | `x_2320703_internma_app` | 1 | `im_student_a` on `IM-MANUAL-PLC-E`; prepared immediately before `W08` (`Under Adviser Review`, `im_adviser_1`, `sys_updated_on` > 2 days ago) | `W08` (Isolated stale reminder test) |

**Safe Cleanup Sequence (After `W08` — Respecting Global Attachment Guard):**
1. As `im_adviser_1` or `im_admin`, set `verified = false` on all scratch `x_2320703_internma_evidence` records on `APP-M1` and `APP-M3` (required so the Global Attachment Guard allows attachment deletion; NEVER touch retained `fe5cf16d...`).
2. Delete scratch `sys_attachment` records on `APP-M1`/`APP-M3` evidence first (NEVER touch retained `7e5cf16d...`).
3. In scope `x_2320703_internma`, delete in strict dependency order: scratch evidence -> `APP-M1`..`APP-M6` -> `IM-MANUAL-REQ-A` -> `IM-MANUAL-PLC-A`..`E` -> `PROF-B-SCRATCH`.
4. Verify all retained fixtures (`IMA01048`, `IMA01191`, `IMA01303`, `IMA01311`, `IMA01316`, `IMA01317`, `IMA01318`, `fe5cf16d...`, `7e5cf16d...`) are untouched.

---

## 2. Logical Execution Sequence & Screenshot Inventory

| Order | Test ID | Identities | Mandatory Screenshot | Supporting Screenshot (Recommended) |
|---|---|---|---|---|
| 1 | **W09** | `im_admin`, `im_student_a`, `im_adviser_1`, `survey.user` | `W09_admin_dashboard.png` | `W09_unauthorized_denied.png` |
| 2 | **W01** | `im_student_a` -> `im_admin` -> `im_adviser_1` | `W01_adviser_review.png` | — |
| 3 | **W02** | `im_adviser_1` | `W02_request_information.png` | — |
| 4 | **W03** | `im_student_a` -> `im_adviser_1` | `W03_resubmission.png` | — |
| 5 | **W04** | `im_adviser_1` | `W04_approve_and_reject.png` | — |
| 6 | **W05** | `im_adviser_1`, `im_adviser_2`, `im_student_a` | `W05_host_acceptance.png` | `W05_negative_guards.png` |
| 7 | **W06** | `im_student_a` -> `im_adviser_1` | `W06_withdraw_restrictions.png` | — |
| 8 | **W07** | `im_student_a`, `im_adviser_1`, `im_admin`, `im_student_b`, `im_adviser_2`, `survey.user` | `W07_cross-user_authorization.png` | `W07_download_denied.png` |
| 9 | **W08** | `admin` / `im_admin` | `W08_notifications_and_reminders.png` | — |

---

## 3. Detailed Step-by-Step Test Procedures

### Test 1 — W09: Admin Supervision Dashboard, Graphical Reports & Direct Report URL Authorization
- **Original Test ID:** `W09` | **Requirement:** `M3-10` / `M3-AUD-08`
- **Test Users:** `im_admin` (positive), `im_student_a`, `im_adviser_1`, `survey.user` (negative)
- **Exact Verified PDI URLs:**
  - Admin Portal: `https://dev488399.service-now.com/internmatch?id=im_admin`
  - Direct Report 1 (`IM - Applications by Current State`): `https://dev488399.service-now.com/sys_report_template.do?jvar_report_id=4b81b69e83b897103bd6c7b6feaad377`
  - Direct Report 2 (`IM - Active Adviser Review Queue`): `https://dev488399.service-now.com/sys_report_template.do?jvar_report_id=7913be9283f897103bd6c7b6feaad324`
  - Direct Report 3 (`IM - Internship Placement Outcomes`): `https://dev488399.service-now.com/sys_report_template.do?jvar_report_id=3976ba9683f897103bd6c7b6feaad36d`
  - Direct Report 4 (`IM - Confirmed Placements`): `https://dev488399.service-now.com/sys_report_template.do?jvar_report_id=fe27c4ee8334d7103bd6c7b6feaad393`
  - Direct Report 5 (`IM - Profile Extraction Failures`): `https://dev488399.service-now.com/sys_report_template.do?jvar_report_id=c327c4ee8334d7103bd6c7b6feaad3a5`
- **Starting State:** Existing live PDI data (read-only).
- **Steps:**
  1. Impersonate **`im_admin`** (verify NO platform `admin` role is active).
  2. Open `/internmatch?id=im_admin` and confirm KPI cards load and match live application counts.
  3. Open all **5** direct report URLs above; confirm bar/pie charts and list columns render cleanly, counts match table lists, and `active_pair_key` and `extracted_data_json` are absent.
  4. Impersonate **`im_student_a`**, then **`im_adviser_1`**, then **`survey.user`** (no InternMatch role):
     - Navigate to `/internmatch?id=im_admin` -> confirm portal access is **DENIED**.
     - Navigate directly to **ALL 5** direct report URLs above (`4b81b69e...`, `7913be9283f8...`, `3976ba9683f8...`, `fe27c4ee...`, `c327c4ee...`) -> confirm report execution is **DENIED** on every single report (report-layer security restriction).
     - Distinguish **underlying record access**: for `survey.user`, open `/x_2320703_internma_app_list.do` and `/x_2320703_internma_profile_list.do` -> confirm `0` accessible rows / security constraint (underlying table ACL denial); for `im_student_a` and `im_adviser_1`, note they have scoped access only to their own/assigned records while all 5 admin reports remain denied.
- **W09 Verification Matrix (Record Observed Results During Execution):**

| Identity | `/internmatch?id=im_admin` | Report 1 (`4b81b69e`) | Report 2 (`7913be9283f8`) | Report 3 (`3976ba9683f8`) | Report 4 (`fe27c4ee`) | Report 5 (`c327c4ee`) | Underlying Table Access (`_app` / `_profile`) |
|---|---|---|---|---|---|---|---|
| `im_admin` | Expected: **ALLOW** | **ALLOW** | **ALLOW** | **ALLOW** | **ALLOW** | **ALLOW** | All scoped records (admin) |
| `im_student_a` | Expected: **DENY** | **DENY** | **DENY** | **DENY** | **DENY** | **DENY** | Own records only (student ACL) |
| `im_adviser_1` | Expected: **DENY** | **DENY** | **DENY** | **DENY** | **DENY** | **DENY** | Assigned records only (adviser ACL) |
| `survey.user` | Expected: **DENY** | **DENY** | **DENY** | **DENY** | **DENY** | **DENY** | **DENY** (`0` rows / security constraint) |

- **Expected Visible Result:** `im_admin` views dashboard + executes all 5 graphical reports; `im_student_a`, `im_adviser_1`, and `survey.user` are denied `/internmatch?id=im_admin` AND all 5 direct report URLs.
- **Screenshots:** `W09_admin_dashboard.png` (**Mandatory** — capture on `/internmatch?id=im_admin` or rendered report as `im_admin`); `W09_unauthorized_denied.png` (*Supporting* — capture direct report URL / admin portal denial as `im_student_a` or `survey.user`).
- **Cleanup:** None (read-only). | **Dependencies:** None.

---

### Test 2 — W01: Adviser Assignment & Review Queue
- **Original Test ID:** `W01` | **Requirement:** `M3-02`
- **Test Users:** `im_student_a` -> `im_admin` -> `im_adviser_1`
- **Exact Verified PDI URLs:**
  - Placements Portal: `https://dev488399.service-now.com/internmatch?id=im_placements`
  - Native App List: `https://dev488399.service-now.com/x_2320703_internma_app_list.do`
  - Adviser Portal: `https://dev488399.service-now.com/internmatch?id=im_adviser`
  - Outbound Email Log: `https://dev488399.service-now.com/sys_email_list.do?sysparm_query=ORDERBYDESCsys_created_on`
- **Starting State:** Scratch placement `IM-MANUAL-PLC-A` exists.
- **Steps:**
  1. Impersonate **`im_student_a`**, open `/internmatch?id=im_placements`, apply to `IM-MANUAL-PLC-A`, and submit (`APP-M1`, `State = Submitted`).
  2. Impersonate **`im_admin`**, open `APP-M1` in native UI, set **Adviser** = `im_adviser_1`, and click **Assign Adviser & Start Review**.
  3. Impersonate **`im_adviser_1`**, open `/internmatch?id=im_adviser`, and confirm `APP-M1` appears in `Under Adviser Review`.
  4. *(As `admin`)* Inspect `sys_email` and confirm 1 outbound `IM - Adviser Review Assigned` record was logged.
- **Expected Visible Result:** `APP-M1` transitions `Submitted -> Under Adviser Review`, appears in `im_adviser_1`'s queue, and logs 1 assignment email.
- **Screenshot:** `W01_adviser_review.png` (**Mandatory** — capture `im_adviser_1` viewing `/internmatch?id=im_adviser` with `APP-M1` in `Under Adviser Review`).
- **Cleanup:** Retain `APP-M1` for `W02`. | **Dependencies:** Scratch fixture `IM-MANUAL-PLC-A`.

---

### Test 3 — W02: Request Additional Information
- **Original Test ID:** `W02` | **Requirement:** `M3-03`
- **Test User:** `im_adviser_1`
- **Exact Verified PDI URL:** `https://dev488399.service-now.com/x_2320703_internma_app.do?sys_id=<APP-M1_SYS_ID>`
- **Starting State:** `APP-M1` in `Under Adviser Review`, assigned to `im_adviser_1`.
- **Steps:**
  1. Impersonate **`im_adviser_1`** and open `APP-M1`.
  2. Enter `adviser_request_notes` (`"Please upload updated synthetic transcript PDF."`) and click **Request Information**.
  3. Confirm state = `Awaiting Information`, notes saved, and 1 outbound `IM - Application Information Requested` email logged.
- **Expected Visible Result:** `APP-M1` in `Awaiting Information` with notes visible to `im_student_a`.
- **Screenshot:** `W02_request_information.png` (**Mandatory** — capture `APP-M1` form in `Awaiting Information` with saved `adviser_request_notes`).
- **Cleanup:** Retain `APP-M1` for `W03`. | **Dependencies:** `W01`.

---

### Test 4 — W03: Student Resubmission (Runtime Actor Context & Zero Duplicate Email)
- **Original Test ID:** `W03` | **Requirement:** `M3-04` / `M3-AUD-05` / `M3-AUD-11`
- **Test Users:** `im_student_a` -> `admin` (email check)
- **Exact Verified PDI URL:** `https://dev488399.service-now.com/internmatch?id=im_applications`
- **Starting State:** `APP-M1` in `Awaiting Information`.
- **Steps:**
  1. Impersonate **`im_student_a`** and open `/internmatch?id=im_applications`.
  2. Upload a synthetic PDF for `IM-MANUAL-REQ-A` (leaving `verified = false` for now), enter `student_resubmission_notes`, and submit resubmission.
  3. Confirm `APP-M1` returns to `Under Adviser Review` and `resubmitted_at` is populated.
  4. *(As `admin`)* Verify `sys_email` logged **only** `IM - Student Resubmitted Information` and **0** duplicate `IM - Adviser Review Assigned` emails.
- **Expected Visible Result:** State = `Under Adviser Review`, `resubmitted_at` stamped, single resubmission email generated.
- **Screenshot:** `W03_resubmission.png` (**Mandatory** — capture `/internmatch?id=im_applications` showing `APP-M1` returned to `Under Adviser Review` with notes saved).
- **Cleanup:** Retain `APP-M1` for `W04`. | **Dependencies:** `W02`.

---

### Test 5 — W04: Approve & Reject Application
- **Original Test ID:** `W04` | **Requirement:** `M3-03` / `M3-AUD-02`
- **Test User:** `im_adviser_1`
- **Exact Verified PDI URL:** `https://dev488399.service-now.com/x_2320703_internma_app_list.do`
- **Starting State:** `APP-M1` and `APP-M2` both in `Under Adviser Review`, assigned to `im_adviser_1`.
- **Steps:**
  1. Impersonate **`im_adviser_1`**.
  2. Open `APP-M1` and click **Approve Application** -> confirm `State = Approved` (`Placement Outcome` remains `None`, NOT `Placement Confirmed`) and `decision_at` stamped.
  3. Open `APP-M2`, enter `reason` (`"Synthetic rejection test"`), and click **Reject Application** -> confirm `State = Rejected`, `decision_at` stamped, and no duplicate/orphan Reject button appears.
- **Expected Visible Result:** `APP-M1 = Approved`, `APP-M2 = Rejected`, both with `decision_at` and outbound `sys_email` logs.
- **Screenshot:** `W04_approve_and_reject.png` (**Mandatory** — capture list or form showing `APP-M1` Approved and `APP-M2` Rejected with `decision_at`).
- **Cleanup:** Retain `APP-M1` for `W05`. | **Dependencies:** `W03`, `APP-M2`.

---

### Test 6 — W05: Placement Confirmation (All 6 Negative Guards + Positive Confirmation)
- **Original Test ID:** `W05` | **Requirement:** `M3-06`
- **Test Users:** `im_adviser_1`, `im_adviser_2`, `im_student_a`
- **Exact Verified PDI URL:** `https://dev488399.service-now.com/x_2320703_internma_app.do?sys_id=<APP-M1_SYS_ID>`
- **Starting State:** `APP-M1` in `Approved` (with unverified mandatory evidence `IM-MANUAL-REQ-A`), plus `APP-M3` (`im_student_b` on `IM-MANUAL-PLC-A`, `Approved`, verified evidence) for capacity check.
- **Steps:**
  1. **Negative (e) Unauthorized Actors:** Open `APP-M1` as **`im_student_a`** (confirm **Confirm Placement** button is absent/denied) and as **`im_adviser_2`** (confirm record access & button denied).
  2. **Negative (a) Missing `host_accepted`:** As **`im_adviser_1`** on `APP-M1`, leave `host_accepted = false` -> confirm **Confirm Placement** is blocked.
  3. **Negative (b) Missing `host_acceptance_ref`:** Set `host_accepted = true`, leave `host_acceptance_ref` blank -> confirm blocked.
  4. **Negative (c) Missing `institutional_verified`:** Enter `host_acceptance_ref = "HOST-M3-E5-001"`, leave `institutional_verified = false` -> confirm blocked.
  5. **Negative (d) Unverified Mandatory Evidence:** Set `institutional_verified = true` while `IM-MANUAL-REQ-A` evidence has `verified = false` -> click **Confirm Placement** -> confirm server-side abort error message!
  6. **Positive Confirmation:** Verify `IM-MANUAL-REQ-A` evidence (`verified = true`), return to `APP-M1`, click **Confirm Placement** -> confirm `State = Placement Confirmed`, `Placement Outcome = Placement Confirmed`, `confirmed_by`/`confirmed_at`/`outcome_at` populated, and 1 `IM - Placement Confirmed` email logged.
  7. **Negative (f) Full Capacity (`confirmed == capacity`):** Open `APP-M3` (same `capacity=1` placement `IM-MANUAL-PLC-A`), satisfy host/inst/evidence fields, click **Confirm Placement** -> confirm server-side capacity-full abort!
- **Expected Visible Result:** All 6 negative cases blocked; positive confirmation on `APP-M1` succeeds cleanly.
- **Screenshots:** `W05_host_acceptance.png` (**Mandatory** — capture `APP-M1` in `Placement Confirmed` with host/institutional/timestamp fields); `W05_negative_guards.png` (*Supporting* — capture server-side abort banner on unverified evidence or capacity-full attempt).
- **Cleanup:** Retain `APP-M1` for `W06`. | **Dependencies:** `W04`, `APP-M3`.

---

### Test 7 — W06: Withdrawal Restrictions & Terminal Outcomes
- **Original Test ID:** `W06` | **Requirement:** `M3-07` / `M3-AUD-06` / `M3-AUD-07`
- **Test Users:** `im_student_a` -> `im_adviser_1`
- **Exact Verified PDI URLs:** `https://dev488399.service-now.com/internmatch?id=im_applications` & native app form
- **Starting State:** `APP-M4` (`Draft`), `APP-M5` (`Approved`, assigned to `im_adviser_1`), `APP-M1` (`Placement Confirmed`, assigned to `im_adviser_1`).
- **Steps:**
  1. **Negative `Draft` Withdrawal:** As **`im_student_a`**, open `APP-M4` (`Draft`) -> confirm **Withdraw Application** is NOT available (and server blocks `draft -> withdrawn`).
  2. **Positive Active Withdrawal:** Submit `APP-M4` (`Submitted`), enter `withdrawal_reason`, and withdraw -> confirm `State = Withdrawn`.
  3. **Negative `Approved` Withdrawal:** Open `APP-M5` (`Approved`) as **`im_student_a`** -> confirm **Withdraw Application** is NOT available / blocked.
  4. **Positive Outcomes (`im_adviser_1`):**
     - Open `APP-M1` (`Placement Confirmed`) -> click **Mark Placement Completed** -> confirm `Placement Outcome = Completed` and button disappears (non-reversible).
     - Open `APP-M5` (`Approved`) -> click **Mark Not Placed** -> confirm `Placement Outcome = Not Placed` and non-reversible.
- **Expected Visible Result:** Active withdrawal permitted; `Draft`/`Approved` withdrawals blocked; `Completed` and `Not Placed` outcomes recorded and locked.
- **Screenshot:** `W06_withdraw_restrictions.png` (**Mandatory** — capture `Withdrawn` / blocked `Approved` withdrawal and terminal outcome state).
- **Cleanup:** Clean up `APP-M1`..`APP-M5` after `W08` using Section 1 cleanup order. | **Dependencies:** `W05`, `APP-M4`, `APP-M5`.

---

### Test 8 — W07: Cross-User Negative Authorization & Browser Attachment Download Authorization
- **Original Test ID:** `W07` | **Requirement:** `M3-01` / `M3-11` / E3 Browser Download Proof
- **Test Users:** Positive: `im_student_a`, `im_adviser_1`, `im_admin` | Negative: `im_student_b`, `im_adviser_2`, `survey.user`
- **Exact Verified PDI URLs (Read-Only on Retained Fixtures):**
  - Direct Student A App URL (`IMA01318`, assigned to `im_adviser_1`): `https://dev488399.service-now.com/x_2320703_internma_app_list.do?sysparm_query=number=IMA01318` (open record URL)
  - Direct Verified Evidence Attachment Download URL (`IM_S03_Synthetic_Evidence.pdf`, linked to `fe5cf16d...` on `IMA01048`): `https://dev488399.service-now.com/sys_attachment.do?sys_id=7e5cf16d833c13103bd6c7b6feaad363`
- **Starting State:** Retained fixtures (read-only — do NOT mutate).
- **Steps:**
  1. **Positive Download Checks:** Impersonate **`im_student_a`**, **`im_adviser_1`**, and **`im_admin`** in turn; open `https://dev488399.service-now.com/sys_attachment.do?sys_id=7e5cf16d833c13103bd6c7b6feaad363` -> confirm browser downloads `IM_S03_Synthetic_Evidence.pdf` (`HTTP 200`).
  2. **Negative Direct App & Download Checks (`im_student_b`, `im_adviser_2`, `survey.user`):**
     - Impersonate **`im_student_b`**: navigate directly to Student A's `IMA01318` record URL -> confirm **Record not found / Security constraints prevent access**; navigate to `sys_attachment.do?sys_id=7e5cf16d833c13103bd6c7b6feaad363` -> confirm **download DENIED** (no file downloaded!).
     - Impersonate **`im_adviser_2`** (unassigned): repeat direct `IMA01318` URL check AND direct `sys_attachment.do?sys_id=7e5cf16d833c13103bd6c7b6feaad363` download check -> confirm **both DENIED**.
     - Impersonate **`survey.user`** (no role): repeat direct attachment download check -> confirm **DENIED**.
- **Expected Visible Result:** Actual browser download succeeds for authorized identities (`im_student_a`, `im_adviser_1`, `im_admin`) and is blocked for unauthorized identities (`im_student_b`, `im_adviser_2`, `survey.user`); direct app URLs denied for `im_student_b` and `im_adviser_2`.
- **Screenshots:** `W07_cross-user_authorization.png` (**Mandatory** — capture direct `IMA01318` record denial under `im_student_b` or `im_adviser_2`); `W07_download_denied.png` (*Supporting* — capture browser denial on `sys_attachment.do?sys_id=7e5cf16d833c13103bd6c7b6feaad363` under `im_student_b`).
- **Cleanup:** Delete downloaded local copy of synthetic PDF if desired; zero PDI mutations. | **Dependencies:** None.

---

### Test 9 — W08: Notifications & Scheduled Reminders (Post-`E-DEF-01` Fix)
- **Original Test ID:** `W08` | **Requirement:** `M3-08` (`IM - Pending Review & Info SLA Reminder` `3ba0f4da833c57103bd6c7b6feaad352` + corrected `InternMatchPendingService.recordReminderSent()` with `autoSysFields(false)`)
- **Live PDI Stale-App Pre-Check:** Verified **`0`** eligible retained applications in E-R0 (`38595466...`). **Refresh this check immediately before clicking Execute Now** by opening `/x_2320703_internma_app_list.do?sysparm_query=stateINunder_adviser_review,awaiting_information^sys_updated_onRELATIVELT@dayofweek@ago@2` and confirming ONLY your newly created `APP-M6` appears (ensuring `0` retained fixtures are touched).
- **Test User:** `admin` (to click **Execute Now** and inspect `sysevent`/`sys_email`)
- **Exact Verified PDI URLs:**
  - Scheduled Job: `https://dev488399.service-now.com/sysauto_script.do?sys_id=3ba0f4da833c57103bd6c7b6feaad352`
  - Event Log: `https://dev488399.service-now.com/sysevent_list.do?sysparm_query=name=x_2320703_internma.review_reminder^ORDERBYDESCsys_created_on`
  - Email Log: `https://dev488399.service-now.com/sys_email_list.do?sysparm_query=ORDERBYDESCsys_created_on`
- **Starting State:** Create isolated scratch app `APP-M6` (`state=under_adviser_review`, `adviser=im_adviser_1`, `sys_updated_on` backdated `> 2 days` ago, `reminder_count=0`).
- **Steps:**
  1. Record `APP-M6`'s `sys_updated_on` timestamp before running.
  2. Open `IM - Pending Review & Info SLA Reminder` (`3ba0f4da...`) and click **Execute Now**.
  3. Inspect `APP-M6`: confirm `reminder_count = 1`, `last_reminder_at` populated, and **`sys_updated_on` unchanged**!
  4. Inspect `sysevent` (`x_2320703_internma.review_reminder`) and `sys_email` (`IM - Pending Adviser Review Reminder`, recipient `im_adviser_1`) — note external SMTP delivery is disabled on PDI (`glide.email.smtp.active=false`).
  5. Click **Execute Now** immediately a second time and confirm **0** duplicate events/emails queued for `APP-M6` and `reminder_count` remains `1`.
- **Expected Visible Result:** 1 reminder queued for `im_adviser_1`, `reminder_count = 1`, `sys_updated_on` preserved, 0 duplicates on immediate rerun.
- **Screenshot:** `W08_notifications_and_reminders.png` (**Mandatory** — capture `sysevent`/`sys_email` log or `APP-M6` showing `reminder_count = 1` and single queued reminder).
- **Cleanup:** Delete `APP-M6` and all Section 1 scratch fixtures; confirm `sn_atf.runner.enabled = false` and end impersonation. | **Dependencies:** `APP-M6`.
