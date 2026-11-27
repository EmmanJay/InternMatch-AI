# Member 2 (Portal) Automated Verification Utilities

Non-deployable scripts for verifying Member 2 Service Portal metadata, page role restrictions, impersonated widget runtime security, and Member 1 backend preservation on `internmatch-pdi` (`https://dev488399.service-now.com`).

## Prerequisites
- Corrective `fix/portal-verification` (or integrated `main`) deployed via controlled `now-sdk install -a internmatch-pdi` (no `--reinstall`).
- Local PDI auth configured (`now-sdk auth --use internmatch-pdi`).
- Retained Member 1 synthetic fixtures intact (`im_student_a`, `im_student_b`, `im_adviser_1`, `im_adviser_2`, `im_admin`, `IM-PLC-*`, `fe5cf16d833c13103bd6c7b6feaad34a`).

## Execution Commands
Run from `servicenow-app/`:
```powershell
# 1. Portal metadata, public flags, page role restrictions, ws_access=false, and retained users
.\node_modules\.bin\now-sdk.cmd exec --scope x_2320703_internma --reason "Member 2 portal metadata & role verification" --file ..\testing\member_2\01_test_portal_metadata_and_security.js -a internmatch-pdi

# 2. Impersonated widget runtime security, resume/evidence validation, and recommendation reasoning
.\node_modules\.bin\now-sdk.cmd exec --scope x_2320703_internma --reason "Member 2 portal runtime security verification" --file ..\testing\member_2\02_test_portal_runtime_security.js -a internmatch-pdi
```

## Member 1 Regression Gate
Also rerun:
- `testing/member_1/02_test_cross_scope_global.js`
- `testing/member_1/03_test_invariants_scoped.js`
- Impersonated ATF suite `[IM-ATF-M1] 01` through `[IM-ATF-M1] 08` (always restoring `sn_atf.runner.enabled = false` afterward).

Never run `04_cleanup_fixtures_scoped.js` against shared fixtures needed by Member 3 and Member 4.
