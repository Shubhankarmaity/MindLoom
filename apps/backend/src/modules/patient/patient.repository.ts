import { PatientProfile, IPatientProfileDocument, User, AssessmentResult, TherapyPlan, DailyActivity, Notification } from '../../models';
import { UpdateProfileInput } from './patient.validation';
import mongoose from 'mongoose';

export class PatientRepository {
  async findByUserId(userId: string): Promise<IPatientProfileDocument | null> {
    return PatientProfile.findOne({ userId, deletedAt: undefined }).exec();
  }

  async createDefaultProfile(userId: string): Promise<IPatientProfileDocument> {
    return PatientProfile.create({
      userId,
      consentGiven: false,
      profileCompleteness: 15,
      onboardingCompleted: false,
    });
  }

  async updateProfile(
    userId: string,
    updates: UpdateProfileInput,
    completeness: number,
  ): Promise<IPatientProfileDocument | null> {
    return PatientProfile.findOneAndUpdate(
      { userId, deletedAt: undefined },
      {
        $set: {
          ...updates,
          profileCompleteness: completeness,
        },
      },
      { new: true, runValidators: true },
    ).exec();
  }

  async recordConsent(userId: string): Promise<IPatientProfileDocument | null> {
    return PatientProfile.findOneAndUpdate(
      { userId, deletedAt: undefined },
      {
        $set: {
          consentGiven: true,
          consentDate: new Date(),
        },
      },
      { new: true },
    ).exec();
  }

  async softDeleteAccount(userId: string): Promise<void> {
    const session = await mongoose.startSession();
    session.startTransaction();
    try {
      await PatientProfile.findOneAndUpdate(
        { userId },
        { $set: { deletedAt: new Date() } },
        { session },
      );
      await User.findByIdAndUpdate(userId, { $set: { isActive: false } }, { session });
      await session.commitTransaction();
    } catch (err) {
      await session.abortTransaction();
      throw err;
    } finally {
      session.endSession();
    }
  }

  // ──── Dashboard Summary Aggregation ────

  async getDashboardSummary(userId: string) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [latestResult, activePlan, todayActivities, unreadNotifCount] = await Promise.all([
      // Latest assessment result
      AssessmentResult.findOne({ patientId: userId })
        .populate('questionnaireId', 'title abbreviation')
        .populate('categoryId', 'name')
        .sort({ createdAt: -1 })
        .exec(),

      // Active therapy plan
      TherapyPlan.findOne({ patientId: userId, status: 'active' })
        .populate('categoryId', 'name')
        .exec(),

      // Today's therapy activities
      DailyActivity.find({
        patientId: userId,
        scheduledDate: {
          $gte: today,
          $lt: new Date(today.getTime() + 24 * 60 * 60 * 1000),
        },
      }).exec(),

      // Unread notifications count
      Notification.countDocuments({ userId, isRead: false }).exec(),
    ]);

    return {
      latestResult,
      activePlan,
      todayActivities,
      unreadNotifCount,
    };
  }
}
