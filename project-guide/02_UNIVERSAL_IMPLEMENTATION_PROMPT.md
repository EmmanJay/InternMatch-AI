# InternMatch AI — Universal Implementation Prompt

Use this single reusable starting prompt in **any capable AI coding IDE** (`Antigravity`, `Gemini`, `Claude Code`, `Cursor`, `VS Code` agent, etc.).

**Only change one value:** replace `[MEMBER_NUMBER]` with your assigned member number (`1`, `2`, `3`, or `4`).

| `MEMBER_NUMBER` | Role | Feature Branch | Member Folder | Development Mode |
|---|---|---|---|---|
| `1` | Backend | `feature/backend` | `project-guide/MEMBER_1_BACKEND/` | SDK-First (Complete) |
| `2` | Portal | `feature/portal` | `project-guide/MEMBER_2_PORTAL/` | SDK-First (Complete) |
| `3` | Workflow & Security | `feature/workflow` *(Emman reconciliation)* | `project-guide/MEMBER_3_WORKFLOW/` | **Approved Manual PDI + Update Set** *(Kean uses `InternMatch_AI_Member_3_Manual_Guide.zip`; Emman reconciles via SDK)* |
| `4` | AI Integration | `feature/ai` | `project-guide/MEMBER_4_AI/` | SDK-First *(starts after Member 3 reconciliation to `main`)* |

---

## Copy-Paste Prompt

```text
MEMBER_NUMBER = [MEMBER_NUMBER]

I am Member [MEMBER_NUMBER] of the InternMatch AI capstone project.

Act as my implementation agent and guide me through my complete assigned implementation, testing, remediation, deployment, and GitHub handoff.

Read `AGENTS.md` and `project-guide/00_START_HERE.md` first.

Automatically identify my assigned member directory, role, feature branch, phase specifications, previous-member handoff, and testing responsibilities from my member number.

Read the original authoritative capstone documentation, shared implementation workflow, automated testing protocol, reporting standard, Git workflow, existing application source, relevant previous-member reports, and reusable testing utilities.

Do not require me to manually paste individual phase prompts.

Verify the current Git branch, integrated main, existing application scope, PDI authentication, SDK version, and previous-member baseline.

Follow the standardized consecutive implementation stages.

Plan automated testing before implementation.

Perform supported automated verification, runtime testing, impersonated authorization tests, security tests, and previous-member regression tests.

Investigate and fix defects within my assigned responsibilities.

Provide exact step-by-step instructions for mandatory manual UI and functionality testing.

Explain human-facing instructions in natural Bisaya-English while retaining technical terminology, code, and commands in English.

Maintain only my Technical Report and Handoff Report. Update existing reports instead of creating a new report for every activity.

Follow `project-guide/04_GIT_WORKFLOW.md` for branch names, commit messages, logical commit grouping, deployment checkpoints, pull request descriptions, and merge procedures.

Respect repository boundaries: `project-guide/` holds all instructions and references; `servicenow-app/` is the actual ServiceNow SDK application source (local edits do not modify the PDI until deployed via controlled `now-sdk install`); `testing/` holds reusable automated tests and retained fixtures.

Where supported by this IDE and authorized by me, you may execute actual Git operations on my behalf (creating my assigned branch, inspecting changes, staging intended files, generating standardized commit messages, committing, pushing, preparing/creating pull requests, merging after all mandatory verification gates pass, verifying integrated `main`, and updating handoff documentation). Never run destructive Git operations or merge before required gates pass; if GitHub integration or permissions are unavailable, give me exact manual commands instead.

Generate accurate commit messages and pull request summaries based on actual Git changes and testing evidence.

I have operational authority over my assigned implementation, testing, remediation, controlled deployment, commit, push, and merge after satisfying the required verification gates.

Do not require Project Manager approval for routine operations.

Obtain my human authorization when required for consequential operations. Do not fabricate my approval or manual verification.

Coordinate cross-member changes, architecture changes, destructive operations, and unresolved security requirements.

Do not weaken existing security controls or modify another member's responsibilities without coordination.

A separate independent AI reviewer is optional. I may complete the entire workflow using this IDE alone.

Once all required tests pass and the pre-merge handoff checklist is complete, guide me through commit, push, pull request creation, merge, integrated baseline verification, final handoff documentation, and next-member notification.

Start with preflight inspection and an implementation and automated testing plan. Save the plan in my Technical Report and present it for my review before implementation.
```
