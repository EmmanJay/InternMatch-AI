# MEMBER 3 — HANDOFF CHECKLIST AND TEST RECORD

- Member: 3 (WORKFLOW & SECURITY — Kean native PDI development; Emman SDK reconciliation)
- Prerequisite Member 2 Handoff: `project-guide/HANDOFFS/02_MEMBER_2_HANDOFF.md` (**COMPLETE & INTEGRATED**, `main` `074a48f`, deployed `247728f`)
- Scoped Update Set: `IM_M3_Workflow_Security_v1` (exported XML delivered to Emman)
- Separate Global Update Set (if separately approved for attachment guard): `IM_M3_Global_Attachment_Guard_v1` (exported XML delivered to Emman)
- Reconciliation Branch (managed by Emman): `feature/workflow` *(branched from latest merged `main`)*
- Companion Technical Report: `project-guide/HANDOFFS/03_MEMBER_3_TECHNICAL_REPORT.md`
- Source commit SHA: __________
- PDI application scope (actual): __________
- PDI installed build/commit: __________
- Date/time: __________
- Tester / test identity: __________
- PDI-native exceptions + export/Update Set identifiers (if any): __________
- Evidence directory: __________

| Test | PASS/FAIL/BLOCKED | Actual result | Test record ID | Screenshot | Defect ID |
|---|---|---|---|---|---|
| W01 | | | | | |
| W02 | | | | | |
| W03 | | | | | |
| W04 | | | | | |
| W05 | | | | | |
| W06 | | | | | |
| W07 | | | | | |
| W08 | | | | | |
| W09 | | | | | |

## Mandatory sign-off
- [ ] All critical PDI tests PASS (no unsupported PASS claims)
- [ ] Previous-member regression tests PASS (Member 1 Backend and Member 2 Portal)
- [ ] Mandatory pre-release requirement resolved: strict verified attachment protection for advisers, scoped admins, and ACL-bypassing server scripts verified (with approved `global` Update Set exported outside `servicenow-app/` if used)
- [ ] AI trigger/integration contracts documented for Member 4 (no hardcoded mocks left in production logic; live AI dependencies clearly marked)
- [ ] Non-atomic capacity enforcement limitation preserved for final release review
- [ ] Git changes reviewed and committed; no secrets
- [ ] Source-controlled and PDI-native artifact inventory updated
- [ ] Known defects/blocked items documented and disposition approved
- [ ] Evidence/screenshots saved externally outside Git
- [ ] Deployment operator verifies integrated installation from approved source
- [ ] Changes merged into `main` only after gate approval
- [ ] Next member (`feature/ai`, Member 4) branch created from new `main` only after merge

Save a completed copy in `project-guide/HANDOFFS/03_MEMBER_3_HANDOFF.md`. Record candidate SHA, integrated main SHA, installed application source SHA, deferred dependency owner and retest deadline; do not commit raw private screenshots.

**Human gate decision:** APPROVED / REJECTED / BLOCKED

**Approver/date:** __________

**If rejected:** return failing test ID, expected/actual, screenshot and PDI record ID to same agent; fix, redeploy controlled build, retest failing test and regressions.
