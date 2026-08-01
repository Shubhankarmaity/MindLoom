import mongoose, { Schema, Document } from 'mongoose';

// ── Therapy Plan ──

export interface ITherapyPlanDocument extends Document {
  patientId: mongoose.Types.ObjectId;
  assessmentResultId: mongoose.Types.ObjectId;
  categoryId: mongoose.Types.ObjectId;
  title: string;
  description?: string;
  severity: string;
  status: string;
  startDate: Date;
  endDate?: Date;
  durationWeeks: number;
  weeklyActivityCount: number;
  intensity: string;
  focusAreas: string[];
  compliance: {
    totalActivities: number;
    completedActivities: number;
    rate: number;
    currentStreak: number;
    longestStreak: number;
  };
  generatedBy: string;
  supersededById?: mongoose.Types.ObjectId;
}

const TherapyPlanSchema = new Schema<ITherapyPlanDocument>(
  {
    patientId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    assessmentResultId: { type: Schema.Types.ObjectId, ref: 'AssessmentResult', required: true },
    categoryId: { type: Schema.Types.ObjectId, ref: 'PsychologyCategory', required: true },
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
    intensity: { type: String, enum: ['light', 'moderate', 'intensive'], default: 'moderate' },
    focusAreas: [{ type: String }],
    compliance: {
      totalActivities: { type: Number, default: 0 },
      completedActivities: { type: Number, default: 0 },
      rate: { type: Number, default: 0, min: 0, max: 100 },
      currentStreak: { type: Number, default: 0 },
      longestStreak: { type: Number, default: 0 },
    },
    generatedBy: { type: String, enum: ['ai', 'rule-based', 'manual'], default: 'rule-based' },
    supersededById: { type: Schema.Types.ObjectId, ref: 'TherapyPlan' },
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

TherapyPlanSchema.index({ patientId: 1, status: 1 });
TherapyPlanSchema.index({ patientId: 1, categoryId: 1, status: 1 });

export const TherapyPlan = mongoose.model<ITherapyPlanDocument>('TherapyPlan', TherapyPlanSchema);

// ── Daily Activity ──

export interface IDailyActivityDocument extends Document {
  therapyPlanId: mongoose.Types.ObjectId;
  patientId: mongoose.Types.ObjectId;
  type: string;
  title: string;
  description?: string;
  instructions?: string;
  estimatedMinutes: number;
  scheduledDate: Date;
  scheduledTime: string;
  status: string;
  completedAt?: Date;
  timeTakenSeconds?: number;
  feedback?: { rating?: number; comment?: string; mood?: string };
  content?: Record<string, unknown>;
  dayOfWeek?: number;
  weekNumber?: number;
}

const DailyActivitySchema = new Schema<IDailyActivityDocument>(
  {
    therapyPlanId: { type: Schema.Types.ObjectId, ref: 'TherapyPlan', required: true },
    patientId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    type: {
      type: String,
      enum: [
        'breathing', 'meditation', 'journaling', 'reading',
        'physical-activity', 'sleep-hygiene', 'cognitive-exercise', 'gratitude', 'custom',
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
      mood: { type: String, enum: ['much-worse', 'worse', 'same', 'better', 'much-better'] },
    },
    content: { type: Schema.Types.Mixed },
    dayOfWeek: { type: Number, min: 0, max: 6 },
    weekNumber: { type: Number },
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

DailyActivitySchema.index({ patientId: 1, scheduledDate: 1 });
DailyActivitySchema.index({ therapyPlanId: 1, scheduledDate: 1 });
DailyActivitySchema.index({ patientId: 1, status: 1, scheduledDate: 1 });

export const DailyActivity = mongoose.model<IDailyActivityDocument>(
  'DailyActivity',
  DailyActivitySchema,
);
