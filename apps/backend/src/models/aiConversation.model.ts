import mongoose, { Schema, Document } from 'mongoose';

export interface IAIConversationDocument extends Document {
  patientId: mongoose.Types.ObjectId;
  sessionType: string;
  status: string;
  messages: {
    role: string;
    content: string;
    timestamp: Date;
    metadata?: { tokensUsed?: number; processingTimeMs?: number; modelUsed?: string };
  }[];
  messageCount: number;
  extractedSymptoms: {
    symptom: string;
    confidence: number;
    extractedAt: Date;
  }[];
  predictedCategories: {
    categoryId: mongoose.Types.ObjectId;
    categoryName: string;
    confidence: number;
    predictedAt: Date;
  }[];
  recommendedQuestionnaires: {
    questionnaireId: mongoose.Types.ObjectId;
    questionnaireName: string;
    reason?: string;
  }[];
  riskFlags: {
    type: string;
    severity: string;
    triggeredAt: Date;
    actionTaken?: string;
  }[];
  conversationPhase: string;
  summary?: string;
  totalTokensUsed: number;
  startedAt: Date;
  endedAt?: Date;
}

const AIConversationSchema = new Schema<IAIConversationDocument>(
  {
    patientId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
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
    messages: [
      {
        role: { type: String, enum: ['system', 'assistant', 'user'], required: true },
        content: { type: String, required: true },
        timestamp: { type: Date, default: Date.now },
        metadata: {
          tokensUsed: { type: Number },
          processingTimeMs: { type: Number },
          modelUsed: { type: String },
        },
      },
    ],
    messageCount: { type: Number, default: 0 },
    extractedSymptoms: [
      {
        symptom: { type: String, required: true },
        confidence: { type: Number, min: 0, max: 1 },
        extractedAt: { type: Date, default: Date.now },
        _id: false,
      },
    ],
    predictedCategories: [
      {
        categoryId: { type: Schema.Types.ObjectId, ref: 'PsychologyCategory' },
        categoryName: { type: String },
        confidence: { type: Number, min: 0, max: 1 },
        predictedAt: { type: Date, default: Date.now },
        _id: false,
      },
    ],
    recommendedQuestionnaires: [
      {
        questionnaireId: { type: Schema.Types.ObjectId, ref: 'Questionnaire' },
        questionnaireName: { type: String },
        reason: { type: String },
        _id: false,
      },
    ],
    riskFlags: [
      {
        type: { type: String },
        severity: { type: String, enum: ['low', 'medium', 'high', 'critical'] },
        triggeredAt: { type: Date, default: Date.now },
        actionTaken: { type: String },
        _id: false,
      },
    ],
    conversationPhase: {
      type: String,
      enum: ['greeting', 'exploration', 'deep-dive', 'symptom-summary', 'recommendation', 'transition', 'completed'],
      default: 'greeting',
    },
    summary: { type: String },
    totalTokensUsed: { type: Number, default: 0 },
    startedAt: { type: Date, default: Date.now },
    endedAt: { type: Date },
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

AIConversationSchema.index({ patientId: 1, createdAt: -1 });
AIConversationSchema.index({ patientId: 1, status: 1 });

export const AIConversation = mongoose.model<IAIConversationDocument>(
  'AIConversation',
  AIConversationSchema,
);
