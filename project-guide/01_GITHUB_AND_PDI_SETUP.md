# InternMatch AI — GitHub, ServiceNow SDK & PDI Setup

Standard local environment setup for all team members (Windows, macOS, or Linux; any AI coding IDE).

---

## 1. Shared Project Identity (Do Not Re-Initialize)
- **GitHub Repository (Private):** `https://github.com/EmmanJay/InternMatch-AI.git`
- **Shared PDI:** `https://dev488399.service-now.com`
- **Application Name:** `InternMatch AI`
- **Application Scope:** `x_2320703_internma` (`sys_id: d9a1a8db960f45ce9069ceacb22ba990`)
- **ServiceNow SDK CLI:** `@servicenow/sdk@4.14.3`
- **Local PDI Auth Alias:** `internmatch-pdi` (each developer authenticates locally on their own machine)
- **SDK Project Root:** `servicenow-app/` (do **not** run `now-sdk init`, create another app, or alter the scope ID)

---

## 2. Standard First-Time Local Setup (Members 2–4)
You may complete steps 1–6 early to verify your local environment, but **do not** create your implementation branch or write to the PDI until the preceding member's handoff is signed and merged into `main`.

1. **GitHub Access:** Accept the private repository invitation and authenticate Git with your own GitHub account (configure `git config user.name` and `git config user.email` if not set).
2. **Clone or Pull Latest `main`:**
   ```bash
   git clone https://github.com/EmmanJay/InternMatch-AI.git
   cd InternMatch-AI
   ```
   *(If already cloned, update `main` safely per `project-guide/04_GIT_WORKFLOW.md` — never download a separate ZIP.)*
3. **Install Tools & Dependencies:**
   - Install Git and a compatible Node.js LTS + npm (verify `git --version`, `node -v`, `npm -v`).
   - Install the approved SDK version: `npm install -g @servicenow/sdk@4.14.3` (verify `now-sdk --version` returns `4.14.3`).
   - Install project dependencies using the existing lockfile:
     ```bash
     cd servicenow-app
     npm ci
     npx now-sdk build
     ```
     *(Do not force `npm audit fix --force` or blindly alter `package-lock.json`.)*
4. **Authenticate to the Shared PDI:**
   ```bash
   npx now-sdk auth --add https://dev488399.service-now.com --type basic --alias internmatch-pdi
   npx now-sdk auth --use internmatch-pdi
   npx now-sdk auth --list
   ```
   - Never commit passwords, API keys, or tokens to Git, chat, or screenshots.
   - Use the shared developer login for SDK/PDI administration only; **always** impersonate the retained synthetic test identities (`im_student_a`, `im_student_b`, `im_adviser_1`, `im_adviser_2`, `im_admin`) for role/ACL verification.
5. **Verify Existing Baseline:**
   - Confirm `servicenow-app/now.config.json` matches scope `x_2320703_internma` and `d9a1a8db960f45ce9069ceacb22ba990`.
   - Confirm the preceding member's signed handoff exists in `project-guide/HANDOFFS/`.
6. **Open the Repository Root in Your Preferred AI Coding IDE:**
   - Open `InternMatch-AI/` (repository root, not just `servicenow-app/`).
   - Store private raw evidence (logs, screenshots, `.bundle` recovery backups) **outside** the repository (e.g., `<USER_DOCUMENTS>/InternMatch-AI-Evidence/member_N_<role>/`).
7. **Create Your Assigned Feature Branch (When It Is Your Turn):**
   - Follow `project-guide/04_GIT_WORKFLOW.md` (`feature/portal`, `feature/workflow`, or `feature/ai`) from fresh, fast-forwarded `main`. (Your coding IDE AI may also execute these Git commands for you when authorized.)
8. **Start Implementation:**
   - Paste `project-guide/02_UNIVERSAL_IMPLEMENTATION_PROMPT.md` with your `MEMBER_NUMBER` and follow `project-guide/SHARED/IMPLEMENTATION_WORKFLOW.md`.

---

## 3. Deployment, Recovery & Native Exceptions
- **Controlled SDK Installation:** Deploy only reviewed candidate commits via `npx now-sdk install -a internmatch-pdi`. Never use `--reinstall` as a routine install or rollback mechanism.
- **Pre-Deployment Recovery Backup:** Create and verify a local `git bundle` outside the repository before every controlled PDI deployment, and record the ServiceNow `sys_rollback_context` returned by `now-sdk install`.
- **No Four Separate Update Sets (SDK-First for Members 1, 2, and 4):** Routine SDK-managed artifacts are version-controlled in Git and deployed via `now-sdk install`. Only artifacts genuinely unsupported by SDK `4.14.3` (or approved `global`-scope security exceptions) are tracked as documented PDI-native exceptions with exported Update Set XMLs outside `servicenow-app/`.
- **Approved Member 3 Manual Development Exception:** Member 3 (Kean) implements Workflow & Security natively in the shared PDI using dedicated Update Set `IM_M3_Workflow_Security_v1` (plus separate approved `IM_M3_Global_Attachment_Guard_v1` if a `global`-scope attachment guard is used) without requiring local SDK or Git setup. Emman reconciles Kean's exported Update Sets into `feature/workflow` and `main` before Member 4 starts.
- **Native ServiceNow Source Control Disconnected:** Keep PDI-to-GitHub ServiceNow Source Control disconnected at all times; GitHub `main` is the authoritative integration baseline.
- **Git & Merge Procedures:** Follow `project-guide/04_GIT_WORKFLOW.md` for all branch, commit, Pull Request, and merge steps.
