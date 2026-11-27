# InternMatch AI — Start Here (Team Onboarding Guide)

Welcome sa **InternMatch AI** repository! Kini ang pinaka-unang file nga basahon sa tanang team members before magsugod ug trabaho.

---

## 1. Unsa ni nga Project?
Ang **InternMatch AI** kay usa ka ServiceNow scoped application (`x_2320703_internma`, `sys_id: d9a1a8db960f45ce9069ceacb22ba990`) para sa student internship profiling, resume document extraction, AI-assisted placement matching, application workflow, adviser review, ug admin monitoring.

- **One shared PDI:** `https://dev488399.service-now.com` (alias: `internmatch-pdi`)
- **One GitHub repo:** `https://github.com/EmmanJay/InternMatch-AI.git`
- **ServiceNow SDK:** `4.14.3` (codebase naa sa `servicenow-app/`)
- **Authoritative spec:** `project-guide/REFERENCE/InternMatch_AI_Capstone_Documentation(8).docx`

---

## 2. Unsa ang Assignment sa Matag Member?
**Sequential** atong implementation — isa ra ka member ang active mag-code ug mag-deploy sa shared PDI at a time. **AI Integration ang final member implementation stage** before Final System Integration:

**Backend → Portal → Workflow & Security → AI Integration → Final System Integration**

