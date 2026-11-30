# InternMatch AI — Member 3 Handoff

- **From:** Kean (Member 3) **To:** Emman
- **Update Set:** `IM_M3_Workflow_Security_v1` (49 records, scope `x_2320703_internma`)

## 1. Package contents
- `IM_M3_Workflow_Security_v1.xml` (latest export)
- `03_MEMBER_3_TECHNICAL_REPORT.md`
- `03_MEMBER_3_HANDOFF.md` (this file)
- Verification screenshots (attach what exists)

## 2. What is not in the Update Set
1. **Scheduled job** `IM - Pending Review & Info SLA Reminder`, `sysauto_script` `3ba0f4da833c57103bd6c7b6feaad352`. The form shows Application = InternMatch AI but the record is absent from the XML, so it must be recreated or captured separately (daily 08:00). Script: full script in the technical report, item 9.
2. **M3-11 verified attachment guard.** Not built. It needs global Business Rules on `sys_attachment` and `sys_attachment_doc` in a separate Update Set `IM_M3_Global_Attachment_Guard_v1`. This remains an open release blocker.
3. **M3-05 inbound email:** BLOCKED, `glide.email.read.active=false`.

## 3. Please review during reconciliation
- Business Rule `IM - Handle Student Resubmission` (order 50) alongside Member 1 rules on `x_2320703_internma_app`.
- The two orphan/duplicate items in the technical report, Section 2 (stray blank-table `Reject Application` `8a8304d6…` and deactivated duplicate notification `bc84aad6…`).
- Mark Not Placed missing actor check; Withdraw includes `draft`.
- `InternMatchDocumentProcessor` is `public`; restrict to application scope.

## 4. Contract for Member 4 (Jeremiah)
Script Include `InternMatchDocumentProcessor`, entry `processApplicationResume(applicationSysId, attachmentSysId)`, returns a standard response object. `extractResumeData` is the stub to replace with the live parser. The stub does not fabricate data and returns a safe failure message. Flow `IM – Extract Student Resume` and Action Type `IM - Run Resume Extraction Stub` call it. Confirm the target table (application vs profile) before wiring live extraction.

## 5. Do not delete
Synthetic users `im_student_a`, `im_student_b`, `im_adviser_1`, `im_adviser_2`, `im_admin`, `IM-PLC-*` placements, and the retained evidence record. Test applications IMA01311, IMA01316, IMA01317, IMA01318 were created or altered by Member 3 testing.
