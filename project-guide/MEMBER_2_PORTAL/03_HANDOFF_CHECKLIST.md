# MEMBER 2 — HANDOFF CHECKLIST AND TEST RECORD

- Member: 2 (PORTAL)
- Git branch: `feature/portal`
- Source commit SHA: __________
- PDI application scope (actual): __________
- PDI installed build/commit: __________
- Date/time: __________
- Tester / test identity: __________
- PDI-native exceptions + export/Update Set identifiers (if any): __________
- Evidence directory: __________

| Test | PASS/FAIL/BLOCKED | Actual result | Test record ID | Screenshot | Defect ID |
|---|---|---|---|---|---|
| P01 | | | | | |
| P02 | | | | | |
| P03 | | | | | |
| P04 | | | | | |
| P05 | | | | | |
| P06 | | | | | |
| P07 | | | | | |
| P08 | | | | | |

## Mandatory sign-off
- [ ] All critical PDI tests PASS (no unsupported PASS claims)
- [ ] Previous-member regression tests PASS
- [ ] Git changes reviewed and committed; no secrets
- [ ] Source-controlled and PDI-native artifact inventory updated
- [ ] Known defects/blocked items documented and disposition approved
- [ ] Evidence/screenshots attached
- [ ] Deployment operator verifies integrated installation from approved source
- [ ] Changes merged into `main` only after gate approval
- [ ] Next member branch created from new `main` only after merge

Save a completed copy in `project-guide/HANDOFFS/` with member number. Record candidate SHA, integrated main SHA, installed application source SHA, deferred dependency owner and retest deadline; do not commit raw private screenshots.

**Human gate decision:** APPROVED / REJECTED / BLOCKED

**Approver/date:** __________

**If rejected:** return failing test ID, expected/actual, screenshot and PDI record ID to same agent; fix, redeploy controlled build, retest failing test and regressions.
