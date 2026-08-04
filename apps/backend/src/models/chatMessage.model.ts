import { Schema, model, Document } from 'mongoose';

export interface IChatMessageDocument extends Document {
  userId: string;
  sessionId: string;
  sender: 'user' | 'therapist' | 'model';
  text: string;
  timestamp: Date;
}

const ChatMessageSchema = new Schema<IChatMessageDocument>(
  {
    userId: { type: String, required: true, index: true },
    sessionId: { type: String, required: true, index: true },
    sender: { type: String, enum: ['user', 'therapist', 'model'], required: true },
    text: { type: String, required: true },
    timestamp: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const ChatMessage = model<IChatMessageDocument>('ChatMessage', ChatMessageSchema);
