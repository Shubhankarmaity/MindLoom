import { User, IUserDocument, PatientProfile } from '../../models';
import { UserRole } from '@mindloom/shared-types';

// In-memory refresh token store as Redis fallback for MVP
const refreshTokenStore = new Map<string, { userId: string; expiresAt: Date }>();
const tokenBlacklist = new Set<string>();

export class AuthRepository {
  async findByEmail(email: string, includePassword = false): Promise<IUserDocument | null> {
    const query = User.findOne({ email });
    if (includePassword) {
      query.select('+passwordHash +failedLoginAttempts +lockUntil');
    }
    return query.exec();
  }

  async findById(id: string): Promise<IUserDocument | null> {
    return User.findById(id).exec();
  }

  async findByResetToken(token: string): Promise<IUserDocument | null> {
    return User.findOne({
      passwordResetToken: token,
      passwordResetExpiry: { $gt: new Date() },
    }).select('+passwordResetToken +passwordResetExpiry').exec();
  }

  async createUser(data: {
    email: string;
    passwordHash: string;
    firstName: string;
    lastName: string;
    role?: UserRole;
  }): Promise<IUserDocument> {
    const user = new User({
      email: data.email,
      passwordHash: data.passwordHash,
      firstName: data.firstName,
      lastName: data.lastName,
      role: data.role || UserRole.PATIENT,
      isActive: true,
      isVerified: false,
    });
    await user.save();

    // Auto-create patient profile for patient accounts
    if (user.role === UserRole.PATIENT) {
      await PatientProfile.create({
        userId: user._id,
        consentGiven: false,
        profileCompleteness: 15, // Basic account created
      });
    }

    return user;
  }

  async updateLastLogin(userId: string, ip?: string): Promise<void> {
    await User.findByIdAndUpdate(userId, {
      lastLoginAt: new Date(),
      lastLoginIp: ip,
      failedLoginAttempts: 0,
      lockUntil: undefined,
    });
  }

  async incrementFailedAttempts(userId: string): Promise<number> {
    const user = await User.findByIdAndUpdate(
      userId,
      { $inc: { failedLoginAttempts: 1 } },
      { new: true, select: '+failedLoginAttempts' },
    );
    return user?.failedLoginAttempts || 0;
  }

  async lockAccount(userId: string, lockDurationMinutes = 15): Promise<void> {
    const lockUntil = new Date(Date.now() + lockDurationMinutes * 60 * 1000);
    await User.findByIdAndUpdate(userId, { lockUntil });
  }

  async resetFailedAttempts(userId: string): Promise<void> {
    await User.findByIdAndUpdate(userId, {
      failedLoginAttempts: 0,
      lockUntil: undefined,
    });
  }

  async saveResetToken(userId: string, token: string, expiry: Date): Promise<void> {
    await User.findByIdAndUpdate(userId, {
      passwordResetToken: token,
      passwordResetExpiry: expiry,
    });
  }

  async updatePassword(userId: string, passwordHash: string): Promise<void> {
    await User.findByIdAndUpdate(userId, {
      passwordHash,
      passwordResetToken: undefined,
      passwordResetExpiry: undefined,
      failedLoginAttempts: 0,
      lockUntil: undefined,
    });
  }

  // ──── Refresh Token Storage ────

  async saveRefreshToken(token: string, userId: string, expiresAt: Date): Promise<void> {
    refreshTokenStore.set(token, { userId, expiresAt });
  }

  async getRefreshToken(token: string): Promise<{ userId: string; expiresAt: Date } | null> {
    const entry = refreshTokenStore.get(token);
    if (!entry) return null;
    if (entry.expiresAt < new Date()) {
      refreshTokenStore.delete(token);
      return null;
    }
    return entry;
  }

  async deleteRefreshToken(token: string): Promise<void> {
    refreshTokenStore.delete(token);
    tokenBlacklist.add(token);
  }

  async isTokenBlacklisted(token: string): Promise<boolean> {
    return tokenBlacklist.has(token);
  }
}
