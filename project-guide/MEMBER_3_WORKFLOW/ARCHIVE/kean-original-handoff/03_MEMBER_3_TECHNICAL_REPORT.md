# InternMatch AI — Member 3 Technical Report (Workflow & Security)

- **Application:** InternMatch AI (`x_2320703_internma`), app sys_id `d9a1a8db960f45ce9069ceacb22ba990`
- **Instance:** dev488399.service-now.com
- **Update Set:** `IM_M3_Workflow_Security_v1` (local sys_id `d68b028e837817103bd6c7b6feaad371`), 49 captured records in the latest export
- **Author:** Kean Maverick W. Saligue (Member 3)
- **Status:** Handed off at Emman's instruction with the open items listed in Section 2.

## 1. Task status summary

| Task | Deliverable | Status |
|---|---|---|
| M3-00 | Scope and Update Set | PASS |
| M3-01 | ACL and role audit | PARTIAL. 83 active ACLs listed by script; Native Script 1 and 5-user impersonation sweep not formally run |
| M3-02 | Adviser assignment, flow, email | PASS (tested) |
| M3-03 | Approve / Reject / Request Information + emails | PASS (tested) |
| M3-04 | Student resubmission | PASS, implemented as Before Business Rule + flow (see 3.2). Negative test (`im_student_b`) not run |
| M3-05 | Inbound email | BLOCKED (PDI email limitation, `glide.email.read.active=false`; no inbound action built) |
| M3-06 | Confirm Placement + email | PASS (tested) |
| M3-07 | Withdraw + outcome actions + emails | PASS for withdrawal (IMA01316) and Completed (IMA01311). Form-button fix and retest: see Section 2 |
| M3-08 | Scheduled reminders | PASS for reminder #1 and 24h cooldown (IMA01318). Duplicate notification later deactivated; one-email retest to be confirmed |
| M3-09 | Extraction flow + Script Include stub | BUILT, not runtime-verified. Live extraction BLOCKED (Member 4 dependency) |
| M3-10 | Admin reports | PARTIAL. 3 of 4 reports; counts not cross-checked |
| M3-11 | Verified attachment guard | NOT STARTED. Open release blocker, requires global Update Set `IM_M3_Global_Attachment_Guard_v1` |
| M3-12 | Export and handoff | This package |

## 2. Known open items (disclosed)

1. **Mark Not Placed has no actor check.** Condition checks state and outcome only; it lacks the assigned-adviser/admin clause that Mark Placement Completed has. Recommend adding `(gs.hasRole('x_2320703_internma.admin') || current.getValue('adviser') == gs.getUserID()) &&` to the condition.
2. **Orphan UI Action still active:** `Reject Application` `8a8304d683f457103bd6c7b6feaad3fa` has a blank table. The correct one is `cf1f441e833857103bd6c7b6feaad305`. The blank-table `Request Information` orphan (`c515809a83f457103bd6c7b6feaad3c2`) is captured as DELETE.
3. **Withdraw Application includes `draft`** in its condition; the implementation guide lists only submitted, under_adviser_review, awaiting_information. Not tested for draft.
4. **Form buttons** on Withdraw, Mark Placement Completed and Mark Not Placed were set to true in the latest export. Impersonation retest of button visibility (student, assigned adviser, unassigned adviser) is not recorded here.
5. **Script Include `InternMatchDocumentProcessor`** access is `public` (client callable false). Should be restricted to this application scope.
6. **Extraction flow target table unverified.** The flow and stub work against `x_2320703_internma_app`; the guide expected resume PDFs on `x_2320703_internma_profile`. Confirm which table resume attachments use before relying on the trigger.
7. **Reports:** Applications by Current State, Active Adviser Review Queue, Internship Placement Outcomes exist. Confirmed Placements and Extraction Failures reports are missing. `W09` admin-dashboard/student-denial test not run.
8. **Reminder design deviates from the guide:** one event `x_2320703_internma.review_reminder` serves both reminder notifications (guide: two events and `InternMatchPendingService`). The duplicate `IM - Adviser Review Reminder` (`bc84aad6837897103bd6c7b6feaad320`) is deactivated.
9. **Scheduled job is NOT captured in the Update Set XML:** `IM - Pending Review & Info SLA Reminder` (Scheduled Script Execution, `sysauto_script`), sys_id `3ba0f4da833c57103bd6c7b6feaad352`. The form shows Application = InternMatch AI, but the record does not appear in the exported XML, so it must be recreated from the definition below (or captured by Emman). Schedule: Run = Daily, 08:00:00, Starting 2026-11-28 11:29:35, no time zone, Active. Constants: `MAX_REMINDERS = 3`, `COOLDOWN_HOURS = 24`, `SLA_HOURS = 48`. It queues `x_2320703_internma.review_reminder` with parm1 = new reminder count and parm2 = state. Script:

