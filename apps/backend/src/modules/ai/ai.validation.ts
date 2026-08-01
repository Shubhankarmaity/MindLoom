import { z } from 'zod';

export const startConversationSchema = z.object({
  sessionType: z
    .enum(['initial-interview', 'follow-up', 'check-in', 'crisis'])
    .optional()
    .default('initial-interview'),
});

export const sendMessageSchema = z.object({
  content: z.string().trim().min(1, 'Message cannot be empty').max(2000, 'Message exceeds 2000 characters'),
});

export type StartConversationInput = z.infer<typeof startConversationSchema>;
export type SendMessageInput = z.infer<typeof sendMessageSchema>;
