# Acceptance tests — automated + mandatory human verification

Follow `project-guide/SHARED/AUTOMATED_TESTING_PROTOCOL.md`: execute automated invariants, impersonated ATF tests, and persistence/binary integrity checks first, then complete mandatory human UI and functionality verification on the PDI. Record actual PDI URL/record ID, test user, date, expected vs. actual, screenshot (external to Git), and `PASS`/`FAIL`/`BLOCKED` in `project-guide/HANDOFFS/NN_MEMBER_N_TECHNICAL_REPORT.md`. Agent output alone is never sufficient for UI PASS.

| ID | Area | Test action | Expected result | Phase |
|---|---|---|---|---|
| T01 | Student profile | Student saves valid profile | Saved and linked to logged-in student | 1 |
| T02 | Student isolation | Student A opens Student B profile | Access denied server-side | 1 |
| T03 | Profile validation | Submit missing required fields | Save blocked with readable message | 1 |
| T04 | Resume extraction | Consent + valid resume upload | Extraction request created and parsed fields shown for verification | 2 |
| T05 | Extraction failure | Unsupported or missing attachment | Safe error status; retry possible; no fake success | 2 |
| T06 | AI matching | Eligible profile and approved placements | Ranked explained matches with missing requirements | 3 |
| T07 | Hard requirements | Placement requires unmet mandatory condition | Cannot be presented as eligible solely by AI | 3 |
| T08 | AI error | REST timeout/malformed response | Logged failure and clear user message; no fabricated match | 3 |
| T09 | Apply | Student submits complete application | Submitted then Under Adviser Review, assigned adviser | 4 |
| T10 | Duplicate application | Student applies twice same active placement | Duplicate blocked per documented rule | 4 |
| T11 | Request info | Adviser requests missing information | Awaiting Information with notification | 4 |
| T12 | Resubmit | Student provides missing info & mandatory document attachments | Returns to Under Adviser Review (blocked if mandatory document attachment missing) | 7 |
| T13 | Approval | Assigned adviser approves with complete & verified mandatory evidence | Approved (institutional endorsement), decision timestamp and audit (blocked if mandatory evidence incomplete) | 4 |
| T14 | Unauthorized approval | Student/other adviser attempts approval | Denied server-side | 4 |
| T15 | Rejection | Adviser rejects application | Rejected with recorded reason and notice | 4 |
| T16 | Host acceptance | Adviser approval only, no host acceptance | Not Placement Confirmed | 5 |
| T17 | Placement confirmation | Host acceptance + institutional verification + verified mandatory evidence | Placement Confirmed (final successful state; post-confirmation tracking retired), notification/history | 5 |
| T18 | Reminder | Scheduled pending case meets threshold | One follow-up event/log; no duplicate | 6 |
| T19 | Withdraw submitted | Student withdraws Submitted | Withdrawn; audit recorded | 8 |
| T20 | Withdraw review | Student withdraws Under Adviser Review | Withdrawn; audit recorded | 8 |
| T21 | Withdraw awaiting | Student withdraws Awaiting Information | Withdrawn; audit recorded | 8 |
| T22 | Withdraw approved | Student attempts withdraw Approved | Denied | 8 |
| T23 | Withdraw other user | Student withdraws someone else application | Denied | 8 |
| T24 | Admin dashboard | Admin opens reports | Accurate counts and error visibility | 9 |
| T25 | Student admin access | Student accesses admin functions | Denied by ACL | 9 |
| T26 | Outbound email | Trigger notification | Outbound email record/log verified; actual delivery not assumed | 5 |
| T27 | Update Set capture | Each owner checks captured updates | Supported configuration captured in correct set; exceptions logged | 0 |
| T28 | End-to-end regression | Profile→extract→match→apply→approve→confirm | All stages linked, auditable, secure | 9 |

## Evidence naming
`T##_short-description_YYYYMMDD.png`; no real student personal data in screenshots.

## Gate
All critical access-control, state, application, and integration tests must pass. Blocked live email or licensed integrations must be disclosed, not disguised.
