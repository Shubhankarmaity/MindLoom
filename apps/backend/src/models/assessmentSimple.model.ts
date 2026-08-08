import { Schema, model, Document } from 'mongoose';

export interface IAssessmentSimpleDocument extends Document {
  userId: string;
  type: string; // e.g. "PHQ-9" or "GAD-7"
  score: number;
  interpretation: string;
  date: Date;
}

const AssessmentSimpleSchema = new Schema<IAssessmentSimpleDocument>(
  {
    userId: { type: String, required: true, index: true },
    type: { type: String, required: true },
    score: { type: Number, required: true },
    interpretation: { type: String, required: true },
    date: { type: Date, default: Date.now },
  },
  { timestamps: true }
);
//abcd
export const AssessmentSimple = model<IAssessmentSimpleDocument>('AssessmentSimple', AssessmentSimpleSchema);
