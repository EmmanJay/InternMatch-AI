# Release checklist
- [x] Member 1 (Backend) gate approved (`01_MEMBER_1_HANDOFF.md`, `376e3c5` / `536d51d`) and source merged to `main` (PR #1 `c3d0f24`, PR #2 `a059037`)
- [x] Member 2 (Portal) gate approved (`02_MEMBER_2_HANDOFF.md`, deployed `247728f`) and source merged to `main` (PR #3 `8ad5a5d`, PR #4 `20a4e86`, PR #5 `074a48f`)
- [ ] Member 3 (Workflow & Security) gate approved (`03_MEMBER_3_HANDOFF.md`), native Update Sets reconciled by Emman, post-install survival verified, and source merged to `main`
- [ ] Member 4 (AI Integration — final implementation stage) gate approved (`04_MEMBER_4_HANDOFF.md`) and source merged to `main`
- [ ] All final end-to-end automated and mandatory manual tests executed by the team on the integrated PDI build (coordinated team release responsibility)
- [ ] Security, transitions, hard eligibility, duplicate prevention, live AI integration, and **strict verified attachment protection (owned by Member 3: students, advisers, scoped admins, and ACL-bypassing server scripts)** PASS
- [ ] Non-atomic capacity enforcement limitation reviewed and disposition approved
- [ ] SDK-supported components accounted for in GitHub; PDI-native exceptions (including any approved `global` Update Set) inventoried and exported outside `servicenow-app/`
- [ ] No assumption that Snow SDK install is captured in Update Sets
- [ ] Final integrated `main` commit SHA and installed PDI rollback context recorded
- [ ] No secrets, credentials, raw private screenshots, or real student data in repo or evidence
- [ ] Any PDI email limitations accurately disclosed
- [ ] Known defects and BLOCKED tests disclosed, not presented as complete

**Release decision:** APPROVED / REJECTED / BLOCKED
