# Final integration: step-by-step PDI acceptance

Run after Member 4 (AI Integration — final member implementation stage) gate, as a coordinated team verification (following `project-guide/SHARED/AUTOMATED_TESTING_PROTOCOL.md` and `04_GIT_WORKFLOW.md`). Use retained synthetic `im_student_a`, `im_student_b`, `im_adviser_1`, `im_adviser_2`, and `im_admin` identities. Combine automated regression checks with mandatory human browser verification; record actual record IDs, external screenshots, and PASS/FAIL/BLOCKED in `04_MEMBER_4_TECHNICAL_REPORT.md`. Verify Member 3's strict verified attachment protection (for students, advisers, admins, and server scripts), live Member 4 AI integration across Portal and Workflow, and record final disposition of non-atomic capacity enforcement.

1. **Profile:** Student A signs in to portal, completes valid profile, saves; refresh. Expected persisted Student Profile record. Screenshot `E01_profile.png`.
2. **Ownership:** Student B tries to open Student A profile by direct URL. Expected server-side denial. Screenshot `E02_ownership.png`.
3. **Extraction:** Student A uploads sanitized résumé and triggers extraction. Expected parsed fields and reviewable extraction status; invalid document produces failure, not fake success. Screenshot `E03_extraction.png`.
4. **Matching:** Admin provides approved placements with mandatory requirements; Student A requests matches. Expected ranked explained matches, with hard ineligible placement not marked eligible. Screenshot `E04_matching.png`.
5. **Apply:** Student A submits an application from portal. Expected Submitted/Under Adviser Review with assigned adviser, no duplicate active application. Screenshot `E05_application.png`.
6. **Request information:** Assigned adviser requests information with reason. Expected Awaiting Information and audit/notification event. Screenshot `E06_request.png`.
7. **Resubmit:** Student A supplies requested info. Expected Under Adviser Review again, with preserved history. Screenshot `E07_resubmit.png`.
8. **Approve:** Assigned adviser approves. Expected Approved, recorded decision. Unassigned adviser and student approval attempts denied. Screenshot `E08_approval.png`.
9. **Confirmation guard:** Attempt to confirm without host acceptance. Expected denied. Provide valid host acceptance and verified requirements, then confirm. Expected Placement Confirmed. Screenshot `E09_confirm.png`.
10. **Withdrawal:** For separate test applications, withdraw from Submitted, Under Adviser Review, Awaiting Information. Expected allowed; attempt from Approved. Expected denied. Screenshot `E10_withdrawal.png`.
11. **Notifications/reminders:** Trigger safe pending reminder and approval event; inspect ServiceNow outbound email logs and reminder records. Expected one event/log, no duplicate. Do not claim actual external email delivery or inbound email unless verified. Screenshot `E11_notification.png`.
12. **Admin/security:** Admin dashboard counts match sample records; student direct URL access denied. Screenshot `E12_admin.png`.
13. **Traceability:** Record source commit SHA, SDK install log, any PDI-native artifacts/exports, and confirm no secrets or private student data in GitHub. Screenshot `E13_release.png`.

For each step record PASS/FAIL/BLOCKED, expected/actual, test identity, record ID, screenshot, defect and resolution. Any critical FAIL or unapproved BLOCKED prevents release.
