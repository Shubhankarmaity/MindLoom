import mongoose, { Schema, Document } from 'mongoose';

export interface IPsychologyCategoryDocument extends Document {
  name: string;
  slug: string;
  description: string;
  shortDescription?: string;
  icon?: string;
  color?: string;
  symptoms: { name: string; description?: string }[];
  riskLevel: string;
  professionalReferralThreshold: string;
  isActive: boolean;
  displayOrder: number;
}

const PsychologyCategorySchema = new Schema<IPsychologyCategoryDocument>(
  {
    name: { type: String, required: true, unique: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    description: { type: String, required: true, maxlength: 1000 },
    shortDescription: { type: String, maxlength: 200 },
    icon: { type: String },
    color: { type: String },
    symptoms: [
      {
        name: { type: String, required: true },
        description: { type: String },
        _id: false,
      },
    ],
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

PsychologyCategorySchema.index({ slug: 1 }, { unique: true });
PsychologyCategorySchema.index({ isActive: 1, displayOrder: 1 });

export const PsychologyCategory = mongoose.model<IPsychologyCategoryDocument>(
  'PsychologyCategory',
  PsychologyCategorySchema,
);
