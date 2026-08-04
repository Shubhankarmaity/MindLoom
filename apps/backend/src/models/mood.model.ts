import { Schema, model, Document } from 'mongoose';

export interface IMoodDocument extends Document {
  userId: string;
  moodScore: number; // 1 to 5
  moodLabel: string; // e.g., "Joyful", "Calm", "Anxious", "Sad"
  tags?: string[];
  journalNote?: string;
  timestamp: Date;
}

const MoodSchema = new Schema<IMoodDocument>(
  {
    userId: { type: String, required: true, index: true },
    moodScore: { type: Number, required: true, min: 1, max: 5 },
    moodLabel: { type: String, required: true },
    tags: [{ type: String }],
    journalNote: { type: String, default: '' },
    timestamp: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const Mood = model<IMoodDocument>('Mood', MoodSchema);
