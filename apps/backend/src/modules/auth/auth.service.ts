import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import { config } from '../../config';
import { AuthRepository } from './auth.repository';
import {
  RegisterInput,
  LoginInput,
  RefreshTokenInput,
  ForgotPasswordInput,
  ResetPasswordInput,
} from './auth.validation';
import {
  ConflictError,
  AuthenticationError,
  NotFoundError,
  AppError,
  logger,
} from '../../shared';
import { UserRole, IUser, ITokenPair } from '@psychoai/shared-types';

export class AuthService {
  constructor(private authRepo: AuthRepository = new AuthRepository()) {}

  /**
   * Register a new patient account.
   */
  async register(input: RegisterInput): Promise<{ user: IUser; tokens: ITokenPair }> {
    const existing = await this.authRepo.findByEmail(input.email);
    if (existing) {
      throw new ConflictError('An account with this email already exists', 'EMAIL_EXISTS');
    }

    const passwordHash = await bcrypt.hash(input.password, config.bcryptSaltRounds);

    const userDoc = await this.authRepo.createUser({
      email: input.email,
      passwordHash,
      firstName: input.firstName,
      lastName: input.lastName,
      role: UserRole.PATIENT,
    });

    const tokens = await this.generateTokenPair(userDoc.id, userDoc.email, userDoc.role as UserRole);

    logger.info(`User registered: ${userDoc.email} (${userDoc.id})`);

    return {
      user: this.formatUser(userDoc),
      tokens,
    };
  }

  /**
   * Authenticate a user and issue tokens.
   */
  async login(
    input: LoginInput,
    ip?: string,
  ): Promise<{ user: IUser; tokens: ITokenPair }> {
    const userDoc = await this.authRepo.findByEmail(input.email, true);
    if (!userDoc) {
      throw new AuthenticationError('Invalid email or password', 'INVALID_CREDENTIALS');
    }

    if (!userDoc.isActive) {
      throw new AppError(403, 'ACCOUNT_DEACTIVATED', 'Your account has been deactivated.');
    }

    // Check account lockout
    if (userDoc.lockUntil && userDoc.lockUntil > new Date()) {
      const minutesLeft = Math.ceil((userDoc.lockUntil.getTime() - Date.now()) / (60 * 1000));
      throw new AppError(
        423,
        'ACCOUNT_LOCKED',
        `Account locked due to consecutive failed attempts. Try again in ${minutesLeft} minutes.`,
      );
    }

    const isMatch = await bcrypt.compare(input.password, userDoc.passwordHash);
    if (!isMatch) {
      const attempts = await this.authRepo.incrementFailedAttempts(userDoc.id);
      if (attempts >= 5) {
        await this.authRepo.lockAccount(userDoc.id, 15);
        throw new AppError(
          423,
          'ACCOUNT_LOCKED',
          'Account locked due to 5 consecutive failed attempts for 15 minutes.',
        );
      }
      throw new AuthenticationError('Invalid email or password', 'INVALID_CREDENTIALS');
    }

    // Login successful
    await this.authRepo.updateLastLogin(userDoc.id, ip);
    const tokens = await this.generateTokenPair(userDoc.id, userDoc.email, userDoc.role as UserRole);

    logger.info(`User logged in: ${userDoc.email}`);

    return {
      user: this.formatUser(userDoc),
      tokens,
    };
  }

  /**
   * Refresh JWT access token using a valid refresh token.
   */
  async refreshToken(input: RefreshTokenInput): Promise<{ tokens: ITokenPair }> {
    const tokenData = await this.authRepo.getRefreshToken(input.refreshToken);
    if (!tokenData) {
      throw new AuthenticationError('Invalid or expired refresh token', 'INVALID_REFRESH_TOKEN');
    }

    const userDoc = await this.authRepo.findById(tokenData.userId);
    if (!userDoc || !userDoc.isActive) {
      throw new AuthenticationError('User account not found or inactive', 'INVALID_REFRESH_TOKEN');
    }

    // Token rotation: invalidate old refresh token, issue new pair
    await this.authRepo.deleteRefreshToken(input.refreshToken);
    const newTokens = await this.generateTokenPair(userDoc.id, userDoc.email, userDoc.role as UserRole);

    return { tokens: newTokens };
  }

  /**
   * Log out user and revoke refresh token.
   */
  async logout(refreshToken?: string): Promise<void> {
    if (refreshToken) {
      await this.authRepo.deleteRefreshToken(refreshToken);
    }
  }

  /**
   * Initiate forgot password flow.
   */
  async forgotPassword(input: ForgotPasswordInput): Promise<void> {
    const userDoc = await this.authRepo.findByEmail(input.email);
    if (!userDoc) {
      // Return gracefully to prevent email enumeration
      return;
    }

    const resetToken = uuidv4();
    const expiry = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    await this.authRepo.saveResetToken(userDoc.id, resetToken, expiry);

    // Log reset token for dev testing
    logger.info(`Password reset requested for ${userDoc.email}. Token: ${resetToken}`);
  }

  /**
   * Complete password reset using token.
   */
  async resetPassword(input: ResetPasswordInput): Promise<void> {
    const userDoc = await this.authRepo.findByResetToken(input.token);
    if (!userDoc) {
      throw new AuthenticationError('Invalid or expired password reset token', 'INVALID_RESET_TOKEN');
    }

    const newPasswordHash = await bcrypt.hash(input.password, config.bcryptSaltRounds);
    await this.authRepo.updatePassword(userDoc.id, newPasswordHash);

    logger.info(`Password successfully reset for ${userDoc.email}`);
  }

  /**
   * Get authenticated user profile.
   */
  async getMe(userId: string): Promise<IUser> {
    const userDoc = await this.authRepo.findById(userId);
    if (!userDoc) {
      throw new NotFoundError('User');
    }
    return this.formatUser(userDoc);
  }

  // ──── Helper Methods ────

  private async generateTokenPair(
    userId: string,
    email: string,
    role: UserRole,
  ): Promise<ITokenPair> {
    const accessToken = jwt.sign(
      { userId, email, role },
      config.jwtAccessSecret,
      { expiresIn: config.jwtAccessExpiry as any },
    );

    const refreshToken = uuidv4();
    const refreshExpiry = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

    await this.authRepo.saveRefreshToken(refreshToken, userId, refreshExpiry);

    return {
      accessToken,
      refreshToken,
      expiresIn: 900, // 15 minutes in seconds
    };
  }

  private formatUser(doc: any): IUser {
    return {
      id: doc.id || doc._id.toString(),
      email: doc.email,
      firstName: doc.firstName,
      lastName: doc.lastName,
      role: doc.role,
      isActive: doc.isActive,
      isVerified: doc.isVerified,
      createdAt: doc.createdAt ? doc.createdAt.toISOString() : new Date().toISOString(),
      lastLoginAt: doc.lastLoginAt ? doc.lastLoginAt.toISOString() : undefined,
    };
  }
}