```javascript
(function () {
    var MAX_REMINDERS = 3;
    var COOLDOWN_HOURS = 24;
    var SLA_HOURS = 48;

    var now = new GlideDateTime();
    var slaCutoff = new GlideDateTime(now);
    slaCutoff.addSeconds(-SLA_HOURS * 3600);

    var cooldownCutoff = new GlideDateTime(now);
    cooldownCutoff.addSeconds(-COOLDOWN_HOURS * 3600);

    var gr = new GlideRecord('x_2320703_internma_app');
    gr.addQuery('state', 'IN', 'under_adviser_review,awaiting_information');
    gr.addQuery('placement_outcome', 'none');
    gr.addQuery('reminder_count', '<', MAX_REMINDERS);
    gr.addQuery('sys_updated_on', '<=', slaCutoff.getValue());
    gr.query();

    while (gr.next()) {
        var state = String(gr.getValue('state') || '');
        if (state === 'under_adviser_review' && !gr.getValue('adviser')) {
            continue;
        }

        var lastRemStr = String(gr.getValue('last_reminder_at') || '');
        if (lastRemStr) {
            var lastRem = new GlideDateTime(lastRemStr);
            if (lastRem.after(cooldownCutoff)) {
                continue;
            }
        }

        var nextCount = parseInt(gr.getValue('reminder_count') || '0', 10) + 1;
        gr.setValue('reminder_count', nextCount);
        gr.setValue('last_reminder_at', now.getValue());
        gr.setWorkflow(false);
        gr.update();

        gs.eventQueue('x_2320703_internma.review_reminder', gr, String(nextCount), state);
    }
})();
```

   Behavior note: the job's own `gr.update()` refreshes `sys_updated_on`, which restarts the 48-hour SLA window. In practice repeat reminders are therefore at least 48 hours apart (the 24-hour cooldown is a secondary guard), capped at 3 per application. It does not use `InternMatchPendingService` as the guide suggested.
10. **Business Rule order 50** `IM - Handle Student Resubmission` sits on a Member 1 table. Please check ordering against Member 1 rules.
11. **Test data created or altered:** IMA01317 (state approved, `sys_updated_on` backdated), IMA01318 (staged, backdated, reminder_count 1), IMA01311 (Completed), IMA01316 (withdrawn). Synthetic only.
12. **Global attachment ACL hardening (Phase 3 in earlier notes)** was never performed.

## 3. Configuration inventory (from latest export)

### 3.1 Flows
| Name | sys_id | Action |
|---|---|---|
| IM – Extract Student Resume | `f59d6a1a83b897103bd6c7b6feaad391` | INSERT_OR_UPDATE |
| IM – Internship Application Approval | `93a3568a83b817103bd6c7b6feaad3a6` | INSERT_OR_UPDATE |
| IM – Resume Adviser Review | `a1475cda837857103bd6c7b6feaad3d2` | INSERT_OR_UPDATE |

Flow `IM – Internship Application Approval` triggers on state change to under_adviser_review with adviser set and fires `x_2320703_internma.adviser_review_assign`. Flow `IM – Resume Adviser Review` triggers on awaiting_information to under_adviser_review and fires `x_2320703_internma.student_resubmitted`.

### 3.2 Business Rule
| Name | sys_id | Action |
|---|---|---|
| IM - Handle Student Resubmission | `e6dbd41683b857103bd6c7b6feaad399` | INSERT_OR_UPDATE |

Before rule, order 50, filter `state=awaiting_information^student_resubmission_notesVALCHANGES`. Sets `state='under_adviser_review'` when notes are non-empty. Note: the resubmission transition is performed by this rule, not by a flow Update Record; the guide's actor-context concern (M1 `isOwnerStudent`) was tested through the student session in W03.

### 3.3 UI Actions (table `x_2320703_internma_app`)
| Name | sys_id | Action |
|---|---|---|
| Approve Application | `9803449683f457103bd6c7b6feaad349` | INSERT_OR_UPDATE |
| Assign Adviser & Start Review | `23ee420683b817103bd6c7b6feaad32c` | INSERT_OR_UPDATE |
| Confirm Placement | `f36328d283f857103bd6c7b6feaad303` | INSERT_OR_UPDATE |
| Mark Not Placed | `8c26641a83f857103bd6c7b6feaad3ff` | INSERT_OR_UPDATE |
| Mark Placement Completed | `c6e5ecd683f857103bd6c7b6feaad34e` | INSERT_OR_UPDATE |
| Reject Application | `8a8304d683f457103bd6c7b6feaad3fa` | INSERT_OR_UPDATE |
| Reject Application | `cf1f441e833857103bd6c7b6feaad305` | INSERT_OR_UPDATE |
| Request Information | `746ecc9a833857103bd6c7b6feaad376` | INSERT_OR_UPDATE |
| Request Information | `c515809a83f457103bd6c7b6feaad3c2` | DELETE |
| Withdraw Application | `0b8564d683f857103bd6c7b6feaad376` | INSERT_OR_UPDATE |

