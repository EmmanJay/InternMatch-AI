# InternMatch AI — Standardized Git Collaboration Workflow

This document is the authoritative Git collaboration guide for all members and AI coding agents working on **InternMatch AI**.

---

## 1. Branch Naming & Sequential Model
One active implementation branch per assigned member, executed sequentially (**Backend → Portal → Workflow & Security → AI Integration**):

| Member | Role | Assigned Branch |
|---|---|---|
| Member 1 (Emman) | Backend | `feature/backend` |
| Member 2 (Rence) | Portal | `feature/portal` |
| Member 3 (Kean / Emman Reconciliation) | Workflow & Security | `feature/workflow` *(created and integrated by Emman during post-Member-3 SDK reconciliation)* |
| Member 4 (Jeremiah) | AI Integration | `feature/ai` |

- **Native ServiceNow Source Control Disconnected:** Never connect the shared PDI directly to GitHub via Studio/Fluent Source Control. GitHub `main` remains the single authoritative integration baseline.

- Do **not** create separate branches for every widget, page, phase, defect, or minor edit.
- Always branch from the latest verified, fast-forwarded `main`.
- A short-lived documentation-only follow-up branch (e.g., `docs/member-2-post-merge`) is permitted only to record post-merge integration status and must never introduce competing code or PDI deployments.
- Never push implementation commits directly to `main`; always integrate through a Pull Request.

---

## 2. Commit Message Convention
Format: **`type(scope): short description`**

### Supported Types
- `feat` — new functionality
- `fix` — bug or defect fix
- `test` — automated tests and testing utilities
- `docs` — documentation, reports, and handoffs
- `refactor` — internal code cleanup without behavioral change
- `chore` — maintenance and configuration
- `build` — build system or dependency updates
- `perf` — performance improvements

### Recommended Scopes
`backend`, `portal`, `ai`, `workflow`, `security`, `testing`, `integration`, `handoff`, `setup`

### Examples
- `feat(backend): implement application state validation`
- `feat(portal): add student profile dashboard`
- `feat(ai): implement document extraction service`
- `feat(workflow): add adviser approval flow`
- `fix(security): enforce verified attachment protection`
- `test(portal): add student ownership regression tests`
- `docs(handoff): finalize member 2 reports`
- `chore(setup): configure sdk environment`

### Commit Rules
- Short, lowercase, descriptive, no trailing period, no vague labels (`"update files"`, `"changes"`, `"done"`, `"final fix"`).
- Never include credentials, tokens, or personal data.
- Group related changes logically (do not make one commit per tiny edit, and do not lump unrelated implementation, testing, and documentation into one giant commit).
- Add a commit body when a significant security fix, migration, or technical decision needs context.
- AI agents must inspect actual `git diff` output before proposing commit messages and never describe unimplemented changes.

---

## 3. Deployment Checkpoint Commits (Mandatory)
Every controlled PDI deployment must map 1-to-1 to a recorded Git commit SHA:
1. Inspect `git status --short` and `git diff`.
2. Run `npx now-sdk build` and `npx now-sdk build --frozenKeys`.
3. Scan staged files for secrets, credentials, real PII, and raw screenshots.
4. Create and verify a local recovery bundle outside Git (`git bundle create ... && git bundle verify ...`).
5. Commit the candidate checkpoint on your feature branch and record the exact SHA (`git rev-parse HEAD`).
6. Obtain authorization from the assigned human member and deploy via `npx now-sdk install -a internmatch-pdi` (no `--reinstall`).
7. Record the deployed SHA and `sys_rollback_context` in your Technical Report.

**History Preservation Rule:** Never rewrite, squash, amend, rebase, or delete commits referenced by actual PDI deployments, rollback contexts, or verification reports. *(Note: A single operator-authorized pre-merge author attribution correction on `2026-11-27` rewrote borrowed-laptop author metadata on commits 1–6 while preserving 100% identical trees, timestamps, and messages; the complete old-to-new SHA mapping from original deployed SHAs `57128e6`..`376e3c5` to tree-identical SHAs `0c5346b`..`536d51d` is permanently recorded in `01_MEMBER_1_TECHNICAL_REPORT.md` Section 11. No further history rewrites are permitted.)*

---

## 4. Standard Git Command Reference (Example: Member 2)

