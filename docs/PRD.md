# Product Requirements Document (PRD)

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

1. [Product Overview](#1-product-overview)
2. [Problem Statement](#2-problem-statement)
3. [Product Goals & Success Metrics](#3-product-goals--success-metrics)
4. [Target Users & Personas](#4-target-users--personas)
5. [User Journey Maps](#5-user-journey-maps)
6. [User Stories](#6-user-stories)
7. [Feature Specifications](#7-feature-specifications)
8. [Release Plan & Roadmap](#8-release-plan--roadmap)
9. [Technical Dependencies](#9-technical-dependencies)
10. [Risks & Mitigations](#10-risks--mitigations)
11. [Open Questions](#11-open-questions)
12. [Appendices](#12-appendices)

---

## 1. Product Overview

### 1.1 Vision Statement

PsychoAI is an AI-assisted psychological assessment and digital therapy platform that bridges the gap between initial mental health awareness and professional care. It empowers individuals to understand their psychological well-being through validated assessments, receive personalized therapy recommendations, and track their progress — all while encouraging and facilitating professional psychological support.

### 1.2 Mission

To make psychological self-awareness and evidence-based therapeutic support accessible, affordable, and stigma-free through intelligent technology — while always respecting the irreplaceable role of licensed mental health professionals.

### 1.3 Core Value Proposition

| For                | PsychoAI Provides                                                              |
| ------------------ | ------------------------------------------------------------------------------- |
| **Patients**       | A private, non-judgmental entry point into psychological self-understanding, with guided assessments and daily therapeutic support |
| **Administrators** | A manageable platform with analytics, user oversight, and clinical-grade data integrity |
| **Psychologists** (future) | AI-augmented patient intake, structured assessment data, and therapy progress tracking to enhance clinical practice |

### 1.4 What PsychoAI Is NOT

> [!CAUTION]
> These boundaries are non-negotiable and must be enforced at every level of the product.

- **NOT a diagnostic tool** — The AI does not independently diagnose mental disorders
- **NOT a replacement for therapy** — It supplements, never substitutes, professional care
- **NOT a crisis intervention service** — It detects risk and directs to emergency resources; it does not manage crises
- **NOT a medical device** — It is a wellness and assessment assistance platform
- **NOT an unregulated AI chatbot** — All AI interactions are clinically grounded in validated instruments

---

## 2. Problem Statement

### 2.1 The Problem

Mental health conditions affect an estimated 1 in 4 people globally, yet:

- **Treatment gap**: 50–80% of people with mental health conditions receive no treatment
- **Stigma barrier**: Many individuals avoid seeking help due to social stigma
- **Access barrier**: Professional psychological services are expensive, have long wait times, and are unevenly distributed geographically
- **Awareness gap**: Many people experience symptoms but lack the framework to understand them or know when to seek professional help
- **Continuity gap**: Between therapy sessions, patients often lack structured support for daily therapeutic activities

### 2.2 The Opportunity

An AI-assisted platform can:

- Provide a private, judgment-free space for initial psychological exploration
- Administer clinically validated assessments that would otherwise require a professional appointment
- Offer structured, evidence-based daily therapy activities between professional sessions
- Help patients articulate their experiences more effectively when they do see a professional
- Track progress longitudinally to motivate adherence and demonstrate improvement

### 2.3 Target Outcomes

1. Patients gain self-awareness of their psychological patterns through validated assessments
2. Patients receive actionable, daily therapy activities that improve well-being
3. Patients are appropriately directed toward professional care when needed
4. High-risk situations are immediately detected and escalated to emergency resources
5. The platform generates structured data that can augment professional psychological practice

---

## 3. Product Goals & Success Metrics

### 3.1 Product Goals

| #  | Goal                                                                          | Timeframe     |
| -- | ----------------------------------------------------------------------------- | ------------- |
| G1 | Launch a functional web platform with authentication, assessment, and therapy | Phase 1 (MVP) |
| G2 | Integrate AI conversational interview for intelligent triage                  | Phase 2       |
| G3 | Deliver daily digital therapy with progress tracking                          | Phase 3       |
| G4 | Launch Android companion application                                          | Phase 4       |
| G5 | Implement advanced ML personalization based on aggregated (anonymized) data   | Phase 5       |

### 3.2 Key Performance Indicators (KPIs)

#### Product Health

| KPI                               | Target (Phase 1)  | Target (Phase 3)  |
| --------------------------------- | ----------------- | ----------------- |
| Monthly Active Users (MAU)        | 500               | 5,000             |
| Assessment Completion Rate        | ≥ 75%             | ≥ 85%             |
| Therapy Activity Compliance Rate  | —                 | ≥ 60%             |
| Daily Active Users (DAU) / MAU    | ≥ 15%             | ≥ 30%             |
| User Retention (30-day)           | ≥ 40%             | ≥ 55%             |

#### Technical Health

| KPI                              | Target             |
| -------------------------------- | ------------------- |
| API Uptime                       | ≥ 99.5%            |
| API p95 Latency                  | ≤ 200ms            |
| Error Rate                       | ≤ 0.5%             |
| Deployment Frequency             | ≥ 2 per week       |
| Test Coverage                    | ≥ 80%              |

#### Safety

| KPI                              | Target             |
| -------------------------------- | ------------------- |
| Risk Detection Accuracy          | ≥ 95%              |
| Time to Surface Crisis Resources | ≤ 5 seconds        |
| False Negative Rate (Risk)       | ≤ 1%               |

---

## 4. Target Users & Personas

### 4.1 Persona: Aria — The Curious Self-Explorer

| Attribute       | Detail                                                                   |
| --------------- | ------------------------------------------------------------------------ |
| Age             | 24                                                                       |
| Occupation      | Graduate student                                                         |
| Tech Comfort    | High                                                                     |
| Mental Health   | Experiencing stress and mild anxiety; has never seen a therapist         |
| Motivation      | Wants to understand if what she's feeling is "normal" or needs attention |
| Pain Points     | Stigma, cost, doesn't know where to start                               |
| Expected Value  | Self-awareness, validated assessment, actionable daily exercises          |

**Aria's Story**: *"I've been feeling overwhelmed for months, but I don't know if I'm just stressed or if it's something more. I can't afford a therapist right now, and I wouldn't even know what to say in a first session. I just want to understand what's going on with me."*

### 4.2 Persona: Marco — The Therapy Completer

| Attribute       | Detail                                                                   |
| --------------- | ------------------------------------------------------------------------ |
| Age             | 35                                                                       |
| Occupation      | Marketing Manager                                                        |
| Tech Comfort    | Moderate                                                                 |
| Mental Health   | Completed a round of CBT for depression; stable but wants maintenance    |
| Motivation      | Wants structured daily activities to maintain his progress               |
| Pain Points     | No structured support between therapy sessions; easy to slip back        |
| Expected Value  | Daily therapy exercises, journaling prompts, progress tracking           |

**Marco's Story**: *"My therapist gave me tools, but after our sessions ended, I struggled to stay consistent. I need something that reminds me to practice my exercises every day and shows me I'm making progress."*

### 4.3 Persona: Dr. Priya — The Overloaded Psychologist (Future)

| Attribute       | Detail                                                                   |
| --------------- | ------------------------------------------------------------------------ |
| Age             | 41                                                                       |
| Occupation      | Licensed Clinical Psychologist                                           |
| Tech Comfort    | Moderate                                                                 |
| Mental Health   | N/A (provider)                                                           |
| Motivation      | Wants AI-augmented intake to reduce assessment time                      |
| Pain Points     | Spends 30+ minutes on initial intake; hard to track patient compliance   |
| Expected Value  | Pre-structured assessment data, therapy adherence tracking               |

**Dr. Priya's Story**: *"My waiting list is 3 months long. If patients came in with their assessments already completed and structured, I could focus the session on treatment rather than intake. I'd also love to know if they're actually doing the homework between sessions."*

### 4.4 Persona: Raj — The Platform Admin

| Attribute       | Detail                                                                   |
| --------------- | ------------------------------------------------------------------------ |
| Age             | 29                                                                       |
| Occupation      | Platform Operations Manager                                              |
| Tech Comfort    | High                                                                     |
| Motivation      | Keep the platform running smoothly, monitor safety, manage content       |
| Pain Points     | Needs visibility into user safety events, questionnaire management       |
| Expected Value  | Dashboard with analytics, emergency alerts, user management              |

---

## 5. User Journey Maps

### 5.1 New Patient — First Assessment Journey

```
┌─────────┐   ┌──────────┐   ┌──────────────┐   ┌──────────────┐
│ Landing  │──►│ Register │──►│ Profile Setup│──►│ Consent      │
│ Page     │   │          │   │ (Basic Info) │   │ Acknowledgment│
└─────────┘   └──────────┘   └──────────────┘   └──────┬───────┘
                                                        │
                                                        ▼
┌──────────────┐   ┌──────────────┐   ┌──────────────────────┐
│ Patient      │◄──│ AI Selects   │◄──│ AI Interview         │
│ Dashboard    │   │ Questionnaire│   │ (Symptom Exploration) │
└──────┬───────┘   └──────────────┘   └──────────────────────┘
       │
       ▼
┌──────────────┐   ┌──────────────┐   ┌──────────────┐
│ Questionnaire│──►│ Assessment   │──►│ Results +    │
│ Completion   │   │ Scoring      │   │ Severity     │
└──────────────┘   └──────────────┘   └──────┬───────┘
                                              │
                                              ▼
                                    ┌──────────────────┐
                                    │ Therapy Plan     │
                                    │ Generation       │
                                    └──────┬───────────┘
                                           │
                                           ▼
                                    ┌──────────────────┐
                                    │ Daily Therapy    │
                                    │ Begins           │
                                    └──────────────────┘
```

### 5.2 Returning Patient — Daily Therapy Journey

```
┌─────────┐   ┌──────────────┐   ┌──────────────────┐
│ Login   │──►│ Dashboard    │──►│ Today's           │
│         │   │ (Overview)   │   │ Activities        │
└─────────┘   └──────────────┘   └──────┬───────────┘
                                         │
                          ┌──────────────┼──────────────┐
                          ▼              ▼              ▼
                   ┌────────────┐ ┌────────────┐ ┌────────────┐
                   │ Breathing  │ │ Journaling │ │ Reading    │
                   │ Exercise   │ │ Prompt     │ │ Material   │
                   └─────┬──────┘ └─────┬──────┘ └─────┬──────┘
                         │              │              │
                         ▼              ▼              ▼
                   ┌────────────────────────────────────────┐
                   │ Mark Complete + Optional Feedback       │
                   └───────────────────┬────────────────────┘
                                       │
                                       ▼
                              ┌──────────────────┐
                              │ Progress Updated │
                              │ Compliance +1    │
                              └──────────────────┘
```

### 5.3 Risk Detection Journey

```
┌──────────────────┐   ┌──────────────────┐   ┌──────────────────────┐
│ Patient in AI    │──►│ AI detects       │──►│ Immediate Response:  │
│ Conversation     │   │ high-risk keyword│   │ • Crisis resources   │
│ or Assessment    │   │ or severe score  │   │ • Helpline numbers   │
└──────────────────┘   └──────────────────┘   │ • Encourage prof help│
                                               └──────────┬───────────┘
                                                          │
                                               ┌──────────▼───────────┐
                                               │ Backend:             │
                                               │ • EmergencyAlert     │
                                               │ • Admin notification │
                                               │ • Audit log entry    │
                                               └──────────────────────┘
```

---

## 6. User Stories

### 6.1 Authentication

| ID       | As a...   | I want to...                              | So that...                                        | Priority |
| -------- | --------- | ----------------------------------------- | ------------------------------------------------- | -------- |
| US-A-001 | Patient   | register with my email and password       | I can create an account and access the platform    | Must     |
| US-A-002 | Patient   | log in securely                           | I can access my assessments and therapy plans      | Must     |
| US-A-003 | Patient   | reset my forgotten password               | I can regain access to my account                  | Must     |
| US-A-004 | Patient   | stay logged in across browser sessions    | I don't have to log in every time                  | Must     |
| US-A-005 | Admin     | log in with admin credentials             | I can access the admin dashboard                   | Must     |
| US-A-006 | Patient   | verify my email after registration        | my account is validated and secure                  | Should   |

### 6.2 Patient Profile

| ID       | As a...   | I want to...                              | So that...                                        | Priority |
| -------- | --------- | ----------------------------------------- | ------------------------------------------------- | -------- |
| US-P-001 | Patient   | set up my profile with basic information  | the system can personalize my experience           | Must     |
| US-P-002 | Patient   | add my medical history (optionally)       | assessments consider my background                 | Must     |
| US-P-003 | Patient   | provide consent before assessments        | I understand how my data is used                   | Must     |
| US-P-004 | Patient   | see a dashboard with my status at a glance| I know what to do today and my recent progress     | Must     |
| US-P-005 | Patient   | update my profile at any time             | my information stays current                       | Must     |
| US-P-006 | Patient   | add an emergency contact                  | someone can be notified in an emergency            | Must     |
| US-P-007 | Patient   | delete my account                         | my data is removed from the platform               | Must     |

### 6.3 AI Interview

| ID       | As a...   | I want to...                                      | So that...                                        | Priority |
| -------- | --------- | ------------------------------------------------- | ------------------------------------------------- | -------- |
| US-I-001 | Patient   | chat with an AI that asks about how I'm feeling   | I can express my symptoms in my own words          | Must     |
| US-I-002 | Patient   | receive empathetic, non-judgmental AI responses    | I feel safe and understood                         | Must     |
| US-I-003 | Patient   | know that I'm talking to an AI (not a human)      | there's full transparency about the system         | Must     |
| US-I-004 | Patient   | have the AI suggest relevant assessments for me   | I don't have to guess which questionnaire to take  | Must     |
| US-I-005 | Patient   | see AI responses appear in real-time (streaming)  | the conversation feels natural and responsive      | Should   |
| US-I-006 | Patient   | review my past conversations                      | I can reflect on my journey                        | Should   |

### 6.4 Assessment

| ID       | As a...   | I want to...                                     | So that...                                         | Priority |
| -------- | --------- | ------------------------------------------------ | -------------------------------------------------- | -------- |
| US-Q-001 | Patient   | take a standardized psychological questionnaire  | my mental state is assessed using validated science | Must     |
| US-Q-002 | Patient   | see my progress while completing a questionnaire | I know how much is left                            | Must     |
| US-Q-003 | Patient   | save and resume a questionnaire later            | I can take breaks if needed                        | Should   |
| US-Q-004 | Patient   | view my assessment results with clear severity   | I understand where I stand                         | Must     |
| US-Q-005 | Patient   | see an interpretation of my scores               | the numbers have clinical meaning for me           | Must     |
| US-Q-006 | Patient   | view my assessment history over time             | I can see how my scores change                     | Must     |
| US-Q-007 | Patient   | retake assessments at appropriate intervals      | I can track my progress                            | Should   |

### 6.5 Therapy

| ID       | As a...   | I want to...                                     | So that...                                         | Priority |
| -------- | --------- | ------------------------------------------------ | -------------------------------------------------- | -------- |
| US-T-001 | Patient   | receive a personalized therapy plan              | my activities address my specific needs            | Must     |
| US-T-002 | Patient   | see today's therapy activities                   | I know exactly what to do today                    | Must     |
| US-T-003 | Patient   | mark activities as completed                     | my compliance is tracked                           | Must     |
| US-T-004 | Patient   | do breathing exercises with guided timing        | I practice mindfulness effectively                 | Must     |
| US-T-005 | Patient   | write journal entries with prompted topics       | I reflect on my thoughts and feelings              | Must     |
| US-T-006 | Patient   | receive sleep hygiene recommendations            | my sleep quality improves                          | Should   |
| US-T-007 | Patient   | provide feedback on activities                   | the system can adjust future recommendations       | Should   |

### 6.6 Progress Tracking

| ID       | As a...   | I want to...                                     | So that...                                         | Priority |
| -------- | --------- | ------------------------------------------------ | -------------------------------------------------- | -------- |
| US-G-001 | Patient   | see charts of my assessment scores over time     | I can visualize my progress                        | Must     |
| US-G-002 | Patient   | see my therapy compliance rate                   | I stay motivated to follow my plan                 | Must     |
| US-G-003 | Patient   | receive trend analysis (improving/stable/worsening) | I have context for my trajectory                | Should   |
| US-G-004 | Patient   | export my progress data                          | I can share it with my therapist                   | Should   |

### 6.7 Reports

| ID       | As a...   | I want to...                                     | So that...                                         | Priority |
| -------- | --------- | ------------------------------------------------ | -------------------------------------------------- | -------- |
| US-R-001 | Patient   | generate a printable assessment report           | I can bring it to a professional appointment       | Must     |
| US-R-002 | Patient   | see a summary of my entire journey               | I have a comprehensive view of my mental health    | Should   |
| US-R-003 | Patient   | share my report via secure link                  | my psychologist can review it remotely             | Should   |

### 6.8 Admin

| ID       | As a...   | I want to...                                     | So that...                                         | Priority |
| -------- | --------- | ------------------------------------------------ | -------------------------------------------------- | -------- |
| US-D-001 | Admin     | view a dashboard of platform statistics          | I monitor platform health and growth               | Must     |
| US-D-002 | Admin     | search and manage user accounts                  | I can support users and enforce policies           | Must     |
| US-D-003 | Admin     | import questionnaires from Excel files           | validated instruments are available to patients    | Must     |
| US-D-004 | Admin     | view and respond to emergency alerts             | at-risk patients are handled appropriately         | Must     |
| US-D-005 | Admin     | view audit logs                                  | I can investigate incidents and ensure compliance  | Must     |
| US-D-006 | Admin     | deactivate or reactivate user accounts           | I can enforce terms of service                     | Must     |
| US-D-007 | Admin     | view assessment analytics per category           | I understand which areas are most common           | Should   |

### 6.9 Risk & Safety

| ID       | As a...   | I want to...                                      | So that...                                        | Priority |
| -------- | --------- | ------------------------------------------------- | ------------------------------------------------- | -------- |
| US-S-001 | Patient   | be shown crisis resources if I express distress   | I have access to professional help immediately    | Must     |
| US-S-002 | Admin     | be alerted when a high-risk event occurs          | I can take appropriate action                     | Must     |
| US-S-003 | Patient   | know that the AI won't diagnose me                | I understand the platform's boundaries            | Must     |

---

## 7. Feature Specifications

### 7.1 Feature: Authentication System

#### 7.1.1 Registration Flow

```
User lands on Register page
    │
    ├── Enters: Full Name, Email, Password, Confirm Password
    ├── Client-side validation (real-time)
    │   ├── Email format validation
    │   ├── Password strength indicator
    │   └── Password match check
    │
    ├── Submit
    │   ├── Server validates uniqueness of email
    │   ├── Password hashed with bcrypt (cost 12)
    │   ├── User record created (role: Patient, isActive: true)
    │   ├── Optional: Verification email sent
    │   └── JWT access + refresh tokens issued
    │
    └── Redirect to Profile Setup (onboarding)
```

**UI Requirements**:
- Clean, calming registration form with floating labels
- Real-time field validation with inline feedback
- Password strength meter (weak → strong → very strong)
- Terms of service and privacy policy links
- "Already have an account? Sign in" link

#### 7.1.2 Login Flow

```
User lands on Login page
    │
    ├── Enters: Email, Password
    │
    ├── Submit
    │   ├── Server validates credentials
    │   ├── If failed: increment failedAttempts
    │   │   ├── If failedAttempts ≥ 5: lock account for 15 min
    │   │   └── Return generic "Invalid credentials" error
    │   ├── If success: reset failedAttempts
    │   ├── Issue JWT access token (15 min) + refresh token (7 days)
    │   └── Log authentication event in audit log
    │
    └── Redirect to Dashboard
```

**UI Requirements**:
- Minimalist login form with email and password fields
- "Remember me" toggle (controls refresh token persistence)
- "Forgot password?" link
- "Don't have an account? Register" link
- Loading state during authentication

#### 7.1.3 Password Reset Flow

```
User clicks "Forgot Password"
    │
    ├── Enters email address
    ├── Server generates time-limited reset token (1 hour)
    ├── Email sent with reset link
    │
    └── User clicks link
        ├── Enters new password + confirmation
        ├── Server validates token, updates password
        ├── All existing sessions invalidated
        └── Redirect to login with success message
```

### 7.2 Feature: Patient Dashboard

The patient dashboard is the central hub after login. It provides an at-a-glance summary of the patient's current state.

#### Dashboard Sections

| Section               | Content                                                        | Priority |
| --------------------- | -------------------------------------------------------------- | -------- |
| Welcome Header        | Personalized greeting with name and motivational message       | Must     |
| Today's Activities    | List of today's therapy activities with completion status      | Must     |
| Active Therapy Plan   | Current therapy plan summary with progress bar                 | Must     |
| Recent Assessment     | Last assessment result with severity badge and date            | Must     |
| Quick Actions         | "Start AI Chat", "Take Assessment", "View Progress" buttons   | Must     |
| Mood Trend            | 7-day mood trend mini-chart (when data available)              | Should   |
| Notifications         | Unread notifications badge and preview                         | Must     |
| Streak Counter        | Consecutive days of therapy activity completion                | Should   |

### 7.3 Feature: AI Conversation Interface

#### Interface Layout

```
┌──────────────────────────────────────────────────────┐
│  AI Psychologist Chat                    [History ▼] │
├──────────────────────────────────────────────────────┤
│                                                      │
│  ┌─────────────────────────────────────┐             │
│  │ 🤖 AI: Hello! I'm here to help you │             │
│  │ understand how you're feeling.      │             │
│  │ This is a safe, private space.      │             │
│  │                                     │             │
│  │ I'm an AI assistant, not a licensed │             │
│  │ professional. Let's explore what's  │             │
│  │ been on your mind lately.           │             │
│  └─────────────────────────────────────┘             │
│                                                      │
│             ┌─────────────────────────────────────┐  │
│             │ 👤 I've been feeling really anxious  │  │
│             │ lately, especially at work...        │  │
│             └─────────────────────────────────────┘  │
│                                                      │
│  ┌─────────────────────────────────────┐             │
│  │ 🤖 I hear you. Work-related anxiety │             │
│  │ is very common. Can you tell me     │             │
│  │ more about what specifically at     │             │
│  │ work triggers these feelings?       │             │
│  │ ████████░░░░ (streaming...)         │             │
│  └─────────────────────────────────────┘             │
│                                                      │
├──────────────────────────────────────────────────────┤
│ [💬 Type your message...                    ] [Send] │
├──────────────────────────────────────────────────────┤
│ ⚠️ If you're in crisis, please call 988 or          │
│    text HOME to 741741                               │
└──────────────────────────────────────────────────────┘
```

#### Conversation Behavior

- **Opening**: AI introduces itself, states it's an AI, creates a safe space
- **Exploration**: AI asks open-ended questions about the patient's feelings, symptoms, and daily life
- **Empathy**: Every response acknowledges the patient's feelings before asking follow-ups
- **Symptom Mapping**: Backend extracts symptoms from the conversation in real-time
- **Category Prediction**: After sufficient information (typically 8–15 exchanges), the AI suggests appropriate assessment categories
- **Transition**: AI smoothly transitions from conversation to questionnaire recommendation
- **Risk Monitoring**: Every message is evaluated for risk indicators

### 7.4 Feature: Questionnaire Experience

#### Questionnaire UI

```
┌──────────────────────────────────────────────────────┐
│  PHQ-9 — Depression Assessment          Question 3/9 │
│  ━━━━━━━━━━━━━━━━━━━━━░░░░░░░░░░░░░░░  33%          │
├──────────────────────────────────────────────────────┤
│                                                      │
│  Over the last 2 weeks, how often have you been      │
│  bothered by feeling tired or having little energy?   │
│                                                      │
│  ┌──────────────────────────────────────────────────┐│
│  │ ○  Not at all                               (0) ││
│  │ ○  Several days                             (1) ││
│  │ ●  More than half the days                  (2) ││
│  │ ○  Nearly every day                         (3) ││
│  └──────────────────────────────────────────────────┘│
│                                                      │
│           [← Previous]          [Next →]             │
│                                                      │
│  ┌──────────────────────────────────────────────────┐│
│  │ 💡 Take your time. There are no right or wrong   ││
│  │    answers. Answer based on your recent experience││
│  └──────────────────────────────────────────────────┘│
│                                                      │
│  [Save & Continue Later]                             │
└──────────────────────────────────────────────────────┘
```

#### Assessment Results Display

```
┌──────────────────────────────────────────────────────┐
│  Assessment Results — PHQ-9 (Depression)              │
├──────────────────────────────────────────────────────┤
│                                                      │
│  Your Score: 14 / 27                                 │
│                                                      │
│  ┌──────────────────────────────────────────────────┐│
│  │  0━━━━━5━━━━━10━━━━━▲━━━━20━━━━━27              ││
│  │  None  Mild  Moderate  Mod-Severe  Severe       ││
│  └──────────────────────────────────────────────────┘│
│                                                      │
│  Severity: ██ Moderate                               │
│                                                      │
│  ┌──────────────────────────────────────────────────┐│
│  │ 📋 Interpretation                                ││
│  │ Your score suggests moderate depressive symptoms. ││
│  │ This level typically warrants professional        ││
│  │ evaluation. We recommend speaking with a          ││
│  │ licensed mental health professional.              ││
│  │                                                   ││
│  │ In the meantime, we've prepared a personalized   ││
│  │ therapy plan to support your well-being.          ││
│  └──────────────────────────────────────────────────┘│
│                                                      │
│  [View Therapy Plan]  [Download Report]  [Retake]    │
└──────────────────────────────────────────────────────┘
```

### 7.5 Feature: Daily Therapy Activities

#### Activity Types

| Type               | Description                                                | Duration    |
| ------------------ | ---------------------------------------------------------- | ----------- |
| Breathing Exercise | Guided 4-7-8 or box breathing with visual timer            | 5–10 min    |
| Meditation         | Guided mindfulness or body scan (audio or text)            | 10–15 min   |
| Journaling         | Structured prompt-based writing exercise                   | 10–15 min   |
| Reading            | Curated psychoeducational content                          | 5–10 min    |
| Physical Activity  | Light exercise recommendation                              | 15–30 min   |
| Sleep Hygiene      | Evening routine checklist                                  | 5 min       |
| Cognitive Exercise | Thought challenging or reframing worksheet                 | 10–15 min   |
| Gratitude Practice | Daily gratitude list                                       | 5 min       |

#### Daily Activity View

```
┌──────────────────────────────────────────────────────┐
│  Today's Activities — Monday, August 4               │
│  3 of 5 completed today 🔥 7-day streak!            │
├──────────────────────────────────────────────────────┤
│                                                      │
│  ✅ Morning Breathing (4-7-8)           5 min        │
│     Completed at 7:30 AM                             │
│                                                      │
│  ✅ Gratitude Journal                   5 min        │
│     Completed at 8:15 AM                             │
│                                                      │
│  ✅ Psychoeducation Reading             10 min       │
│     "Understanding Anxiety Triggers"                 │
│     Completed at 12:00 PM                            │
│                                                      │
│  ⬜ Evening Meditation                  15 min       │
│     Body scan for stress relief                      │
│     [Start Now]                                      │
│                                                      │
│  ⬜ Sleep Hygiene Checklist             5 min        │
│     Available after 8:00 PM                          │
│     [View Checklist]                                 │
│                                                      │
├──────────────────────────────────────────────────────┤
│  📊 This Week: ████████░░ 80% compliance            │
└──────────────────────────────────────────────────────┘
```

### 7.6 Feature: Progress Visualization

#### Progress Dashboard

```
┌──────────────────────────────────────────────────────┐
│  My Progress                                         │
├──────────────────────────────────────────────────────┤
│                                                      │
│  Depression (PHQ-9) — Trend: ↓ Improving             │
│  ┌──────────────────────────────────────┐            │
│  │  20 ┤                                │            │
│  │  15 ┤  ●                             │            │
│  │  10 ┤     ●───●                      │            │
│  │   5 ┤            ●───●               │            │
│  │   0 ┤                                │            │
│  │     Jun  Jul  Aug  Sep  Oct          │            │
│  └──────────────────────────────────────┘            │
│                                                      │
│  Therapy Compliance                                  │
│  ┌──────────────────────────────────────┐            │
│  │  This week:  ████████░░  80%         │            │
│  │  This month: ██████░░░░  65%         │            │
│  │  Overall:    ███████░░░  72%         │            │
│  └──────────────────────────────────────┘            │
│                                                      │
│  Completed Activities: 142 total                     │
│  Current Streak: 7 days 🔥                           │
│  Longest Streak: 14 days                             │
│                                                      │
│  [Export Progress Report]                            │
└──────────────────────────────────────────────────────┘
```

### 7.7 Feature: Admin Dashboard

#### Admin Overview

```
┌──────────────────────────────────────────────────────┐
│  Admin Dashboard                        [Raj] [⚙️]   │
├────────────┬─────────────────────────────────────────┤
│            │                                         │
│  📊 Overview│  Platform Statistics                    │
│  👥 Users   │                                         │
│  📋 Assess  │  ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐  │
│  📝 Quest   │  │ 1,247│ │  892 │ │  156 │ │    3 │  │
│  🚨 Alerts  │  │Users │ │Active│ │Today │ │Alerts│  │
│  📜 Logs    │  └──────┘ └──────┘ └──────┘ └──────┘  │
│  ⚙️ Config  │                                         │
│             │  Assessment Distribution (Pie)          │
│             │  User Growth (Line Chart)               │
│             │  Completion Rates (Bar Chart)            │
│             │                                         │
│             │  Recent Emergency Alerts                 │
│             │  ┌────────────────────────────────────┐ │
│             │  │ 🔴 Patient #1042 — Suicidal       │ │
│             │  │    ideation detected — 2 min ago   │ │
│             │  │    [Review] [Acknowledge]           │ │
│             │  └────────────────────────────────────┘ │
│             │                                         │
└────────────┴─────────────────────────────────────────┘
```

---

## 8. Release Plan & Roadmap

### 8.1 Phase 1 — Web Platform Foundation (MVP)

| Milestone   | Features                                                         | Duration     |
| ----------- | ---------------------------------------------------------------- | ------------ |
| M1.1        | Project bootstrap, monorepo setup, CI/CD, Docker                 | 1–2 weeks    |
| M1.2        | Authentication (register, login, reset password, RBAC)           | 1–2 weeks    |
| M1.3        | Patient profile (CRUD, consent, emergency contact)               | 1 week       |
| M1.4        | Questionnaire engine (Excel import, dynamic rendering, scoring)  | 2–3 weeks    |
| M1.5        | Assessment engine (scoring, severity, results display)           | 1–2 weeks    |
| M1.6        | Admin dashboard (user management, questionnaire import, alerts)  | 2 weeks      |
| M1.7        | Basic reports and notifications                                  | 1 week       |

**Phase 1 Exit Criteria**:
- Users can register, log in, complete assessments, and view results
- Admins can manage users and import questionnaires
- All questionnaire data comes from Excel (no hardcoding)
- Risk detection flags high-risk assessment scores
- Test coverage ≥ 80%

### 8.2 Phase 2 — AI Psychological Interview

| Milestone   | Features                                                         | Duration     |
| ----------- | ---------------------------------------------------------------- | ------------ |
| M2.1        | AI conversation service (FastAPI + LLM integration)              | 2–3 weeks    |
| M2.2        | Symptom extraction and category prediction                       | 2–3 weeks    |
| M2.3        | AI chat interface (React, streaming, conversation history)       | 2 weeks      |
| M2.4        | Automated questionnaire selection based on AI analysis           | 1–2 weeks    |
| M2.5        | Risk detection in conversations                                  | 1–2 weeks    |

**Phase 2 Exit Criteria**:
- Patients can have a conversational AI interview
- AI extracts symptoms and suggests appropriate questionnaires
- Conversations are persisted and reviewable
- Risk indicators trigger emergency protocols

### 8.3 Phase 3 — Digital Therapy

| Milestone   | Features                                                         | Duration     |
| ----------- | ---------------------------------------------------------------- | ------------ |
| M3.1        | Therapy plan generation (rule-based + AI-assisted)               | 2–3 weeks    |
| M3.2        | Daily activity system (all activity types)                       | 2–3 weeks    |
| M3.3        | Progress tracking (charts, trends, compliance)                   | 2 weeks      |
| M3.4        | Therapy adjustment based on compliance and progress              | 1–2 weeks    |
| M3.5        | Enhanced reports and export                                      | 1 week       |

**Phase 3 Exit Criteria**:
- Patients receive personalized therapy plans after assessment
- Daily activities are rendered, completable, and tracked
- Progress is visualized with charts and trend analysis
- Therapy intensity adjusts based on compliance

### 8.4 Phase 4 — Android Companion

| Milestone   | Features                                                         | Duration     |
| ----------- | ---------------------------------------------------------------- | ------------ |
| M4.1        | Android project setup (Kotlin, Jetpack Compose, Retrofit)        | 1–2 weeks    |
| M4.2        | Authentication and profile (mirroring web)                       | 1–2 weeks    |
| M4.3        | Daily therapy, mood check-ins, notifications                     | 2–3 weeks    |
| M4.4        | AI chat (mobile-optimized)                                       | 2 weeks      |
| M4.5        | Progress tracking, reports                                       | 1–2 weeks    |

### 8.5 Phase 5 — Advanced ML Personalization

| Milestone   | Features                                                         | Duration     |
| ----------- | ---------------------------------------------------------------- | ------------ |
| M5.1        | Anonymized data pipeline for model training                      | 2–3 weeks    |
| M5.2        | Personalized therapy recommendations (collaborative filtering)   | 3–4 weeks    |
| M5.3        | Predictive severity modeling                                     | 2–3 weeks    |
| M5.4        | Voice conversation (Android)                                     | 3–4 weeks    |

---

## 9. Technical Dependencies

### 9.1 External Dependencies

| Dependency            | Purpose                           | Risk Level | Mitigation                              |
| --------------------- | --------------------------------- | ---------- | --------------------------------------- |
| LLM API (e.g., OpenAI)| AI conversation engine            | High       | Abstract behind interface; plan for self-hosted fallback |
| SMTP Service          | Email delivery                    | Low        | Use reliable provider (SendGrid, SES)   |
| Excel Files           | Questionnaire data source         | Low        | Versioned in repository or admin upload |
| Docker                | Containerization                  | Low        | Industry standard; no alternatives needed |

### 9.2 Internal Dependencies (Module Order)

```
Authentication ── must exist before ──► Patient Profile
Patient Profile ── must exist before ──► Assessment Engine
Assessment Engine ── depends on ──► Questionnaire Engine
AI Conversation ── depends on ──► Assessment Engine + Python AI Services
Therapy Engine ── depends on ──► Assessment Engine
Progress Tracking ── depends on ──► Therapy Engine + Assessment Engine
Reports ── depends on ──► All data-producing modules
Admin Dashboard ── depends on ──► All modules (read access)
```

---

## 10. Risks & Mitigations

| #  | Risk                                                | Severity | Likelihood | Mitigation                                                  |
| -- | --------------------------------------------------- | -------- | ---------- | ----------------------------------------------------------- |
| R1 | AI gives harmful or clinically inappropriate advice | Critical | Medium     | Grounding in validated instruments; risk detection; disclaimers; human review pipeline |
| R2 | Patient data breach                                 | Critical | Low        | Encryption at rest/transit; RBAC; audit logs; pen testing    |
| R3 | False negative on risk detection (missing a crisis) | Critical | Medium     | Err on side of sensitivity; multiple detection layers; regular model evaluation |
| R4 | LLM API downtime or cost escalation                 | High     | Medium     | Abstraction layer; fallback to rule-based triage; cost monitoring |
| R5 | Questionnaire scoring errors                        | High     | Low        | Automated validation against published norms; comprehensive test suite |
| R6 | Patient dependency on AI (avoiding real therapy)    | Medium   | Medium     | Regular prompts to seek professional care; severity-gated escalation |
| R7 | Scope creep                                         | Medium   | High       | Strict adherence to phased roadmap; architectural reviews   |
| R8 | Performance degradation under load                  | Medium   | Medium     | Load testing; horizontal scaling; caching strategy          |
| R9 | Regulatory compliance gaps                          | High     | Medium     | Legal review of health data handling; GDPR/HIPAA-informed design |
| R10| Team knowledge gaps in clinical psychology           | Medium   | Medium     | Advisory board; validated instruments only; no ad-hoc content |

---

## 11. Open Questions

> [!IMPORTANT]
> The following questions should be resolved before or during Phase 1 implementation.

| #  | Question                                                                                              | Impact Area          | Status |
| -- | ----------------------------------------------------------------------------------------------------- | -------------------- | ------ |
| Q1 | Which LLM provider will be used for the AI conversation? (OpenAI, Anthropic, Google, self-hosted?)    | AI Services, Cost    | Open   |
| Q2 | Are the 13 psychological categories finalized, or could additional categories be added before launch? | Database, Assessment | Open   |
| Q3 | Is the Figma design system fully approved and available for developer handoff?                        | Frontend             | Open   |
| Q4 | What is the target deployment infrastructure? (Single server, AWS, GCP, self-hosted?)                | DevOps               | Open   |
| Q5 | Are there specific jurisdictional compliance requirements (HIPAA, GDPR, local regulations)?           | Security, Legal      | Open   |
| Q6 | Should the initial MVP support multiple languages, or English only with i18n infrastructure?          | Frontend, Content    | Open   |
| Q7 | What is the expected concurrent user load at launch?                                                 | Architecture         | Open   |
| Q8 | Will a psychologist review pipeline be included in Phase 1 or deferred?                              | Feature Scope        | Open   |
| Q9 | What SMTP/email service will be used for transactional emails?                                       | Backend, DevOps      | Open   |
| Q10| Are all 13 questionnaire Excel files ready and validated?                                            | Content, Assessment  | Open   |

---

## 12. Appendices

### 12.1 Glossary

| Term                  | Definition                                                                         |
| --------------------- | ---------------------------------------------------------------------------------- |
| Assessment Session    | A single instance of a patient completing a standardized questionnaire              |
| Category              | One of the 13 validated psychological domains (e.g., Depression, Anxiety)           |
| Compliance            | The percentage of therapy activities completed by the patient                       |
| Reverse Scoring       | Scoring method where high option values indicate low symptom presence              |
| Severity Level        | Clinical classification based on total assessment score (e.g., None, Mild, Moderate, Severe) |
| Therapy Plan          | A structured set of daily activities generated based on assessment results          |
| Triage                | The process of categorizing a patient's needs and directing to appropriate assessment|

### 12.2 Referenced Standards

| Standard    | Relevance                                                    |
| ----------- | ------------------------------------------------------------ |
| DSM-5       | Psychological category definitions (reference only)          |
| ICD-11      | International diagnosis codes (reference only)               |
| HIPAA       | US health data privacy (design guidance)                     |
| GDPR        | EU data protection (design guidance)                         |
| WCAG 2.1    | Web accessibility standards                                  |
| ISO 27001   | Information security management (design guidance)            |

### 12.3 Competitive Landscape

| Competitor       | Differentiation                                                              |
| ---------------- | ---------------------------------------------------------------------------- |
| BetterHelp       | PsychoAI focuses on self-assessment + AI triage, not direct therapy delivery |
| Woebot           | PsychoAI uses validated instruments, not general CBT chatbot                 |
| Headspace        | PsychoAI is assessment-driven; Headspace is meditation-focused               |
| MindDoc          | Closest competitor; PsychoAI adds AI interview and therapy generation        |

### 12.4 Success Definition

PsychoAI Phase 1 is successful when:

1. ✅ A patient can register, complete their profile, and take a validated assessment
2. ✅ Assessment results are accurately scored and severity is correctly classified
3. ✅ Questionnaire data is dynamically loaded from imported Excel files
4. ✅ An admin can manage users, import questionnaires, and view emergency alerts
5. ✅ High-risk assessment scores trigger emergency protocols
6. ✅ The platform is secure, accessible, and performant
7. ✅ The architecture supports future AI interview, therapy, and Android integration without redesign

---

*End of PRD Document*
