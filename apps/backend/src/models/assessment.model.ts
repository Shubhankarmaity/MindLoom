import mongoose, { Schema, Document } from 'mongoose';

// ── Assessment Session ──

export interface IAssessmentSessionDocument extends Document {
  patientId: mongoose.Types.ObjectId;
  questionnaireId: mongoose.Types.ObjectId;
  categoryId: mongoose.Types.ObjectId;
  conversationId?: mongoose.Types.ObjectId;
  status: string;
  currentQuestionIndex: number;
  totalQuestions: number;
  startedAt: Date;
  completedAt?: Date;
  expiresAt?: Date;
  timeTakenSeconds?: number;
  triggeredBy: string;
}

const AssessmentSessionSchema = new Schema<IAssessmentSessionDocument>(
  {
    patientId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    questionnaireId: { type: Schema.Types.ObjectId, ref: 'Questionnaire', required: true },
    categoryId: { type: Schema.Types.ObjectId, ref: 'PsychologyCategory', required: true },
    conversationId: { type: Schema.Types.ObjectId, ref: 'AIConversation' },
    status: {
      type: String,
      enum: ['in-progress', 'completed', 'abandoned', 'expired'],
      default: 'in-progress',
    },
    currentQuestionIndex: { type: Number, default: 0 },
    totalQuestions: { type: Number, required: true },
    startedAt: { type: Date, default: Date.now },
    completedAt: { type: Date },
    expiresAt: { type: Date },
    timeTakenSeconds: { type: Number },
    triggeredBy: {
      type: String,
      enum: ['ai-recommendation', 'self-selected', 'reassessment', 'admin'],
      default: 'self-selected',
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, ret: Record<string, any>) => {
        ret.id = ret._id;
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  },
);

AssessmentSessionSchema.index({ patientId: 1, createdAt: -1 });
AssessmentSessionSchema.index({ patientId: 1, status: 1 });
AssessmentSessionSchema.index({ status: 1, expiresAt: 1 });

export const AssessmentSession = mongoose.model<IAssessmentSessionDocument>(
  'AssessmentSession',
  AssessmentSessionSchema,
);

// ── Assessment Answer ──

export interface IAssessmentAnswerDocument extends Document {
  sessionId: mongoose.Types.ObjectId;
  questionId: mongoose.Types.ObjectId;
  selectedOptionIndex: number;
  selectedOptionLabel?: string;
  rawScore: number;
  adjustedScore: number;
  timeTakenSeconds?: number;
  questionOrder: number;
}

const AssessmentAnswerSchema = new Schema<IAssessmentAnswerDocument>(
  {
    sessionId: { type: Schema.Types.ObjectId, ref: 'AssessmentSession', required: true },
    questionId: { type: Schema.Types.ObjectId, ref: 'Question', required: true },
    selectedOptionIndex: { type: Number, required: true, min: 0 },
    selectedOptionLabel: { type: String },
    rawScore: { type: Number, required: true },
    adjustedScore: { type: Number, required: true },
    timeTakenSeconds: { type: Number },
    questionOrder: { type: Number, required: true },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, ret: Record<string, any>) => {
        ret.id = ret._id;
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  },
);

AssessmentAnswerSchema.index({ sessionId: 1, questionOrder: 1 });
AssessmentAnswerSchema.index({ sessionId: 1, questionId: 1 }, { unique: true });

export const AssessmentAnswer = mongoose.model<IAssessmentAnswerDocument>(
  'AssessmentAnswer',
  AssessmentAnswerSchema,
);

// ── Assessment Result ──

export interface IAssessmentResultDocument extends Document {
  sessionId: mongoose.Types.ObjectId;
  patientId: mongoose.Types.ObjectId;
  questionnaireId: mongoose.Types.ObjectId;
  categoryId: mongoose.Types.ObjectId;
  rawScore: number;
  totalScore: number;
  maxPossibleScore: number;
  percentage?: number;
  subscaleResults: { name: string; score: number; maxScore: number; percentage?: number }[];
  severity: { level: string; label: string; color?: string };
  interpretation: string;
  recommendation?: string;
  requiresProfessionalReferral: boolean;
  riskFlagsDetected: string[];
  aiAnalysis?: string;
  isBaseline: boolean;
  previousResultId?: mongoose.Types.ObjectId;
  changeFromPrevious?: { scoreDelta: number; trend: string };
}

const AssessmentResultSchema = new Schema<IAssessmentResultDocument>(
  {
    sessionId: { type: Schema.Types.ObjectId, ref: 'AssessmentSession', required: true, unique: true },
    patientId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    questionnaireId: { type: Schema.Types.ObjectId, ref: 'Questionnaire', required: true },
    categoryId: { type: Schema.Types.ObjectId, ref: 'PsychologyCategory', required: true },
    rawScore: { type: Number, required: true },
    totalScore: { type: Number, required: true },
    maxPossibleScore: { type: Number, required: true },
    percentage: { type: Number },
    subscaleResults: [
      {
        name: { type: String, required: true },
        score: { type: Number, required: true },
        maxScore: { type: Number, required: true },
        percentage: { type: Number },
        _id: false,
      },
    ],
    severity: {
      level: { type: String, required: true },
      label: { type: String, required: true },
      color: { type: String },
    },
    interpretation: { type: String, required: true },
    recommendation: { type: String },
    requiresProfessionalReferral: { type: Boolean, default: false },
    riskFlagsDetected: [{ type: String }],
    aiAnalysis: { type: String },
    isBaseline: { type: Boolean, default: false },
    previousResultId: { type: Schema.Types.ObjectId, ref: 'AssessmentResult' },
    changeFromPrevious: {
      scoreDelta: { type: Number },
      trend: { type: String, enum: ['improving', 'stable', 'worsening'] },
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, ret: Record<string, any>) => {
        ret.id = ret._id;
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  },
);

AssessmentResultSchema.index({ sessionId: 1 }, { unique: true });
AssessmentResultSchema.index({ patientId: 1, categoryId: 1, createdAt: -1 });
AssessmentResultSchema.index({ patientId: 1, createdAt: -1 });

export const AssessmentResult = mongoose.model<IAssessmentResultDocument>(
  'AssessmentResult',
  AssessmentResultSchema,
);
