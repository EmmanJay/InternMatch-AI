# GitHub + Snow SDK + PDI setup (all IDEs)

## Shared project identity — already initialized and deployed by Member 1
- Repository: https://github.com/EmmanJay/InternMatch-AI.git
- PDI: https://dev488399.service-now.com
- App: InternMatch AI; scope: `x_2320703_internma`; scope ID: `d9a1a8db960f45ce9069ceacb22ba990`; baseline version 0.0.1.
- SDK CLI: 4.14.3; local alias: `internmatch-pdi` (each computer authenticates independently).
- SDK root: `servicenow-app/`; package: `internmatch-ai`. Base template. Do not run init again, create another app, or change scope ID.
- Member 1 observed successful npm install, SDK build and PDI application record. Git baseline and other gates remain pending. Node 26.13.1/npm 11.20.0 worked for the empty build; not a guarantee for later features. Prefer a supported Node LTS compatible with SDK/package engines; record actual versions. 21 npm audit findings (9 high) and two blocked install scripts were reported; review before release, do not force audit fixes or blindly approve scripts.

## Workspace layout
Open the repository root in Antigravity, VS Code, Cursor, Windsurf or any IDE. Terminal commands below work in Windows CMD unless noted. Other shells can use equivalent commands. The agent must have access to the workspace files; if it cannot read DOCX/PDF, extract their text locally or ask the operator for the source, not invent requirements.

```
InternMatch-AI/
  .git/
  servicenow-app/        # existing SDK project, package.json, now.config.json
  project-guide/        # extract this ZIP's single enclosing folder here (rename it)
    00_START_HERE.md
    01_GITHUB_AND_PDI_SETUP.md
    MEMBER_1_BACKEND/ ... MEMBER_4_WORKFLOW/
    SHARED/
    REFERENCE/
    FINAL_INTEGRATION_TESTS/
    HANDOFFS/
```
All guide-relative paths in prompts are relative to `project-guide/`. Never put guide files in SDK source or dist. No nested Git repository. Do not commit the ZIP itself.

## Member 1 only — resume from current state
1. Extract the ZIP outside the repository, rename its enclosing folder to `project-guide`, then move that folder into the repository root beside `servicenow-app`. Do not overwrite SDK files.
2. Ensure the GitHub repository is private and invite each member's own GitHub account as collaborator; each accepts. Authenticate Git using your own account (credential manager/browser), not shared PDI credentials. Check `git remote -v`, `git status`, `git branch --show-current`, `git config user.name`, `git config user.email` at repo root. Configure missing identity locally using your own name and GitHub verified/noreply email. Do not publish personal data from reference docs without team approval.
3. Review SDK `.gitignore` and add root exclusions for `node_modules/`, `dist/`, `.env`, `.env.*` (allow `.env.example` only if sanitized), local credentials, logs and raw evidence. Preserve existing SDK ignore rules. Commit package-lock.json. Inspect `git status --short` and staged files for secrets and personal data before committing. Keep raw screenshots privately; commit only sanitized evidence summaries. If references contain private data, sanitize or distribute privately and document access before committing.
4. For the empty remote, ensure branch is main (`git branch -M main`), then stage reviewed files (`git add .` only after ignore and privacy review), `git diff --cached --stat`, `git diff --cached`, `git commit -m "Initialize InternMatch AI SDK and team guide"`, `git push -u origin main`. If remote is no longer empty, stop and reconcile rather than force push. Record baseline SHA (`git rev-parse HEAD`).
5. Complete Gate 0 below with the agent in read-only planning mode, then create `feature/backend` using `git switch -c feature/backend` from updated main. Do not start implementation until Gate 0 is approved. Open Member 1 prompt.

