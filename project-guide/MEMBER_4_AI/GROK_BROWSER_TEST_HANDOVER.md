# InternMatch AI — Grok Browser Test Handover (Phase 5 AI)

**Audience:** Grok (or any desktop point-and-click automation agent) testing the **live** InternMatch AI application on the shared ServiceNow PDI after Member 4 (AI integration) deploy.

**Human operator must supply:** portal passwords for test users (not stored in Git). SDK `admin` credentials are separate and used only for deployment—not for student portal journeys unless testing admin UI.

---

## 1. Mission

Verify **live Google Gemini** integration (not mock data):

1. **Résumé extraction** after consented PDF upload (flow + profile status / JSON).
2. **AI internship matching** via **Generate Matches** on Placements (scores, reasoning, matching skills, eligibility badges).
3. **Deterministic eligibility** still wins (ineligible placements must not show as eligible).
4. **No regressions** in basic portal access, role separation, and application workflow.

Record **PASS / FAIL / BLOCKED** per scenario with screenshots (redact secrets and real PII).

---

## 2. Environment

| Item | Value |
|------|--------|
| **PDI base URL** | `https://dev488399.service-now.com` |
| **Application scope** | `x_2320703_internma` (InternMatch AI) |
| **Service Portal base** | `https://dev488399.service-now.com/internmatch` |
| **Implementation branch** | `feature/ai` (PR **#12** on GitHub) |
| **AI provider** | Google Gemini API (`gemini-3.6-flash` default; `gemini-2.0-flash` retired) |
| **Credentials on PDI** | Scoped properties `x_2320703_internma.gemini_api_key`, `gemini_model`, `ai_enabled` |

**Deploy note (Jeremiah session):** `now-sdk install -a internmatch-pdi` succeeded; Gemini properties were bootstrapped via `scripts/configure-pdi-ai-from-env.mjs`. Rollback context was logged in install output (save URL if you need to report incidents).

**Out of scope for this handover:** Merging PR #12, running full Member 1–3 automated regression suites, destructive PDI operations (`--reinstall`), deleting retained fixtures.

---

## 3. How to log in

### 3.1 Portal login (preferred for student/adviser/admin **portal** tests)

1. Open **`https://dev488399.service-now.com/internmatch?id=im_login`** (custom InternMatch login).
2. Submit ServiceNow **username** + **password** (standard `login.do` form).
3. After login you should land in the InternMatch portal shell (header shows InternMatch AI).

If redirected to generic instance login, use the same test username/password on the standard ServiceNow login page, then navigate back to `/internmatch`.

### 3.2 Admin / impersonation (if portal passwords unknown)

If the human operator only has **`admin`**:

1. Log in as **`admin`** at `https://dev488399.service-now.com/login.do`.
2. Use **User Administration → Impersonate** (or Navigator: impersonate) as the target test user.
3. Open **`/internmatch`** in the same browser session while impersonating.

**Do not** use `admin` for student-only actions unless verifying admin is correctly **denied** those actions.

### 3.3 Credential source

Ask the human operator for:

- Passwords for **`im_student_a`**, **`im_student_b`**, **`im_adviser_1`**, **`im_adviser_2`**, **`im_admin`** (team Discord pin / password sheet).
- Never log or screenshot passwords, API keys, or full résumé contents.

Synthetic users are defined in `testing/member_1/01a_provision_users_global.js` (no default password in repo).

---

## 4. Test identities and roles

| Username | Role | Use for |
|----------|------|---------|
| `im_student_a` | Student | **Primary** AI extraction + Generate Matches + apply |
| `im_student_b` | Student | Isolation / negative tests (optional) |
| `im_adviser_1` | Adviser | Adviser queue (regression smoke) |
| `im_adviser_2` | Adviser | Unassigned adviser denial (optional) |
| `im_admin` | Inst. admin | Admin dashboard AI diagnostics, placement inspection |

**Retained fixtures (do not delete):** profiles, placements titled `IM-PLC-*`, applications like `IMA01048`, verified evidence `fe5cf16d833c13103bd6c7b6feaad34a`.

---

## 5. Portal map (URLs)

| Page ID | URL | Purpose |
|---------|-----|---------|
| Login | `/internmatch?id=im_login` | Authenticate |
| Home | `/internmatch?id=im_home` | Student workspace summary; AI engine card should say **Live** |
| Profile | `/internmatch?id=im_profile` | Profile, consent, PDF résumé upload, **extraction status** + JSON preview |
| Placements | `/internmatch?id=im_placements` | **Generate Matches**, recommendation list, browse/apply |
| Applications | `/internmatch?id=im_applications` | Student applications (regression) |
| Adviser | `/internmatch?id=im_adviser` | Adviser review (regression) |
| Admin | `/internmatch?id=im_admin` | Overview → Operational & AI Diagnostics counts |

Students should **not** see admin/adviser-only nav items. Admins should not use student apply flows as primary AI test path.

---

## 6. What changed in Phase 5 (expectations)

| Feature | Expected UI / behavior |
|---------|-------------------------|
| Mock recommendations | **Removed** — no “MOCK PREVIEW (Member 4 AI Pending)”, no `85% (Mock)` cards |
| Placements | Green **AI Recommendations** pill + **Generate Matches** button (students) |
| Empty recommendations | OK until user clicks **Generate Matches** |
| Profile | After extraction **completed**, block showing **Latest AI extraction** JSON (read-only review) |
| Eligibility | Badges **Eligible** / **Ineligible** on each recommendation; server rules override AI |
| Apply | Résumé on profile still required to apply; extraction failure must **not** block apply if otherwise eligible |

**Fail if:** UI still shows mock labels, recommendations claim AI but never call Gemini (no new rows after Generate Matches with valid API), or ineligible placement shown as eligible.

---

## 7. Test scenarios (execute in order)

Use a **sanitized fake résumé PDF** (create a minimal PDF locally or use a team sample). Do not use real student documents.

### A01 — Extraction happy path (P0)

**Actor:** `im_student_a`  
**Page:** `im_profile`

1. Confirm profile is saved (program, year level, skills, interests, availability).
2. Enable **consent** for automated extraction; save if needed.
3. Upload a **valid PDF** résumé (≤ 5 MB, real `%PDF-` header).
4. Wait 30–120s (Flow **IM – Extract Student Resume** runs asynchronously).
5. Refresh profile.

**Pass if:**

- `extraction_status` displays **Completed** (or moves through Processing → Completed).
- **Latest AI extraction** shows JSON with fields like `skills`, `experience_summary` (content grounded in PDF, not empty placeholder).
- No obvious fabricated employers/degrees unrelated to the PDF.

**Screenshot:** `A01_extraction_happy_path.png`

---

### A02 — Extraction failure (P1)

**Actor:** `im_student_a`  
**Page:** `im_profile`

1. Attempt upload of **non-PDF** (e.g. `.txt` renamed) or invalid PDF (wrong header).
2. Or upload PDF **without consent** and confirm flow does not succeed silently.

**Pass if:**

- Clear error or rejected upload; **Failed** status with message if extraction attempted.
- No fake “Completed” with invented skills.

**Screenshot:** `A02_extraction_failure.png`

---

### A03 — Approved placement dataset (P2, optional admin)

**Actor:** `im_admin`  
**Page:** `im_admin` → **Internship Listings** tab (or list view)

1. Confirm retained placements exist, e.g. **`IM-PLC-ELIGIBLE-1`**, **`IM-PLC-INELIGIBLE-1`** (approved + active).
2. **`IM-PLC-INELIGIBLE-1`** requires **Year 5** (Student A is year 3–4) — must show **Ineligible** on browse/matching.

**Pass if:** Approved active placements visible; ineligible fixture exists for Student A.

**Screenshot:** `A03_approved_placement_dataset.png`

---

### A04 — Matching result (P0)

**Actor:** `im_student_a`  
**Page:** `im_placements`

1. Click **Generate Matches**; wait until button finishes (no longer “Generating…”).
2. Review **Recommended for you** list.

**Pass if:**

- At least one recommendation appears with **numeric % score** (not “Mock”).
- Each row has **reasoning** and/or **matching skills** text.
- **Eligible** placements show green eligible badge; ineligible show ineligible + gap text.
- Success banner like “Generated N AI recommendation(s)” (optional).

**Fail if:** Only empty list after success banner, or mock formatting returns.

**Screenshot:** `A04_matching_result.png`

---

### A05 — Mandatory eligibility enforcement (P0)

**Actor:** `im_student_a`  
**Page:** `im_placements`

1. Find a recommendation tied to **`IM-PLC-INELIGIBLE-1`** (or known ineligible placement).
2. Compare AI score/reasoning with **Ineligible** badge.

**Pass if:** Record is **Ineligible** and `missing_requirements` / gap explains why; AI did not mark it eligible.

**Screenshot:** `A05_mandatory_requirement_check.png`

---

### A06 — AI service failure (P2, coordinate with human)

**Safe approach (admin):** Set property `x_2320703_internma.ai_force_fail` = `true`, then as Student A run **Generate Matches**, then set property back to `false`.

**Pass if:**

- User-visible error (not silent success).
- No fabricated recommendations presented as real.

**Screenshot:** `A06_ai_service_failure.png`

---

### A07 — Privacy and audit (P1)

**Actor:** admin or student (read-only checks)

1. On profile, confirm extraction JSON does not echo API keys.
2. On placements, reasoning should reference student/placement attributes, not raw secrets.
3. Optional: Admin **Overview** → AI Diagnostics shows extraction/matching **failure counts** (numbers only).

**Pass if:** No API keys in UI; minimal necessary data shown.

**Screenshot:** `A07_privacy_and_audit.png`

---

## 8. Regression smoke (quick)

| ID | Actor | Action | Pass |
|----|-------|--------|------|
| R01 | `im_student_b` | Open `im_adviser`, `im_admin` | Denied / empty unauthorized |
| R02 | `im_student_a` | `im_applications` loads list | Page renders |
| R03 | `im_student_a` | Apply on eligible placement (if no active dup) | Submits or shows deterministic block message |
| R04 | `im_adviser_1` | `im_adviser` loads queue | Authorized |
| R05 | `im_admin` | `im_admin` loads | Overview KPIs visible |

---

## 9. Pass / fail rules for the run

- **PASS (Phase 5 gate):** A01, A04, A05 pass; A02 and A07 pass or are documented as acceptable; no mock AI UI; no eligible/ineligible inversion on mandatory rules.
- **BLOCKED:** Cannot log in, Gemini key missing (mass extraction/match failures), or PDI down.
- **FAIL:** Mock UI returns, Generate Matches never persists recommendations with valid AI config, or ineligible placement marked eligible.

---

## 10. Reporting template (return to human team)

```markdown
## InternMatch AI — Grok Test Report (date)

**PDI:** dev488399  
**Branch tested:** feature/ai / deploy on PDI  
**Tester:** Grok  

| Scenario | Result | Notes |
|----------|--------|-------|
| A01 | PASS/FAIL/BLOCKED | |
| A02 | | |
| A03 | | |
| A04 | | |
| A05 | | |
| A06 | | |
| A07 | | |
| R01–R05 | | |

**Blockers:**  
**Screenshots path:**  
**Recommendation:** Merge PR #12? Y/N
```

---

## 11. Known limitations (do not file as product bugs without context)

- Matching evaluates up to **4** approved placements per **Generate Matches** click (intentionally bounded for reliability and response time).
- Recommendation table is **append-only**; repeated runs may add rows (UI shows top 10 by score).
- Automated script `testing/member_4/01_test_ai_integration_scoped.js` may still need fixture tuning in shared PDI; portal A01/A04/A05 remains the authoritative browser validation.
- Extraction reads attachment content via scoped-safe Base64 APIs and does **not** auto-overwrite institution-managed **program** / **year_level** when officially enrolled.

---

## 12. References in repo

- `project-guide/MEMBER_4_AI/02_PDI_VERIFICATION_GUIDE.md` — canonical A01–A07 definitions  
- `project-guide/HANDOFFS/06_MEMBER_4_HANDOFF.md` — deploy checklist  
- `project-guide/HANDOFFS/06_MEMBER_4_TECHNICAL_REPORT.md` — technical detail  
- `testing/README.md` — automated suites (CLI, not Grok)  
- `README.md` — project overview  

---

## 13. Safety constraints for automation

- Do **not** run `now-sdk install --reinstall`.
- Do **not** delete users `im_*`, placements `IM-PLC-*`, or retained applications/evidence.
- Do **not** commit screenshots with passwords or API keys.
- Do **not** post Gemini API keys in chat or tickets.

---

**End of handover.** Start at **Section 3** (login), then **A01 → A04 → A05**, then regression smoke **R01–R05**.