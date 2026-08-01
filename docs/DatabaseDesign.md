# Database Design Document

## PsychoAI — AI-Assisted Psychological Assessment and Digital Therapy Platform

| Field            | Value                          |
| ---------------- | ------------------------------ |
| Document Version | 1.0.0                          |
| Date             | 2026-08-02                     |
| Status           | Draft                          |
| Database Engine  | MongoDB 7.x (Mongoose ODM)    |
| Prerequisites    | SRS v1.0.0, System Design v1.0 |

---

## Table of Contents

1. [Design Principles](#1-design-principles)
2. [Entity Relationship Diagram](#2-entity-relationship-diagram)
3. [Collection Schemas](#3-collection-schemas)
4. [Indexing Strategy](#4-indexing-strategy)
5. [Data Validation Rules](#5-data-validation-rules)
6. [Seed Data Strategy](#6-seed-data-strategy)
7. [Migration Strategy](#7-migration-strategy)
8. [Data Retention & Archival](#8-data-retention--archival)
9. [Backup Strategy](#9-backup-strategy)

---

## 1. Design Principles

| Principle                | Application                                                              |
| ------------------------ | ------------------------------------------------------------------------ |
| Schema Validation        | Mongoose schema validation + Zod at API boundary                         |
| Denormalization          | Strategic denormalization for read-heavy paths (dashboard, results)       |
| Reference over Embed     | For 1:many relationships that are queried independently                   |
| Embed over Reference     | For tightly coupled data that is always read together                    |
| Soft Deletes             | Patient-facing data uses `isActive` / `deletedAt` — never hard deleted   |
| Timestamps               | All collections include `createdAt` and `updatedAt` via Mongoose         |
| Immutable Records        | Assessment results and audit logs are append-only — never modified       |
| Versioning               | Questionnaires use a `version` field to support longitudinal consistency |

---

## 2. Entity Relationship Diagram

```
┌──────────────┐       1:1       ┌──────────────────┐
│    Users     │────────────────►│  PatientProfiles  │
│              │                 │                    │
│  _id ●       │                 │  _id ●             │
│  email       │                 │  userId ──► Users  │
│  passwordHash│                 │  demographics      │
│  role        │                 │  medicalHistory    │
│  isActive    │                 │  emergencyContact  │
│  isVerified  │                 │  consentGiven      │
└──────┬───────┘                 └────────────────────┘
       │
       │ 1:N
       │
       ├──────────────────────────────────────────────────────────┐
       │                    │                    │                │
       ▼                    ▼                    ▼                ▼
┌──────────────┐  ┌─────────────────┐  ┌──────────────┐  ┌──────────────┐
│AIConversations│  │AssessmentSessions│  │ TherapyPlans │  │Notifications │
│              │  │                 │  │              │  │              │
│ _id ●        │  │ _id ●           │  │ _id ●        │  │ _id ●        │
│ patientId    │  │ patientId       │  │ patientId    │  │ userId       │
│ messages[]   │  │ questionnaireId │  │ resultId     │  │ type         │
│ symptoms[]   │  │ categoryId      │  │ activities[] │  │ isRead       │
│ categories[] │  │ conversationId  │  │ status       │  │ message      │
└──────────────┘  │ status          │  └──────┬───────┘  └──────────────┘
                  └──────┬──────────┘         │
                         │                    │ 1:N
                         │ 1:N                │
                         │                    ▼
                         │           ┌──────────────────┐
                         ▼           │  DailyActivities │
                  ┌──────────────┐   │                  │
                  │AssessmentAnswers│ │  _id ●           │
                  │              │   │  therapyPlanId   │
                  │ _id ●        │   │  type            │
                  │ sessionId    │   │  completedAt     │
                  │ questionId   │   │  feedback        │
                  │ selectedOpt  │   └──────────────────┘
                  │ score        │
                  └──────┬───────┘
                         │
                         │ N:1 (per session)
                         ▼
                  ┌──────────────────┐
                  │AssessmentResults │
                  │                  │
                  │  _id ●           │
                  │  sessionId       │
                  │  rawScore        │
                  │  subscaleScores  │
                  │  totalScore      │
                  │  severity        │
                  │  interpretation  │
                  └──────────────────┘


┌──────────────────────┐         ┌──────────────────────┐
│ PsychologyCategories │ 1:N     │   Questionnaires     │
│                      │────────►│                      │
│  _id ●               │         │  _id ●               │
│  name                │         │  categoryId          │
│  description         │         │  title               │
│  symptoms[]          │         │  version             │
│  associatedQuests[]  │         │  scoringMethod       │
└──────────────────────┘         │  severityRanges[]    │
                                 └──────────┬───────────┘
                                            │
                                            │ 1:N
                                            ▼
                                 ┌──────────────────────┐
                                 │     Questions        │
                                 │                      │
                                 │  _id ●               │
                                 │  questionnaireId     │
                                 │  text                │
                                 │  options[]           │
                                 │  scoringValues[]     │
                                 │  isReverse           │
                                 │  order               │
                                 └──────────────────────┘

┌──────────────────────┐         ┌──────────────────────┐
│  EmergencyAlerts     │         │    AuditLogs         │
│                      │         │                      │
│  _id ●               │         │  _id ●               │
│  patientId           │         │  userId              │
│  triggerType         │         │  action              │
│  triggerSource       │         │  resource            │
│  details             │         │  details             │
│  status              │         │  ipAddress           │
│  respondedBy         │         │  timestamp           │
└──────────────────────┘         └──────────────────────┘

┌──────────────────────┐
│      Reports         │
│                      │
│  _id ●               │
│  patientId           │
│  type                │
│  data                │
│  generatedAt         │
└──────────────────────┘
```

---

## 3. Collection Schemas

### 3.1 Users

```typescript
// models/user.model.ts
const UserSchema = new Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  },
  passwordHash: {
    type: String,
    required: true,
    select: false, // Never returned in queries by default
  },
  role: {
    type: String,
    enum: ['patient', 'admin', 'psychologist'],
    default: 'patient',
    required: true,
  },
  firstName: { type: String, required: true, trim: true, maxlength: 50 },
  lastName: { type: String, required: true, trim: true, maxlength: 50 },
  isActive: { type: Boolean, default: true },
  isVerified: { type: Boolean, default: false },
  verificationToken: { type: String, select: false },
  verificationTokenExpiry: { type: Date, select: false },
  passwordResetToken: { type: String, select: false },
  passwordResetExpiry: { type: Date, select: false },
  failedLoginAttempts: { type: Number, default: 0, select: false },
  lockUntil: { type: Date, select: false },
  lastLoginAt: { type: Date },
  lastLoginIp: { type: String, select: false },
}, {
  timestamps: true,
  toJSON: {
    transform: (_doc, ret) => {
      delete ret.passwordHash;
      delete ret.__v;
      return ret;
    },
  },
});

// Indexes
UserSchema.index({ email: 1 }, { unique: true });
UserSchema.index({ role: 1, isActive: 1 });
UserSchema.index({ createdAt: -1 });
```

### 3.2 PatientProfiles

```typescript
// models/patientProfile.model.ts
const PatientProfileSchema = new Schema({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true,
  },
  dateOfBirth: { type: Date },
  gender: {
    type: String,
    enum: ['male', 'female', 'non-binary', 'prefer-not-to-say', 'other'],
  },
  phone: { type: String, trim: true },
  address: {
    city: { type: String, trim: true },
    state: { type: String, trim: true },
    country: { type: String, trim: true, default: 'IN' },
  },
  occupation: { type: String, trim: true },
  educationLevel: {
    type: String,
    enum: ['high-school', 'bachelors', 'masters', 'doctorate', 'other'],
  },
  medicalHistory: {
    previousDiagnoses: [{ type: String }],
    currentMedications: [{ type: String }],
    allergies: [{ type: String }],
    isUnderProfessionalCare: { type: Boolean, default: false },
    therapistName: { type: String, trim: true },
    notes: { type: String, maxlength: 2000 },
  },
  emergencyContact: {
    name: { type: String, trim: true },
    relationship: { type: String, trim: true },
    phone: { type: String, trim: true },
    email: { type: String, trim: true, lowercase: true },
  },
  preferences: {
    language: { type: String, default: 'en' },
    notificationEnabled: { type: Boolean, default: true },
    emailNotifications: { type: Boolean, default: true },
    therapyPreferences: {
      preferredTime: {
        type: String,
        enum: ['morning', 'afternoon', 'evening', 'night'],
        default: 'morning',
      },
      activityTypes: [{ type: String }], // meditation, journaling, breathing, etc.
    },
  },
  consentGiven: { type: Boolean, default: false },
  consentDate: { type: Date },
  profileCompleteness: { type: Number, default: 0, min: 0, max: 100 },
  onboardingCompleted: { type: Boolean, default: false },
  deletedAt: { type: Date }, // Soft delete
}, {
  timestamps: true,
});

// Indexes
PatientProfileSchema.index({ userId: 1 }, { unique: true });
```

### 3.3 PsychologyCategories

```typescript
// models/psychologyCategory.model.ts
const PsychologyCategorySchema = new Schema({
  name: { type: String, required: true, unique: true, trim: true },
  slug: { type: String, required: true, unique: true, lowercase: true },
  description: { type: String, required: true, maxlength: 1000 },
  shortDescription: { type: String, maxlength: 200 },
  icon: { type: String }, // Icon identifier for frontend
  color: { type: String }, // Theme color hex code
  symptoms: [{
    name: { type: String, required: true },
    description: { type: String },
  }],
  riskLevel: {
    type: String,
    enum: ['low', 'moderate', 'high', 'critical'],
    default: 'moderate',
  },
  professionalReferralThreshold: {
    type: String,
    enum: ['mild', 'moderate', 'moderately-severe', 'severe'],
    default: 'moderate',
  },
  isActive: { type: Boolean, default: true },
  displayOrder: { type: Number, default: 0 },
}, {
  timestamps: true,
});

// Indexes
PsychologyCategorySchema.index({ slug: 1 }, { unique: true });
PsychologyCategorySchema.index({ isActive: 1, displayOrder: 1 });
```

### 3.4 Questionnaires

```typescript
// models/questionnaire.model.ts
const SeverityRangeSchema = new Schema({
  label: { type: String, required: true },        // "None", "Mild", "Moderate", etc.
  min: { type: Number, required: true },            // Minimum score (inclusive)
  max: { type: Number, required: true },            // Maximum score (inclusive)
  color: { type: String },                          // Display color
  interpretation: { type: String, required: true },  // Clinical interpretation text
  recommendation: { type: String },                  // Action recommendation
  requiresProfessionalReferral: { type: Boolean, default: false },
}, { _id: false });

const QuestionnaireSchema = new Schema({
  categoryId: {
    type: Schema.Types.ObjectId,
    ref: 'PsychologyCategory',
    required: true,
  },
  title: { type: String, required: true, trim: true },
  slug: { type: String, required: true, unique: true, lowercase: true },
  description: { type: String, maxlength: 1000 },
  instructions: { type: String, maxlength: 2000 },
  abbreviation: { type: String, trim: true },       // PHQ-9, GAD-7, etc.
  version: { type: Number, default: 1 },
  totalQuestions: { type: Number, required: true, min: 1 },
  maxScore: { type: Number, required: true },
  minScore: { type: Number, default: 0 },
  timeframeText: { type: String },                   // "Over the last 2 weeks..."
  scoringMethod: {
    type: String,
    enum: ['sum', 'average', 'weighted', 'subscale'],
    default: 'sum',
  },
  subscales: [{
    name: { type: String, required: true },
    questionIndices: [{ type: Number }],              // 0-based indices
    maxScore: { type: Number },
  }],
  severityRanges: [SeverityRangeSchema],
  estimatedMinutes: { type: Number, default: 10 },
  source: { type: String },                           // "PHQ-9 (Kroenke et al., 2001)"
  isActive: { type: Boolean, default: true },
  importedFrom: { type: String },                     // Original filename
  importedAt: { type: Date },
  importedBy: { type: Schema.Types.ObjectId, ref: 'User' },
}, {
  timestamps: true,
});

// Indexes
QuestionnaireSchema.index({ categoryId: 1, isActive: 1 });
QuestionnaireSchema.index({ slug: 1 }, { unique: true });
QuestionnaireSchema.index({ abbreviation: 1 });
```

### 3.5 Questions

```typescript
// models/question.model.ts
const OptionSchema = new Schema({
  label: { type: String, required: true },           // "Not at all"
  value: { type: Number, required: true },           // 0
}, { _id: false });

const QuestionSchema = new Schema({
  questionnaireId: {
    type: Schema.Types.ObjectId,
    ref: 'Questionnaire',
    required: true,
  },
  text: { type: String, required: true, maxlength: 1000 },
  helpText: { type: String, maxlength: 500 },       // Additional clarification
  questionType: {
    type: String,
    enum: ['likert', 'multiple-choice', 'yes-no', 'free-text'],
    default: 'likert',
  },
  options: {
    type: [OptionSchema],
    required: true,
    validate: {
      validator: (v: any[]) => v.length >= 2,
      message: 'At least 2 options are required',
    },
  },
  isReverse: { type: Boolean, default: false },
  subscaleIndex: { type: Number },                    // Which subscale this belongs to
  order: { type: Number, required: true },            // Display order (0-based)
  isRequired: { type: Boolean, default: true },
}, {
  timestamps: true,
});

// Indexes
QuestionSchema.index({ questionnaireId: 1, order: 1 });
```

### 3.6 AssessmentSessions

```typescript
// models/assessmentSession.model.ts
const AssessmentSessionSchema = new Schema({
  patientId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  questionnaireId: {
    type: Schema.Types.ObjectId,
    ref: 'Questionnaire',
    required: true,
  },
  categoryId: {
    type: Schema.Types.ObjectId,
    ref: 'PsychologyCategory',
    required: true,
  },
  conversationId: {
    type: Schema.Types.ObjectId,
    ref: 'AIConversation',
  },
  status: {
    type: String,
    enum: ['in-progress', 'completed', 'abandoned', 'expired'],
    default: 'in-progress',
  },
  currentQuestionIndex: { type: Number, default: 0 },
  totalQuestions: { type: Number, required: true },
  startedAt: { type: Date, default: Date.now },
  completedAt: { type: Date },
  expiresAt: { type: Date },                         // Auto-expire incomplete sessions
  timeTakenSeconds: { type: Number },
  triggeredBy: {
    type: String,
    enum: ['ai-recommendation', 'self-selected', 'reassessment', 'admin'],
    default: 'self-selected',
  },
}, {
  timestamps: true,
});

// Indexes
AssessmentSessionSchema.index({ patientId: 1, createdAt: -1 });
AssessmentSessionSchema.index({ patientId: 1, status: 1 });
AssessmentSessionSchema.index({ status: 1, expiresAt: 1 }); // For cleanup job
```

### 3.7 AssessmentAnswers

```typescript
// models/assessmentAnswer.model.ts
const AssessmentAnswerSchema = new Schema({
  sessionId: {
    type: Schema.Types.ObjectId,
    ref: 'AssessmentSession',
    required: true,
  },
  questionId: {
    type: Schema.Types.ObjectId,
    ref: 'Question',
    required: true,
  },
  selectedOptionIndex: { type: Number, required: true, min: 0 },
  selectedOptionLabel: { type: String },
  rawScore: { type: Number, required: true },        // Score before reverse adjustment
  adjustedScore: { type: Number, required: true },   // Score after reverse adjustment
  timeTakenSeconds: { type: Number },                 // Time on this question
  questionOrder: { type: Number, required: true },    // Denormalized for efficient reads
}, {
  timestamps: true,
});

// Indexes
AssessmentAnswerSchema.index({ sessionId: 1, questionOrder: 1 });
AssessmentAnswerSchema.index(
  { sessionId: 1, questionId: 1 },
  { unique: true } // One answer per question per session
);
```

### 3.8 AssessmentResults

```typescript
// models/assessmentResult.model.ts
const SubscaleResultSchema = new Schema({
  name: { type: String, required: true },
  score: { type: Number, required: true },
  maxScore: { type: Number, required: true },
  percentage: { type: Number },
}, { _id: false });

const AssessmentResultSchema = new Schema({
  sessionId: {
    type: Schema.Types.ObjectId,
    ref: 'AssessmentSession',
    required: true,
    unique: true,
  },
  patientId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  questionnaireId: {
    type: Schema.Types.ObjectId,
    ref: 'Questionnaire',
    required: true,
  },
  categoryId: {
    type: Schema.Types.ObjectId,
    ref: 'PsychologyCategory',
    required: true,
  },
  rawScore: { type: Number, required: true },
  totalScore: { type: Number, required: true },      // After all adjustments
  maxPossibleScore: { type: Number, required: true },
  percentage: { type: Number },                       // (totalScore / maxPossible) * 100
  subscaleResults: [SubscaleResultSchema],
  severity: {
    level: {
      type: String,
      required: true,
      // Dynamic per questionnaire, stored as string
    },
    label: { type: String, required: true },
    color: { type: String },
  },
  interpretation: { type: String, required: true },
  recommendation: { type: String },
  requiresProfessionalReferral: { type: Boolean, default: false },
  riskFlagsDetected: [{ type: String }],
  aiAnalysis: { type: String },                       // Optional AI-generated analysis
  isBaseline: { type: Boolean, default: false },      // First assessment in this category
  previousResultId: {
    type: Schema.Types.ObjectId,
    ref: 'AssessmentResult',
  },
  changeFromPrevious: {
    scoreDelta: { type: Number },
    trend: {
      type: String,
      enum: ['improving', 'stable', 'worsening'],
    },
  },
}, {
  timestamps: true,
});

// Immutable — results should never be modified after creation
AssessmentResultSchema.pre('save', function (next) {
  if (!this.isNew) {
    return next(new Error('Assessment results are immutable'));
  }
  next();
});

// Indexes
AssessmentResultSchema.index({ sessionId: 1 }, { unique: true });
AssessmentResultSchema.index({ patientId: 1, categoryId: 1, createdAt: -1 });
AssessmentResultSchema.index({ patientId: 1, createdAt: -1 });
```

### 3.9 TherapyPlans

```typescript
// models/therapyPlan.model.ts
const TherapyPlanSchema = new Schema({
  patientId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  assessmentResultId: {
    type: Schema.Types.ObjectId,
    ref: 'AssessmentResult',
    required: true,
  },
  categoryId: {
    type: Schema.Types.ObjectId,
    ref: 'PsychologyCategory',
    required: true,
  },
  title: { type: String, required: true },
  description: { type: String },
  severity: { type: String, required: true },
  status: {
    type: String,
    enum: ['active', 'paused', 'completed', 'superseded', 'cancelled'],
    default: 'active',
  },
  startDate: { type: Date, required: true, default: Date.now },
  endDate: { type: Date },
  durationWeeks: { type: Number, default: 4 },
  weeklyActivityCount: { type: Number, default: 5 },
  intensity: {
    type: String,
    enum: ['light', 'moderate', 'intensive'],
    default: 'moderate',
  },
  focusAreas: [{ type: String }],                    // "stress-reduction", "sleep", etc.
  compliance: {
    totalActivities: { type: Number, default: 0 },
    completedActivities: { type: Number, default: 0 },
    rate: { type: Number, default: 0, min: 0, max: 100 },
    currentStreak: { type: Number, default: 0 },
    longestStreak: { type: Number, default: 0 },
  },
  generatedBy: {
    type: String,
    enum: ['ai', 'rule-based', 'manual'],
    default: 'rule-based',
  },
  supersededById: { type: Schema.Types.ObjectId, ref: 'TherapyPlan' },
}, {
  timestamps: true,
});

// Indexes
TherapyPlanSchema.index({ patientId: 1, status: 1 });
TherapyPlanSchema.index({ patientId: 1, categoryId: 1, status: 1 });
```

### 3.10 DailyActivities

```typescript
// models/dailyActivity.model.ts
const DailyActivitySchema = new Schema({
  therapyPlanId: {
    type: Schema.Types.ObjectId,
    ref: 'TherapyPlan',
    required: true,
  },
  patientId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  type: {
    type: String,
    enum: [
      'breathing',
      'meditation',
      'journaling',
      'reading',
      'physical-activity',
      'sleep-hygiene',
      'cognitive-exercise',
      'gratitude',
      'custom',
    ],
    required: true,
  },
  title: { type: String, required: true },
  description: { type: String, maxlength: 2000 },
  instructions: { type: String, maxlength: 2000 },
  estimatedMinutes: { type: Number, default: 10, min: 1, max: 120 },
  scheduledDate: { type: Date, required: true },
  scheduledTime: {
    type: String,
    enum: ['morning', 'afternoon', 'evening', 'night', 'anytime'],
    default: 'anytime',
  },
  status: {
    type: String,
    enum: ['pending', 'in-progress', 'completed', 'skipped', 'missed'],
    default: 'pending',
  },
  completedAt: { type: Date },
  timeTakenSeconds: { type: Number },
  feedback: {
    rating: { type: Number, min: 1, max: 5 },
    comment: { type: String, maxlength: 500 },
    mood: {
      type: String,
      enum: ['much-worse', 'worse', 'same', 'better', 'much-better'],
    },
  },
  content: {
    // Flexible content based on activity type
    journalPrompt: { type: String },
    journalEntry: { type: String, maxlength: 5000 },
    readingTitle: { type: String },
    readingContent: { type: String },
    breathingPattern: {
      inhale: { type: Number },                      // Seconds
      hold: { type: Number },
      exhale: { type: Number },
      cycles: { type: Number },
    },
    meditationGuide: { type: String },
    exerciseSteps: [{ type: String }],
    checklistItems: [{
      label: { type: String },
      checked: { type: Boolean, default: false },
    }],
  },
  dayOfWeek: { type: Number, min: 0, max: 6 },     // 0=Sun, denormalized
  weekNumber: { type: Number },                      // Week within therapy plan
}, {
  timestamps: true,
});

// Indexes
DailyActivitySchema.index({ patientId: 1, scheduledDate: 1 });
DailyActivitySchema.index({ therapyPlanId: 1, scheduledDate: 1 });
DailyActivitySchema.index({ patientId: 1, status: 1, scheduledDate: 1 });
```

### 3.11 AIConversations

```typescript
// models/aiConversation.model.ts
const ConversationMessageSchema = new Schema({
  role: {
    type: String,
    enum: ['system', 'assistant', 'user'],
    required: true,
  },
  content: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
  metadata: {
    tokensUsed: { type: Number },
    processingTimeMs: { type: Number },
    modelUsed: { type: String },
  },
}, { _id: true });

const AIConversationSchema = new Schema({
  patientId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  sessionType: {
    type: String,
    enum: ['initial-interview', 'follow-up', 'check-in', 'crisis'],
    default: 'initial-interview',
  },
  status: {
    type: String,
    enum: ['active', 'completed', 'abandoned', 'escalated'],
    default: 'active',
  },
  messages: [ConversationMessageSchema],
  messageCount: { type: Number, default: 0 },
  extractedSymptoms: [{
    symptom: { type: String, required: true },
    confidence: { type: Number, min: 0, max: 1 },
    extractedFromMessageId: { type: Schema.Types.ObjectId },
    extractedAt: { type: Date, default: Date.now },
  }],
  predictedCategories: [{
    categoryId: { type: Schema.Types.ObjectId, ref: 'PsychologyCategory' },
    categoryName: { type: String },
    confidence: { type: Number, min: 0, max: 1 },
    predictedAt: { type: Date, default: Date.now },
  }],
  recommendedQuestionnaires: [{
    questionnaireId: { type: Schema.Types.ObjectId, ref: 'Questionnaire' },
    questionnaireName: { type: String },
    reason: { type: String },
  }],
  riskFlags: [{
    type: { type: String },                          // "suicidal-ideation", "self-harm", etc.
    severity: { type: String, enum: ['low', 'medium', 'high', 'critical'] },
    triggeredByMessageId: { type: Schema.Types.ObjectId },
    triggeredAt: { type: Date, default: Date.now },
    actionTaken: { type: String },
  }],
  conversationPhase: {
    type: String,
    enum: [
      'greeting',
      'exploration',
      'deep-dive',
      'symptom-summary',
      'recommendation',
      'transition',
      'completed',
    ],
    default: 'greeting',
  },
  summary: { type: String },                         // AI-generated summary of conversation
  totalTokensUsed: { type: Number, default: 0 },
  startedAt: { type: Date, default: Date.now },
  endedAt: { type: Date },
}, {
  timestamps: true,
});

// Indexes
AIConversationSchema.index({ patientId: 1, createdAt: -1 });
AIConversationSchema.index({ patientId: 1, status: 1 });
AIConversationSchema.index({ status: 1, 'riskFlags.severity': 1 });
```

### 3.12 Notifications

```typescript
// models/notification.model.ts
const NotificationSchema = new Schema({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  type: {
    type: String,
    enum: [
      'therapy-reminder',
      'assessment-due',
      'assessment-result',
      'therapy-plan-generated',
      'streak-achievement',
      'progress-update',
      'system-update',
      'emergency-followup',
      'account-activity',
    ],
    required: true,
  },
  title: { type: String, required: true, maxlength: 200 },
  message: { type: String, required: true, maxlength: 1000 },
  data: { type: Schema.Types.Mixed },                // Flexible payload (link, IDs, etc.)
  priority: {
    type: String,
    enum: ['low', 'normal', 'high', 'urgent'],
    default: 'normal',
  },
  channel: {
    type: String,
    enum: ['in-app', 'email', 'push', 'all'],
    default: 'in-app',
  },
  isRead: { type: Boolean, default: false },
  readAt: { type: Date },
  isDelivered: { type: Boolean, default: false },
  deliveredAt: { type: Date },
  deliveryAttempts: { type: Number, default: 0 },
  expiresAt: { type: Date },
}, {
  timestamps: true,
});

// Indexes
NotificationSchema.index({ userId: 1, isRead: 1, createdAt: -1 });
NotificationSchema.index({ userId: 1, type: 1, createdAt: -1 });
NotificationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 }); // TTL index
```

### 3.13 Reports

```typescript
// models/report.model.ts
const ReportSchema = new Schema({
  patientId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  type: {
    type: String,
    enum: ['assessment-summary', 'progress-report', 'therapy-report', 'comprehensive'],
    required: true,
  },
  title: { type: String, required: true },
  data: {
    // Flexible structure based on report type
    assessmentResults: [{ type: Schema.Types.Mixed }],
    progressData: { type: Schema.Types.Mixed },
    therapyData: { type: Schema.Types.Mixed },
    recommendations: [{ type: String }],
    disclaimers: [{ type: String }],
  },
  generatedAt: { type: Date, default: Date.now },
  generatedBy: {
    type: String,
    enum: ['system', 'ai', 'admin'],
    default: 'system',
  },
  shareToken: { type: String, unique: true, sparse: true },
  shareExpiresAt: { type: Date },
  isShared: { type: Boolean, default: false },
  sharedWith: [{ type: String }],                    // Email addresses
}, {
  timestamps: true,
});

// Indexes
ReportSchema.index({ patientId: 1, type: 1, createdAt: -1 });
ReportSchema.index({ shareToken: 1 }, { unique: true, sparse: true });
```

### 3.14 EmergencyAlerts

```typescript
// models/emergencyAlert.model.ts
const EmergencyAlertSchema = new Schema({
  patientId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  triggerType: {
    type: String,
    enum: [
      'suicidal-ideation',
      'self-harm',
      'danger-to-others',
      'severe-assessment-score',
      'crisis-keywords',
      'manual-flag',
    ],
    required: true,
  },
  triggerSource: {
    type: String,
    enum: ['ai-conversation', 'assessment', 'risk-detection', 'admin'],
    required: true,
  },
  sourceId: { type: Schema.Types.ObjectId },         // ConversationId or SessionId
  severity: {
    type: String,
    enum: ['high', 'critical'],
    required: true,
  },
  details: {
    triggerContent: { type: String },                 // The triggering text or score
    context: { type: String },                        // Surrounding context
    aiConfidence: { type: Number, min: 0, max: 1 },
    assessmentScore: { type: Number },
    categoryName: { type: String },
  },
  status: {
    type: String,
    enum: ['new', 'acknowledged', 'in-review', 'resolved', 'false-positive'],
    default: 'new',
  },
  crisisResourcesShown: { type: Boolean, default: false },
  respondedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  respondedAt: { type: Date },
  resolution: { type: String, maxlength: 2000 },
  followUpRequired: { type: Boolean, default: false },
  followUpDate: { type: Date },
  followUpNotes: { type: String, maxlength: 2000 },
}, {
  timestamps: true,
});

// Indexes
EmergencyAlertSchema.index({ status: 1, severity: 1, createdAt: -1 });
EmergencyAlertSchema.index({ patientId: 1, createdAt: -1 });
```

### 3.15 AuditLogs

```typescript
// models/auditLog.model.ts
const AuditLogSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User' },
  action: {
    type: String,
    required: true,
    enum: [
      // Auth
      'LOGIN', 'LOGOUT', 'LOGIN_FAILED', 'REGISTER', 'PASSWORD_RESET',
      'PASSWORD_CHANGE', 'ACCOUNT_LOCKED', 'TOKEN_REFRESH',
      // Profile
      'PROFILE_CREATE', 'PROFILE_UPDATE', 'PROFILE_DELETE', 'CONSENT_GIVEN',
      // Assessment
      'ASSESSMENT_START', 'ASSESSMENT_COMPLETE', 'ASSESSMENT_ABANDON',
      // AI
      'CONVERSATION_START', 'CONVERSATION_END', 'RISK_DETECTED',
      // Therapy
      'THERAPY_PLAN_CREATED', 'ACTIVITY_COMPLETED', 'ACTIVITY_SKIPPED',
      // Admin
      'USER_DEACTIVATED', 'USER_ACTIVATED', 'QUESTIONNAIRE_IMPORTED',
      'ALERT_ACKNOWLEDGED', 'ALERT_RESOLVED', 'SETTINGS_CHANGED',
      // Reports
      'REPORT_GENERATED', 'REPORT_SHARED', 'REPORT_ACCESSED',
      // Data
      'DATA_EXPORT', 'ACCOUNT_DELETE_REQUEST',
    ],
  },
  resource: { type: String, required: true },        // 'user', 'assessment', etc.
  resourceId: { type: Schema.Types.ObjectId },
  details: { type: Schema.Types.Mixed },             // Never contains PII
  ipAddress: { type: String },
  userAgent: { type: String },
  sessionId: { type: String },
  timestamp: { type: Date, default: Date.now, immutable: true },
}, {
  timestamps: false, // We use our own timestamp field
  capped: false,
});

// Immutable — audit logs must never be modified or deleted
AuditLogSchema.pre('updateOne', function () {
  throw new Error('Audit logs are immutable');
});
AuditLogSchema.pre('deleteOne', function () {
  throw new Error('Audit logs cannot be deleted');
});

// Indexes
AuditLogSchema.index({ userId: 1, timestamp: -1 });
AuditLogSchema.index({ action: 1, timestamp: -1 });
AuditLogSchema.index({ resource: 1, resourceId: 1, timestamp: -1 });
AuditLogSchema.index({ timestamp: -1 });
```

---

## 4. Indexing Strategy

### 4.1 Index Summary

| Collection            | Index                                              | Type       | Purpose                                  |
| --------------------- | -------------------------------------------------- | ---------- | ---------------------------------------- |
| users                 | `{ email: 1 }`                                     | Unique     | Login lookup                             |
| users                 | `{ role: 1, isActive: 1 }`                         | Compound   | Admin user listing                       |
| patientProfiles       | `{ userId: 1 }`                                    | Unique     | Profile lookup                           |
| psychologyCategories  | `{ slug: 1 }`                                      | Unique     | URL-friendly lookup                      |
| psychologyCategories  | `{ isActive: 1, displayOrder: 1 }`                 | Compound   | Active category listing                  |
| questionnaires        | `{ categoryId: 1, isActive: 1 }`                   | Compound   | Category questionnaire listing           |
| questionnaires        | `{ slug: 1 }`                                      | Unique     | URL-friendly lookup                      |
| questions             | `{ questionnaireId: 1, order: 1 }`                 | Compound   | Ordered question retrieval               |
| assessmentSessions    | `{ patientId: 1, createdAt: -1 }`                  | Compound   | Patient assessment history               |
| assessmentSessions    | `{ patientId: 1, status: 1 }`                      | Compound   | Active session lookup                    |
| assessmentAnswers     | `{ sessionId: 1, questionOrder: 1 }`               | Compound   | Ordered answer retrieval                 |
| assessmentAnswers     | `{ sessionId: 1, questionId: 1 }`                  | Unique     | Prevent duplicate answers                |
| assessmentResults     | `{ sessionId: 1 }`                                 | Unique     | Result lookup by session                 |
| assessmentResults     | `{ patientId: 1, categoryId: 1, createdAt: -1 }`   | Compound   | Category progress tracking               |
| therapyPlans          | `{ patientId: 1, status: 1 }`                      | Compound   | Active plan lookup                       |
| dailyActivities       | `{ patientId: 1, scheduledDate: 1 }`               | Compound   | Daily activity listing                   |
| dailyActivities       | `{ therapyPlanId: 1, scheduledDate: 1 }`           | Compound   | Plan activity listing                    |
| aiConversations       | `{ patientId: 1, createdAt: -1 }`                  | Compound   | Conversation history                     |
| notifications         | `{ userId: 1, isRead: 1, createdAt: -1 }`          | Compound   | Unread notification listing              |
| notifications         | `{ expiresAt: 1 }`                                 | TTL        | Auto-delete expired notifications        |
| reports               | `{ patientId: 1, type: 1, createdAt: -1 }`         | Compound   | Report listing                           |
| reports               | `{ shareToken: 1 }`                                | Unique/Sparse | Shared report lookup                  |
| emergencyAlerts       | `{ status: 1, severity: 1, createdAt: -1 }`        | Compound   | Alert triage dashboard                   |
| auditLogs             | `{ userId: 1, timestamp: -1 }`                     | Compound   | User activity audit                      |
| auditLogs             | `{ action: 1, timestamp: -1 }`                     | Compound   | Action-based filtering                   |

### 4.2 Index Design Rules

1. **Read patterns drive index design** — Every index maps to a specific query pattern used in the application.
2. **Compound indexes follow ESR rule** — Equality, Sort, Range (in that order).
3. **No unused indexes** — Every index must have a corresponding query; remove indexes that aren't used.
4. **Unique indexes for data integrity** — Enforce business rules at the database level (email uniqueness, one result per session, etc.).
5. **TTL indexes for auto-cleanup** — Expired notifications and tokens are automatically purged.

---

## 5. Data Validation Rules

### 5.1 Validation Layers

```
Layer 1: API Boundary (Zod)
  └── Validates request shape, types, required fields, string lengths
      BEFORE data reaches the service layer

Layer 2: Service Layer (Business Logic)
  └── Validates business rules (consent given before assessment,
      active questionnaire exists, session not expired, etc.)

Layer 3: Mongoose Schema Validation
  └── Validates data types, enums, ranges, required fields
      AS the last line of defense before database write

Layer 4: Database Constraints
  └── Unique indexes prevent duplicate records
      at the database level
```

### 5.2 Critical Validation Rules

| Rule                                    | Layer      | Implementation                                  |
| --------------------------------------- | ---------- | ------------------------------------------------ |
| Email must be unique                    | DB         | Unique index on `users.email`                    |
| Password ≥ 8 chars, complexity          | Zod        | Regex validation at API boundary                 |
| Consent required before assessment      | Service    | Check `patientProfile.consentGiven === true`     |
| Questionnaire must be active            | Service    | Check `questionnaire.isActive === true`          |
| No duplicate answers per question       | DB         | Unique compound index `(sessionId, questionId)`  |
| Assessment result is immutable          | Mongoose   | Pre-save hook prevents updates on existing docs  |
| Audit logs are immutable                | Mongoose   | Pre-update/delete hooks throw errors             |
| Score within valid range                | Mongoose   | `min`/`max` validators on score fields           |
| Session must be in-progress for answers | Service    | Check `session.status === 'in-progress'`         |

---

## 6. Seed Data Strategy

### 6.1 Seed Categories

The 13 psychological categories are seeded from a structured JSON file:

```typescript
// database/seeds/categories.seed.ts
const categories = [
  {
    name: 'Depression',
    slug: 'depression',
    description: 'Persistent feelings of sadness, hopelessness...',
    symptoms: [
      { name: 'Persistent sadness', description: '...' },
      { name: 'Loss of interest', description: '...' },
      // ...
    ],
    riskLevel: 'high',
    professionalReferralThreshold: 'moderate',
    displayOrder: 1,
  },
  // ... 12 more categories
];
```

### 6.2 Seed Questionnaires

Questionnaires are imported from Excel files via the admin import pipeline. A seed script automates the initial import:

```typescript
// database/seeds/questionnaires.seed.ts
// Reads all .xlsx files from data/questionnaires/ directory
// Runs the same import pipeline as the admin import endpoint
// Validates, parses, and inserts into MongoDB
```

### 6.3 Seed Admin User

```typescript
// database/seeds/admin.seed.ts
// Creates the initial admin user (email + hashed password from env)
// Only runs if no admin user exists
```

### 6.4 Seed Script

```bash
# Run all seeders
npm run seed               # Seeds categories, admin, questionnaires
npm run seed:categories    # Seeds only categories
npm run seed:admin         # Seeds only admin user
npm run seed:questionnaires # Imports all Excel questionnaires
```

---

## 7. Migration Strategy

### 7.1 Approach

MongoDB is schema-less, but we use **application-level migrations** to manage:

- Index creation/modification
- Data transformations (when schema changes require data updates)
- Enum additions
- Field renaming or restructuring

### 7.2 Migration Framework

```
scripts/migrations/
├── 001_initial_indexes.ts
├── 002_add_questionnaire_version.ts
├── 003_add_therapy_compliance_fields.ts
└── ...

// Each migration exports:
export const up = async (db: Db) => { ... };
export const down = async (db: Db) => { ... };
```

### 7.3 Migration Runner

```bash
npm run migrate            # Run all pending migrations
npm run migrate:up         # Run next pending migration
npm run migrate:down       # Rollback last migration
npm run migrate:status     # Show migration status
```

---

## 8. Data Retention & Archival

| Data Type              | Active Retention | Archive After | Delete After | Notes                              |
| ---------------------- | ---------------- | ------------- | ------------ | ---------------------------------- |
| Patient profiles       | Active account   | Deletion + 30d| 30 days      | Anonymized, then purged            |
| Assessment sessions    | 5 years          | 5 years       | Never*       | Anonymized after retention period  |
| Assessment results     | 5 years          | 5 years       | Never*       | Anonymized after retention period  |
| AI conversations       | 2 years          | 2 years       | 5 years      | Anonymized after retention period  |
| Therapy plans          | 5 years          | 5 years       | Never*       | Anonymized after retention period  |
| Daily activities       | 2 years          | 2 years       | 5 years      |                                    |
| Audit logs             | 3 years          | 3 years       | 7 years      | Regulatory requirement             |
| Emergency alerts       | Indefinite       | —             | Never        | Regulatory requirement             |
| Notifications          | 90 days          | —             | 90 days      | TTL index auto-deletes             |

*\* Anonymized data may be retained indefinitely for aggregate analytics.*

### 8.1 Account Deletion Process

```
Patient requests account deletion
    │
    ├── 1. Mark user as deleted (soft delete: deletedAt = now)
    ├── 2. Start 30-day grace period (user can reactivate)
    │
    └── After 30 days (scheduled job):
        ├── 3. Anonymize all patient data:
        │       • Replace name → "Deleted User"
        │       • Replace email → "deleted_<hash>@anon.local"
        │       • Clear medical history, emergency contact
        │       • Clear AI conversation content (keep metadata)
        │       • Clear journal entries
        │
        ├── 4. Retain anonymized assessment data (research value)
        ├── 5. Retain audit logs (regulatory)
        └── 6. Hard delete the user document
```

---

## 9. Backup Strategy

### 9.1 Backup Schedule

| Type           | Frequency | Retention | Method                           |
| -------------- | --------- | --------- | -------------------------------- |
| Full backup    | Daily     | 30 days   | `mongodump` (compressed)        |
| Incremental    | Hourly    | 7 days    | Oplog-based incremental          |
| Redis snapshot  | Every 6h  | 7 days    | `redis-cli BGSAVE`              |

### 9.2 Backup Verification

- Weekly automated restore test to a staging environment
- Monthly manual verification of restored data integrity
- Backup encryption at rest using AES-256

---

*End of Database Design Document*
