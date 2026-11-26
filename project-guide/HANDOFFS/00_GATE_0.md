# Gate 0 — Conditionally Approved (Local Member 1 Backend Development Only)

- **Approval status:** Conditionally Approved for **local Member 1 backend development only**
- **Baseline SHA (original):** `55ed8e310d0a345469e87eb3969f0f17e5b16b9a`
- **PDI application record:** Verified by Member 1; `InternMatch AI`, scope `x_2320703_internma` (`d9a1a8db960f45ce9069ceacb22ba990`), v`0.0.1`
- **SDK:** `@servicenow/sdk` `4.14.3` (`@servicenow/glide` `27.0.5`)
- **Node/npm:** `26.13.1` / `11.20.0` (initial build only; non-LTS — switch to Node 20/22 LTS `>=20.18.0` if CLI/build issues arise)
- **Capability matrix (artifact / classification / evidence / fallback):** Documented in `project-guide/HANDOFFS/00_GATE_0_READINESS_REPORT.md` (Section 3)
- **Shared interface contract:** 6 custom tables (`x_2320703_internma_profile`, `x_2320703_internma_placement`, `x_2320703_internma_req`, `x_2320703_internma_rec`, `x_2320703_internma_app`, `x_2320703_internma_evidence`, all `allowWebServiceAccess: false` by default) and 3 scoped roles (`x_2320703_internma.student`, `x_2320703_internma.adviser`, `x_2320703_internma.admin`)
- **Test identity and fixture plan:** 5 synthetic test identities + dev-only `admin`, sanitized fixtures only; **do not create test users on PDI without lead authorization** (`00_GATE_0_READINESS_REPORT.md`, Section 4)
- **Backup/recovery plan:** External local backups (`C:\Users\User\Documents\InternMatch-AI-Backups\`) + mandatory off-device secure backup on borrowed laptop before first deployment; `now-sdk download` / `query` / `transform` / targeted recovery; never use `--reinstall` as rollback (`00_GATE_0_READINESS_REPORT.md`, Section 5)
- **Dependency audit disposition:** Retain `@servicenow/sdk@4.14.3` (`0` npm production dependencies; `21` devDependencies advisories: `1 low`, `11 moderate`, `9 high`, `0 critical`); defer `4.12.2` minor-version downgrade with dev usage restrictions (`00_GATE_0_READINESS_REPORT.md`, Section 6)
- **Private evidence location:** Outside repo at `C:\Users\User\Documents\InternMatch-AI-Evidence\` + private off-device team backup (`00_GATE_0_READINESS_REPORT.md`, Section 7)
- **Lead approval/date:** Conditionally approved by Human / Lead on `2026-11-26`

## Approval Conditions (Mandatory)
1. Preserve the original six-table architecture and scoped roles.
2. Retain the approved security controls (including field-level ACLs and server-side guards) and explicit adviser assignment by `x_2320703_internma.admin`.
3. Keep application `state` and `placement_outcome` separate (`Not Placed` and `Completed` are outcomes, never application states).
4. Preserve student-initiated withdrawal as specified in the original requirements; do not introduce additional administrator privileges without justification.
5. Handle the active application uniqueness key (`active_pair_key`) consistently across all terminal states and outcomes, including `Completed`.
6. Do not claim atomic capacity enforcement until a supported implementation has been verified and tested.
7. **Deployment restriction:** Do **not** deploy to the PDI until the off-device backup is completed and the human/lead explicitly authorizes deployment.

## Remaining Limitations & Deferrals
- GitHub authentication and pushing remain temporarily deferred; all Gate 0 and Member 1 development commits remain local until pushing is authorized.
- External AI endpoint URL, auth profile, and JSON schema remain unspecified (Member 3/lead dependency; does not block Member 1 schema/validations).
- PDI outbound email delivery and inbound email processing remain unverified/conditional.
- Multi-`NULL` unique index behavior for `active_pair_key` and any capacity-locking mechanism remain unverified on the PDI database until Member 1 verification (`B07`).
- IntegrationHub REST Flow step is unavailable in SDK `4.14.3` (fallback: `RestMessage` + `RESTMessageV2` in `ScriptInclude` / `actionStep.script`).
