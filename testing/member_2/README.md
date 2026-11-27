# Member 2 (Portal) Automated Verification Utilities

Non-deployable scripts for verifying Member 2 Service Portal metadata, role isolation, and Member 1 backend preservation on `internmatch-pdi` (`https://dev488399.service-now.com`).

## Prerequisites
- `feature/portal` deployed via controlled `now-sdk install -a internmatch-pdi` (no `--reinstall`).
- Local PDI auth configured (`now-sdk auth --use internmatch-pdi`).
- Retained Member 1 synthetic fixtures intact (`im_student_a`, `im_student_b`, `im_adviser_1`, `im_adviser_2`, `im_admin`).

## Execution Commands
Run from `servicenow-app/`:
```powershell
.\node_modules\.bin\now-sdk.cmd exec --scope x_2320703_internma --reason "Member 2 portal metadata & security verification" --file ..\testing\member_2\01_test_portal_metadata_and_security.js -a internmatch-pdi
```

## Member 1 Regression Gate
Also rerun `testing/member_1/02_test_cross_scope_global.js` and `testing/member_1/03_test_invariants_scoped.js` before Stage 7 handoff. Never run `04_cleanup_fixtures_scoped.js` against shared fixtures needed by Member 3 and Member 4.