## Members 2–4 — first-time local setup (may prepare tools early; no writes until handoff)
1. Install Git, a compatible Node.js/npm, and your preferred IDE/agent. Verify `git --version`, `node -v`, `npm -v`. Install SDK: `npm install -g @servicenow/sdk@4.14.3`; verify `now-sdk --version`. If CLI or native dependency fails, investigate supported Node versions; do not blindly enable scripts.
2. Accept private repo invitation, authenticate your own GitHub account. In a parent folder, run `git clone https://github.com/EmmanJay/InternMatch-AI.git`, then `cd InternMatch-AI`. If already cloned, do not clone again. Open this root in your IDE. Set your own Git commit identity if missing.
3. From root: `git switch main`, `git pull --ff-only origin main`. Confirm preceding member's signed handoff in `project-guide/HANDOFFS/` and installed SHA with lead. If missing, stop before creating a feature branch.
4. `cd servicenow-app`, `npm ci`, `type now.config.json` (PowerShell/bash equivalent: `cat now.config.json`), `now-sdk build`. Verify exact scope and ID above. Do not initialize or deploy just to test setup.
5. Authenticate locally: `now-sdk auth --add https://dev488399.service-now.com --type basic --alias internmatch-pdi`; enter authorized PDI credentials interactively, then `now-sdk auth --use internmatch-pdi`, `now-sdk auth --list`. Never share password/token in Git, chat or screenshots. Shared admin is development-only; use separate test identities for ACLs. Only active member may write to PDI. Follow institution/account sharing rules; if shared login is not permitted, lead provisions authorized individual access instead.
6. Open PDI and verify existing app using https://dev488399.service-now.com/sys_app.do?sys_id=d9a1a8db960f45ce9069ceacb22ba990 . Select InternMatch AI scope. Do not create another app or Update Set by default.
7. `cd ..`; create only your assigned branch from fresh main: Member 2 `git switch -c feature/portal`; Member 3 `git switch -c feature/ai`; Member 4 `git switch -c feature/workflow`. Open your member's `01_AI_IMPLEMENTATION_PROMPT.md` in any coding agent. Provide the guide root and SDK root explicitly.

## Gate 0 — lead and agent, before implementation
- Record baseline SHA, scope, SDK/Node/npm versions and verified PDI state in `HANDOFFS/00_GATE_0.md`.
- Inventory six tables, Business Rules/Script Includes, portal widgets/pages, REST, flows, ACLs, scheduled jobs and notifications. Classify each SDK-supported/PDI-native/unverified using installed SDK docs/types/help or controlled proof. Do not assume all artifacts are supported. Document native fallback/export and unresolved blockers. This is planning, not implementation.
- Prepare test identity plan (student A/B, assigned/unassigned adviser, admin), sanitized fixtures and private evidence location. Create approved test identities only with lead authorization; roles that depend on Member 1 schema may be assigned during that phase before testing.
- Record known-good source snapshot and native backups, deployment and recovery procedure. Reinstall is not rollback; previous source install may not remove new metadata or restore data. Stop on failure, inventory drift, plan targeted recovery with lead approval.
- Lead approves Gate 0; commit its record to main before branching (if branch already exists, reconcile with main first).

## Every member — controlled deployment and handoff
1. Agent reads current files and phase tasks, proposes changes, implements only owned features, builds from `servicenow-app` with `now-sdk build`. Verify changed files and audit dependencies. Commit reviewed candidate on assigned branch, record SHA, push branch (`git push -u origin <branch>` with actual branch name).
2. Lead authorizes one active deployment operator. From SDK root, use `now-sdk install --auth internmatch-pdi --open-browser` on reviewed candidate. Never use `--reinstall` by default. Record output and PDI record; do not assume install captured in Update Sets.
3. For unsupported artifacts only, lead approves scoped native changes, capture in named exception Update Set or supported export where possible, verify Customer Updates, record uncaptured dependencies and recovery steps. Never duplicate SDK-owned artifacts in native changes.
4. Human executes member guide and previous regression tests. Record PASS/FAIL/BLOCKED, actual results, sanitized record IDs and evidence. Only explicitly deferred future-member dependencies may be accepted by lead; critical security/data integrity failures block merge. Re-test deferred dependencies when implemented.
5. Fill handoff, commit it, push branch and open GitHub PR to main. Lead reviews and merges only after candidate gate passes. Pull main, verify merged application source matches tested candidate; if source differs, rebuild/retest. Lead authorizes integrated main install and regression verification; record actual main SHA and PDI state in handoff on main before next member starts. Documentation-only commits do not change deployed app content; record both source SHA and evidence commit if different.
6. No parallel PDI changes or deployments. Next member pulls updated main and repeats. Keep credentials local. Final release requires all integration tests and explicit disposition of remaining limitations.