| Member | Role | Assigned Branch | Folder | Preceding Gate |
|---|---|---|---|---|
| **Member 1 (Emman)** | Backend (Tables, Business Rules, Script Includes, ACLs) | `feature/backend` | `project-guide/MEMBER_1_BACKEND/` | `00_GATE_0.md` *(Completed & Integrated)* |
| **Member 2 (Rence)** | Service Portal (Student, Adviser & Admin Pages/Widgets) | `feature/portal` | `project-guide/MEMBER_2_PORTAL/` | `01_MEMBER_1_HANDOFF.md` *(Completed & Integrated — PR #3, #4, #5)* |
| **Member 3 (Kean)** | Workflow & Security (Native PDI + Update Set; Emman SDK Reconciliation) | `feature/workflow` *(Emman)* | `project-guide/MEMBER_3_WORKFLOW/` | `02_MEMBER_2_HANDOFF.md` *(Ready — use standalone ZIP guide)* |
| **Member 4 (Jeremiah)** | AI Integration (Document Extraction, Matching, Eligibility & Final Integration) | `feature/ai` | `project-guide/MEMBER_4_AI/` | `03_MEMBER_3_HANDOFF.md` *(Starts ONLY after Emman reconciles Member 3 to `main`)* |

> **Approved Member 3 Manual Development Exception:** Si **Kean (Member 3)** mogamit sa native ServiceNow PDI interface + dedicated Update Set (`IM_M3_Workflow_Security_v1`) ug sa standalone 5-file ZIP (`InternMatch_AI_Member_3_Manual_Guide.zip`) uban sa iyang preferred AI assistant. Dili siya kinahanglan mag-install ug Antigravity/SDK or mag-GitHub. Pagkahuman ni Kean, si **Emman** ang mo-reconcile sa Update Set paingon sa SDK ug GitHub `main` before magsugod si **Jeremiah (Member 4)**. Ayaw i-connect ang native ServiceNow Source Control sa GitHub.

---

## 2A. Unsa ang Sulod sa Repository Folders? (Importante Basahon!)
- **`project-guide/`** — Naa diri **tanang** project documentation, original capstone references (`REFERENCE/`), member assignments, phase tasks (`PHASE_*_YOUR_TASK.md`), prompts, verification guides, technical/handoff reports, ug Git workflow. Dili na kinahanglan mangayo ug separate copies sa instructions gikan sa Project Manager.
- **`servicenow-app/`** — Mao ni ang **actual ServiceNow SDK application source code** para sa shared PDI (dili ni documentation folder!).
  - Ang pag-edit sa local files diri **dili** automatic nga mousab sa PDI — kinahanglan ug controlled deployment (`now-sdk install`) para ma-apply sa remote PDI.
  - **Precautions:** I-inspect una ang existing code before mag-edit; usba lang ang imong assigned responsibilities; ayaw gub-a ang code sa previous members, existing scope (`x_2320703_internma`), tables, fields, roles, o ACLs; ayaw pag-run ug `now-sdk init` or `--reinstall`; ayaw paghimo ug untracked direct PDI edits; ug pag-coordinate kung naay cross-member changes.
- **`testing/`** — Reusable automated testing scripts. I-inspect ug i-reuse ang relevant previous-member tests, ug ayaw i-overwrite ang historical evidence or i-delete ang retained shared fixtures.

---

## 3. Unsaon Pagsugod (Step-by-Step)
1. **Basaha una ni nga mga files:**
   - `project-guide/00_START_HERE.md` (kini nga file)
   - `project-guide/01_GITHUB_AND_PDI_SETUP.md` (environment ug PDI setup)
   - `project-guide/04_GIT_WORKFLOW.md` (Git branch, commit, PR, ug merge rules)
2. **Clone or pull ang latest `main`:**
   - Kung first time pa, i-clone ang private GitHub repo (`git clone https://github.com/EmmanJay/InternMatch-AI.git`).
   - Kung naa na kay local clone, i-pull ang latest `main` (`git switch main && git pull --ff-only origin main`).
3. **I-setup ang local environment:** Sunda ang `project-guide/01_GITHUB_AND_PDI_SETUP.md` (`npm ci`, `now-sdk` 4.14.3, `now-sdk auth` para sa `internmatch-pdi`).
4. **Ablihi ang repository root sa inyong preferred AI coding IDE** (`Antigravity`, `Cursor`, `Claude Code`, `VS Code`, etc.).
5. **Gamita ang Universal Implementation Prompt:**
   - Ablihi ang `project-guide/02_UNIVERSAL_IMPLEMENTATION_PROMPT.md`.
   - I-copy ang prompt ug **ilisi lang ang `MEMBER_NUMBER`** (example: `MEMBER_NUMBER = 2`).
   - Ang IDE AI na ang mobasa sa `AGENTS.md`, shared workflows, previous-member handoff, ug tanang assigned `PHASE_*_YOUR_TASK.md` files. Dili na kinahanglan i-paste individually ang kada phase!

---

## 4. Automated Testing + Mandatory Manual Testing
- **Automation-first:** Ang IDE AI ang mo-plan ug mo-run sa automated checks (`now-sdk build`, `--frozenKeys`, metadata queries, runtime invariants, impersonated ATF tests, ug previous-member regressions) based sa `project-guide/SHARED/AUTOMATED_TESTING_PROTOCOL.md`.
- **Manual UI & Functionality Testing is MANDATORY:** Kinahanglan gihapon nimo i-test personally sa browser ang actual UI, forms, uploads, role views, ug functionality. Ang IDE AI mohatag ug exact step-by-step instructions (one scenario at a time) para dili na nimo usbon ang repetitive technical checks nga na-automate na.
- **Optional Independent AI Checker (Recommended):**
  - Kung gusto ka magpa-guide step-by-step sa manual testing or magpa-double-check sa results, ablihi ug separate chat sa ChatGPT, Gemini, or Claude.
  - I-copy ang `project-guide/03_OPTIONAL_AI_VERIFICATION_PROMPT.md`, ilisi ang `MEMBER_NUMBER`, ug i-attach ang imong:
    - Latest `project-guide/HANDOFFS/NN_MEMBER_N_TECHNICAL_REPORT.md`
    - `project-guide/HANDOFFS/NN_MEMBER_N_HANDOFF.md` (if available)
    - Sanitized screenshots (ayaw i-upload ang passwords, tokens, or real student files!)
  - Kung naay makita nga bug, makahimo na siya ug corrective prompt nga imong i-paste balik sa imong coding IDE. Optional ni siya — pwede ra gihapon mahuman tanan gamit ang IDE AI lang.

---

## 5. Two-Report Standard & Defect Ownership
- **Duha ra ka reports** ang i-maintain sa matag member sa `project-guide/HANDOFFS/` (`project-guide/SHARED/REPORTING_STANDARD.md`):
  1. `NN_MEMBER_N_TECHNICAL_REPORT.md` — i-create during preflight ug i-update throughout implementation, testing, ug bug fixing.
  2. `NN_MEMBER_N_HANDOFF.md` — concise handoff contract ug sign-off before mo-proceed ang sunod nga member.
- **Kinsa ang mo-fix sa defects?** Ang assigned member mismo (with their IDE AI) ang responsible sa pag-investigate ug pag-fix sa defects sa ilang assigned scope. Ayaw na paabota ang Project Manager para sa routine debugging.

---

## 6. Standardized Git Workflow, AI-Managed Git & Full Member Authority
Sunda ang `project-guide/04_GIT_WORKFLOW.md` para consistent tanan:
- **AI-Managed Git Operations (Allowed):** Kung supported sa imong coding IDE ug imong gi-authorize, pwede ra ang IDE AI ang mo-create sa imong assigned branch, mo-inspect sa changes, mo-stage sa intended files, mo-generate sa commit messages, mo-commit, mo-push, mo-prepare/create sa Pull Request, mo-merge human mapasar tanang gates, ug mo-update sa handoff docs. Dili kinahanglan nga i-type nimo manually ang kada Git command. Kung walay GitHub permissions ang IDE, mohatag ang AI ug exact manual steps.
- **Parehas ang commit format sa tanan:** `type(scope): short description` (ang IDE AI na ang mo-generate based sa actual `git diff`).
- **Usa ra ka feature branch per member** (`feature/portal`, `feature/workflow`, `feature/ai`) — dili kinahanglan mag-create ug branch kada gamay nga task.
- **Deployment checkpoints:** Dapat naay committed source checkpoint before kada PDI deployment (`now-sdk install`, ayaw gamit ug `--reinstall` by default).
- **Ayaw pag-force push or pag-rewrite sa deployment history** (ayaw i-squash ang verified deployment checkpoints).
- **Full Operational Authority:** Naa kay full authority sa imong assigned implementation, automated & manual testing, bug fixes, controlled PDI deployment, commit, push, Pull Request, ug **pag-merge sa `main`** basta pasado ang required tests ug kumpleto ang handoff checklist.
- **Kanus-a mag-coordinate?** Coordinate daan kung maka-affect ang change sa laing member's code, integration contract, destructive PDI action, or new `global`-scope security exception.
- Once merged na sa `main` ug verified na ang integrated baseline, i-update ang handoff status ug i-notify ang sunod nga member!

---

## 7. Team Group-Chat Announcement (Ready to Share)

> Guys, nahuman nako sa Member 1 backend, including automated testing, manual verification, ug bug fixes.
>
> **Updated Member Sequence (AI Integration na ang final stage):**
> - Member 1: Backend (`feature/backend`) — Done
> - Member 2: Portal (`feature/portal`) — Next
> - Member 3: Workflow & Security (`feature/workflow`)
> - Member 4: AI Integration (`feature/ai`) — Final implementation stage before team E2E release
>
> **Para makasugod mo, buhata ni nga steps:**
>
> 1. Clone/pull ang latest `main` sa GitHub.
> 2. Basaha ang `project-guide/00_START_HERE.md` — naa sa `project-guide/` tanang instructions, phases, ug references (dili na kinahanglan mangayo ug separate files). Bantayi ang `servicenow-app/` kay actual ServiceNow app source na siya para sa shared PDI.
> 3. Ablihi ang repo sa inyong preferred AI coding IDE.
> 4. Copy ang prompt sa `project-guide/02_UNIVERSAL_IMPLEMENTATION_PROMPT.md` ug ilisi lang ang member number (example: Member 2).
>
> Ang AI na ang mobasa sa documentation, inyong assigned tasks, previous implementation, ug testing requirements. Dili na kinahanglan i-paste individually ang kada phase nga prompt.
>
> **Testing:**
>
> Automation-first atong approach. Ang AI na ang mo-handle sa implementation, automated testing, regression testing, bug fixes, ug documentation.
>
> Manual testing is MANDATORY para sa actual UI ug functionality. Ang IDE AI mohatag ug instructions kung unsay kinahanglan ninyo i-test manually. Dili na kinahanglan usbon manually ang repetitive technical checks nga na-verify na through automation.
>
> **Independent AI checker (optional but recommended):**
>
> Kung gusto mo magpa-guide step-by-step sa manual testing or magpa-review sa implementation, open a separate conversation sa ChatGPT, Gemini, Claude, or any AI.
>
> Copy ang prompt sa `project-guide/03_OPTIONAL_AI_VERIFICATION_PROMPT.md` then attach inyong latest Technical Report ug Handoff Report (if available).
>
> Pwede mo mag-send ug sanitized screenshots didto para ma-guide mo step-by-step, ma-check ang results, ug makahimo ug corrective prompts para sa inyong coding IDE kung naay problema.
>
> **Reports:**
>
> Duha ra ka reports inyong i-maintain:
> - Technical Report
> - Handoff Report
>
> Ang AI na ang mo-create ug mo-update ani throughout inyong implementation.
>
> **Git workflow (pwede AI-managed):**
>
> Naa pud tay standardized Git workflow sa `project-guide/04_GIT_WORKFLOW.md`. Pwede ra inyong IDE AI ang mo-execute sa Git operations (branch, commit, push, PR, merge) basta inyong gi-authorize ug pasado na ang required gates.
>
> **Authority and handoff:**
>
> Full authority mo sa inyong assigned tasks, including deployment, bug fixes, commit, push, ug merge, basta pasado ang required tests ug completed ang required handoff checks. Dili na kinahanglan maghulat sa akong approval kada step.
>
> Kamo ang responsible sa pag-test ug pag-fix sa inyong assigned implementation. Kung naay changes nga maka-affect sa responsibilities sa other members, coordinate lang daan.
>
> Sequential gihapon ta: **Member 2 (Portal) → Member 3 (Workflow & Security) → Member 4 (AI Integration)**.
>
> Once complete, tested, ug merged na inyong work sa `main`, inform the next member para makasugod na siya.
