// ──────────────────────────────────────────────
// Model Barrel Export
// ──────────────────────────────────────────────

export { User } from './user.model';
export type { IUserDocument } from './user.model';

export { PatientProfile } from './patientProfile.model';
export type { IPatientProfileDocument } from './patientProfile.model';

export { PsychologyCategory } from './psychologyCategory.model';
export type { IPsychologyCategoryDocument } from './psychologyCategory.model';

export { Questionnaire, Question } from './questionnaire.model';
export type { IQuestionnaireDocument, IQuestionDocument } from './questionnaire.model';

export { AssessmentSession, AssessmentAnswer, AssessmentResult } from './assessment.model';
export type {
  IAssessmentSessionDocument,
  IAssessmentAnswerDocument,
  IAssessmentResultDocument,
} from './assessment.model';

export { TherapyPlan, DailyActivity } from './therapy.model';
export type { ITherapyPlanDocument, IDailyActivityDocument } from './therapy.model';

export { AIConversation } from './aiConversation.model';
export type { IAIConversationDocument } from './aiConversation.model';

export { Notification, Report, EmergencyAlert, AuditLog } from './system.model';
export type {
  INotificationDocument,
  IReportDocument,
  IEmergencyAlertDocument,
  IAuditLogDocument,
} from './system.model';

export { Mood } from './mood.model';
export type { IMoodDocument } from './mood.model';

export { ChatMessage } from './chatMessage.model';
export type { IChatMessageDocument } from './chatMessage.model';

export { AssessmentSimple } from './assessmentSimple.model';
export type { IAssessmentSimpleDocument } from './assessmentSimple.model';
