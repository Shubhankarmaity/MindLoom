import mongoose, { Schema, Document } from 'mongoose';

export interface IPatientProfileDocument extends Document {
  userId: mongoose.Types.ObjectId;
  dateOfBirth?: Date;
  gender?: string;
  phone?: string;
  address?: { city?: string; state?: string; country?: string };
  occupation?: string;
  educationLevel?: string;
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
      preferredTime: string;
      activityTypes: string[];
    };
  };
  consentGiven: boolean;
  consentDate?: Date;
  profileCompleteness: number;
  onboardingCompleted: boolean;
  deletedAt?: Date;
}

const PatientProfileSchema = new Schema<IPatientProfileDocument>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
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
        activityTypes: [{ type: String }],
      },
    },
    consentGiven: { type: Boolean, default: false },
    consentDate: { type: Date },
    profileCompleteness: { type: Number, default: 0, min: 0, max: 100 },
    onboardingCompleted: { type: Boolean, default: false },
    deletedAt: { type: Date },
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

PatientProfileSchema.index({ userId: 1 }, { unique: true });

export const PatientProfile = mongoose.model<IPatientProfileDocument>(
  'PatientProfile',
  PatientProfileSchema,
);
