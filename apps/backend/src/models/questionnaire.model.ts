import mongoose, { Schema, Document } from 'mongoose';

export interface IQuestionnaireDocument extends Document {
  categoryId: mongoose.Types.ObjectId;
  title: string;
  slug: string;
  description?: string;
  instructions?: string;
  abbreviation?: string;
  version: number;
  totalQuestions: number;
  maxScore: number;
  minScore: number;
  timeframeText?: string;
  scoringMethod: string;
  subscales: { name: string; questionIndices: number[]; maxScore?: number }[];
  severityRanges: {
    label: string;
    min: number;
    max: number;
    color?: string;
    interpretation: string;
    recommendation?: string;
    requiresProfessionalReferral: boolean;
  }[];
  estimatedMinutes: number;
  source?: string;
  isActive: boolean;
  importedFrom?: string;
  importedAt?: Date;
  importedBy?: mongoose.Types.ObjectId;
}

const SeverityRangeSchema = new Schema(
  {
    label: { type: String, required: true },
    min: { type: Number, required: true },
    max: { type: Number, required: true },
    color: { type: String },
    interpretation: { type: String, required: true },
    recommendation: { type: String },
    requiresProfessionalReferral: { type: Boolean, default: false },
  },
  { _id: false },
);

const QuestionnaireSchema = new Schema<IQuestionnaireDocument>(
  {
    categoryId: { type: Schema.Types.ObjectId, ref: 'PsychologyCategory', required: true },
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    description: { type: String, maxlength: 1000 },
    instructions: { type: String, maxlength: 2000 },
    abbreviation: { type: String, trim: true },
    version: { type: Number, default: 1 },
    totalQuestions: { type: Number, required: true, min: 1 },
    maxScore: { type: Number, required: true },
    minScore: { type: Number, default: 0 },
    timeframeText: { type: String },
    scoringMethod: {
      type: String,
      enum: ['sum', 'average', 'weighted', 'subscale'],
      default: 'sum',
    },
    subscales: [
      {
        name: { type: String, required: true },
        questionIndices: [{ type: Number }],
        maxScore: { type: Number },
        _id: false,
      },
    ],
    severityRanges: [SeverityRangeSchema],
    estimatedMinutes: { type: Number, default: 10 },
    source: { type: String },
    isActive: { type: Boolean, default: true },
    importedFrom: { type: String },
    importedAt: { type: Date },
    importedBy: { type: Schema.Types.ObjectId, ref: 'User' },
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

QuestionnaireSchema.index({ categoryId: 1, isActive: 1 });
QuestionnaireSchema.index({ slug: 1 }, { unique: true });
QuestionnaireSchema.index({ abbreviation: 1 });

export const Questionnaire = mongoose.model<IQuestionnaireDocument>(
  'Questionnaire',
  QuestionnaireSchema,
);

// ── Question ──

export interface IQuestionDocument extends Document {
  questionnaireId: mongoose.Types.ObjectId;
  text: string;
  helpText?: string;
  questionType: string;
  options: { label: string; value: number }[];
  isReverse: boolean;
  subscaleIndex?: number;
  order: number;
  isRequired: boolean;
}

const QuestionSchema = new Schema<IQuestionDocument>(
  {
    questionnaireId: { type: Schema.Types.ObjectId, ref: 'Questionnaire', required: true },
    text: { type: String, required: true, maxlength: 1000 },
    helpText: { type: String, maxlength: 500 },
    questionType: {
      type: String,
      enum: ['likert', 'multiple-choice', 'yes-no', 'free-text'],
      default: 'likert',
    },
    options: [
      {
        label: { type: String, required: true },
        value: { type: Number, required: true },
        _id: false,
      },
    ],
    isReverse: { type: Boolean, default: false },
    subscaleIndex: { type: Number },
    order: { type: Number, required: true },
    isRequired: { type: Boolean, default: true },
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

QuestionSchema.index({ questionnaireId: 1, order: 1 });

export const Question = mongoose.model<IQuestionDocument>('Question', QuestionSchema);
