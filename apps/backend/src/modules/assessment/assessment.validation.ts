import { z } from 'zod';

export const startSessionSchema = z.object({
  questionnaireId: z.string().min(1, 'Questionnaire ID is required'),
  triggeredBy: z
    .enum(['ai-recommendation', 'self-selected', 'reassessment', 'admin'])
    .optional()
    .default('self-selected'),
  conversationId: z.string().optional(),
});

export const submitAnswerItemSchema = z.object({
  questionId: z.string().min(1, 'Question ID is required'),
  selectedOptionIndex: z.number().min(0, 'Option index must be non-negative'),
  timeTakenSeconds: z.number().optional(),
});

export const submitAnswersSchema = z.object({
  answers: z.array(submitAnswerItemSchema).min(1, 'At least one answer is required'),
  isComplete: z.boolean().optional().default(false),
});

export type StartSessionInput = z.infer<typeof startSessionSchema>;
export type SubmitAnswersInput = z.infer<typeof submitAnswersSchema>;
