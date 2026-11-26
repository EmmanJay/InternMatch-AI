# InternMatch AI — Sequential GitHub + PDI implementation package

## Fixed choices — do not ask the operator to choose
- ONE ServiceNow PDI, ONE shared development login, ONE scoped InternMatch AI application.
- GitHub is primary version control for **SDK-managed artifacts**. One repository; short-lived branches, executed **strictly sequentially**: `feature/backend` → `feature/portal` → `feature/ai` → `feature/workflow`. Branch each from updated `main`, merge only after PDI verification.
- ONE deployment operator at a time; never deploy unreviewed feature branches over an integrated PDI. Before installation, inspect planned changes and take a known-good source snapshot. Never use destructive reinstall by default.
- Update Sets are **NOT** a required per-member development mechanism. For features unsupported by Snow SDK, document direct-PDI changes and use an appropriately scoped Update Set or supported export as a **separate exception**, never assume Snow SDK installs are captured in Update Sets.
- AI coding agent must verify Snow SDK version, actual support for each planned artifact, credentials and available connector capabilities before touching the PDI. Unsupported features require a documented PDI-native path and manual test; no fake deployments.
- Only the member currently active may change code/configuration. No simultaneous work on the shared instance. The next member begins only when the prior member's gate is signed off.
- Student/adviser/admin are separate **test identities/roles**, even though developers share one login; do not use shared admin login as proof that ACLs work.
- Architecture DOCX is the functional source of truth. No storing secrets, tokens or real resumes in GitHub or screenshots.

## Workspace and precedence
This guide lives in `project-guide/` beside `servicenow-app/`. Member 1 has already initialized and deployed the baseline; Members 2–4 must clone/pull, never initialize. Read setup for exact identity and commands. Original DOCX/PDF remain unchanged functional references; this revised guide supersedes their older collaboration/Update Set instructions only.

## Exact execution
1. Open `01_GITHUB_AND_PDI_SETUP.md` and complete setup; record application scope and SDK capability inventory.
2. Open `MEMBER_1_BACKEND/01_AI_IMPLEMENTATION_PROMPT.md` in the coding agent with the reference DOCX. Agent implements only Member 1.
3. After deploy, human follows `02_PDI_VERIFICATION_GUIDE.md` literally, saves screenshots, and fills `03_HANDOFF_CHECKLIST.md`. FAIL or BLOCKED means do not proceed unless an explicit accepted exception is recorded.
4. Merge Member 1 to `main`, create next branch from fresh `main`, repeat for Members 2, 3 and 4.
5. Execute `FINAL_INTEGRATION_TESTS/END_TO_END_TESTS.md` and `RELEASE_CHECKLIST.md`.

## Testing truthfulness
An agent's 'done' message is never a PASS. Only human-observed PDI results with a test user, record ID, screenshot and expected/actual outcome qualify. Where navigation labels differ by release, search the PDI All menu for the named module; never invent an exact URL or table name.