### 3.4 Events
| Name | sys_id | Action |
|---|---|---|
| x_2320703_internma.adviser_review_assign | `028f824683b817103bd6c7b6feaad333` | INSERT_OR_UPDATE |
| x_2320703_internma.review_reminder | `a4eee01a833c57103bd6c7b6feaad3ee` | INSERT_OR_UPDATE |
| x_2320703_internma.student_resubmitted | `70d514d6837857103bd6c7b6feaad3ed` | INSERT_OR_UPDATE |

### 3.5 Notifications
| Name | sys_id | Action |
|---|---|---|
| IM - Adviser Review Assigned | `43b19e0a83b817103bd6c7b6feaad355` | INSERT_OR_UPDATE |
| IM - Adviser Review Assigned (Duplicate) | `76609a8683b817103bd6c7b6feaad3fb` | DELETE |
| IM - Adviser Review Reminder | `bc84aad6837897103bd6c7b6feaad320` | INSERT_OR_UPDATE |
| IM - Application Approved | `9ee6c85e83f457103bd6c7b6feaad300` | INSERT_OR_UPDATE |
| IM - Application Information Requested | `b63bc056833857103bd6c7b6feaad3e6` | INSERT_OR_UPDATE |
| IM - Application Rejected | `5f6a4cd2833857103bd6c7b6feaad307` | INSERT_OR_UPDATE |
| IM - Application Withdrawn | `e2d7e4da83f857103bd6c7b6feaad3b2` | INSERT_OR_UPDATE |
| IM - Pending Adviser Review Reminder | `ac5f6096833c57103bd6c7b6feaad3b3` | INSERT_OR_UPDATE |
| IM - Placement Confirmed | `a5b3201683f857103bd6c7b6feaad3e8` | INSERT_OR_UPDATE |
| IM - Placement Outcome Recorded | `88496c5e83f857103bd6c7b6feaad3bd` | INSERT_OR_UPDATE |
| IM - Student Awaiting Information Remind | `0b00fc5a833c57103bd6c7b6feaad33e` | INSERT_OR_UPDATE |
| IM - Student Resubmitted Information | `e6369856837857103bd6c7b6feaad380` | INSERT_OR_UPDATE |

### 3.6 Extraction (M3-09)
| Type | Name | sys_id |
|---|---|---|
| Script Include | InternMatchDocumentProcessor | `a2ea6ad283b897103bd6c7b6feaad36a` |
| Action Type | IM - Run Resume Extraction Stub | `e27baa1683b897103bd6c7b6feaad394` |
| Flow | IM – Extract Student Resume | `f59d6a1a83b897103bd6c7b6feaad391` |

### 3.7 Reports
| Name | sys_id |
|---|---|
| IM - Active Adviser Review Queue | `7913be9283f897103bd6c7b6feaad324` |
| IM - Applications by Current State | `4b81b69e83b897103bd6c7b6feaad377` |
| IM - Internship Placement Outcomes | `3976ba9683f897103bd6c7b6feaad36d` |

### 3.8 Cross-scope privileges (11)
| Target | sys_id |
|---|---|
| Glide API: event management | `9562789e833c57103bd6c7b6feaad395` |
| sys_app | `19b0009283f457103bd6c7b6feaad3ec` |
| sys_email | `28f1f4da833c57103bd6c7b6feaad3b4` |
| sys_hub_flow | `b3eadc9283b857103bd6c7b6feaad32d` |
| sys_script | `f7eadc9283b857103bd6c7b6feaad332` |
| sys_security_acl | `d5fc0a0283b817103bd6c7b6feaad39a` |
| sys_security_acl_role | `c13b94d283b857103bd6c7b6feaad32f` |
| sys_user_role | `053b94d283b857103bd6c7b6feaad3ca` |
| sysauto_script | `acf1f4da833c57103bd6c7b6feaad3ad` |
| sysevent_email_action | `91b00c5283f457103bd6c7b6feaad348` |
| sysevent_register | `f7ead89283b857103bd6c7b6feaad39a` |

## 4. Verification evidence

Tests were run under impersonation. Screenshot names follow the guide's W-numbering:

| ID | Scenario | Result |
|---|---|---|
| W01 | Adviser assignment and review start | PASS |
| W02 | Request information | PASS |
| W03 | Student resubmission | PASS |
| W04 | Approve and reject | PASS |
| W05 | Confirm placement (host acceptance, blocked and allowed paths) | Allowed path PASS; blocked path: confirm evidence |
| W06 | Withdraw restrictions | Withdrawal PASS (IMA01316); denial from Approved: confirm evidence |
| W07 | Cross-user authorization | NOT RUN as defined |
| W08 | Notifications and reminders | PASS (reminder #1 on IMA01318, cooldown blocked second run) |
| W09 | Admin dashboard | NOT RUN |

Attach only the screenshots you actually captured, and edit this table to match.