### Start From Fresh `main` (Run branch creation only once when `feature/portal` does not yet exist)
```bash
git status --short
git branch --show-current
git fetch origin
git switch main
git pull --ff-only origin main
git switch -c feature/portal
```

### Review, Stage Intended Files & Commit (Never blindly run `git add .`)
```bash
git status --short
git diff
git diff --check

git add <intended-files>
git diff --cached
git diff --cached --check

git commit -m "feat(portal): implement student profile dashboard"
```

### Push Feature Branch & Open Pull Request
```bash
git push -u origin feature/portal
```
Open a Pull Request into `main` via GitHub UI (or authorized `gh pr create`), using the standard PR description template below.

### Post-Merge Local Update & Baseline Verification
```bash
git switch main
git pull --ff-only origin main
git rev-parse HEAD
```

### AI-Managed Git Operations (Explicitly Allowed)
Members do **not** need to manually type every Git command or write every commit message. Where supported by the coding IDE and authorized by the assigned human member, the IDE agent may execute Git operations directly:
- Create the assigned feature branch from fresh `main`
- Inspect `git status` and `git diff`
- Stage intended files (never blindly `git add .`)
- Generate standardized commit messages and execute commits
- Push branches to `origin`
- Prepare and create Pull Requests
- Merge Pull Requests after all mandatory verification gates are satisfied
- Verify integrated `main` and update handoff documentation

**Mandatory Agent Guardrails:** The agent must still follow this guide, inspect actual repository state, obtain required human authorization for consequential operations, respect GitHub repository permissions and branch protection, preserve deployment checkpoint history, avoid destructive Git operations, and never merge before required verification gates pass. If the IDE lacks GitHub integration or necessary permissions, stop and provide exact manual instructions instead.

### Prohibited Routine Operations
- No force pushes (`--force`, `--force-with-lease` on shared history).
- No destructive resets (`git reset --hard`) or auto-discarding uncommitted work.
- No direct implementation pushes to `main`.
- If GitHub authentication, permissions, or branch protection blocks an operation, stop, report the exact blocker, and provide safe resolution steps.

---

## 5. Standard Pull Request Template
The IDE AI must generate the PR title and body from actual Git diffs and test evidence:

```markdown
## Summary
- <Concise description of assigned implementation and major technical changes>

## Testing
- Local builds: `npx now-sdk build` (PASS), `npx now-sdk build --frozenKeys` (PASS)
- Automated tests: <exact suite/ATF counts & result sys_ids>
- Previous-member regressions: <results>
- Mandatory manual UI & functionality verification: <scenario IDs & human confirmation>

## Deployment
- Verified candidate commit SHA: `<sha>`
- Deployment status: Installed on `internmatch-pdi` (no `--reinstall`)
- Rollback context: `<sys_rollback_context>`

## Known Limitations
- <Outstanding dependencies, deferred requirements, security/integration limitations>

## Reports
- Technical Report: `project-guide/HANDOFFS/NN_MEMBER_N_TECHNICAL_REPORT.md`
- Handoff Report: `project-guide/HANDOFFS/NN_MEMBER_N_HANDOFF.md`

## Pre-Merge Handoff Checklist
- [ ] Required automated tests passed
- [ ] Previous-member regressions passed
- [ ] Mandatory manual testing completed
- [ ] Blocking defects resolved
- [ ] Security and secret checks completed
- [ ] Technical and Handoff reports finalized
- [ ] Assigned member sign-off recorded
```

---

## 6. Merge Method & Post-Merge Verification
- **Authority:** The assigned human member may merge their own PR into `main` once all mandatory gates pass (subject to actual GitHub repository permissions and branch protection; no routine Project Manager approval required).
- **Preferred Merge Method:** Use GitHub's **Create a merge commit** option to preserve verified deployment checkpoint SHAs (do **not** squash or rebase-merge deployment checkpoints).
- **Post-Merge Equivalence Check:**
  - Compare deployable source (`servicenow-app/` and any native exceptions) on integrated `main` against the verified deployed candidate commit.
  - If deployable source is identical (e.g., only documentation/merge commits changed the SHA), document equivalence in the Handoff Report — **do not** perform a redundant PDI redeployment.
  - If deployable source differs, perform a controlled integrated deployment and regression verification before notifying the next member.
