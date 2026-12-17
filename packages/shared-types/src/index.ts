// ──────────────────────────────────────────────
// User & Auth Types
// ──────────────────────────────────────────────

export const UserRole = Object.freeze({
  PATIENT: 'patient',
  ADMIN: 'admin',
  PSYCHOLOGIST: 'psychologist',
});

export type UserRole = (typeof UserRole)[keyof typeof UserRole];

export interface IUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  isActive: boolean;
  isVerified: boolean;
  createdAt: string;
  lastLoginAt?: string;
}

export interface ITokenPair {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface IAuthResponse {
  user: IUser;
  tokens: ITokenPair;
}

// ──────────────────────────────────────────────
// API Response Envelope
// ──────────────────────────────────────────────

export interface IApiResponse<T = unknown> {
  success: boolean;
  data: T;
  message: string;
  meta?: IPaginationMeta;
}

export interface IApiError {
  success: false;
  error: {
    code: string;
    message: string;
    details?: unknown[];
  };
}

export interface IPaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface IPaginationQuery {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

// ──────────────────────────────────────────────
// Patient Profile Types
// ──────────────────────────────────────────────

export type Gender = 'male' | 'female' | 'non-binary' | 'prefer-not-to-say' | 'other';
export type EducationLevel = 'high-school' | 'bachelors' | 'masters' | 'doctorate' | 'other';
export type PreferredTime = 'morning' | 'afternoon' | 'evening' | 'night';

export interface IPatientProfile {
  id: string;
  userId: string;
  dateOfBirth?: string;
  gender?: Gender;
  phone?: string;
  address?: {
    city?: string;
    state?: string;
    country?: string;
  };
  occupation?: string;
  educationLevel?: EducationLevel;
  medicalHistory?: {
    previousDiagnoses: string[];
    currentMedications: string[];
    allergies: string[];
    isUnderProfessionalCare: boolean;
    therapistName?: string;
    notes?: string;
  };
  emergencyContact?: {
    name?: string;
    relationship?: string;
    phone?: string;
    email?: string;
  };
  preferences?: {
    language: string;
    notificationEnabled: boolean;
    emailNotifications: boolean;
    therapyPreferences?: {
      preferredTime: PreferredTime;
      activityTypes: string[];
    };
  };
  consentGiven: boolean;
  consentDate?: string;
  profileCompleteness: number;
  onboardingCompleted: boolean;
}

// ──────────────────────────────────────────────
// Psychology & Assessment Types
// ──────────────────────────────────────────────

export type RiskLevel = 'low' | 'moderate' | 'high' | 'critical';

export interface IPsychologyCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
  shortDescription?: string;
  icon?: string;
  color?: string;
  riskLevel: RiskLevel;
  isActive: boolean;
  displayOrder: number;
}

export interface IQuestionnaire {
  id: string;
  categoryId: string;
  title: string;
  slug: string;
  abbreviation?: string;
  description?: string;
  instructions?: string;
  totalQuestions: number;
  maxScore: number;
  estimatedMinutes: number;
  version: number;
  isActive: boolean;
}

export interface IQuestionOption {
  label: string;
  value: number;
}

export interface IQuestion {
  id: string;
  questionnaireId: string;
  text: string;
  helpText?: string;
  questionType: 'likert' | 'multiple-choice' | 'yes-no' | 'free-text';
  options: IQuestionOption[];
  isReverse: boolean;
  order: number;
  isRequired: boolean;
}

export type SessionStatus = 'in-progress' | 'completed' | 'abandoned' | 'expired';
export type TriggeredBy = 'ai-recommendation' | 'self-selected' | 'reassessment' | 'admin';

export interface IAssessmentSession {
  id: string;
  patientId: string;
  questionnaireId: string;
  categoryId: string;
  status: SessionStatus;
  currentQuestionIndex: number;
  totalQuestions: number;
  startedAt: string;
  completedAt?: string;
  triggeredBy: TriggeredBy;
}

export interface ISeverity {
  level: string;
  label: string;
  color?: string;
}

export interface IAssessmentResult {
  id: string;
  sessionId: string;
  questionnaire: {
    title: string;
    abbreviation?: string;
    category: string;
  };
  scores: {
    rawScore: number;
    totalScore: number;
    maxPossibleScore: number;
    percentage: number;
  };
  severity: ISeverity;
  interpretation: string;
  recommendation?: string;
  requiresProfessionalReferral: boolean;
  isBaseline: boolean;
  changeFromPrevious?: {
    scoreDelta: number;
    trend: 'improving' | 'stable' | 'worsening';
  };
  createdAt: string;
}

// ──────────────────────────────────────────────
// Therapy Types
// ──────────────────────────────────────────────

export type TherapyPlanStatus = 'active' | 'paused' | 'completed' | 'superseded' | 'cancelled';
export type TherapyIntensity = 'light' | 'moderate' | 'intensive';
export type ActivityType =
  | 'breathing'
  | 'meditation'
  | 'journaling'
  | 'reading'
  | 'physical-activity'
  | 'sleep-hygiene'
  | 'cognitive-exercise'
  | 'gratitude'
  | 'custom';
export type ActivityStatus = 'pending' | 'in-progress' | 'completed' | 'skipped' | 'missed';
export type MoodRating = 'much-worse' | 'worse' | 'same' | 'better' | 'much-better';

export interface ITherapyPlan {
  id: string;
  patientId: string;
  title: string;
  category: string;
  severity: string;
  status: TherapyPlanStatus;
  intensity: TherapyIntensity;
  startDate: string;
  endDate?: string;
  durationWeeks: number;
  compliance: {
    totalActivities: number;
    completedActivities: number;
    rate: number;
    currentStreak: number;
    longestStreak: number;
  };
  focusAreas: string[];
}

export interface IDailyActivity {
  id: string;
  therapyPlanId: string;
  type: ActivityType;
  title: string;
  description?: string;
  estimatedMinutes: number;
  scheduledTime: PreferredTime | 'anytime';
  status: ActivityStatus;
  completedAt?: string;
  feedback?: {
    rating: number;
    comment?: string;
    mood?: MoodRating;
  };
}

// ──────────────────────────────────────────────
// AI Conversation Types
// ──────────────────────────────────────────────

export type ConversationPhase =
  | 'greeting'
  | 'exploration'
  | 'deep-dive'
  | 'symptom-summary'
  | 'recommendation'
  | 'transition'
  | 'completed';

export interface IConversationMessage {
  id: string;
  role: 'system' | 'assistant' | 'user';
  content: string;
  timestamp: string;
}

export interface IAIConversation {
  id: string;
  patientId?: string;
  sessionType: 'initial-interview' | 'follow-up' | 'check-in' | 'crisis';
  status: 'active' | 'completed' | 'abandoned' | 'escalated';
  conversationPhase: ConversationPhase;
  messages: IConversationMessage[];
  extractedSymptoms?: Array<{ symptom: string; confidence: number }>;
  predictedCategories?: Array<{ categoryName: string; confidence: number }>;
  recommendedQuestionnaires?: Array<{ name: string; slug: string; reason: string }>;
  riskFlags?: Array<{ type: string; severity: string; actionTaken?: string }>;
  messageCount: number;
  summary?: string;
  startedAt: string;
  endedAt?: string;
}

// ──────────────────────────────────────────────
// Notification Types
// ──────────────────────────────────────────────

export type NotificationType =
  | 'therapy-reminder'
  | 'assessment-due'
  | 'assessment-result'
  | 'therapy-plan-generated'
  | 'streak-achievement'
  | 'progress-update'
  | 'system-update'
  | 'emergency-followup'
  | 'account-activity';

export interface INotification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  priority: 'low' | 'normal' | 'high' | 'urgent';
  isRead: boolean;
  createdAt: string;
}
