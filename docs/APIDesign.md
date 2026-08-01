# API Design Document

## PsychoAI — AI-Assisted Psychological Assessment and Digital Therapy Platform

| Field            | Value                          |
| ---------------- | ------------------------------ |
| Document Version | 1.0.0                          |
| Date             | 2026-08-02                     |
| Status           | Draft                          |
| Base URL         | `/api/v1`                      |
| Prerequisites    | SRS v1.0.0, Database Design v1.0 |

---

## Table of Contents

1. [API Conventions](#1-api-conventions)
2. [Authentication API](#2-authentication-api)
3. [Patient API](#3-patient-api)
4. [Assessment API](#4-assessment-api)
5. [Therapy API](#5-therapy-api)
6. [AI Conversation API](#6-ai-conversation-api)
7. [Reports API](#7-reports-api)
8. [Notifications API](#8-notifications-api)
9. [Admin API](#9-admin-api)
10. [Internal AI Service API](#10-internal-ai-service-api)
11. [Health Check API](#11-health-check-api)
12. [Error Catalogue](#12-error-catalogue)
13. [Rate Limiting](#13-rate-limiting)

---

## 1. API Conventions

### 1.1 Base URL

```
Production:  https://api.psychoai.com/api/v1
Development: http://localhost:5000/api/v1
```

### 1.2 Request Headers

| Header          | Value                          | Required | Context              |
| --------------- | ------------------------------ | -------- | -------------------- |
| Content-Type    | `application/json`             | Yes      | All POST/PUT/PATCH   |
| Authorization   | `Bearer <access_token>`        | Yes      | Authenticated routes |
| X-Request-ID    | UUID v4                        | No       | Client-generated, for tracing |
| Accept-Language | `en`                           | No       | Future i18n support  |

### 1.3 Response Envelope

All API responses follow a consistent envelope structure:

#### Success Response

```json
{
  "success": true,
  "data": { ... },
  "message": "Operation completed successfully",
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 150,
    "totalPages": 8
  }
}
```

- `data` — The response payload (object or array)
- `message` — Human-readable success message
- `meta` — Present only for paginated responses

#### Error Response

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Request validation failed",
    "details": [
      {
        "field": "email",
        "message": "Invalid email format"
      }
    ]
  }
}
```

### 1.4 Pagination

Paginated endpoints accept:

| Parameter | Type   | Default | Max  | Description                 |
| --------- | ------ | ------- | ---- | --------------------------- |
| `page`    | number | 1       | —    | Page number (1-indexed)     |
| `limit`   | number | 20      | 100  | Items per page              |
| `sortBy`  | string | varies  | —    | Field name to sort by       |
| `sortOrder` | string | `desc` | —   | `asc` or `desc`             |

### 1.5 Filtering

List endpoints support query parameter filtering:

```
GET /api/v1/admin/users?role=patient&isActive=true&search=john
GET /api/v1/assessment/history?categoryId=abc123&status=completed
```

### 1.6 Date Format

All dates use ISO 8601: `2026-08-02T12:00:00.000Z`

### 1.7 HTTP Status Codes Used

| Code | Meaning                 | When Used                                    |
| ---- | ----------------------- | -------------------------------------------- |
| 200  | OK                      | Successful GET, PUT, PATCH, DELETE            |
| 201  | Created                 | Successful POST that creates a resource       |
| 204  | No Content              | Successful DELETE with no response body       |
| 400  | Bad Request             | Validation errors, malformed request          |
| 401  | Unauthorized            | Missing or invalid authentication             |
| 403  | Forbidden               | Authenticated but insufficient permissions    |
| 404  | Not Found               | Resource does not exist                       |
| 409  | Conflict                | Duplicate resource (e.g., email already exists)|
| 422  | Unprocessable Entity    | Valid syntax but invalid semantics            |
| 429  | Too Many Requests       | Rate limit exceeded                           |
| 500  | Internal Server Error   | Unexpected server error                       |
| 502  | Bad Gateway             | AI service unavailable                        |
| 503  | Service Unavailable     | System under maintenance                      |

---

## 2. Authentication API

### 2.1 Register

```
POST /api/v1/auth/register
```

**Auth Required**: No

**Request Body**:
```json
{
  "firstName": "Aria",
  "lastName": "Sharma",
  "email": "aria@example.com",
  "password": "SecureP@ss123",
  "confirmPassword": "SecureP@ss123"
}
```

**Validation Rules**:
| Field           | Rules                                                                    |
| --------------- | ------------------------------------------------------------------------ |
| firstName       | Required, string, 2–50 chars, trimmed                                    |
| lastName        | Required, string, 2–50 chars, trimmed                                    |
| email           | Required, valid email format, lowercase, unique                          |
| password        | Required, min 8 chars, 1 uppercase, 1 lowercase, 1 digit, 1 special     |
| confirmPassword | Required, must match password                                            |

**Success Response** `201 Created`:
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "64a1b2c3d4e5f6a7b8c9d0e1",
      "email": "aria@example.com",
      "firstName": "Aria",
      "lastName": "Sharma",
      "role": "patient",
      "isActive": true,
      "isVerified": false,
      "createdAt": "2026-08-02T12:00:00.000Z"
    },
    "tokens": {
      "accessToken": "eyJhbGciOiJIUzI1NiIs...",
      "refreshToken": "d4e5f6a7-b8c9-d0e1-f2a3-b4c5d6e7f8a9",
      "expiresIn": 900
    }
  },
  "message": "Registration successful"
}
```

**Error Responses**:
| Code | Error Code          | When                                  |
| ---- | ------------------- | ------------------------------------- |
| 400  | VALIDATION_ERROR    | Invalid input fields                  |
| 409  | EMAIL_EXISTS        | Email already registered              |

---

### 2.2 Login

```
POST /api/v1/auth/login
```

**Auth Required**: No

**Request Body**:
```json
{
  "email": "aria@example.com",
  "password": "SecureP@ss123"
}
```

**Success Response** `200 OK`:
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "64a1b2c3d4e5f6a7b8c9d0e1",
      "email": "aria@example.com",
      "firstName": "Aria",
      "lastName": "Sharma",
      "role": "patient",
      "isActive": true,
      "isVerified": true,
      "lastLoginAt": "2026-08-02T12:00:00.000Z"
    },
    "tokens": {
      "accessToken": "eyJhbGciOiJIUzI1NiIs...",
      "refreshToken": "d4e5f6a7-b8c9-d0e1-f2a3-b4c5d6e7f8a9",
      "expiresIn": 900
    }
  },
  "message": "Login successful"
}
```

**Error Responses**:
| Code | Error Code          | When                                  |
| ---- | ------------------- | ------------------------------------- |
| 400  | VALIDATION_ERROR    | Missing email or password             |
| 401  | INVALID_CREDENTIALS | Wrong email or password               |
| 423  | ACCOUNT_LOCKED      | Too many failed attempts              |
| 403  | ACCOUNT_DEACTIVATED | Account has been deactivated by admin |

---

### 2.3 Refresh Token

```
POST /api/v1/auth/refresh
```

**Auth Required**: No (requires refresh token)

**Request Body**:
```json
{
  "refreshToken": "d4e5f6a7-b8c9-d0e1-f2a3-b4c5d6e7f8a9"
}
```

**Success Response** `200 OK`:
```json
{
  "success": true,
  "data": {
    "tokens": {
      "accessToken": "eyJhbGciOiJIUzI1NiIs...(new)",
      "refreshToken": "new-refresh-token-uuid",
      "expiresIn": 900
    }
  },
  "message": "Token refreshed successfully"
}
```

> [!NOTE]
> Refresh token rotation: The old refresh token is invalidated and a new one is issued. This prevents token reuse attacks.

**Error Responses**:
| Code | Error Code            | When                                |
| ---- | --------------------- | ----------------------------------- |
| 401  | INVALID_REFRESH_TOKEN | Token expired, blacklisted, or invalid |

---

### 2.4 Logout

```
POST /api/v1/auth/logout
```

**Auth Required**: Yes

**Request Body**:
```json
{
  "refreshToken": "d4e5f6a7-b8c9-d0e1-f2a3-b4c5d6e7f8a9"
}
```

**Success Response** `200 OK`:
```json
{
  "success": true,
  "data": null,
  "message": "Logged out successfully"
}
```

---

### 2.5 Forgot Password

```
POST /api/v1/auth/forgot-password
```

**Auth Required**: No

**Request Body**:
```json
{
  "email": "aria@example.com"
}
```

**Success Response** `200 OK`:
```json
{
  "success": true,
  "data": null,
  "message": "If an account with that email exists, a password reset link has been sent"
}
```

> [!IMPORTANT]
> Always return 200 regardless of whether the email exists. This prevents email enumeration attacks.

---

### 2.6 Reset Password

```
POST /api/v1/auth/reset-password
```

**Auth Required**: No (requires reset token)

**Request Body**:
```json
{
  "token": "reset-token-from-email",
  "password": "NewSecureP@ss456",
  "confirmPassword": "NewSecureP@ss456"
}
```

**Success Response** `200 OK`:
```json
{
  "success": true,
  "data": null,
  "message": "Password reset successful. Please log in with your new password."
}
```

---

### 2.7 Get Current User

```
GET /api/v1/auth/me
```

**Auth Required**: Yes

**Success Response** `200 OK`:
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "64a1b2c3d4e5f6a7b8c9d0e1",
      "email": "aria@example.com",
      "firstName": "Aria",
      "lastName": "Sharma",
      "role": "patient",
      "isActive": true,
      "isVerified": true,
      "createdAt": "2026-08-02T12:00:00.000Z",
      "lastLoginAt": "2026-08-02T12:00:00.000Z"
    }
  },
  "message": "User retrieved successfully"
}
```

---

## 3. Patient API

### 3.1 Get Patient Profile

```
GET /api/v1/patient/profile
```

**Auth Required**: Patient

**Success Response** `200 OK`:
```json
{
  "success": true,
  "data": {
    "profile": {
      "id": "64a1b2c3d4e5f6a7b8c9d0e2",
      "userId": "64a1b2c3d4e5f6a7b8c9d0e1",
      "dateOfBirth": "1998-03-15",
      "gender": "female",
      "phone": "+91-9876543210",
      "address": {
        "city": "Mumbai",
        "state": "Maharashtra",
        "country": "IN"
      },
      "occupation": "Graduate Student",
      "educationLevel": "masters",
      "medicalHistory": {
        "previousDiagnoses": [],
        "currentMedications": [],
        "allergies": [],
        "isUnderProfessionalCare": false,
        "notes": ""
      },
      "emergencyContact": {
        "name": "Rohan Sharma",
        "relationship": "Brother",
        "phone": "+91-9876543211",
        "email": "rohan@example.com"
      },
      "preferences": {
        "language": "en",
        "notificationEnabled": true,
        "emailNotifications": true,
        "therapyPreferences": {
          "preferredTime": "morning",
          "activityTypes": ["breathing", "journaling", "meditation"]
        }
      },
      "consentGiven": true,
      "consentDate": "2026-08-02T12:00:00.000Z",
      "profileCompleteness": 85,
      "onboardingCompleted": true
    }
  }
}
```

---

### 3.2 Update Patient Profile

```
PUT /api/v1/patient/profile
```

**Auth Required**: Patient

**Request Body** (partial update — send only changed fields):
```json
{
  "dateOfBirth": "1998-03-15",
  "gender": "female",
  "phone": "+91-9876543210",
  "address": {
    "city": "Mumbai",
    "state": "Maharashtra",
    "country": "IN"
  },
  "occupation": "Graduate Student",
  "medicalHistory": {
    "previousDiagnoses": ["Mild anxiety (2024)"],
    "isUnderProfessionalCare": false
  },
  "emergencyContact": {
    "name": "Rohan Sharma",
    "relationship": "Brother",
    "phone": "+91-9876543211"
  },
  "preferences": {
    "therapyPreferences": {
      "preferredTime": "morning",
      "activityTypes": ["breathing", "journaling"]
    }
  }
}
```

**Success Response** `200 OK`:
```json
{
  "success": true,
  "data": {
    "profile": { ... }
  },
  "message": "Profile updated successfully"
}
```

---

### 3.3 Record Consent

```
POST /api/v1/patient/consent
```

**Auth Required**: Patient

**Request Body**:
```json
{
  "consentGiven": true,
  "consentText": "I acknowledge that PsychoAI is an AI-assisted tool and not a substitute for professional mental health care..."
}
```

**Success Response** `200 OK`:
```json
{
  "success": true,
  "data": {
    "consentGiven": true,
    "consentDate": "2026-08-02T12:00:00.000Z"
  },
  "message": "Consent recorded successfully"
}
```

---

### 3.4 Get Patient Dashboard

```
GET /api/v1/patient/dashboard
```

**Auth Required**: Patient

**Success Response** `200 OK`:
```json
{
  "success": true,
  "data": {
    "dashboard": {
      "greeting": "Good morning, Aria",
      "todayActivities": {
        "total": 5,
        "completed": 3,
        "activities": [
          {
            "id": "act_001",
            "title": "Morning Breathing (4-7-8)",
            "type": "breathing",
            "status": "completed",
            "estimatedMinutes": 5,
            "completedAt": "2026-08-02T07:30:00.000Z"
          },
          {
            "id": "act_004",
            "title": "Evening Meditation",
            "type": "meditation",
            "status": "pending",
            "estimatedMinutes": 15,
            "scheduledTime": "evening"
          }
        ]
      },
      "activeTherapyPlan": {
        "id": "plan_001",
        "title": "Anxiety Management Plan",
        "category": "Anxiety",
        "compliance": 72,
        "daysRemaining": 14,
        "currentStreak": 7
      },
      "latestAssessment": {
        "id": "result_001",
        "questionnaire": "GAD-7",
        "category": "Anxiety",
        "score": 10,
        "maxScore": 21,
        "severity": "Moderate",
        "date": "2026-07-28T10:00:00.000Z",
        "trend": "improving"
      },
      "unreadNotifications": 2,
      "quickActions": [
        { "label": "Start AI Chat", "route": "/ai/chat" },
        { "label": "Take Assessment", "route": "/assessment/categories" },
        { "label": "View Progress", "route": "/progress" }
      ]
    }
  }
}
```

---

### 3.5 Request Account Deletion

```
DELETE /api/v1/patient/account
```

**Auth Required**: Patient

**Request Body**:
```json
{
  "password": "SecureP@ss123",
  "reason": "No longer need the service",
  "confirmation": "DELETE MY ACCOUNT"
}
```

**Success Response** `200 OK`:
```json
{
  "success": true,
  "data": {
    "deletionScheduled": true,
    "gracePeriodDays": 30,
    "deletionDate": "2026-09-01T12:00:00.000Z"
  },
  "message": "Account deletion scheduled. You have 30 days to reactivate."
}
```

---

## 4. Assessment API

### 4.1 List Categories

```
GET /api/v1/assessment/categories
```

**Auth Required**: Patient

**Success Response** `200 OK`:
```json
{
  "success": true,
  "data": {
    "categories": [
      {
        "id": "cat_001",
        "name": "Depression",
        "slug": "depression",
        "shortDescription": "Persistent feelings of sadness and hopelessness",
        "icon": "cloud-rain",
        "color": "#6366f1",
        "riskLevel": "high",
        "questionnairesCount": 1,
        "displayOrder": 1
      },
      {
        "id": "cat_002",
        "name": "Anxiety",
        "slug": "anxiety",
        "shortDescription": "Excessive worry, nervousness, and fear",
        "icon": "activity",
        "color": "#f59e0b",
        "riskLevel": "high",
        "questionnairesCount": 1,
        "displayOrder": 2
      }
    ]
  }
}
```

---

### 4.2 Get Questionnaires for Category

```
GET /api/v1/assessment/questionnaires/:categoryId
```

**Auth Required**: Patient

**Success Response** `200 OK`:
```json
{
  "success": true,
  "data": {
    "category": {
      "id": "cat_002",
      "name": "Anxiety"
    },
    "questionnaires": [
      {
        "id": "quest_001",
        "title": "Generalized Anxiety Disorder 7-item Scale",
        "abbreviation": "GAD-7",
        "description": "A brief self-report measure of generalized anxiety",
        "totalQuestions": 7,
        "estimatedMinutes": 5,
        "version": 1,
        "source": "Spitzer et al., 2006"
      }
    ]
  }
}
```

---

### 4.3 Start Assessment Session

```
POST /api/v1/assessment/sessions
```

**Auth Required**: Patient

**Pre-conditions**: Patient must have `consentGiven === true`

**Request Body**:
```json
{
  "questionnaireId": "quest_001",
  "triggeredBy": "self-selected",
  "conversationId": "convo_001"
}
```

**Success Response** `201 Created`:
```json
{
  "success": true,
  "data": {
    "session": {
      "id": "session_001",
      "questionnaireId": "quest_001",
      "categoryId": "cat_002",
      "status": "in-progress",
      "totalQuestions": 7,
      "currentQuestionIndex": 0,
      "startedAt": "2026-08-02T12:00:00.000Z",
      "expiresAt": "2026-08-02T14:00:00.000Z"
    },
    "questionnaire": {
      "title": "GAD-7",
      "instructions": "Over the last 2 weeks, how often have you been bothered by the following problems?",
      "timeframeText": "Over the last 2 weeks"
    },
    "questions": [
      {
        "id": "q_001",
        "text": "Feeling nervous, anxious, or on edge",
        "questionType": "likert",
        "order": 0,
        "options": [
          { "label": "Not at all", "value": 0 },
          { "label": "Several days", "value": 1 },
          { "label": "More than half the days", "value": 2 },
          { "label": "Nearly every day", "value": 3 }
        ],
        "isRequired": true
      }
    ]
  },
  "message": "Assessment session started"
}
```

---

### 4.4 Submit Answers

```
POST /api/v1/assessment/sessions/:sessionId/answers
```

**Auth Required**: Patient (owner of session)

**Request Body**:
```json
{
  "answers": [
    {
      "questionId": "q_001",
      "selectedOptionIndex": 2,
      "timeTakenSeconds": 8
    },
    {
      "questionId": "q_002",
      "selectedOptionIndex": 1,
      "timeTakenSeconds": 5
    }
  ],
  "isComplete": true
}
```

> [!NOTE]
> When `isComplete` is `true`, the backend triggers scoring, severity evaluation, and risk assessment via AI services. When `false`, answers are saved as partial progress.

**Success Response** (when `isComplete: true`) `200 OK`:
```json
{
  "success": true,
  "data": {
    "session": {
      "id": "session_001",
      "status": "completed",
      "completedAt": "2026-08-02T12:05:00.000Z",
      "timeTakenSeconds": 300
    },
    "resultId": "result_001"
  },
  "message": "Assessment completed. Results are ready."
}
```

---

### 4.5 Get Assessment Results

```
GET /api/v1/assessment/sessions/:sessionId/results
```

**Auth Required**: Patient (owner) or Admin

**Success Response** `200 OK`:
```json
{
  "success": true,
  "data": {
    "result": {
      "id": "result_001",
      "sessionId": "session_001",
      "questionnaire": {
        "title": "GAD-7",
        "abbreviation": "GAD-7",
        "category": "Anxiety"
      },
      "scores": {
        "rawScore": 10,
        "totalScore": 10,
        "maxPossibleScore": 21,
        "percentage": 47.6,
        "subscaleResults": []
      },
      "severity": {
        "level": "moderate",
        "label": "Moderate Anxiety",
        "color": "#f59e0b"
      },
      "interpretation": "Your score of 10 suggests moderate anxiety. This level of anxiety is common and may benefit from professional evaluation. Consider speaking with a mental health professional.",
      "recommendation": "We recommend a personalized therapy plan focused on anxiety management techniques. Professional consultation is encouraged.",
      "requiresProfessionalReferral": true,
      "riskFlagsDetected": [],
      "isBaseline": true,
      "changeFromPrevious": null,
      "createdAt": "2026-08-02T12:05:00.000Z"
    },
    "severityScale": [
      { "label": "Minimal", "min": 0, "max": 4, "color": "#22c55e" },
      { "label": "Mild", "min": 5, "max": 9, "color": "#84cc16" },
      { "label": "Moderate", "min": 10, "max": 14, "color": "#f59e0b" },
      { "label": "Severe", "min": 15, "max": 21, "color": "#ef4444" }
    ]
  }
}
```

---

### 4.6 Get Assessment History

```
GET /api/v1/assessment/history?page=1&limit=10&categoryId=cat_002
```

**Auth Required**: Patient

**Success Response** `200 OK`:
```json
{
  "success": true,
  "data": {
    "assessments": [
      {
        "id": "result_001",
        "questionnaire": "GAD-7",
        "category": "Anxiety",
        "totalScore": 10,
        "maxScore": 21,
        "severity": "Moderate",
        "severityColor": "#f59e0b",
        "trend": null,
        "completedAt": "2026-08-02T12:05:00.000Z"
      }
    ]
  },
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 1,
    "totalPages": 1
  }
}
```

---

## 5. Therapy API

### 5.1 Get Therapy Plans

```
GET /api/v1/therapy/plans?status=active
```

**Auth Required**: Patient

**Success Response** `200 OK`:
```json
{
  "success": true,
  "data": {
    "plans": [
      {
        "id": "plan_001",
        "title": "Anxiety Management Plan",
        "category": "Anxiety",
        "severity": "Moderate",
        "status": "active",
        "intensity": "moderate",
        "startDate": "2026-08-02",
        "endDate": "2026-08-30",
        "durationWeeks": 4,
        "compliance": {
          "totalActivities": 40,
          "completedActivities": 28,
          "rate": 70,
          "currentStreak": 7,
          "longestStreak": 10
        },
        "focusAreas": ["stress-reduction", "breathing", "sleep"],
        "createdAt": "2026-08-02T12:10:00.000Z"
      }
    ]
  }
}
```

---

### 5.2 Get Today's Activities

```
GET /api/v1/therapy/daily?date=2026-08-02
```

**Auth Required**: Patient

**Success Response** `200 OK`:
```json
{
  "success": true,
  "data": {
    "date": "2026-08-02",
    "summary": {
      "total": 5,
      "completed": 3,
      "remaining": 2,
      "complianceToday": 60
    },
    "activities": [
      {
        "id": "act_001",
        "therapyPlanId": "plan_001",
        "type": "breathing",
        "title": "Morning Breathing (4-7-8)",
        "description": "Start your day with a calming breathing exercise",
        "estimatedMinutes": 5,
        "scheduledTime": "morning",
        "status": "completed",
        "completedAt": "2026-08-02T07:30:00.000Z",
        "content": {
          "breathingPattern": {
            "inhale": 4,
            "hold": 7,
            "exhale": 8,
            "cycles": 4
          }
        }
      },
      {
        "id": "act_004",
        "therapyPlanId": "plan_001",
        "type": "meditation",
        "title": "Evening Body Scan",
        "description": "A guided body scan meditation to release tension",
        "estimatedMinutes": 15,
        "scheduledTime": "evening",
        "status": "pending",
        "content": {
          "meditationGuide": "Find a comfortable position. Close your eyes. Begin by bringing awareness to your feet..."
        }
      }
    ]
  }
}
```

---

### 5.3 Complete Activity

```
PUT /api/v1/therapy/activities/:activityId/complete
```

**Auth Required**: Patient (owner)

**Request Body**:
```json
{
  "timeTakenSeconds": 300,
  "content": {
    "journalEntry": "Today I noticed my anxiety was lower after the breathing exercise. I felt more centered..."
  }
}
```

**Success Response** `200 OK`:
```json
{
  "success": true,
  "data": {
    "activity": {
      "id": "act_004",
      "status": "completed",
      "completedAt": "2026-08-02T19:30:00.000Z",
      "timeTakenSeconds": 300
    },
    "planCompliance": {
      "rate": 72,
      "currentStreak": 8,
      "todayCompleted": 4,
      "todayTotal": 5
    }
  },
  "message": "Activity completed! Great job maintaining your streak."
}
```

---

### 5.4 Submit Activity Feedback

```
POST /api/v1/therapy/activities/:activityId/feedback
```

**Auth Required**: Patient (owner)

**Request Body**:
```json
{
  "rating": 4,
  "comment": "The meditation was very calming. I'd like longer sessions.",
  "mood": "better"
}
```

**Success Response** `200 OK`:
```json
{
  "success": true,
  "data": {
    "feedback": {
      "rating": 4,
      "comment": "The meditation was very calming. I'd like longer sessions.",
      "mood": "better"
    }
  },
  "message": "Thank you for your feedback!"
}
```

---

## 6. AI Conversation API

### 6.1 Start Conversation

```
POST /api/v1/ai/conversations
```

**Auth Required**: Patient

**Request Body**:
```json
{
  "sessionType": "initial-interview"
}
```

**Success Response** `201 Created`:
```json
{
  "success": true,
  "data": {
    "conversation": {
      "id": "convo_001",
      "sessionType": "initial-interview",
      "status": "active",
      "conversationPhase": "greeting",
      "messages": [
        {
          "id": "msg_001",
          "role": "assistant",
          "content": "Hello! Welcome to PsychoAI. I'm an AI assistant here to help you explore how you've been feeling lately. This is a safe, private space — everything we discuss stays between you and the platform.\n\nI want you to know that I'm an AI, not a licensed therapist. My role is to help you understand your feelings better and guide you toward appropriate support.\n\nSo, tell me — how have you been feeling lately?",
          "timestamp": "2026-08-02T12:00:00.000Z"
        }
      ],
      "startedAt": "2026-08-02T12:00:00.000Z"
    }
  },
  "message": "Conversation started"
}
```

---

### 6.2 Send Message

```
POST /api/v1/ai/conversations/:conversationId/messages
```

**Auth Required**: Patient (owner)

**Request Body**:
```json
{
  "content": "I've been feeling really anxious lately, especially at work. I can't sleep well and I'm constantly worried about things."
}
```

**Response Type**: Server-Sent Events (SSE)

**SSE Stream**:
```
event: token
data: {"token": "I "}

event: token
data: {"token": "hear "}

event: token
data: {"token": "you. "}

...

event: message_complete
data: {
  "message": {
    "id": "msg_003",
    "role": "assistant",
    "content": "I hear you. It sounds like you've been dealing with a lot of pressure, and that's taking a toll on both your mental state and your sleep. That must be really exhausting.\n\nCan you tell me more about what specifically at work triggers these anxious feelings? Is it related to workload, relationships with colleagues, or something else?",
    "timestamp": "2026-08-02T12:01:00.000Z"
  },
  "conversationPhase": "exploration",
  "extractedSymptoms": [
    { "symptom": "anxiety", "confidence": 0.95 },
    { "symptom": "insomnia", "confidence": 0.85 },
    { "symptom": "excessive-worry", "confidence": 0.90 }
  ]
}

event: done
data: {}
```

> [!IMPORTANT]
> If risk flags are detected, an additional SSE event is sent:
> ```
> event: risk_alert
> data: {
>   "severity": "high",
>   "type": "suicidal-ideation",
>   "crisisResources": {
>     "message": "If you're in crisis, please reach out for help immediately.",
>     "helplines": [
>       { "name": "988 Suicide & Crisis Lifeline", "number": "988" },
>       { "name": "Crisis Text Line", "text": "HOME to 741741" }
>     ]
>   }
> }
> ```

---

### 6.3 List Conversations

```
GET /api/v1/ai/conversations?page=1&limit=10
```

**Auth Required**: Patient

**Success Response** `200 OK`:
```json
{
  "success": true,
  "data": {
    "conversations": [
      {
        "id": "convo_001",
        "sessionType": "initial-interview",
        "status": "completed",
        "messageCount": 14,
        "predictedCategories": ["Anxiety", "Insomnia"],
        "summary": "Patient discussed work-related anxiety and sleep difficulties...",
        "startedAt": "2026-08-02T12:00:00.000Z",
        "endedAt": "2026-08-02T12:25:00.000Z"
      }
    ]
  },
  "meta": { "page": 1, "limit": 10, "total": 1, "totalPages": 1 }
}
```

---

### 6.4 Get Conversation Transcript

```
GET /api/v1/ai/conversations/:conversationId
```

**Auth Required**: Patient (owner) or Admin

**Success Response** `200 OK`:
```json
{
  "success": true,
  "data": {
    "conversation": {
      "id": "convo_001",
      "sessionType": "initial-interview",
      "status": "completed",
      "conversationPhase": "completed",
      "messages": [ ... ],
      "extractedSymptoms": [ ... ],
      "predictedCategories": [ ... ],
      "recommendedQuestionnaires": [ ... ],
      "summary": "...",
      "startedAt": "...",
      "endedAt": "..."
    }
  }
}
```

---

## 7. Reports API

### 7.1 List Reports

```
GET /api/v1/reports?type=assessment-summary&page=1&limit=10
```

**Auth Required**: Patient

### 7.2 Get Report

```
GET /api/v1/reports/:reportId
```

**Auth Required**: Patient (owner) or Admin

### 7.3 Share Report

```
POST /api/v1/reports/:reportId/share
```

**Auth Required**: Patient (owner)

**Request Body**:
```json
{
  "recipientEmail": "dr.priya@clinic.com",
  "expiresInDays": 7,
  "message": "Dr. Priya, here's my latest assessment report for our next session."
}
```

**Success Response** `200 OK`:
```json
{
  "success": true,
  "data": {
    "shareToken": "share-token-uuid",
    "shareUrl": "https://psychoai.com/shared/share-token-uuid",
    "expiresAt": "2026-08-09T12:00:00.000Z"
  },
  "message": "Report shared successfully"
}
```

---

## 8. Notifications API

### 8.1 List Notifications

```
GET /api/v1/notifications?isRead=false&page=1&limit=20
```

**Auth Required**: Yes

### 8.2 Mark Notification as Read

```
PUT /api/v1/notifications/:notificationId/read
```

**Auth Required**: Yes (owner)

### 8.3 Mark All as Read

```
PUT /api/v1/notifications/read-all
```

**Auth Required**: Yes

### 8.4 Get Notification Preferences

```
GET /api/v1/notifications/preferences
```

### 8.5 Update Notification Preferences

```
PUT /api/v1/notifications/preferences
```

**Request Body**:
```json
{
  "therapyReminders": true,
  "assessmentDue": true,
  "progressUpdates": true,
  "emailNotifications": false
}
```

---

## 9. Admin API

### 9.1 List Users

```
GET /api/v1/admin/users?page=1&limit=20&role=patient&isActive=true&search=aria
```

**Auth Required**: Admin

**Success Response** `200 OK`:
```json
{
  "success": true,
  "data": {
    "users": [
      {
        "id": "64a1b2c3d4e5f6a7b8c9d0e1",
        "email": "aria@example.com",
        "firstName": "Aria",
        "lastName": "Sharma",
        "role": "patient",
        "isActive": true,
        "isVerified": true,
        "createdAt": "2026-08-02T12:00:00.000Z",
        "lastLoginAt": "2026-08-02T12:00:00.000Z",
        "assessmentCount": 3,
        "hasActiveTherapy": true
      }
    ]
  },
  "meta": { "page": 1, "limit": 20, "total": 1247, "totalPages": 63 }
}
```

---

### 9.2 Get User Details

```
GET /api/v1/admin/users/:userId
```

**Auth Required**: Admin

---

### 9.3 Update User Status

```
PUT /api/v1/admin/users/:userId/status
```

**Auth Required**: Admin

**Request Body**:
```json
{
  "isActive": false,
  "reason": "Violation of terms of service"
}
```

---

### 9.4 Import Questionnaire

```
POST /api/v1/admin/questionnaires/import
Content-Type: multipart/form-data
```

**Auth Required**: Admin

**Form Data**:
| Field        | Type   | Description                                   |
| ------------ | ------ | --------------------------------------------- |
| file         | File   | Excel file (.xlsx) containing questionnaire   |
| categoryId   | string | Associated psychology category ID             |
| version      | number | Questionnaire version number (optional)        |

**Success Response** `201 Created`:
```json
{
  "success": true,
  "data": {
    "questionnaire": {
      "id": "quest_new",
      "title": "PHQ-9",
      "totalQuestions": 9,
      "maxScore": 27,
      "version": 1,
      "severityRanges": [
        { "label": "None", "min": 0, "max": 4 },
        { "label": "Mild", "min": 5, "max": 9 },
        { "label": "Moderate", "min": 10, "max": 14 },
        { "label": "Moderately Severe", "min": 15, "max": 19 },
        { "label": "Severe", "min": 20, "max": 27 }
      ]
    },
    "importSummary": {
      "questionsImported": 9,
      "warnings": [],
      "importedFrom": "PHQ-9_v1.xlsx"
    }
  },
  "message": "Questionnaire imported successfully"
}
```

**Error Response** `400 Bad Request`:
```json
{
  "success": false,
  "error": {
    "code": "IMPORT_VALIDATION_ERROR",
    "message": "Excel file validation failed",
    "details": [
      { "row": 3, "column": "Score_A", "message": "Expected numeric value, got 'N/A'" },
      { "row": 7, "column": "Question", "message": "Question text is empty" }
    ]
  }
}
```

---

### 9.5 Get Analytics

```
GET /api/v1/admin/analytics?period=30d
```

**Auth Required**: Admin

**Success Response** `200 OK`:
```json
{
  "success": true,
  "data": {
    "analytics": {
      "period": "30d",
      "users": {
        "total": 1247,
        "active": 892,
        "newThisPeriod": 156,
        "growth": 14.3
      },
      "assessments": {
        "totalCompleted": 2340,
        "completionRate": 82.5,
        "averageScore": 12.4,
        "byCategory": [
          { "category": "Depression", "count": 680, "percentage": 29.1 },
          { "category": "Anxiety", "count": 590, "percentage": 25.2 },
          { "category": "Stress", "count": 420, "percentage": 17.9 }
        ]
      },
      "therapy": {
        "activePlans": 412,
        "averageCompliance": 68.5,
        "activitiesCompletedThisPeriod": 8450
      },
      "safety": {
        "emergencyAlertsThisPeriod": 12,
        "unresolvedAlerts": 3,
        "averageResponseTime": "4.2 minutes"
      }
    }
  }
}
```

---

### 9.6 Get Audit Logs

```
GET /api/v1/admin/audit-logs?page=1&limit=50&action=LOGIN&userId=xxx&startDate=2026-08-01&endDate=2026-08-02
```

**Auth Required**: Admin

---

### 9.7 Get Emergency Alerts

```
GET /api/v1/admin/emergency-alerts?status=new&page=1&limit=20
```

**Auth Required**: Admin

### 9.8 Update Emergency Alert

```
PUT /api/v1/admin/emergency-alerts/:alertId
```

**Auth Required**: Admin

**Request Body**:
```json
{
  "status": "acknowledged",
  "resolution": "Patient was contacted and directed to crisis services.",
  "followUpRequired": true,
  "followUpDate": "2026-08-05"
}
```

---

## 10. Internal AI Service API

> [!WARNING]
> These endpoints are INTERNAL ONLY. They are accessible only from the Node.js backend via the Docker internal network, authenticated by the `X-Internal-API-Key` header. They must NEVER be exposed to clients.

**Base URL**: `http://ai-services:8000/ai/v1`

**Required Header**: `X-Internal-API-Key: <AI_INTERNAL_API_KEY>`

### 10.1 Process Conversation

```
POST /ai/v1/conversation/process
```

**Request**:
```json
{
  "conversationId": "convo_001",
  "patientContext": {
    "age": 24,
    "gender": "female",
    "previousCategories": [],
    "conversationPhase": "exploration"
  },
  "messageHistory": [
    { "role": "assistant", "content": "..." },
    { "role": "user", "content": "..." }
  ],
  "latestMessage": "I've been feeling really anxious lately...",
  "extractedSymptomsAccumulated": ["anxiety"]
}
```

**Response** (SSE stream):
```json
{
  "reply": "I hear you. It sounds like...",
  "extractedSymptoms": [
    { "symptom": "anxiety", "confidence": 0.95 },
    { "symptom": "insomnia", "confidence": 0.85 }
  ],
  "riskFlags": [],
  "conversationPhase": "exploration",
  "shouldRecommendAssessment": false
}
```

### 10.2 Extract Symptoms

```
POST /ai/v1/symptoms/extract
```

### 10.3 Predict Categories

```
POST /ai/v1/classification/predict
```

**Request**:
```json
{
  "symptoms": [
    { "symptom": "anxiety", "confidence": 0.95 },
    { "symptom": "insomnia", "confidence": 0.85 },
    { "symptom": "excessive-worry", "confidence": 0.90 },
    { "symptom": "difficulty-concentrating", "confidence": 0.70 }
  ]
}
```

**Response**:
```json
{
  "predictions": [
    { "categoryId": "cat_002", "categoryName": "Anxiety", "confidence": 0.92 },
    { "categoryId": "cat_005", "categoryName": "Insomnia", "confidence": 0.78 }
  ]
}
```

### 10.4 Calculate Scores

```
POST /ai/v1/scoring/calculate
```

### 10.5 Evaluate Severity

```
POST /ai/v1/severity/evaluate
```

### 10.6 Generate Therapy Plan

```
POST /ai/v1/therapy/generate
```

### 10.7 Analyze Progress

```
POST /ai/v1/progress/analyze
```

### 10.8 Evaluate Risk

```
POST /ai/v1/risk/evaluate
```

### 10.9 Generate Report

```
POST /ai/v1/report/generate
```

---

## 11. Health Check API

### 11.1 Liveness

```
GET /health
```

**Auth Required**: No

**Response** `200 OK`:
```json
{
  "status": "healthy",
  "timestamp": "2026-08-02T12:00:00.000Z"
}
```

### 11.2 Readiness

```
GET /health/ready
```

**Auth Required**: No

**Response** `200 OK`:
```json
{
  "status": "healthy",
  "version": "1.0.0",
  "uptime": 86400,
  "checks": {
    "mongodb": { "status": "up", "latencyMs": 2 },
    "redis": { "status": "up", "latencyMs": 1 },
    "aiServices": { "status": "up", "latencyMs": 45 }
  }
}
```

**Response** `503 Service Unavailable`:
```json
{
  "status": "unhealthy",
  "checks": {
    "mongodb": { "status": "up", "latencyMs": 2 },
    "redis": { "status": "down", "error": "Connection refused" },
    "aiServices": { "status": "up", "latencyMs": 45 }
  }
}
```

---

## 12. Error Catalogue

### 12.1 Standard Error Codes

| HTTP Code | Error Code               | Description                                          |
| --------- | ------------------------ | ---------------------------------------------------- |
| 400       | VALIDATION_ERROR         | Request body or query parameters failed validation   |
| 400       | INVALID_FILE_FORMAT      | Uploaded file is not in expected format               |
| 400       | IMPORT_VALIDATION_ERROR  | Excel file failed structural validation              |
| 401       | AUTHENTICATION_REQUIRED  | No access token provided                             |
| 401       | INVALID_TOKEN            | Access token is invalid or expired                   |
| 401       | INVALID_CREDENTIALS      | Email or password is incorrect                       |
| 401       | INVALID_REFRESH_TOKEN    | Refresh token is invalid or expired                  |
| 401       | INVALID_RESET_TOKEN      | Password reset token is invalid or expired           |
| 403       | AUTHORIZATION_ERROR      | User lacks permission for this action                |
| 403       | ACCOUNT_DEACTIVATED      | User account has been deactivated                    |
| 403       | CONSENT_REQUIRED         | Patient must give consent before this action         |
| 404       | RESOURCE_NOT_FOUND       | Requested resource does not exist                    |
| 404       | USER_NOT_FOUND           | User with given ID does not exist                    |
| 404       | SESSION_NOT_FOUND        | Assessment session does not exist                    |
| 404       | CONVERSATION_NOT_FOUND   | AI conversation does not exist                       |
| 409       | EMAIL_EXISTS             | Email is already registered                          |
| 409       | SESSION_ALREADY_COMPLETE | Assessment session has already been submitted        |
| 409       | ACTIVE_SESSION_EXISTS    | Patient already has an active session for this quest |
| 422       | SESSION_EXPIRED          | Assessment session has expired                       |
| 422       | INCOMPLETE_ANSWERS       | Not all required questions have been answered        |
| 423       | ACCOUNT_LOCKED           | Account is locked due to failed login attempts       |
| 429       | RATE_LIMITED             | Too many requests; try again later                   |
| 500       | INTERNAL_ERROR           | Unexpected server error                              |
| 502       | AI_SERVICE_ERROR         | AI service is unavailable or returned an error       |
| 503       | SERVICE_UNAVAILABLE      | System is under maintenance                          |

---

## 13. Rate Limiting

### 13.1 Rate Limit Tiers

| Tier               | Limit                  | Window | Applied To                              |
| ------------------ | ---------------------- | ------ | --------------------------------------- |
| Unauthenticated    | 20 requests            | 1 min  | Login, register, forgot password        |
| Authenticated      | 100 requests           | 1 min  | All authenticated endpoints             |
| AI Conversation    | 30 messages            | 1 min  | Message sending endpoint                |
| Admin              | 200 requests           | 1 min  | Admin endpoints                         |
| File Upload        | 5 uploads              | 5 min  | Questionnaire import                    |

### 13.2 Rate Limit Response Headers

```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1722600060
Retry-After: 42
```

### 13.3 Rate Limit Exceeded Response

```
429 Too Many Requests
```

```json
{
  "success": false,
  "error": {
    "code": "RATE_LIMITED",
    "message": "Too many requests. Please try again in 42 seconds.",
    "retryAfter": 42
  }
}
```

---

*End of API Design Document*
