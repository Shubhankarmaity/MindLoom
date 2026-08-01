# Software Requirements Specification (SRS)

## PsychoAI — AI-Assisted Psychological Assessment and Digital Therapy Platform

| Field            | Value                          |
| ---------------- | ------------------------------ |
| Document Version | 1.0.0                          |
| Date             | 2026-08-02                     |
| Status           | Draft                          |
| Classification   | Internal – Confidential        |
| Authors          | PsychoAI Engineering Team      |

---

## Table of Contents

1. [Introduction](#1-introduction)
2. [Overall Description](#2-overall-description)
3. [System Architecture](#3-system-architecture)
4. [Functional Requirements](#4-functional-requirements)
5. [Non-Functional Requirements](#5-non-functional-requirements)
6. [External Interface Requirements](#6-external-interface-requirements)
7. [Database Requirements](#7-database-requirements)
8. [API Requirements](#8-api-requirements)
9. [Security Requirements](#9-security-requirements)
10. [Constraints and Assumptions](#10-constraints-and-assumptions)
11. [Appendices](#11-appendices)

---

## 1. Introduction

### 1.1 Purpose

This Software Requirements Specification (SRS) defines the complete functional and non-functional requirements for the PsychoAI platform. It serves as the authoritative reference for system design, implementation, testing, and deployment across all teams.

### 1.2 Scope

PsychoAI is a web-based (and future mobile) platform that assists patients through AI-driven psychological assessment and digital therapy. The system:

- Conducts intelligent initial interviews via an AI conversational agent
- Administers validated, standardized psychological questionnaires
- Calculates standardized assessment scores with clinical-grade accuracy
- Generates structured, evidence-based therapy plans
- Tracks patient progress over time
- Provides daily therapeutic activities and exercises
- Supports administrative oversight and reporting

> [!IMPORTANT]
> PsychoAI does **not** independently diagnose mental disorders. The AI performs triage and assistance. It always encourages professional care when clinically appropriate.

### 1.3 Definitions, Acronyms, and Abbreviations

| Term         | Definition                                                                 |
| ------------ | -------------------------------------------------------------------------- |
| AI           | Artificial Intelligence                                                    |
| API          | Application Programming Interface                                         |
| ASRS         | Adult ADHD Self-Report Scale                                               |
| CRUD         | Create, Read, Update, Delete                                               |
| GAD-7        | Generalized Anxiety Disorder 7-item scale                                  |
| ISI          | Insomnia Severity Index                                                    |
| JWT          | JSON Web Token                                                             |
| MBI          | Maslach Burnout Inventory                                                  |
| OCI-R        | Obsessive-Compulsive Inventory – Revised                                   |
| PHQ-9        | Patient Health Questionnaire 9-item scale                                  |
| PSS-10       | Perceived Stress Scale 10-item                                             |
| RBAC         | Role-Based Access Control                                                  |
| SRS          | Software Requirements Specification                                        |
| SSE          | Server-Sent Events                                                         |
| VUS          | Validated, standardized psychological instrument                           |

### 1.4 References

- PsychoAI Master Project Context Document (v1.0)
- DSM-5 (Diagnostic and Statistical Manual of Mental Disorders, 5th Edition) — reference only
- ICD-11 (International Classification of Diseases, 11th Revision) — reference only
- APA Ethical Principles of Psychologists and Code of Conduct
- HIPAA Security Rule (design guidance)
- GDPR Article 9 – Processing of Special Categories of Data (design guidance)

### 1.5 Document Conventions

- **SHALL** — Mandatory requirement
- **SHOULD** — Strongly recommended requirement
- **MAY** — Optional requirement
- Requirements are identified as **[MODULE-CATEGORY-NNN]** (e.g., `AUTH-FR-001`)

---

## 2. Overall Description

### 2.1 Product Perspective

PsychoAI is a new, self-contained product. It is not a replacement for or extension of an existing system. The platform operates as a monorepo containing:

- A **React web application** (patient and admin interfaces)
- A **Node.js backend** (API gateway, business logic, data persistence)
- **Python AI microservices** (conversation, assessment, therapy engines)
- A future **Android mobile application** (Kotlin/Jetpack Compose)

```
┌─────────────────┐     ┌─────────────────┐
│  React Web App  │     │ Android App     │
│  (Vite + TS)    │     │ (Future)        │
└────────┬────────┘     └────────┬────────┘
         │                       │
         └───────────┬───────────┘
                     │ HTTPS
                     ▼
          ┌──────────────────────┐
          │  Node.js Backend     │
          │  (Express + TS)      │
          │  ┌────────────────┐  │
          │  │ API Gateway    │  │
          │  │ Auth / RBAC    │  │
          │  │ Business Logic │  │
          │  └────────────────┘  │
          └──────────┬───────────┘
                     │
         ┌───────────┼───────────┐
         │           │           │
         ▼           ▼           ▼
   ┌──────────┐ ┌────────┐ ┌──────────────────┐
   │ MongoDB  │ │ Redis  │ │ Python AI        │
   │          │ │ Cache  │ │ Services (FastAPI)│
   └──────────┘ └────────┘ └──────────────────┘
```

### 2.2 Product Functions (High-Level)

| # | Function                    | Description                                                    |
|---|-----------------------------|----------------------------------------------------------------|
| 1 | Authentication & Access     | Secure registration, login, session management, RBAC           |
| 2 | Patient Profile Management  | Demographics, medical history, preferences, consent            |
| 3 | AI Psychological Interview  | Conversational AI for initial symptom exploration              |
| 4 | Psychological Classification| 13 validated categories with associated instruments            |
| 5 | Questionnaire Engine        | Import, render, and administer standardized assessments        |
| 6 | Assessment Engine           | Scoring, reverse scoring, severity calculation, interpretation |
| 7 | Therapy Recommendation      | Evidence-based therapy plans based on assessment results       |
| 8 | Daily Therapy               | Daily activities, exercises, journaling, mindfulness           |
| 9 | Progress Tracking           | Longitudinal progress visualization and trend analysis         |
| 10| Reports & Analytics         | Structured reports for patients and administrators             |
| 11| Notifications               | In-app and push notification system                            |
| 12| Admin Dashboard             | User management, analytics, system monitoring                  |
| 13| Risk Detection              | Automated flagging of high-risk indicators                     |
| 14| Android Companion (Future)  | Mobile extension of core platform features                     |

### 2.3 User Classes and Characteristics

#### 2.3.1 Patient

| Attribute       | Detail                                                         |
| --------------- | -------------------------------------------------------------- |
| Description     | Primary end user seeking psychological support                 |
| Technical Level | Low to moderate; expects intuitive, calming interface          |
| Access          | Web browser, future Android app                                |
| Permissions     | Own profile, assessments, therapy plans, conversations, reports|

#### 2.3.2 Administrator

| Attribute       | Detail                                                         |
| --------------- | -------------------------------------------------------------- |
| Description     | Platform operator managing users, content, and system health   |
| Technical Level | Moderate to high                                               |
| Access          | Web browser (admin portal)                                     |
| Permissions     | All system data, user management, analytics, audit logs        |

#### 2.3.3 Psychologist (Future)

| Attribute       | Detail                                                         |
| --------------- | -------------------------------------------------------------- |
| Description     | Licensed professional reviewing AI-generated assessments       |
| Technical Level | Moderate                                                       |
| Access          | Web browser                                                    |
| Permissions     | Assigned patient records, assessments, therapy plans           |

#### 2.3.4 AI Services (System Actor)

| Attribute       | Detail                                                         |
| --------------- | -------------------------------------------------------------- |
| Description     | Internal system performing automated assessment and therapy    |
| Access          | Backend-only via internal API                                  |
| Permissions     | Read patient data, write assessment results, therapy plans     |

### 2.4 Operating Environment

| Component        | Requirement                                              |
| ---------------- | -------------------------------------------------------- |
| Client Browser   | Chrome 90+, Firefox 88+, Safari 14+, Edge 90+           |
| Client Device    | Desktop, tablet, mobile (responsive)                     |
| Server OS        | Linux (Docker containers)                                |
| Runtime          | Node.js 20 LTS, Python 3.11+                            |
| Database         | MongoDB 7.x                                             |
| Cache            | Redis 7.x                                               |
| Container        | Docker Engine 24+, Docker Compose v2                     |
| CI/CD            | GitHub Actions                                           |

### 2.5 Design and Implementation Constraints

- C-1: All questionnaire data SHALL be imported from validated Excel files; no hardcoding.
- C-2: The frontend SHALL NOT communicate directly with Python AI services.
- C-3: The backend architecture SHALL support future Android integration without redesign.
- C-4: All APIs SHALL be versioned (e.g., `/api/v1/`).
- C-5: The system SHALL use TypeScript for all frontend and backend JavaScript code.
- C-6: UI/UX SHALL follow the approved Figma design system.
- C-7: The AI SHALL never claim to independently diagnose mental disorders.

---

## 3. System Architecture

### 3.1 Architectural Style

The system follows a **layered monorepo architecture** with clear separation:

```
psycho-ai/
├── apps/
│   ├── web/                  # React + Vite + TypeScript frontend
│   ├── backend/              # Node.js + Express + TypeScript API server
│   ├── ai-services/          # Python FastAPI AI microservices
│   └── mobile/               # Future: Kotlin Android app
├── packages/
│   ├── shared-types/         # TypeScript type definitions shared across apps
│   ├── ui/                   # Shared UI component library
│   ├── utils/                # Shared utility functions
│   └── config/               # Shared configuration (ESLint, TSConfig, etc.)
├── docs/                     # Project documentation (SRS, PRD, etc.)
├── docker/                   # Docker and Docker Compose configuration
├── infrastructure/           # Cloud / hosting configuration
├── scripts/                  # Build, seed, migration scripts
└── .github/                  # GitHub Actions CI/CD workflows
```

### 3.2 Component Architecture

#### 3.2.1 Frontend (apps/web)

```
apps/web/
├── src/
│   ├── app/                  # App-level configuration, providers, router
│   ├── assets/               # Static assets (images, fonts, icons)
│   ├── components/           # Shared UI components
│   │   ├── common/           # Buttons, inputs, modals, cards
│   │   ├── layout/           # Header, sidebar, footer, page shells
│   │   └── feedback/         # Loaders, toasts, error boundaries
│   ├── features/             # Feature-based modules
│   │   ├── auth/             # Login, register, forgot password
│   │   ├── patient/          # Profile, dashboard, settings
│   │   ├── assessment/       # Questionnaire UI, results display
│   │   ├── therapy/          # Therapy plans, daily activities
│   │   ├── ai-chat/          # AI conversation interface
│   │   ├── progress/         # Charts, trends, history
│   │   ├── reports/          # Report viewer
│   │   └── admin/            # Admin dashboard, user management
│   ├── hooks/                # Custom React hooks
│   ├── services/             # API client functions
│   ├── stores/               # State management (Zustand / Context)
│   ├── types/                # Frontend-specific types
│   ├── utils/                # Frontend-specific utilities
│   └── styles/               # Global styles, theme, Tailwind config
├── public/                   # Static public assets
├── index.html
├── vite.config.ts
├── tailwind.config.ts
└── tsconfig.json
```

#### 3.2.2 Backend (apps/backend)

```
apps/backend/
├── src/
│   ├── app.ts                # Express app setup, middleware registration
│   ├── server.ts             # HTTP server bootstrap
│   ├── config/               # Environment config, constants
│   ├── middleware/            # Auth, validation, rate-limiting, error handler
│   ├── modules/              # Feature modules (Clean Architecture)
│   │   ├── auth/
│   │   │   ├── auth.controller.ts
│   │   │   ├── auth.service.ts
│   │   │   ├── auth.repository.ts
│   │   │   ├── auth.routes.ts
│   │   │   ├── auth.validation.ts
│   │   │   └── auth.types.ts
│   │   ├── patient/
│   │   ├── assessment/
│   │   ├── questionnaire/
│   │   ├── therapy/
│   │   ├── ai/
│   │   ├── report/
│   │   ├── notification/
│   │   └── admin/
│   ├── models/               # Mongoose schemas and models
│   ├── shared/               # Shared utilities, helpers, decorators
│   ├── types/                # Backend-specific types
│   └── database/             # Connection, seeders, migrations
├── tests/                    # Unit and integration tests
├── tsconfig.json
└── package.json
```

#### 3.2.3 AI Services (apps/ai-services)

```
apps/ai-services/
├── app/
│   ├── main.py               # FastAPI application entry point
│   ├── config/               # Settings, environment variables
│   ├── api/
│   │   ├── v1/
│   │   │   ├── conversation.py
│   │   │   ├── symptom.py
│   │   │   ├── classification.py
│   │   │   ├── scoring.py
│   │   │   ├── severity.py
│   │   │   ├── therapy.py
│   │   │   ├── progress.py
│   │   │   ├── risk.py
│   │   │   └── report.py
│   │   └── router.py
│   ├── services/             # Business logic per AI domain
│   │   ├── conversation_agent.py
│   │   ├── symptom_extractor.py
│   │   ├── category_predictor.py
│   │   ├── questionnaire_selector.py
│   │   ├── scoring_engine.py
│   │   ├── severity_engine.py
│   │   ├── therapy_planner.py
│   │   ├── progress_monitor.py
│   │   ├── risk_detector.py
│   │   └── report_generator.py
│   ├── models/               # ML model definitions and loaders
│   ├── schemas/              # Pydantic request/response schemas
│   ├── utils/                # Shared utilities
│   └── data/                 # Reference data, model weights, configs
├── tests/
├── requirements.txt
├── Dockerfile
└── pyproject.toml
```

### 3.3 Communication Patterns

| From             | To               | Protocol       | Auth                  |
| ---------------- | ---------------- | -------------- | --------------------- |
| Web App          | Backend          | HTTPS / REST   | JWT Bearer Token      |
| Android App      | Backend          | HTTPS / REST   | JWT Bearer Token      |
| Backend          | MongoDB          | MongoDB Wire   | Connection String     |
| Backend          | Redis            | Redis Protocol | Connection String     |
| Backend          | AI Services      | HTTP / REST    | Internal API Key      |
| AI Services      | Backend (Callback) | HTTP / REST  | Internal API Key      |

### 3.4 Data Flow — Assessment Lifecycle

```
Patient ──► Web App ──► Backend ──► AI Services
                                        │
                                   Conversation
                                   Symptom Extraction
                                   Category Prediction
                                        │
                                        ▼
                               Questionnaire Selection
                                        │
                        ┌───────────────┘
                        ▼
              Backend selects questionnaire
              from database (Excel-imported)
                        │
                        ▼
              Web App renders questionnaire
              Patient answers questions
                        │
                        ▼
              Backend ──► AI Services
                          Scoring Engine
                          Severity Engine
                              │
                              ▼
                        Therapy Planner
                              │
                              ▼
                        Backend stores results
                        Backend returns to Web App
                              │
                              ▼
                        Patient views results
                        Therapy plan begins
```

---

## 4. Functional Requirements

### 4.1 Module: Authentication (AUTH)

| ID          | Requirement                                                                                   | Priority  |
| ----------- | --------------------------------------------------------------------------------------------- | --------- |
| AUTH-FR-001 | The system SHALL allow patients to register with email, password, and basic profile data.      | Must      |
| AUTH-FR-002 | The system SHALL allow users to log in with email and password.                                | Must      |
| AUTH-FR-003 | The system SHALL issue a JWT access token (short-lived) and a refresh token (long-lived) upon successful authentication. | Must |
| AUTH-FR-004 | The system SHALL allow users to refresh their access token using a valid refresh token.        | Must      |
| AUTH-FR-005 | The system SHALL allow users to log out, invalidating the refresh token.                       | Must      |
| AUTH-FR-006 | The system SHALL support a "Forgot Password" flow using email-based password reset tokens.     | Must      |
| AUTH-FR-007 | The system SHALL enforce password complexity rules (minimum 8 characters, at least one uppercase, one lowercase, one digit, one special character). | Must |
| AUTH-FR-008 | The system SHALL lock accounts after 5 consecutive failed login attempts for 15 minutes.       | Must      |
| AUTH-FR-009 | The system SHALL support role-based access control (RBAC) with roles: Patient, Admin, Psychologist (future). | Must |
| AUTH-FR-010 | The system SHALL log all authentication events (login, logout, failed attempts) to the audit log. | Must   |
| AUTH-FR-011 | The system SHOULD support email verification upon registration.                                 | Should    |
| AUTH-FR-012 | The system MAY support OAuth 2.0 social login (Google) in a future phase.                      | May       |

### 4.2 Module: Patient Profile (PROF)

| ID          | Requirement                                                                                   | Priority  |
| ----------- | --------------------------------------------------------------------------------------------- | --------- |
| PROF-FR-001 | The system SHALL allow patients to create and manage their profile (name, age, gender, contact info). | Must |
| PROF-FR-002 | The system SHALL collect optional medical history (previous diagnoses, medications, allergies).  | Must      |
| PROF-FR-003 | The system SHALL collect patient preferences (language, notification preferences, therapy preferences). | Should |
| PROF-FR-004 | The system SHALL require patient consent acknowledgment before beginning any assessment.        | Must      |
| PROF-FR-005 | The system SHALL allow patients to update their profile at any time.                            | Must      |
| PROF-FR-006 | The system SHALL store emergency contact information.                                           | Must      |
| PROF-FR-007 | The system SHALL allow patients to request account deletion (with data anonymization or purge). | Must      |
| PROF-FR-008 | The system SHALL display a patient dashboard summarizing active therapy, upcoming activities, and recent assessments. | Must |

### 4.3 Module: AI Psychological Interview (AI-INT)

| ID            | Requirement                                                                                   | Priority  |
| ------------- | --------------------------------------------------------------------------------------------- | --------- |
| AI-INT-FR-001 | The system SHALL provide a conversational AI interface that conducts an initial psychological interview. | Must |
| AI-INT-FR-002 | The AI conversation SHALL use empathetic, professional, clinically-informed language.            | Must      |
| AI-INT-FR-003 | The system SHALL extract symptoms and psychological indicators from the conversation.           | Must      |
| AI-INT-FR-004 | The system SHALL predict one or more candidate psychological categories from extracted symptoms. | Must      |
| AI-INT-FR-005 | The system SHALL select appropriate standardized questionnaires based on predicted categories.   | Must      |
| AI-INT-FR-006 | The system SHALL persist the full conversation transcript for clinical reference.                | Must      |
| AI-INT-FR-007 | The AI SHALL include disclaimers that it is an AI assistant and not a licensed professional.     | Must      |
| AI-INT-FR-008 | The AI SHALL escalate to emergency protocols if high-risk indicators are detected (suicidal ideation, self-harm, danger to others). | Must |
| AI-INT-FR-009 | The system SHOULD support conversation context across multiple sessions.                         | Should    |
| AI-INT-FR-010 | The system SHALL stream AI responses in real-time using SSE or WebSocket for a natural conversational feel. | Should |

### 4.4 Module: Psychological Classification (PSYCH)

| ID           | Requirement                                                                                   | Priority  |
| ------------ | --------------------------------------------------------------------------------------------- | --------- |
| PSYCH-FR-001 | The system SHALL maintain a registry of 13 validated psychological categories.                  | Must      |
| PSYCH-FR-002 | Each category SHALL have associated metadata: name, description, symptoms, associated questionnaires, severity levels. | Must |
| PSYCH-FR-003 | Categories SHALL be seeded from the project's validated research data.                          | Must      |
| PSYCH-FR-004 | The system SHALL support adding new categories by an administrator without code changes.        | Should    |
| PSYCH-FR-005 | Each category SHALL map to one or more standardized questionnaires.                             | Must      |

### 4.5 Module: Questionnaire Engine (QUEST)

| ID           | Requirement                                                                                   | Priority  |
| ------------ | --------------------------------------------------------------------------------------------- | --------- |
| QUEST-FR-001 | The system SHALL import questionnaire data from Excel files (`.xlsx`).                          | Must      |
| QUEST-FR-002 | Each imported questionnaire SHALL include: questions, options, scoring values, reverse scoring flags, interpretation rules, severity mappings. | Must |
| QUEST-FR-003 | The system SHALL render questionnaires dynamically from database records — never from hardcoded templates. | Must |
| QUEST-FR-004 | The system SHALL support multiple question types: Likert scale, multiple choice, free text, yes/no. | Must |
| QUEST-FR-005 | The system SHALL validate all questionnaire responses before submission.                        | Must      |
| QUEST-FR-006 | The system SHALL support partial completion (save and resume later).                            | Should    |
| QUEST-FR-007 | The system SHALL display a progress indicator during questionnaire completion.                  | Must      |
| QUEST-FR-008 | The system SHALL record the time taken to complete each questionnaire.                          | Should    |
| QUEST-FR-009 | The system SHALL support questionnaire versioning for longitudinal consistency.                 | Should    |
| QUEST-FR-010 | The system SHALL allow administrators to add/modify/deactivate questionnaires via Excel re-import. | Must   |

### 4.6 Module: Assessment Engine (ASSESS)

| ID            | Requirement                                                                                   | Priority  |
| ------------- | --------------------------------------------------------------------------------------------- | --------- |
| ASSESS-FR-001 | The system SHALL calculate standardized scores from questionnaire responses.                    | Must      |
| ASSESS-FR-002 | The system SHALL correctly apply reverse scoring where specified by the questionnaire.          | Must      |
| ASSESS-FR-003 | The system SHALL map total scores to severity levels as defined by the questionnaire's interpretation rules. | Must |
| ASSESS-FR-004 | The system SHALL generate a structured assessment result containing: raw scores, subscale scores, total score, severity level, interpretation text. | Must |
| ASSESS-FR-005 | The system SHALL persist all assessment results with timestamps for longitudinal tracking.      | Must      |
| ASSESS-FR-006 | The system SHALL support multiple assessments per patient across different categories.          | Must      |
| ASSESS-FR-007 | The system SHALL support re-assessment at configurable intervals to track progress.            | Should    |
| ASSESS-FR-008 | The system SHALL link assessment results to the originating AI conversation session.           | Must      |

### 4.7 Module: Therapy Recommendation (THER)

| ID          | Requirement                                                                                   | Priority  |
| ----------- | --------------------------------------------------------------------------------------------- | --------- |
| THER-FR-001 | The system SHALL generate therapy plans based on assessment results, severity, and patient profile. | Must |
| THER-FR-002 | Therapy plans SHALL include: daily activities, weekly tasks, exercises, meditation, breathing exercises, journaling prompts, reading recommendations, sleep hygiene guidance. | Must |
| THER-FR-003 | The system SHALL personalize therapy plans based on patient preferences and compliance history.  | Should    |
| THER-FR-004 | The system SHALL allow patients to view their current therapy plan and upcoming activities.      | Must      |
| THER-FR-005 | The system SHALL track activity completion and compliance rates.                                | Must      |
| THER-FR-006 | The system SHALL adjust therapy intensity based on progress and compliance.                     | Should    |
| THER-FR-007 | The system SHALL allow patients to provide feedback on therapy activities.                      | Should    |
| THER-FR-008 | The system SHALL support multiple concurrent therapy plans for patients with comorbid conditions.| Should    |

### 4.8 Module: Progress Tracking (PROG)

| ID          | Requirement                                                                                   | Priority  |
| ----------- | --------------------------------------------------------------------------------------------- | --------- |
| PROG-FR-001 | The system SHALL visualize patient progress over time using charts and graphs.                  | Must      |
| PROG-FR-002 | The system SHALL compare assessment scores across multiple sessions.                            | Must      |
| PROG-FR-003 | The system SHALL display therapy compliance rates.                                              | Must      |
| PROG-FR-004 | The system SHALL identify trends (improving, stable, worsening) and surface them to the patient.| Should    |
| PROG-FR-005 | The system SHALL alert when a patient's condition shows significant deterioration.              | Must      |
| PROG-FR-006 | The system SHALL support export of progress data for professional review.                      | Should    |

### 4.9 Module: Reports (RPT)

| ID         | Requirement                                                                                   | Priority  |
| ---------- | --------------------------------------------------------------------------------------------- | --------- |
| RPT-FR-001 | The system SHALL generate structured assessment reports in a printable format (PDF or web view).| Must      |
| RPT-FR-002 | Reports SHALL include: patient demographics, assessment results, severity levels, therapy plan summary, progress charts. | Must |
| RPT-FR-003 | The system SHALL support admin-generated analytics reports (user statistics, assessment distribution, platform usage). | Should |
| RPT-FR-004 | Reports SHALL include timestamps, disclaimers, and AI-generated content labels.                | Must      |
| RPT-FR-005 | The system SHALL allow patients to share reports with healthcare providers.                     | Should    |

### 4.10 Module: Notifications (NOTIF)

| ID           | Requirement                                                                                   | Priority  |
| ------------ | --------------------------------------------------------------------------------------------- | --------- |
| NOTIF-FR-001 | The system SHALL send in-app notifications for: therapy reminders, assessment due dates, system updates. | Must |
| NOTIF-FR-002 | The system SHOULD send email notifications for critical events (account activity, emergency alerts). | Should |
| NOTIF-FR-003 | The system SHALL allow patients to configure notification preferences.                          | Must      |
| NOTIF-FR-004 | The system SHALL support push notifications for the future Android application.                 | Should    |
| NOTIF-FR-005 | The system SHALL queue and retry failed notification deliveries.                                | Should    |

### 4.11 Module: Admin Dashboard (ADMIN)

| ID           | Requirement                                                                                   | Priority  |
| ------------ | --------------------------------------------------------------------------------------------- | --------- |
| ADMIN-FR-001 | The system SHALL provide an admin dashboard for user management (view, search, deactivate users). | Must   |
| ADMIN-FR-002 | The system SHALL display platform-wide analytics (total users, active assessments, completion rates). | Must |
| ADMIN-FR-003 | The system SHALL allow admins to manage questionnaire data (import/update Excel files).         | Must      |
| ADMIN-FR-004 | The system SHALL provide access to audit logs.                                                  | Must      |
| ADMIN-FR-005 | The system SHALL allow admins to manage psychological categories.                               | Should    |
| ADMIN-FR-006 | The system SHALL display emergency alerts requiring attention.                                   | Must      |
| ADMIN-FR-007 | The system SHALL allow admins to manage system settings (rate limits, feature flags).            | Should    |

### 4.12 Module: Risk Detection (RISK)

| ID          | Requirement                                                                                   | Priority  |
| ----------- | --------------------------------------------------------------------------------------------- | --------- |
| RISK-FR-001 | The system SHALL monitor AI conversations and assessment responses for high-risk indicators.    | Must      |
| RISK-FR-002 | High-risk indicators SHALL include: suicidal ideation, self-harm mentions, danger to others, severe scores on critical assessments. | Must |
| RISK-FR-003 | Upon detection, the system SHALL: immediately display crisis resources to the patient, alert the admin team, log the event in `EmergencyAlerts`. | Must |
| RISK-FR-004 | The system SHALL provide configurable risk thresholds.                                          | Should    |
| RISK-FR-005 | The system SHALL never attempt to manage a crisis autonomously — it SHALL direct the patient to emergency services. | Must |

---

## 5. Non-Functional Requirements

### 5.1 Performance

| ID         | Requirement                                                                   | Target              |
| ---------- | ----------------------------------------------------------------------------- | -------------------- |
| NFR-PF-001 | API response time for standard CRUD operations                                | ≤ 200ms (p95)       |
| NFR-PF-002 | AI conversation response latency (first token)                                | ≤ 2 seconds          |
| NFR-PF-003 | Questionnaire rendering time                                                  | ≤ 1 second           |
| NFR-PF-004 | Assessment scoring computation time                                           | ≤ 500ms              |
| NFR-PF-005 | Web application initial load time (LCP)                                       | ≤ 2.5 seconds        |
| NFR-PF-006 | Concurrent users supported                                                    | ≥ 500 simultaneous   |

### 5.2 Scalability

| ID         | Requirement                                                                   |
| ---------- | ----------------------------------------------------------------------------- |
| NFR-SC-001 | The backend SHALL be horizontally scalable behind a load balancer.             |
| NFR-SC-002 | AI services SHALL be independently scalable from the backend.                  |
| NFR-SC-003 | The database SHALL support sharding for future growth.                         |
| NFR-SC-004 | Stateless backend design SHALL enable multi-instance deployment.               |

### 5.3 Availability

| ID         | Requirement                                                                   | Target     |
| ---------- | ----------------------------------------------------------------------------- | ---------- |
| NFR-AV-001 | Target system uptime                                                          | 99.5%      |
| NFR-AV-002 | Planned maintenance windows SHALL not exceed 30 minutes.                       | —          |
| NFR-AV-003 | The system SHALL support zero-downtime deployments via rolling updates.        | —          |

### 5.4 Reliability

| ID         | Requirement                                                                   |
| ---------- | ----------------------------------------------------------------------------- |
| NFR-RL-001 | The system SHALL not lose patient data in the event of a service crash.        |
| NFR-RL-002 | All database writes SHALL be acknowledged before returning success to client.  |
| NFR-RL-003 | The system SHALL implement health checks for all services.                     |
| NFR-RL-004 | Failed AI service calls SHALL be retried with exponential backoff (max 3).     |

### 5.5 Usability

| ID         | Requirement                                                                   |
| ---------- | ----------------------------------------------------------------------------- |
| NFR-US-001 | The interface SHALL be responsive across desktop, tablet, and mobile.          |
| NFR-US-002 | The interface SHALL meet WCAG 2.1 Level AA accessibility standards.            |
| NFR-US-003 | All interactions SHALL provide visual feedback within 100ms.                   |
| NFR-US-004 | Error messages SHALL be user-friendly and actionable.                          |
| NFR-US-005 | The design SHALL follow calming, healthcare-grade aesthetic principles.        |

### 5.6 Maintainability

| ID         | Requirement                                                                   |
| ---------- | ----------------------------------------------------------------------------- |
| NFR-MN-001 | Code coverage for unit tests SHALL be ≥ 80%.                                  |
| NFR-MN-002 | All modules SHALL follow Clean Architecture principles.                       |
| NFR-MN-003 | The system SHALL use TypeScript strict mode in all JS/TS codebases.            |
| NFR-MN-004 | All complex business logic SHALL be documented with inline comments.           |
| NFR-MN-005 | The monorepo SHALL use a workspace manager (npm workspaces or pnpm).           |

### 5.7 Portability

| ID         | Requirement                                                                   |
| ---------- | ----------------------------------------------------------------------------- |
| NFR-PT-001 | The system SHALL be fully containerized using Docker.                          |
| NFR-PT-002 | Environment configuration SHALL use environment variables, not hardcoded values.|
| NFR-PT-003 | The system SHALL be deployable to any Docker-compatible hosting platform.       |

---

## 6. External Interface Requirements

### 6.1 User Interfaces

| Interface          | Description                                                             |
| ------------------ | ----------------------------------------------------------------------- |
| Patient Web App    | React SPA with calming design; assessment flows, chat, therapy, progress|
| Admin Web Portal   | React SPA with data-rich dashboards, user management, analytics         |
| Android App (Future)| Kotlin native app mirroring core patient features                      |

### 6.2 Software Interfaces

| Interface          | Protocol    | Description                                               |
| ------------------ | ----------- | --------------------------------------------------------- |
| MongoDB            | MongoDB Wire| Primary data store for all application data               |
| Redis              | Redis       | Session cache, rate limiting, pub/sub                     |
| SMTP Service       | SMTP/API    | Email delivery (password reset, notifications)            |
| AI Services        | HTTP/REST   | Internal FastAPI services for AI capabilities             |

### 6.3 Communication Interfaces

| Interface     | Protocol     | Description                                                |
| ------------- | ------------ | ---------------------------------------------------------- |
| Client ↔ API  | HTTPS (TLS 1.2+) | All client-server communication                       |
| API ↔ AI      | HTTP         | Internal network (Docker compose network), may use HTTPS in production |
| Real-time     | SSE / WebSocket | AI conversation streaming, notifications             |

---

## 7. Database Requirements

### 7.1 Database Technology

- Primary: **MongoDB 7.x** (document store)
- Cache: **Redis 7.x** (sessions, rate limiting, temporary data)

### 7.2 Collections Schema Overview

| Collection          | Purpose                                              | Key Fields                                                    |
| ------------------- | ---------------------------------------------------- | ------------------------------------------------------------- |
| `users`             | Authentication and base user record                  | email, passwordHash, role, isActive, isVerified, lastLogin    |
| `patientProfiles`   | Extended patient data                                | userId, demographics, medicalHistory, emergencyContact, consent|
| `psychologyCategories` | 13 validated psychological categories             | name, description, symptoms, associatedQuestionnaires         |
| `questionnaires`    | Questionnaire metadata                               | title, categoryId, version, isActive, totalQuestions, scoringMethod |
| `questions`         | Individual questions per questionnaire               | questionnaireId, text, options[], scoringValues[], isReverse, order |
| `assessmentSessions`| A single assessment attempt                          | patientId, categoryId, questionnaireId, status, startedAt, completedAt |
| `assessmentAnswers` | Patient responses per question                       | sessionId, questionId, selectedOption, score, timeTaken       |
| `assessmentResults` | Calculated results                                   | sessionId, rawScore, subscaleScores, totalScore, severity, interpretation |
| `therapyPlans`      | Generated therapy plans                              | patientId, assessmentResultId, activities[], status, startDate, endDate |
| `dailyActivities`   | Individual therapy activities                        | therapyPlanId, type, title, description, scheduledDate, completedAt, feedback |
| `aiConversations`   | AI interview transcripts                             | patientId, messages[], extractedSymptoms[], predictedCategories[], createdAt |
| `notifications`     | User notifications                                   | userId, type, title, message, isRead, createdAt               |
| `reports`           | Generated assessment and analytics reports           | patientId, type, data, generatedAt                            |
| `emergencyAlerts`   | High-risk event records                              | patientId, triggerType, details, status, respondedBy, createdAt |
| `auditLogs`         | System-wide audit trail                              | userId, action, resource, details, ipAddress, timestamp       |

### 7.3 Indexing Strategy

| Collection            | Index                                        | Type      |
| --------------------- | -------------------------------------------- | --------- |
| `users`               | `{ email: 1 }`                               | Unique    |
| `patientProfiles`     | `{ userId: 1 }`                              | Unique    |
| `questions`           | `{ questionnaireId: 1, order: 1 }`           | Compound  |
| `assessmentSessions`  | `{ patientId: 1, createdAt: -1 }`            | Compound  |
| `assessmentResults`   | `{ sessionId: 1 }`                           | Unique    |
| `therapyPlans`        | `{ patientId: 1, status: 1 }`               | Compound  |
| `dailyActivities`     | `{ therapyPlanId: 1, scheduledDate: 1 }`    | Compound  |
| `aiConversations`     | `{ patientId: 1, createdAt: -1 }`           | Compound  |
| `auditLogs`           | `{ userId: 1, timestamp: -1 }`              | Compound  |
| `emergencyAlerts`     | `{ status: 1, createdAt: -1 }`              | Compound  |

### 7.4 Data Retention

| Data Type           | Retention Policy                                              |
| ------------------- | ------------------------------------------------------------- |
| Patient profiles    | Until account deletion + 30-day grace period                  |
| Assessment data     | 5 years (configurable, may vary by jurisdiction)              |
| AI conversations    | 2 years                                                       |
| Audit logs          | 3 years                                                       |
| Emergency alerts    | Indefinite (regulatory compliance)                            |
| Therapy data        | 5 years                                                       |

---

## 8. API Requirements

### 8.1 API Design Principles

- All APIs SHALL be RESTful and versioned under `/api/v1/`
- All request and response bodies SHALL use JSON
- All endpoints SHALL return consistent response envelopes:

```json
{
  "success": true,
  "data": { },
  "message": "Operation successful",
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 100
  }
}
```

Error responses:

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Email is required",
    "details": [ ]
  }
}
```

### 8.2 API Endpoint Overview

#### Authentication

| Method | Endpoint                      | Description                     | Auth Required |
| ------ | ----------------------------- | ------------------------------- | ------------- |
| POST   | `/api/v1/auth/register`       | Register a new patient account  | No            |
| POST   | `/api/v1/auth/login`          | Login and receive tokens        | No            |
| POST   | `/api/v1/auth/refresh`        | Refresh access token            | Refresh Token |
| POST   | `/api/v1/auth/logout`         | Logout and invalidate tokens    | Yes           |
| POST   | `/api/v1/auth/forgot-password`| Initiate password reset         | No            |
| POST   | `/api/v1/auth/reset-password` | Complete password reset          | Reset Token   |
| GET    | `/api/v1/auth/me`             | Get current user profile        | Yes           |

#### Patient

| Method | Endpoint                      | Description                     | Auth Required |
| ------ | ----------------------------- | ------------------------------- | ------------- |
| GET    | `/api/v1/patient/profile`     | Get patient profile             | Patient       |
| PUT    | `/api/v1/patient/profile`     | Update patient profile          | Patient       |
| POST   | `/api/v1/patient/consent`     | Record consent acknowledgment   | Patient       |
| GET    | `/api/v1/patient/dashboard`   | Get dashboard summary           | Patient       |
| DELETE | `/api/v1/patient/account`     | Request account deletion        | Patient       |

#### Assessment

| Method | Endpoint                                   | Description                          | Auth Required |
| ------ | ------------------------------------------ | ------------------------------------ | ------------- |
| GET    | `/api/v1/assessment/categories`            | List all psychological categories    | Patient       |
| GET    | `/api/v1/assessment/questionnaires/:catId`  | Get questionnaires for a category    | Patient       |
| POST   | `/api/v1/assessment/sessions`              | Start a new assessment session       | Patient       |
| GET    | `/api/v1/assessment/sessions/:id`          | Get session details                  | Patient       |
| POST   | `/api/v1/assessment/sessions/:id/answers`  | Submit answers for a session         | Patient       |
| GET    | `/api/v1/assessment/sessions/:id/results`  | Get assessment results               | Patient       |
| GET    | `/api/v1/assessment/history`               | Get patient's assessment history     | Patient       |

#### Therapy

| Method | Endpoint                                   | Description                          | Auth Required |
| ------ | ------------------------------------------ | ------------------------------------ | ------------- |
| GET    | `/api/v1/therapy/plans`                    | Get patient's therapy plans          | Patient       |
| GET    | `/api/v1/therapy/plans/:id`                | Get specific therapy plan            | Patient       |
| GET    | `/api/v1/therapy/daily`                    | Get today's therapy activities       | Patient       |
| PUT    | `/api/v1/therapy/activities/:id/complete`  | Mark an activity as completed        | Patient       |
| POST   | `/api/v1/therapy/activities/:id/feedback`  | Submit feedback for an activity      | Patient       |

#### AI

| Method | Endpoint                                   | Description                          | Auth Required |
| ------ | ------------------------------------------ | ------------------------------------ | ------------- |
| POST   | `/api/v1/ai/conversations`                 | Start a new AI conversation          | Patient       |
| POST   | `/api/v1/ai/conversations/:id/messages`    | Send a message in a conversation     | Patient       |
| GET    | `/api/v1/ai/conversations/:id`             | Get conversation transcript          | Patient       |
| GET    | `/api/v1/ai/conversations`                 | List patient's conversations         | Patient       |

#### Reports

| Method | Endpoint                                   | Description                          | Auth Required |
| ------ | ------------------------------------------ | ------------------------------------ | ------------- |
| GET    | `/api/v1/reports`                          | List patient's reports               | Patient       |
| GET    | `/api/v1/reports/:id`                      | Get a specific report                | Patient       |
| POST   | `/api/v1/reports/:id/share`                | Share report with external provider  | Patient       |

#### Admin

| Method | Endpoint                                   | Description                          | Auth Required |
| ------ | ------------------------------------------ | ------------------------------------ | ------------- |
| GET    | `/api/v1/admin/users`                      | List all users (paginated)           | Admin         |
| GET    | `/api/v1/admin/users/:id`                  | Get user details                     | Admin         |
| PUT    | `/api/v1/admin/users/:id/status`           | Activate / deactivate a user         | Admin         |
| GET    | `/api/v1/admin/analytics`                  | Get platform analytics               | Admin         |
| POST   | `/api/v1/admin/questionnaires/import`      | Import questionnaire from Excel      | Admin         |
| GET    | `/api/v1/admin/audit-logs`                 | Get audit logs (paginated, filtered) | Admin         |
| GET    | `/api/v1/admin/emergency-alerts`           | Get emergency alerts                 | Admin         |
| PUT    | `/api/v1/admin/emergency-alerts/:id`       | Update alert status                  | Admin         |

### 8.3 Internal AI Service API

These endpoints are internal-only, accessible only from the Node.js backend.

| Method | Endpoint                                 | Description                          |
| ------ | ---------------------------------------- | ------------------------------------ |
| POST   | `/ai/v1/conversation/process`            | Process a patient message            |
| POST   | `/ai/v1/symptoms/extract`                | Extract symptoms from conversation   |
| POST   | `/ai/v1/classification/predict`          | Predict psychological categories     |
| POST   | `/ai/v1/questionnaire/select`            | Select questionnaires for categories |
| POST   | `/ai/v1/scoring/calculate`               | Calculate assessment scores          |
| POST   | `/ai/v1/severity/evaluate`               | Evaluate severity from scores        |
| POST   | `/ai/v1/therapy/generate`                | Generate therapy plan                |
| POST   | `/ai/v1/progress/analyze`                | Analyze patient progress             |
| POST   | `/ai/v1/risk/evaluate`                   | Evaluate risk indicators             |
| POST   | `/ai/v1/report/generate`                 | Generate assessment report           |

---

## 9. Security Requirements

| ID         | Requirement                                                                                     | Priority |
| ---------- | ----------------------------------------------------------------------------------------------- | -------- |
| SEC-001    | All passwords SHALL be hashed using bcrypt with a minimum cost factor of 12.                     | Must     |
| SEC-002    | JWT access tokens SHALL expire after 15 minutes.                                                 | Must     |
| SEC-003    | Refresh tokens SHALL expire after 7 days and be stored securely (httpOnly cookie or database).   | Must     |
| SEC-004    | All API endpoints SHALL validate and sanitize input using schema validation (Zod or Joi).        | Must     |
| SEC-005    | The API SHALL implement rate limiting: 100 requests/minute for authenticated users, 20 for unauthenticated. | Must |
| SEC-006    | The API SHALL implement CORS with a strict allowlist of permitted origins.                        | Must     |
| SEC-007    | All sensitive data SHALL be encrypted at rest (database-level encryption).                        | Should   |
| SEC-008    | The system SHALL maintain an immutable audit log of all data access and modifications.            | Must     |
| SEC-009    | The system SHALL use Helmet.js for HTTP security headers.                                         | Must     |
| SEC-010    | Internal AI service endpoints SHALL be authenticated via API key.                                 | Must     |
| SEC-011    | The system SHALL implement request signing or IP whitelisting for AI service communication.       | Should   |
| SEC-012    | Patient data SHALL never appear in application logs.                                              | Must     |
| SEC-013    | The system SHALL support data anonymization for deleted accounts.                                 | Must     |

---

## 10. Constraints and Assumptions

### 10.1 Constraints

- The project uses a monorepo structure; all code lives in a single repository.
- The initial deployment target is Docker Compose on a single server; cloud scaling is a future consideration.
- The AI models may initially use API-based LLMs (e.g., OpenAI API) before transitioning to self-hosted models.
- Budget is limited; prioritize open-source tooling where possible.

### 10.2 Assumptions

- Patients have reliable internet access.
- The project team has access to validated questionnaire Excel files for all 13 categories.
- A domain and SMTP service will be available for deployment.
- The Figma design system is finalized before frontend implementation begins.
- The initial launch targets a single language (English), with i18n infrastructure for future localization.

---

## 11. Appendices

### 11.1 Psychological Categories (13)

The specific categories are defined in the project research files. Examples include (but are not limited to):

1. Depression
2. Anxiety
3. Stress
4. Burnout
5. Insomnia / Sleep Disorders
6. OCD (Obsessive-Compulsive Disorder)
7. ADHD (Attention Deficit Hyperactivity Disorder)
8. PTSD (Post-Traumatic Stress Disorder)
9. Social Anxiety
10. Eating Disorders
11. Substance Use
12. Anger Management
13. Self-Esteem

> [!NOTE]
> The exact list and associated questionnaires are defined in the project's Excel research files and will be finalized during the questionnaire import phase.

### 11.2 Standardized Instruments Referenced

| Instrument | Category              | Items |
| ---------- | --------------------- | ----- |
| PHQ-9      | Depression            | 9     |
| GAD-7      | Anxiety               | 7     |
| PSS-10     | Stress                | 10    |
| MBI        | Burnout               | 22    |
| ISI        | Insomnia              | 7     |
| OCI-R      | OCD                   | 18    |
| ASRS       | ADHD                  | 18    |
| PCL-5      | PTSD                  | 20    |
| LSAS       | Social Anxiety        | 48    |
| EAT-26     | Eating Disorders      | 26    |
| AUDIT      | Substance Use         | 10    |
| STAXI-2    | Anger                 | 57    |
| RSES       | Self-Esteem           | 10    |

### 11.3 Technology Version Targets

| Technology    | Version    |
| ------------- | ---------- |
| Node.js       | 20 LTS     |
| TypeScript    | 5.x        |
| React         | 18.x       |
| Vite          | 5.x        |
| TailwindCSS   | 3.x        |
| Express.js    | 4.x        |
| MongoDB       | 7.x        |
| Redis         | 7.x        |
| Python        | 3.11+      |
| FastAPI       | 0.100+     |
| Docker Engine | 24+        |

---

*End of SRS Document*
