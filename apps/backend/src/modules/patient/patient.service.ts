import bcrypt from 'bcryptjs';
import { PatientRepository } from './patient.repository';
import { UpdateProfileInput, RecordConsentInput, DeleteAccountInput } from './patient.validation';
import { User } from '../../models';
import { NotFoundError, AppError, logger } from '../../shared';
import { getGreeting } from '@psychoai/utils';
import type { IPatientProfile } from '@psychoai/shared-types';

export class PatientService {
  constructor(private patientRepo: PatientRepository = new PatientRepository()) {}

  /**
   * Get patient profile, creating default if missing.
   */
  async getProfile(userId: string): Promise<IPatientProfile> {
    let profileDoc = await this.patientRepo.findByUserId(userId);
    if (!profileDoc) {
      profileDoc = await this.patientRepo.createDefaultProfile(userId);
    }
    return this.formatProfile(profileDoc);
  }

  /**
   * Update patient profile and re-calculate profile completeness.
   */
  async updateProfile(userId: string, input: UpdateProfileInput): Promise<IPatientProfile> {
    let profileDoc = await this.patientRepo.findByUserId(userId);
    if (!profileDoc) {
      profileDoc = await this.patientRepo.createDefaultProfile(userId);
    }

    const completeness = this.calculateCompleteness(profileDoc.toObject(), input);
    const updatedDoc = await this.patientRepo.updateProfile(userId, input, completeness);

    if (!updatedDoc) {
      throw new NotFoundError('Patient profile');
    }

    logger.info(`Patient profile updated for user ${userId} (completeness: ${completeness}%)`);
    return this.formatProfile(updatedDoc);
  }

  /**
   * Record explicit informed consent.
   */
  async recordConsent(userId: string, _input: RecordConsentInput): Promise<{ consentGiven: boolean; consentDate: string }> {
    const updatedDoc = await this.patientRepo.recordConsent(userId);
    if (!updatedDoc) {
      throw new NotFoundError('Patient profile');
    }
    logger.info(`Consent recorded for user ${userId}`);
    return {
      consentGiven: true,
      consentDate: updatedDoc.consentDate ? updatedDoc.consentDate.toISOString() : new Date().toISOString(),
    };
  }

  /**
   * Synthesize patient dashboard summary data.
   */
  async getDashboard(userId: string) {
    const userDoc = await User.findById(userId).exec();
    if (!userDoc) {
      throw new NotFoundError('User');
    }

    const summary = await this.patientRepo.getDashboardSummary(userId);
    const greeting = getGreeting(userDoc.firstName);

    const completedToday = summary.todayActivities.filter((a) => a.status === 'completed').length;
    const latestResultObj = summary.latestResult as any;

    return {
      greeting,
      todayActivities: {
        total: summary.todayActivities.length,
        completed: completedToday,
        activities: summary.todayActivities.map((a: any) => ({
          id: a.id || a._id.toString(),
          title: a.title,
          type: a.type,
          status: a.status,
          estimatedMinutes: a.estimatedMinutes,
          scheduledTime: a.scheduledTime,
          completedAt: a.completedAt ? a.completedAt.toISOString() : undefined,
        })),
      },
      activeTherapyPlan: summary.activePlan
        ? {
            id: summary.activePlan.id || summary.activePlan._id.toString(),
            title: summary.activePlan.title,
            category: (summary.activePlan.categoryId as any)?.name || 'General Wellness',
            compliance: summary.activePlan.compliance?.rate || 0,
            currentStreak: summary.activePlan.compliance?.currentStreak || 0,
          }
        : null,
      latestAssessment: latestResultObj
        ? {
            id: latestResultObj.id || latestResultObj._id.toString(),
            questionnaire: (latestResultObj.questionnaireId as any)?.abbreviation || 'Assessment',
            category: (latestResultObj.categoryId as any)?.name || 'Psychological Assessment',
            score: latestResultObj.totalScore,
            maxScore: latestResultObj.maxPossibleScore,
            severity: latestResultObj.severity?.label || 'Assessed',
            severityColor: latestResultObj.severity?.color || '#6366f1',
            date: latestResultObj.createdAt ? new Date(latestResultObj.createdAt).toISOString() : new Date().toISOString(),
            trend: latestResultObj.changeFromPrevious?.trend || null,
          }
        : null,
      unreadNotifications: summary.unreadNotifCount,
      quickActions: [
        { label: 'Start AI Chat', route: '/ai/chat' },
        { label: 'Take Assessment', route: '/assessment/categories' },
        { label: 'View Progress', route: '/progress' },
      ],
    };
  }

  /**
   * Request soft account deletion with password verification.
   */
  async deleteAccount(userId: string, input: DeleteAccountInput): Promise<void> {
    const userDoc = await User.findById(userId).select('+passwordHash').exec();
    if (!userDoc) {
      throw new NotFoundError('User');
    }

    const isMatch = await bcrypt.compare(input.password, userDoc.passwordHash);
    if (!isMatch) {
      throw new AppError(400, 'INVALID_PASSWORD', 'Incorrect password. Cannot delete account.');
    }

    await this.patientRepo.softDeleteAccount(userId);
    logger.info(`Account deletion scheduled for user ${userId}. Reason: ${input.reason || 'None provided'}`);
  }

  // ──── Helper: Completeness Score ────

  private calculateCompleteness(current: any, updates: UpdateProfileInput): number {
    const merged = { ...current, ...updates };
    let score = 15; // Base account creation

    if (merged.dateOfBirth) score += 15;
    if (merged.gender) score += 10;
    if (merged.phone) score += 10;
    if (merged.occupation) score += 10;
    if (merged.emergencyContact?.name && merged.emergencyContact?.phone) score += 20;
    if (merged.medicalHistory?.previousDiagnoses?.length || merged.medicalHistory?.notes) score += 10;
    if (merged.consentGiven) score += 10;

    return Math.min(100, score);
  }

  private formatProfile(doc: any): any {
    const obj = doc.toObject ? doc.toObject() : doc;
    return {
      id: obj._id ? obj._id.toString() : obj.id,
      userId: obj.userId ? obj.userId.toString() : '',
      dateOfBirth: obj.dateOfBirth ? new Date(obj.dateOfBirth).toISOString().split('T')[0] : undefined,
      gender: obj.gender,
      phone: obj.phone,
      address: obj.address,
      occupation: obj.occupation,
      educationLevel: obj.educationLevel,
      medicalHistory: obj.medicalHistory || {
        previousDiagnoses: [],
        currentMedications: [],
        allergies: [],
        isUnderProfessionalCare: false,
      },
      emergencyContact: obj.emergencyContact || {},
      preferences: obj.preferences || {
        language: 'en',
        notificationEnabled: true,
        emailNotifications: true,
      },
      consentGiven: obj.consentGiven || false,
      consentDate: obj.consentDate ? new Date(obj.consentDate).toISOString() : undefined,
      profileCompleteness: obj.profileCompleteness || 15,
      onboardingCompleted: obj.onboardingCompleted || false,
    };
  }
}
