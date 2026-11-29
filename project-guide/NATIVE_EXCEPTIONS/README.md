# InternMatch AI — Native Metadata Exceptions (`project-guide/NATIVE_EXCEPTIONS/`)

This directory preserves **PDI-native metadata exports** for InternMatch AI (`x_2320703_internma`, `sys_id: d9a1a8db960f45ce9069ceacb22ba990`) that cannot be safely or losslessly managed inside ServiceNow Fluent SDK (`4.14.3`) source without breaking native Flow Designer snapshots or crossing into `Global` scope.

## 1. Exported Native Artifacts (Phase B2.8)

| File | Artifact Name | Table | Exact `sys_id` | Scope | Status |
|---|---|---|---|---|---|
| `flow_approval_93a3568a.xml` | `IM – Internship Application Approval` | `sys_hub_flow` | `93a3568a83b817103bd6c7b6feaad3a6` | `x_2320703_internma` | Published & Active (`stateCHANGESFROMsubmitted^stateCHANGESTOunder_adviser_review^adviserISNOTEMPTY`) |
| `flow_resume_a1475cda.xml` | `IM – Resume Adviser Review` | `sys_hub_flow` | `a1475cda837857103bd6c7b6feaad3d2` | `x_2320703_internma` | Published & Active (`stateCHANGESFROMawaiting_information^stateCHANGESTOunder_adviser_review^adviserISNOTEMPTY`) |
| `flow_extract_f59d6a1a.xml` | `IM – Extract Student Resume` | `sys_hub_flow` | `f59d6a1a83b897103bd6c7b6feaad391` | `x_2320703_internma` | Published & Active (`sys_attachment` Created, `table_name=x_2320703_internma_profile^file_nameENDSWITH.pdf`) |
| `action_extract_stub_e27baa16.xml` | `IM - Run Resume Extraction Stub` | `sys_hub_action_type_definition` | `e27baa1683b897103bd6c7b6feaad394` | `x_2320703_internma` | Published (`processResume(inputs.profile_sys_id, inputs.attachment_sys_id)`) |

*(Note: Excluded Phase A orphan/duplicate/denied records are intentionally omitted.)*

## 1.1 Exported Admin Reporting Artifacts (Phase C6)

| File | Artifact Name | Table | Exact `sys_id` | Scope | Role Access |
|---|---|---|---|---|---|
| `report_apps_by_state_4b81b69e.xml` | `IM - Applications by Current State` | `sys_report` | `4b81b69e83b897103bd6c7b6feaad377` | `x_2320703_internma` | `x_2320703_internma.admin` |
| `report_adviser_queue_7913be92.xml` | `IM - Active Adviser Review Queue` | `sys_report` | `7913be9283f897103bd6c7b6feaad324` | `x_2320703_internma` | `x_2320703_internma.admin` |
| `report_outcomes_3976ba96.xml` | `IM - Internship Placement Outcomes` | `sys_report` | `3976ba9683f897103bd6c7b6feaad36d` | `x_2320703_internma` | `x_2320703_internma.admin` |
| `report_confirmed_placements_fe27c4ee.xml` | `IM - Confirmed Placements` | `sys_report` | `fe27c4ee8334d7103bd6c7b6feaad393` | `x_2320703_internma` | `x_2320703_internma.admin` |
| `report_extraction_failures_c327c4ee.xml` | `IM - Profile Extraction Failures` | `sys_report` | `c327c4ee8334d7103bd6c7b6feaad3a5` | `x_2320703_internma` | `x_2320703_internma.admin` |
| `list_layout_adviser_queue_8a1336d2.xml` | `Rpt7913be9283f897103bd6c7b6feaad324` List Layout (`9` elements, no `active_pair_key`) | `sys_ui_list` + `sys_ui_list_element` | `8a1336d283f897103bd6c7b6feaad3a3` | `x_2320703_internma` | Scoped report view |

## 1.2 Exported Global Security Exception — Verified Attachment Guard (Phase D7)

| File | Artifact Name | Table | Exact `sys_id` | Scope | Status |
|---|---|---|---|---|---|
| `IM_M3_Global_Attachment_Guard_v1.xml` | Update Set `IM_M3_Global_Attachment_Guard_v1` (contains exact 2 Global Before BRs below) | `sys_remote_update_set` + `sys_update_xml` | `585944e28374d7103bd6c7b6feaad327` | `global` | `complete` (Rollback: `d45944e28374d7103bd6c7b6feaad326`) |
| *(inside Update Set)* | `IM - Protect Verified Evidence Attachments` (`Before` I/U/D, Order `50`) | `sys_script` (`sys_attachment`) | `145944e28374d7103bd6c7b6feaad32d` | `global` | Active & Verified (`M3-11` / `M3-AUD-01`) |
| *(inside Update Set)* | `IM - Protect Verified Evidence Attachment Content` (`Before` I/U/D, Order `50`) | `sys_script` (`sys_attachment_doc`) | `dc5944e28374d7103bd6c7b6feaad35a` | `global` | Active & Verified (`M3-11` / `M3-AUD-01`) |

