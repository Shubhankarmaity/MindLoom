import { z } from 'zod';

export const updateProfileSchema = z.object({
  dateOfBirth: z.string().datetime().optional().or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional()),
  gender: z.enum(['male', 'female', 'non-binary', 'prefer-not-to-say', 'other']).optional(),
  phone: z.string().trim().max(20).optional(),
  address: z
    .object({
      city: z.string().trim().max(100).optional(),
      state: z.string().trim().max(100).optional(),
      country: z.string().trim().max(100).optional(),
    })
    .optional(),
  occupation: z.string().trim().max(100).optional(),
  educationLevel: z
    .enum(['high-school', 'bachelors', 'masters', 'doctorate', 'other'])
    .optional(),
  medicalHistory: z
    .object({
      previousDiagnoses: z.array(z.string()).optional(),
      currentMedications: z.array(z.string()).optional(),
      allergies: z.array(z.string()).optional(),
      isUnderProfessionalCare: z.boolean().optional(),
      therapistName: z.string().trim().max(100).optional(),
      notes: z.string().max(2000).optional(),
    })
    .optional(),
  emergencyContact: z
    .object({
      name: z.string().trim().max(100).optional(),
      relationship: z.string().trim().max(50).optional(),
      phone: z.string().trim().max(20).optional(),
      email: z.string().trim().email().optional().or(z.literal('')),
    })
    .optional(),
  preferences: z
    .object({
      language: z.string().optional(),
      notificationEnabled: z.boolean().optional(),
      emailNotifications: z.boolean().optional(),
      therapyPreferences: z
        .object({
          preferredTime: z.enum(['morning', 'afternoon', 'evening', 'night']).optional(),
          activityTypes: z.array(z.string()).optional(),
        })
        .optional(),
    })
    .optional(),
});

export const recordConsentSchema = z.object({
  consentGiven: z.literal(true, {
    errorMap: () => ({ message: 'Consent must be explicitly given' }),
  }),
  consentText: z.string().optional(),
});

export const deleteAccountSchema = z.object({
  password: z.string().min(1, 'Password is required to confirm account deletion'),
  reason: z.string().max(500).optional(),
  confirmation: z.literal('DELETE MY ACCOUNT', {
    errorMap: () => ({ message: 'Please type DELETE MY ACCOUNT to confirm' }),
  }),
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type RecordConsentInput = z.infer<typeof recordConsentSchema>;
export type DeleteAccountInput = z.infer<typeof deleteAccountSchema>;
