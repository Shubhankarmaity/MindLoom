# System Design Document

## PsychoAI — AI-Assisted Psychological Assessment and Digital Therapy Platform

| Field            | Value                          |
| ---------------- | ------------------------------ |
| Document Version | 1.0.0                          |
| Date             | 2026-08-02                     |
| Status           | Draft                          |
| Prerequisites    | SRS v1.0.0, PRD v1.0.0        |

---

## Table of Contents

1. [Architecture Overview](#1-architecture-overview)
2. [Component Architecture](#2-component-architecture)
3. [Communication Architecture](#3-communication-architecture)
4. [Authentication & Authorization Architecture](#4-authentication--authorization-architecture)
5. [AI Services Architecture](#5-ai-services-architecture)
6. [Caching Strategy](#6-caching-strategy)
7. [Error Handling Strategy](#7-error-handling-strategy)
8. [Logging & Monitoring](#8-logging--monitoring)
9. [File & Asset Management](#9-file--asset-management)
10. [Deployment Architecture](#10-deployment-architecture)
11. [Scalability Design](#11-scalability-design)
12. [Security Architecture](#12-security-architecture)
13. [Environment Configuration](#13-environment-configuration)

---

## 1. Architecture Overview

### 1.1 Architectural Style

PsychoAI uses a **modular monolith** backend with **separate AI microservices**, all managed within a single monorepo. This provides the simplicity of a monolith for the core business logic while isolating the computationally distinct AI workloads.

```
                    ┌─────────────────────────────────────────────────────┐
                    │                   CLIENTS                          │
                    │                                                     │
                    │  ┌──────────────┐          ┌──────────────┐        │
                    │  │  React SPA   │          │ Android App  │        │
                    │  │  (Vite + TS) │          │  (Future)    │        │
                    │  └──────┬───────┘          └──────┬───────┘        │
                    └─────────┼─────────────────────────┼────────────────┘
                              │                         │
                              │       HTTPS / TLS       │
                              └────────────┬────────────┘
                                           │
                    ┌──────────────────────────────────────────────────────┐
                    │                  REVERSE PROXY                       │
                    │               (Nginx / Traefik)                      │
                    │          SSL Termination, Rate Limiting              │
                    └──────────────────────┬──────────────────────────────┘
                                           │
                    ┌──────────────────────────────────────────────────────┐
                    │              APPLICATION LAYER                       │
                    │                                                      │
                    │  ┌────────────────────────────────────────────────┐  │
                    │  │           Node.js Backend (Express)            │  │
                    │  │                                                │  │
                    │  │  ┌──────────┐ ┌──────────┐ ┌──────────────┐   │  │
                    │  │  │   Auth   │ │ Patient  │ │ Assessment   │   │  │
                    │  │  │  Module  │ │  Module  │ │   Module     │   │  │
                    │  │  └──────────┘ └──────────┘ └──────────────┘   │  │
                    │  │  ┌──────────┐ ┌──────────┐ ┌──────────────┐   │  │
                    │  │  │ Therapy  │ │   AI     │ │   Admin      │   │  │
                    │  │  │  Module  │ │  Proxy   │ │   Module     │   │  │
                    │  │  └──────────┘ └──────────┘ └──────────────┘   │  │
                    │  │  ┌──────────┐ ┌──────────┐ ┌──────────────┐   │  │
                    │  │  │ Report   │ │  Notif   │ │    Risk      │   │  │
                    │  │  │  Module  │ │  Module  │ │   Module     │   │  │
                    │  │  └──────────┘ └──────────┘ └──────────────┘   │  │
                    │  └────────────────────┬───────────────────────────┘  │
                    │                       │                              │
                    │  ┌────────────────────────────────────────────────┐  │
                    │  │         Python AI Services (FastAPI)           │  │
                    │  │                                                │  │
                    │  │  ┌─────────────┐  ┌──────────────────────┐    │  │
                    │  │  │ Conversation│  │ Symptom Extraction   │    │  │
                    │  │  │   Agent     │  │ Category Predictor   │    │  │
                    │  │  └─────────────┘  └──────────────────────┘    │  │
                    │  │  ┌─────────────┐  ┌──────────────────────┐    │  │
                    │  │  │  Scoring    │  │ Therapy Planner      │    │  │
                    │  │  │   Engine    │  │ Progress Monitor     │    │  │
                    │  │  └─────────────┘  └──────────────────────┘    │  │
                    │  │  ┌─────────────┐  ┌──────────────────────┐    │  │
                    │  │  │    Risk     │  │  Report Generator    │    │  │
                    │  │  │  Detector   │  │                      │    │  │
                    │  │  └─────────────┘  └──────────────────────┘    │  │
                    │  └────────────────────────────────────────────────┘  │
                    └──────────────────────────────────────────────────────┘
                                           │
                    ┌──────────────────────────────────────────────────────┐
                    │                  DATA LAYER                          │
                    │                                                      │
                    │  ┌──────────────┐     ┌──────────────┐              │
                    │  │   MongoDB    │     │    Redis     │              │
                    │  │  (Primary)   │     │   (Cache)    │              │
                    │  │              │     │              │              │
                    │  │  • Users     │     │  • Sessions  │              │
                    │  │  • Profiles  │     │  • Rate Lim  │              │
                    │  │  • Assess    │     │  • Token BL  │              │
                    │  │  • Therapy   │     │  • AI Cache  │              │
                    │  │  • AI Convos │     │              │              │
                    │  └──────────────┘     └──────────────┘              │
                    └──────────────────────────────────────────────────────┘
```

### 1.2 Design Principles

| Principle                  | Application                                                          |
| -------------------------- | -------------------------------------------------------------------- |
| Separation of Concerns     | Each module owns its routes, controllers, services, and repositories |
| Dependency Inversion       | Services depend on abstractions (interfaces), not concrete implementations |
| Single Responsibility      | One module = one domain concern                                      |
| Open/Closed                | Extend via new modules; don't modify existing module internals       |
| Interface Segregation      | Clients see only the APIs they need                                  |
| Stateless Backend          | No server-side sessions; JWT + Redis for state                       |
| Fail-Safe Defaults         | Default to deny, require explicit grants                             |
| Defense in Depth           | Multiple security layers (proxy, middleware, service, database)      |

---

## 2. Component Architecture

### 2.1 Frontend Architecture (React)

#### Layer Diagram

```
┌──────────────────────────────────────────────────────┐
│                    PAGES / ROUTES                     │
│     /login  /dashboard  /assessment  /therapy  ...   │
├──────────────────────────────────────────────────────┤
│                  FEATURE MODULES                     │
│  ┌─────────┐ ┌──────────┐ ┌───────────┐ ┌────────┐ │
│  │  Auth   │ │ Patient  │ │Assessment │ │Therapy │ │
│  │ Feature │ │ Feature  │ │  Feature  │ │Feature │ │
│  └─────────┘ └──────────┘ └───────────┘ └────────┘ │
├──────────────────────────────────────────────────────┤
│                 SHARED COMPONENTS                    │
│    Button  Input  Card  Modal  Toast  Chart  ...    │
├──────────────────────────────────────────────────────┤
│                    SERVICES                          │
│  ┌────────────┐ ┌──────────────┐ ┌───────────────┐  │
│  │ API Client │ │ Auth Service │ │ Storage Svc   │  │
│  │  (Axios)   │ │ (JWT mgmt)   │ │ (LocalStorage)│  │
│  └────────────┘ └──────────────┘ └───────────────┘  │
├──────────────────────────────────────────────────────┤
│                STATE MANAGEMENT                      │
│  ┌────────────┐ ┌──────────────┐ ┌───────────────┐  │
│  │  Auth      │ │  Patient     │ │  UI State     │  │
│  │  Store     │ │  Store       │ │  Store        │  │
│  │ (Zustand)  │ │ (Zustand)    │ │ (Zustand)     │  │
│  └────────────┘ └──────────────┘ └───────────────┘  │
├──────────────────────────────────────────────────────┤
│                   FOUNDATION                         │
│  React 18 │ React Router │ Framer Motion │ Three.js │
│  TypeScript │ TailwindCSS │ Axios │ Recharts       │
└──────────────────────────────────────────────────────┘
```

#### Key Frontend Decisions

| Decision                     | Choice                | Rationale                                           |
| ---------------------------- | --------------------- | --------------------------------------------------- |
| State Management             | Zustand               | Lightweight, minimal boilerplate, TypeScript-first   |
| API Client                   | Axios                 | Interceptors for auth, retry, and error handling     |
| Routing                      | React Router v6       | Industry standard, nested routes, lazy loading       |
| Animation                    | Framer Motion         | Declarative, performant, excellent DX                |
| Charts                       | Recharts              | React-native, responsive, composable                 |
| Forms                        | React Hook Form + Zod | Performant, schema validation, TypeScript integration|
| Styling                      | TailwindCSS           | Per project requirements; utility-first, consistent  |
| 3D / Visual Effects          | Three.js              | Landing page visuals, calming ambient effects        |
| Bundler                      | Vite                  | Fast HMR, ESBuild, optimized production builds       |

#### Routing Structure

```typescript
// App-level route structure
/                          → Landing Page
/auth/login                → Login
/auth/register             → Register
/auth/forgot-password      → Forgot Password
/auth/reset-password/:token → Reset Password

/patient/                  → Patient Layout (authenticated)
  /patient/dashboard       → Patient Dashboard
  /patient/profile         → Profile Management
  /patient/profile/setup   → Onboarding Profile Setup

/assessment/               → Assessment Layout
  /assessment/categories   → Category Selection
  /assessment/session/:id  → Active Questionnaire
  /assessment/results/:id  → Assessment Results
  /assessment/history      → Assessment History

/therapy/                  → Therapy Layout
  /therapy/plans           → Therapy Plans
  /therapy/daily           → Today's Activities
  /therapy/activity/:id    → Activity Detail

/ai/                       → AI Layout
  /ai/chat                 → New / Active Conversation
  /ai/chat/:id             → Specific Conversation
  /ai/history              → Conversation History

/progress/                 → Progress Dashboard
/reports/                  → Reports List
/reports/:id               → Report Detail

/admin/                    → Admin Layout (admin-only)
  /admin/dashboard         → Admin Dashboard
  /admin/users             → User Management
  /admin/users/:id         → User Detail
  /admin/questionnaires    → Questionnaire Management
  /admin/alerts            → Emergency Alerts
  /admin/audit-logs        → Audit Logs
  /admin/settings          → System Settings
```

### 2.2 Backend Architecture (Node.js)

#### Module Structure Pattern

Every backend module follows this consistent internal architecture:

```
modules/<moduleName>/
├── <module>.controller.ts    # HTTP request handling, input extraction, response formatting
├── <module>.service.ts       # Business logic, orchestration, validation
├── <module>.repository.ts    # Data access layer (Mongoose operations)
├── <module>.routes.ts        # Express router definition
├── <module>.validation.ts    # Zod schemas for request validation
├── <module>.types.ts         # Module-specific TypeScript types
└── <module>.test.ts          # Unit tests for the module
```

#### Request Lifecycle

```
Client Request
    │
    ▼
┌─────────────────┐
│   Nginx/Proxy   │  SSL termination, static file serving
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Express App    │
│                 │
│  Global Middleware (executed in order):
│  ├── Helmet         (security headers)
│  ├── CORS           (origin validation)
│  ├── Body Parser    (JSON parsing, size limits)
│  ├── Rate Limiter   (Redis-backed)
│  ├── Request ID     (UUID per request)
│  ├── Request Logger (structured logging)
│  └── Error Handler  (global catch-all)
│                 │
│  Route Middleware:
│  ├── authenticate   (JWT verification)
│  ├── authorize      (role checking)
│  └── validate       (Zod schema validation)
│                 │
│  ┌──────────────────────┐
│  │    Controller        │  ← Extracts params, calls service, formats response
│  │         │            │
│  │    ┌────▼──────┐     │
│  │    │  Service   │    │  ← Business logic, orchestration
│  │    │     │      │    │
│  │    │  ┌──▼────┐ │    │
│  │    │  │ Repo  │ │    │  ← MongoDB operations via Mongoose
│  │    │  └───────┘ │    │
│  │    └────────────┘    │
│  └──────────────────────┘
│                 │
└─────────────────┘
         │
         ▼
   Response Envelope
   { success, data, message, meta }
```

#### Backend Dependency Flow

```
Routes → Controller → Service → Repository → Model
                         │
                         ├──→ AI Service Client (HTTP)
                         ├──→ Redis Client (cache)
                         ├──→ Email Service (SMTP)
                         └──→ Other Module Services (internal)
```

> [!IMPORTANT]
> Cross-module communication happens ONLY at the **service layer**. A controller never calls another module's repository directly. A service may import another module's service.

### 2.3 AI Services Architecture (Python)

#### Service Isolation

Each AI capability is an independent service class with its own endpoint:

```
┌────────────────────────────────────────────────────────┐
│                 FastAPI Application                      │
│                                                         │
│  ┌──────────────────────────────────────────────────┐  │
│  │              API Router (v1)                      │  │
│  │                                                   │  │
│  │  /conversation/process   → ConversationAgent      │  │
│  │  /symptoms/extract       → SymptomExtractor       │  │
│  │  /classification/predict → CategoryPredictor      │  │
│  │  /questionnaire/select   → QuestionnaireSelector  │  │
│  │  /scoring/calculate      → ScoringEngine          │  │
│  │  /severity/evaluate      → SeverityEngine         │  │
│  │  /therapy/generate       → TherapyPlanner         │  │
│  │  /progress/analyze       → ProgressMonitor        │  │
│  │  /risk/evaluate          → RiskDetector           │  │
│  │  /report/generate        → ReportGenerator        │  │
│  └──────────────────────────────────────────────────┘  │
│                                                         │
│  ┌──────────────────────────────────────────────────┐  │
│  │              Shared Infrastructure                │  │
│  │                                                   │  │
│  │  • LLM Client (abstraction over provider APIs)    │  │
│  │  • Model Registry (load/cache ML models)          │  │
│  │  • Prompt Templates (versioned, parameterized)    │  │
│  │  • Response Parsers (structured output extraction)│  │
│  │  • API Key Auth Middleware                        │  │
│  │  • Request Validation (Pydantic)                  │  │
│  │  • Health Check Endpoint                          │  │
│  └──────────────────────────────────────────────────┘  │
└────────────────────────────────────────────────────────┘
```

#### LLM Abstraction Layer

```python
# Abstraction to avoid vendor lock-in
class LLMProvider(Protocol):
    async def generate(self, prompt: str, **kwargs) -> str: ...
    async def stream(self, prompt: str, **kwargs) -> AsyncIterator[str]: ...

class OpenAIProvider(LLMProvider): ...
class AnthropicProvider(LLMProvider): ...
class LocalModelProvider(LLMProvider): ...  # Future: self-hosted

# Factory selects provider from config
llm = LLMProviderFactory.create(settings.LLM_PROVIDER)
```

---

## 3. Communication Architecture

### 3.1 Synchronous Communication (REST)

All standard operations use REST over HTTPS:

```
Client ──[HTTPS/REST]──► Backend ──[HTTP/REST]──► AI Services
```

### 3.2 Real-Time Communication (SSE)

AI conversation streaming uses Server-Sent Events (SSE):

```
Client ──[POST]──► Backend ──[POST]──► AI Service
                                           │
                                    (streams tokens)
                                           │
Client ◄──[SSE]──── Backend ◄──[SSE]────── AI Service
```

**Why SSE over WebSocket?**
- Simpler implementation (HTTP/1.1 compatible)
- Automatic reconnection built into browser API
- Sufficient for server-to-client streaming (AI responses)
- No need for bidirectional real-time (patient types, submits, waits)

### 3.3 Internal Service Communication

```
┌──────────────────┐                    ┌──────────────────┐
│  Node.js Backend │                    │  Python AI Svc   │
│                  │                    │                  │
│  AI Module       │   HTTP REST        │  FastAPI         │
│  ┌────────────┐  │  ┌────────────┐   │  ┌────────────┐  │
│  │ AI Service │──┼──│ Internal   │───┼──│ API Router │  │
│  │  Client    │  │  │ API Key    │   │  │            │  │
│  └────────────┘  │  │ Header:    │   │  └────────────┘  │
│                  │  │ X-Internal │   │                  │
│                  │  │ -API-Key   │   │                  │
│                  │  └────────────┘   │                  │
└──────────────────┘                    └──────────────────┘

Communication Rules:
  ✅ Backend → AI Services (always)
  ❌ Client → AI Services (never)
  ❌ AI Services → Database (never — returns data to backend)
```

### 3.4 Event Flow — Complete Assessment Lifecycle

```
Phase 1: AI Interview
─────────────────────
Client                    Backend                   AI Services
  │                          │                          │
  │── POST /ai/conversations─►│                          │
  │                          │── POST /ai/v1/convo ────►│
  │◄── SSE: AI greeting ────│◄── SSE: response ────────│
  │                          │                          │
  │── POST .../messages ────►│                          │
  │                          │── POST /ai/v1/convo ────►│
  │                          │── POST /ai/v1/symptoms ─►│
  │◄── SSE: AI response ────│◄── SSE + symptoms ───────│
  │                          │                          │
  │  ... (8-15 exchanges) ...│                          │
  │                          │                          │
  │                          │── POST /ai/v1/classify ─►│
  │                          │◄── categories ───────────│
  │                          │── POST /ai/v1/quest ────►│
  │                          │◄── questionnaire IDs ────│
  │◄── recommendation ──────│                          │
  │                          │                          │

Phase 2: Assessment
───────────────────
  │── POST /assessment/sessions ─►│                    │
  │◄── session + questions ───────│                    │
  │                               │                    │
  │── POST .../answers ──────────►│                    │
  │                               │── POST /scoring ──►│
  │                               │◄── scores ────────│
  │                               │── POST /severity ─►│
  │                               │◄── severity ──────│
  │                               │── POST /risk ─────►│
  │                               │◄── risk eval ─────│
  │◄── results + severity ────────│                    │

Phase 3: Therapy
────────────────
  │── GET /therapy/plans ────────►│                    │
  │   (if none exist)             │── POST /therapy ──►│
  │                               │◄── plan ──────────│
  │◄── therapy plan ──────────────│                    │
```

---

## 4. Authentication & Authorization Architecture

### 4.1 Token Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    TOKEN LIFECYCLE                            │
│                                                              │
│  Login/Register                                              │
│       │                                                      │
│       ▼                                                      │
│  ┌────────────────┐     ┌─────────────────┐                 │
│  │ Access Token   │     │ Refresh Token   │                 │
│  │                │     │                 │                 │
│  │ JWT (signed)   │     │ Opaque UUID     │                 │
│  │ TTL: 15 min    │     │ TTL: 7 days     │                 │
│  │ Contains:      │     │ Stored in:      │                 │
│  │  • userId      │     │  • Redis        │                 │
│  │  • role        │     │  • httpOnly     │                 │
│  │  • email       │     │    cookie       │                 │
│  │                │     │                 │                 │
│  │ Sent in:       │     │ Sent in:        │                 │
│  │  Authorization │     │  Cookie or      │                 │
│  │  Bearer header │     │  Request body   │                 │
│  └───────┬────────┘     └────────┬────────┘                 │
│          │                       │                          │
│     Token Expires           Token Valid?                     │
│          │                       │                          │
│          ▼                   ┌───▼───┐                      │
│     Client calls         Yes │       │ No                   │
│     /auth/refresh ──────────►│ Redis │──► 401 Unauthorized  │
│          │                   └───────┘                      │
│          ▼                                                  │
│     New Access Token                                        │
│     (Refresh token rotated)                                 │
└─────────────────────────────────────────────────────────────┘
```

### 4.2 Token Blacklisting (Logout)

```
Logout Request
    │
    ├── Add refresh token to Redis blacklist
    │   Key: `blacklist:refresh:<tokenId>`
    │   TTL: remaining token lifetime
    │
    ├── Add access token JTI to Redis blacklist
    │   Key: `blacklist:access:<jti>`
    │   TTL: 15 minutes (access token lifetime)
    │
    └── Client clears local token storage
```

### 4.3 Role-Based Access Control (RBAC)

```typescript
enum Role {
  PATIENT = 'patient',
  ADMIN = 'admin',
  PSYCHOLOGIST = 'psychologist', // Future
}

// Middleware usage
router.get('/admin/users', authenticate, authorize(Role.ADMIN), controller.listUsers);
router.get('/patient/profile', authenticate, authorize(Role.PATIENT), controller.getProfile);
router.get('/assessment/results/:id', authenticate, authorize(Role.PATIENT, Role.PSYCHOLOGIST), controller.getResults);
```

#### Permission Matrix

| Resource                   | Patient | Admin | Psychologist |
| -------------------------- | ------- | ----- | ------------ |
| Own profile                | RW      | R     | R (assigned) |
| Other profiles             | —       | R     | R (assigned) |
| Own assessments            | RW      | R     | R (assigned) |
| All assessments            | —       | R     | —            |
| Own therapy plan           | RW      | R     | R (assigned) |
| AI conversations (own)     | RW      | R     | R (assigned) |
| Questionnaire management   | —       | RW    | —            |
| User management            | —       | RW    | —            |
| Audit logs                 | —       | R     | —            |
| Emergency alerts           | —       | RW    | R            |
| Analytics                  | —       | R     | —            |
| System settings            | —       | RW    | —            |

---

## 5. AI Services Architecture

### 5.1 Pipeline Architecture

The AI services form a directed acyclic pipeline. Each service is independently callable but they chain logically:

```
                    ┌──────────────────────┐
                    │  Conversation Agent  │
                    │  (Maintains context, │
                    │   generates empathic │
                    │   responses)         │
                    └──────────┬───────────┘
                               │
                    ┌──────────▼───────────┐
                    │  Symptom Extractor   │
                    │  (NLP extraction of  │
                    │   symptoms from text)│
                    └──────────┬───────────┘
                               │
                    ┌──────────▼───────────┐
                    │  Category Predictor  │
                    │  (Maps symptoms to   │
                    │   1+ of 13 categories│
                    └──────────┬───────────┘
                               │
                    ┌──────────▼───────────┐
                    │  Questionnaire       │
                    │  Selector            │
                    │  (Picks validated    │
                    │   instruments)       │
                    └──────────┬───────────┘
                               │
              ┌────────────────┼────────────────┐
              │                │                │
   ┌──────────▼──────┐ ┌──────▼──────┐ ┌───────▼──────┐
   │ Scoring Engine  │ │  Severity   │ │    Risk      │
   │ (Calculate raw  │ │   Engine    │ │  Detector    │
   │  + subscale     │ │  (Map to    │ │ (Flag high   │
   │  scores)        │ │   levels)   │ │  risk)       │
   └─────────────────┘ └─────────────┘ └──────────────┘
              │                │
              └────────┬───────┘
                       │
            ┌──────────▼───────────┐
            │   Therapy Planner   │
            │   (Generate plan    │
            │    based on results)│
            └──────────┬──────────┘
                       │
            ┌──────────▼───────────┐
            │  Progress Monitor   │
            │  (Analyze trends,   │
            │   adjust therapy)   │
            └──────────┬──────────┘
                       │
            ┌──────────▼───────────┐
            │  Report Generator   │
            │  (Structured output │
            │   for patient/admin)│
            └─────────────────────┘
```

### 5.2 Prompt Engineering Strategy

```
┌─────────────────────────────────────────────────┐
│              PROMPT ARCHITECTURE                 │
│                                                  │
│  ┌──────────────────────────────────────────┐   │
│  │          System Prompt (Static)          │   │
│  │  • Role definition (AI psychologist)     │   │
│  │  • Behavioral constraints               │   │
│  │  • Ethical guidelines                    │   │
│  │  • Output format requirements            │   │
│  │  • Risk detection instructions           │   │
│  └──────────────────────────────────────────┘   │
│                      +                           │
│  ┌──────────────────────────────────────────┐   │
│  │       Context Prompt (Per-Session)       │   │
│  │  • Patient profile (anonymized metadata) │   │
│  │  • Conversation history (last N turns)   │   │
│  │  • Extracted symptoms so far             │   │
│  │  • Current conversation phase            │   │
│  └──────────────────────────────────────────┘   │
│                      +                           │
│  ┌──────────────────────────────────────────┐   │
│  │        User Prompt (Per-Message)         │   │
│  │  • Patient's latest message              │   │
│  └──────────────────────────────────────────┘   │
│                      =                           │
│  ┌──────────────────────────────────────────┐   │
│  │           LLM Response                   │   │
│  │  • Structured JSON (parsed)              │   │
│  │    {                                     │   │
│  │      reply: "...",                       │   │
│  │      extracted_symptoms: [...],          │   │
│  │      risk_flags: [...],                  │   │
│  │      conversation_phase: "..."           │   │
│  │    }                                     │   │
│  └──────────────────────────────────────────┘   │
└─────────────────────────────────────────────────┘
```

### 5.3 Model Fallback Strategy

```
Primary: LLM API (OpenAI / Anthropic / Google)
    │
    ├── Available? ─── Yes ──► Use primary
    │
    └── No (timeout / rate limit / error)
         │
         ▼
    Secondary: Cached response patterns
    (for common conversation flows)
         │
         ├── Match found? ─── Yes ──► Use cached response
         │
         └── No
              │
              ▼
         Tertiary: Rule-based fallback
         (template responses + explicit escalation)
         "I'm having trouble processing right now.
          Would you like to proceed directly to
          a questionnaire, or try again in a moment?"
```

---

## 6. Caching Strategy

### 6.1 Redis Cache Layers

| Cache Layer         | Key Pattern                        | TTL         | Use Case                              |
| ------------------- | ---------------------------------- | ----------- | ------------------------------------- |
| Session             | `session:<userId>`                 | 15 min      | Active user session data              |
| Refresh Tokens      | `refresh:<tokenId>`                | 7 days      | Token lookup for refresh flow         |
| Token Blacklist     | `blacklist:<type>:<id>`            | Token TTL   | Logout invalidation                   |
| Rate Limiting       | `ratelimit:<ip>:<endpoint>`        | 1 min       | Request throttling                    |
| Questionnaire Cache | `quest:<questionnaireId>:<version>`| 24 hours    | Frequently accessed questionnaire data|
| Category Cache      | `categories:all`                   | 12 hours    | Psychological categories list         |
| Dashboard Cache     | `dashboard:<userId>`               | 5 min       | Patient dashboard aggregation         |
| AI Conversation     | `aiconvo:<conversationId>:context` | 2 hours     | Active conversation context window    |

### 6.2 Cache Invalidation Rules

```
Questionnaire updated by admin
    → Invalidate quest:<questionnaireId>:*
    → Invalidate categories:all

Assessment completed
    → Invalidate dashboard:<userId>

Therapy activity completed
    → Invalidate dashboard:<userId>

User profile updated
    → Invalidate session:<userId>
```

---

## 7. Error Handling Strategy

### 7.1 Error Classification

```typescript
// Base application error
class AppError extends Error {
  constructor(
    public statusCode: number,
    public code: string,
    public message: string,
    public details?: unknown,
    public isOperational: boolean = true
  ) {
    super(message);
  }
}

// Specific error types
class ValidationError extends AppError {
  constructor(details: ZodError) {
    super(400, 'VALIDATION_ERROR', 'Request validation failed', details.issues);
  }
}

class AuthenticationError extends AppError {
  constructor(message = 'Authentication required') {
    super(401, 'AUTHENTICATION_ERROR', message);
  }
}

class AuthorizationError extends AppError {
  constructor(message = 'Insufficient permissions') {
    super(403, 'AUTHORIZATION_ERROR', message);
  }
}

class NotFoundError extends AppError {
  constructor(resource: string) {
    super(404, 'NOT_FOUND', `${resource} not found`);
  }
}

class ConflictError extends AppError {
  constructor(message: string) {
    super(409, 'CONFLICT', message);
  }
}

class RateLimitError extends AppError {
  constructor() {
    super(429, 'RATE_LIMITED', 'Too many requests. Please try again later.');
  }
}

class AIServiceError extends AppError {
  constructor(service: string, details?: unknown) {
    super(502, 'AI_SERVICE_ERROR', `AI service "${service}" unavailable`, details);
  }
}
```

### 7.2 Global Error Handler

```
Error Occurs
    │
    ├── Is it an AppError (operational)?
    │   ├── Yes → Return structured error response with appropriate status code
    │   └── No  → Log full stack trace, return generic 500 response
    │
    ├── Is it a Mongoose ValidationError?
    │   └── Convert to AppError(400) with field-level details
    │
    ├── Is it a JWT Error?
    │   └── Convert to AuthenticationError(401)
    │
    └── Is it an unknown error?
        └── Log everything, return 500 with generic message
            Never expose internal details to the client
```

### 7.3 AI Service Error Handling

```
Backend calls AI Service
    │
    ├── Timeout (10s default)?
    │   └── Retry with exponential backoff (1s, 2s, 4s) — max 3 attempts
    │       └── All retries failed → Return AIServiceError to client
    │
    ├── 4xx from AI Service?
    │   └── Log warning, return appropriate client error
    │
    ├── 5xx from AI Service?
    │   └── Retry with exponential backoff
    │       └── All retries failed → Activate fallback strategy
    │
    └── Network error?
        └── Retry once, then return AIServiceError
```

---

## 8. Logging & Monitoring

### 8.1 Logging Architecture

```
┌──────────────────────────────────────────────────────┐
│                  STRUCTURED LOGGING                   │
│                                                       │
│  Logger: Winston (Node.js) / Loguru (Python)         │
│                                                       │
│  Log Format: JSON                                     │
│  {                                                    │
│    "timestamp": "2026-08-02T12:00:00Z",              │
│    "level": "info",                                   │
│    "service": "backend",                              │
│    "requestId": "uuid-v4",                            │
│    "userId": "masked-id",                             │
│    "action": "assessment.complete",                   │
│    "duration": 245,                                   │
│    "message": "Assessment completed successfully"     │
│  }                                                    │
│                                                       │
│  Log Levels:                                          │
│    error   → System failures, unhandled exceptions    │
│    warn    → Degraded operations, fallbacks activated │
│    info    → Business events (login, assessment, etc) │
│    debug   → Detailed flow tracing (dev only)         │
│                                                       │
│  Output:                                              │
│    Development → Console (pretty-printed)             │
│    Production  → File (JSON) + stdout (for Docker)    │
└──────────────────────────────────────────────────────┘
```

### 8.2 Audit Logging

Audit logs are a **separate concern** from application logs. They capture business-significant events with immutable records in MongoDB:

```typescript
interface AuditLogEntry {
  userId: string;
  action: AuditAction;        // LOGIN, LOGOUT, PROFILE_UPDATE, ASSESSMENT_START, etc.
  resource: string;            // 'user', 'assessment', 'therapy', etc.
  resourceId?: string;
  details?: Record<string, unknown>;  // Never contains PII
  ipAddress: string;
  userAgent: string;
  timestamp: Date;
}
```

### 8.3 Health Checks

```
GET /health              → Basic liveness check
GET /health/ready        → Readiness check (DB + Redis + AI Services)

Response:
{
  "status": "healthy",
  "version": "1.0.0",
  "uptime": 86400,
  "checks": {
    "mongodb": { "status": "up", "latency": 2 },
    "redis": { "status": "up", "latency": 1 },
    "aiServices": { "status": "up", "latency": 45 }
  }
}
```

---

## 9. File & Asset Management

### 9.1 Excel Import Pipeline

```
Admin uploads .xlsx file
    │
    ▼
┌──────────────────────┐
│  Multer middleware    │  Max size: 10MB
│  (file upload)       │  Allowed: .xlsx, .xls
└──────────┬───────────┘
           │
           ▼
┌──────────────────────┐
│  ExcelJS Parser      │  Parse worksheets
│                      │  Validate structure:
│  Expected columns:   │    ✓ Question text
│    • Question        │    ✓ Options (A-E)
│    • Option A-E      │    ✓ Score values
│    • Score A-E       │    ✓ Reverse flag
│    • Reverse (Y/N)   │    ✓ Interpretation
│    • Interpretation  │
│    • Severity        │
└──────────┬───────────┘
           │
           ▼
┌──────────────────────┐
│  Validation Layer    │
│                      │
│  • All required      │
│    columns present?  │
│  • Score values      │
│    are numeric?      │
│  • No empty          │
│    question text?    │
│  • Severity ranges   │
│    are valid?        │
└──────────┬───────────┘
           │
    ┌──────┴──────┐
    │             │
  Valid       Invalid
    │             │
    ▼             ▼
 Upsert       Return
 to MongoDB   detailed
 (versioned)  error report
```

---

## 10. Deployment Architecture

### 10.1 Docker Compose (Development & Initial Production)

```yaml
# Logical container topology
services:
  nginx:           # Reverse proxy, SSL, static files
    ports: [80, 443]
    depends_on: [backend, web]

  web:             # React SPA (served by nginx in prod, Vite dev server in dev)
    build: ./apps/web

  backend:         # Node.js Express API
    build: ./apps/backend
    depends_on: [mongodb, redis]
    environment: [DB_URI, REDIS_URL, AI_SERVICE_URL, JWT_SECRET, ...]

  ai-services:     # Python FastAPI
    build: ./apps/ai-services
    depends_on: [backend]
    environment: [LLM_API_KEY, INTERNAL_API_KEY, ...]

  mongodb:         # MongoDB 7
    volumes: [mongo-data]

  redis:           # Redis 7
    volumes: [redis-data]

volumes:
  mongo-data:
  redis-data:
```

### 10.2 Network Architecture

```
┌──────────────────────────────────────────────────────┐
│                Docker Compose Network                 │
│                                                       │
│  ┌────────┐    ┌─────────┐    ┌──────────────────┐   │
│  │  nginx │───►│ backend │───►│  ai-services     │   │
│  │  :80   │    │  :5000  │    │  :8000           │   │
│  │  :443  │    └────┬────┘    └──────────────────┘   │
│  └────────┘         │                                 │
│                     ├───►┌─────────┐                  │
│                     │    │ mongodb │                  │
│                     │    │  :27017 │                  │
│                     │    └─────────┘                  │
│                     │                                 │
│                     └───►┌─────────┐                  │
│                          │  redis  │                  │
│                          │  :6379  │                  │
│                          └─────────┘                  │
│                                                       │
│  Only nginx exposes ports to the host.               │
│  All other services communicate internally.          │
└──────────────────────────────────────────────────────┘
```

### 10.3 CI/CD Pipeline (GitHub Actions)

```
Push to main / PR created
    │
    ▼
┌──────────────────┐
│  Lint & Format   │  ESLint, Prettier, Ruff (Python)
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│  Type Check      │  tsc --noEmit, mypy (Python)
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│  Unit Tests      │  Vitest (frontend), Jest (backend), pytest (AI)
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│  Integration     │  API tests against Docker Compose test environment
│  Tests           │
└────────┬─────────┘
         │
         ▼ (main branch only)
┌──────────────────┐
│  Docker Build    │  Build all service images
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│  Deploy          │  Push images, docker compose up on target
└──────────────────┘
```

---

## 11. Scalability Design

### 11.1 Horizontal Scaling Readiness

| Component       | Scaling Strategy                                                      |
| --------------- | --------------------------------------------------------------------- |
| Backend         | Stateless; scale by adding instances behind load balancer             |
| AI Services     | Independent scaling; GPU instances for future self-hosted models      |
| MongoDB         | Replica set for HA; sharding for future horizontal scaling            |
| Redis           | Redis Sentinel for HA; Redis Cluster for future scaling               |
| Static Assets   | CDN (future)                                                          |

### 11.2 Stateless Design Checklist

- [x] No server-side sessions (JWT + Redis)
- [x] No file uploads stored on local filesystem (use object storage or DB)
- [x] No in-memory state that can't be rebuilt from database
- [x] Request IDs passed through headers (not generated from server state)
- [x] All configuration from environment variables

---

## 12. Security Architecture

### 12.1 Defense in Depth Layers

```
Layer 1: Network
├── Nginx: SSL termination, rate limiting, IP filtering
├── Docker: Internal network isolation
└── Firewall: Only ports 80/443 exposed

Layer 2: Application
├── Helmet.js: Security headers (CSP, HSTS, X-Frame-Options)
├── CORS: Strict origin allowlist
├── Rate Limiter: Redis-backed per-IP and per-user limits
└── Input Validation: Zod schemas on all endpoints

Layer 3: Authentication
├── JWT: Short-lived access tokens (15 min)
├── Refresh Tokens: httpOnly cookies, token rotation
├── Password: bcrypt (cost 12)
└── Account Lockout: 5 failures → 15 min lock

Layer 4: Authorization
├── RBAC: Role-based middleware on every route
├── Resource ownership: Users can only access their own data
└── Admin escalation: Separate admin routes with strict checks

Layer 5: Data
├── MongoDB: At-rest encryption, authentication enabled
├── Redis: Password-protected, no external access
├── PII: Never logged, never in error responses
└── Audit: Immutable audit trail of all data operations
```

### 12.2 Sensitive Data Handling

```
Patient data classification:
  HIGH sensitivity:  Medical history, assessment results, AI conversations
  MEDIUM sensitivity: Profile data, therapy plans, activity logs
  LOW sensitivity:    Notification preferences, UI settings

Rules:
  • HIGH data → Encrypted at rest, accessed only via authenticated API
  • All patient data → Never appears in logs (use masked IDs)
  • Assessment data → Only accessible by owning patient + admin
  • AI conversations → Stored encrypted, accessible by owning patient + admin
  • Export/share → Explicit patient consent required per action
```

---

## 13. Environment Configuration

### 13.1 Environment Variables

```bash
# ──── Application ────
NODE_ENV=production|development|test
PORT=5000
API_VERSION=v1

# ──── Database ────
MONGODB_URI=mongodb://user:pass@host:27017/psychoai
MONGODB_DB_NAME=psychoai

# ──── Redis ────
REDIS_URL=redis://:password@host:6379

# ──── JWT ────
JWT_ACCESS_SECRET=<256-bit-secret>
JWT_REFRESH_SECRET=<256-bit-secret>
JWT_ACCESS_EXPIRY=15m
JWT_REFRESH_EXPIRY=7d

# ──── AI Services ────
AI_SERVICE_URL=http://ai-services:8000
AI_INTERNAL_API_KEY=<internal-api-key>
LLM_PROVIDER=openai|anthropic|google
LLM_API_KEY=<provider-api-key>

# ──── Email ────
SMTP_HOST=smtp.provider.com
SMTP_PORT=587
SMTP_USER=<email>
SMTP_PASS=<password>
EMAIL_FROM=noreply@psychoai.com

# ──── Security ────
CORS_ORIGINS=https://psychoai.com,http://localhost:5173
RATE_LIMIT_WINDOW_MS=60000
RATE_LIMIT_MAX_REQUESTS=100
BCRYPT_SALT_ROUNDS=12

# ──── Frontend (.env) ────
VITE_API_URL=http://localhost:5000/api/v1
VITE_APP_NAME=PsychoAI
```

### 13.2 Configuration Hierarchy

```
Environment Variables (highest priority)
    │
    ▼
.env.<NODE_ENV> file (e.g., .env.production)
    │
    ▼
.env file (default values)
    │
    ▼
config/defaults.ts (code-level defaults, lowest priority)
```

> [!WARNING]
> `.env` files containing secrets MUST be in `.gitignore`. Only `.env.example` with placeholder values is committed to the repository.

---

*End of System Design Document*