- **Why Global Scope Is Required:** `sys_attachment` and `sys_attachment_doc` are `global`-scope platform tables; scoped Fluent SDK (`x_2320703_internma`) cannot create Before Business Rules directly on them. Preserving this 2-record Global Update Set as an explicit native exception keeps `x_2320703_internma` cleanly scoped while enforcing `M3-11` / `M3-AUD-01` without weakening `package_private`, `ws_access=false`, or existing ACLs.
- **Known Platform Limitation:** Before Business Rules do not execute for privileged platform scripts that explicitly invoke `setWorkflow(false)` (a standard ServiceNow platform boundary). All normal UI, Portal, API, and standard server-side operations (including `admin` without `setWorkflow(false)`) are strictly enforced.

## 1.3 Exported Native ATF Correction (Phase E-R Final ATF06 Isolation)

| File | Artifact Name | Tables | Exact `sys_id` | Scope | Status |
|---|---|---|---|---|---|
| `atf06_defect04_b3cbe1e1.xml` | `[IM-ATF-M1] 06 DEFECT-04 New-Record ACLs and Ownership Isolation` (`1` test, `9` steps Orders `1`–`9`, `14` `sys_variable_value` records) | `sys_atf_test` + `sys_atf_step` + `sys_variable_value` | `b3cbe1e183b813103bd6c7b6feaad3b3` (new Order 1 admin setup step: `e2a1a86a8338d7103bd6c7b6feaad3ed`) | `x_2320703_internma` | Active & Verified (`2/2` consecutive PASS: `221268aa...`, `5ca2e86e...`) |

- **Total Native Exception XML Exports:** **12** XML files (`4` Flow/Action, `6` Admin Reporting/List, `1` Global Attachment Guard Update Set, `1` Corrected Native ATF06). All **12/12** strictly verified valid XML.

## 2. Why Preserved Natively
- ServiceNow Flow Designer stores compiled trigger/action definitions and internal snapshots (`sys_hub_trigger_instance_v2`, `sys_hub_action_instance_v2`, `sys_hub_flow_snapshot`, `sys_hub_step_instance`) as gzip-compressed serialized blobs. Preserving the verified native Flow Designer exports avoids snapshot corruption while keeping all 25 core scoped Member 3 artifacts (`UiAction`, `BusinessRule`, `ScriptInclude`, `ScheduledScript`, `EmailNotification`, `sysevent_register`, `CrossScopePrivilege`) version-controlled in `servicenow-app/`.
- **Known Platform UI Limitation (`access=public`):** Flow Designer hides/locks `Accessible From` on published Flows and Action Types. All underlying enforcement (`InternMatchDocumentProcessor`, tables, ACLs, Business Rules) remains strictly `package_private` and `ws_access=false`.

## 3. Restoration & Deployment Ordering (Fresh Instance Only)
1. **First:** Deploy the SDK application (`npx now-sdk install -a <alias>`) so all tables, roles, ACLs, Business Rules, Events, Notifications, and `InternMatchDocumentProcessor` exist.
2. **Second:** Import `action_extract_stub_e27baa16.xml` first via **System Definition -> Import XML** (in scope `InternMatch AI`), then import `flow_approval_93a3568a.xml`, `flow_resume_a1475cda.xml`, and `flow_extract_f59d6a1a.xml`, followed by the Phase C admin reporting XMLs (`report_*.xml` and `list_layout_adviser_queue_8a1336d2.xml`).
3. **Third:** Open each imported Action Type / Flow in **Flow Designer** and click **Publish** to activate its runtime trigger snapshot.
4. **Fourth (Global Security Exception):** Switch to **Global** scope, navigate to **System Update Sets -> Retrieved Update Sets -> Import Update Set from XML**, upload `IM_M3_Global_Attachment_Guard_v1.xml`, **Preview**, and **Commit** so both Global Before Business Rules (`145944e28374d7103bd6c7b6feaad32d` and `dc5944e28374d7103bd6c7b6feaad35a`) are active.
5. **Verify:** Confirm all 4 Flow/Action records are `Published` and `Active`, all 5 admin reports are visible to `x_2320703_internma.admin`, both Global Attachment Guard BRs are `Active` at Order `50`, and run targeted smoke/security tests.
