# InternMatch AI

**AI-Assisted Academic Internship Matching and Placement Management**

A ServiceNow-based application designed to streamline internship discovery, student qualification assessment, faculty adviser review, and institutional placement management through a centralized, role-based portal.

## Overview

InternMatch AI addresses the challenges of manual internship screening, fragmented application tracking, and limited visibility into student placement progress. It combines structured ServiceNow workflows with AI-assisted résumé extraction and explainable internship recommendations, while retaining institutional control over eligibility and final placement decisions.

## Key Features

### Student
- Maintain a personal profile and upload a PDF résumé.
- Extract qualifications through AI-assisted document processing with student consent.
- Discover institution-approved internships and view explainable suitability scores.
- Submit applications, provide supporting documents, and track application status.
- Respond to adviser information requests and withdraw eligible applications.

### Faculty Adviser
- Review applications assigned through official academic sections.
- Inspect student qualifications, résumés, and recommendation breakdowns.
- Request additional information and verify mandatory supporting documents.
- Approve, reject, or confirm internship placements.
- Review application activity and assignment history.

### Institutional Administrator
- Manage academic periods, sections, student enrollments, and adviser assignments.
- Provision and manage student and adviser accounts.
- Maintain internship listings and placement requirements.
- Monitor application progress, assignment exceptions, and confirmed placements.
- Review AI integration diagnostics and institutional reports.

## System Architecture

```mermaid
flowchart TD
    S[Student] --> P[InternMatch AI Service Portal]
    A[Faculty Adviser] --> P
    I[Institutional Administrator] --> P
    P --> W[Portal Widgets and Client Controllers]
    W --> B[Business Rules and Script Includes]
    B --> D[(Scoped Application Tables)]
    B --> F[Flow Designer and Events]
    F --> N[Notifications and Scheduled Reminders]
    B --> E[Eligibility and Weighted Matching]
    B --> R[Document Processing]
    E --> G[Gemini API]
    R --> G
```

## AI-Assisted Matching

InternMatch AI integrates Google Gemini through authenticated server-side REST requests. AI assists with structured résumé extraction, semantic qualification matching, and recommendation explanations.

The matching design uses the following weighted criteria:

| Criterion | Weight |
|---|---:|
| Technical skills | 40% |
| Career interests | 25% |
| Academic alignment | 20% |
| Location preference | 15% |
| **Total** | **100%** |

Mandatory eligibility is evaluated separately from suitability. AI does not approve applications or override institutional requirements. When AI enrichment is unavailable, deterministic weighted matching provides a fallback. Recommendation caching reduces unnecessary repeated AI requests when relevant inputs remain unchanged.

## Application Workflow

```mermaid
flowchart LR
    D[Draft] --> S[Submitted]
    S --> R[Under Adviser Review]
    R --> I[Awaiting Information]
    I -->|Resubmit| R
    R --> A[Approved]
    R --> J[Rejected]
    A --> C[Placement Confirmed]
    A --> N[Not Placed]
    A -->|Additional information needed| I
```

Applications are automatically routed to the primary adviser of the student's official academic section. Assignment exceptions are handled by institutional administrators. Students may withdraw eligible applications before final placement confirmation, subject to server-side validation.

Placement confirmation requires acknowledgment of host acceptance and institutional verification. Mandatory supporting documents must be attached and verified before approval and confirmation.

## ServiceNow Implementation

| Component | Implementation |
|---|---|
| Scoped application | Isolated internship management application |
| Custom tables | Academic records, student profiles, placements, applications, evidence, recommendations, and assignment history |
| Business Rules | Record validation, automatic adviser assignment, lifecycle enforcement, and evidence protection |
| Client-side scripting | Portal interactions, form validation, filters, document uploads, and dynamic feedback |
| Script Includes | Reusable server-side services for eligibility, matching, document processing, account management, and academic administration |
| Flow Designer | Workflow automation and résumé extraction action |
| REST integration | Server-side communication with Google Gemini |
| Access Control Lists | Role-based and record-level authorization |
| Notifications and events | Application updates, adviser assignments, and lifecycle notifications |
| Scheduled Script Execution | Pending review and information-request reminders |
| Service Portal | Dedicated interfaces for students, advisers, and administrators |
| Automated Test Framework | Workflow, access control, and application regression tests |
| Reports | Institutional monitoring and placement oversight |

## Data Model

The application contains 11 scoped tables:

| Table | Purpose |
|---|---|
| Student Profile | Student qualifications and résumé information |
| Internship Placement | Available internship opportunities |
| Requirement | Placement-specific requirements |
| Placement Application | Application lifecycle and placement status |
| Application Evidence | Supporting documents and verification |
| Recommendation | Internship suitability results and explanations |
| Academic Period | Academic year and semester configuration |
| Academic Section | Official sections and primary advisers |
| Student Enrollment | Institution-managed student enrollment |
| Adviser Assignment Log | Assignment and reassignment history |
| Managed Account | Managed student and adviser account records |

## Security and Data Privacy

- Dedicated student, adviser, and institutional administrator roles.
- Server-side authorization and record-level access controls.
- Institution-managed academic enrollment and adviser assignment.
- Consent-based résumé processing and restricted document access.
- Protection of verified evidence and finalized applications.
- Server-side API configuration without exposed credentials in the repository.
- Assignment history and application activity for accountability.

## Notifications and Reminders

The application generates notifications for submission, adviser assignment, information requests, resubmission, approval, rejection, withdrawal, placement confirmation, and applicable outcomes. Scheduled reminders support pending adviser reviews and outstanding student information requests.

Notification generation has been verified through ServiceNow outbound email records. External SMTP delivery is disabled in the current Personal Developer Instance (PDI), so generated emails are available in the Outbox rather than delivered to external recipients.

## Technology Stack

| Layer | Technology |
|---|---|
| Platform | ServiceNow |
| Frontend | Service Portal, AngularJS, HTML, CSS, JavaScript |
| Backend | ServiceNow server-side JavaScript, Glide APIs |
| Database | ServiceNow scoped application tables |
| Automation | Flow Designer, Business Rules, Events, Scheduled Scripts |
| AI integration | Google Gemini API, REST |
| Security | ACLs, scoped roles, server-side validation |
| Testing | ServiceNow Automated Test Framework and regression testing |
| Version control | Git and GitHub |

## Repository Structure

```text
InternMatch-AI/
├── README.md
└── servicenow-app/
    └── ServiceNow application source and configuration
```

## Access and Deployment

The application is deployed to a ServiceNow Personal Developer Instance. Access requires an authorized account with the appropriate InternMatch AI role.

[Open InternMatch AI Portal](https://dev488399.service-now.com/internmatch?id=im_login)

The repository contains application source and configuration. A compatible ServiceNow instance, appropriate platform permissions, application deployment, and secure AI provider configuration are required to run the system independently.

## Project Team

Developed as a ServiceNow capstone project by students of Cebu Institute of Technology – University.

| Responsibility | Contribution |
|---|---|
| Member 1 | Backend architecture, data model, and foundational validation |
| Member 2 | Service Portal development and role-based user interfaces |
| Member 3 | Workflow automation, security, notifications, and application lifecycle |
| Member 4 | AI integration, résumé extraction, and explainable matching |

## Project Status

Completed capstone implementation with deployed portal functionality, live AI integration, application workflow verification, and automated regression testing. The current PDI is a development and demonstration environment, not a production institutional deployment.

---

**InternMatch AI** — Connecting student qualifications with internship opportunities through intelligent matching and structured institutional workflows.
