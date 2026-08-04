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
import { UserRole, IUser, ITokenPair } from '@mindloom/shared-types';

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
    await this.authRepo.updateLastLogin(userDoc.id, ip || '127.0.0.1');
    const tokens = await this.generateTokenPair(userDoc.id, userDoc.email, userDoc.role as UserRole);

    logger.info(`User logged in: ${userDoc.email}`);

    return {
      user: this.formatUser(userDoc),
      tokens,
    };
  }

  /**
   * Google OAuth Login / Seamless Sign-In
   */
  async googleLogin(payload: { email: string; firstName?: string; lastName?: string; googleId?: string }): Promise<{ user: IUser; tokens: ITokenPair }> {
    if (!payload.email) {
      throw new AppError(400, 'INVALID_PAYLOAD', 'Google email is required.');
    }

    const defaultFirstName = payload.email.split('@')[0] || 'User';

    let userDoc = await this.authRepo.findByEmail(payload.email);
    if (!userDoc) {
      userDoc = await this.authRepo.createUser({
        email: payload.email,
        passwordHash: 'OAUTH_EXTERNAL_GOOGLE_USER',
        firstName: payload.firstName || defaultFirstName,
        lastName: payload.lastName || '',
        role: UserRole.PATIENT,
      });
    }

    const tokens = await this.generateTokenPair(userDoc.id, userDoc.email, userDoc.role as UserRole);

    logger.info(`User authenticated via Google OAuth: ${userDoc.email}`);

    return {
      user: this.formatUser(userDoc),
      tokens,
    };
  }

  /**
   * Refresh access token using refresh token.
   */
  async refreshToken(input: RefreshTokenInput): Promise<{ tokens: ITokenPair }> {
    const tokenDoc = await this.authRepo.getRefreshToken(input.refreshToken);
    if (!tokenDoc) {
      throw new AuthenticationError('Invalid or expired refresh token', 'INVALID_REFRESH_TOKEN');
    }

    if (tokenDoc.expiresAt < new Date()) {
      await this.authRepo.deleteRefreshToken(input.refreshToken);
      throw new AuthenticationError('Refresh token expired. Please log in again.', 'REFRESH_TOKEN_EXPIRED');
    }

    const userDoc = await this.authRepo.findById(tokenDoc.userId);
    if (!userDoc || !userDoc.isActive) {
      throw new AuthenticationError('User no longer exists or is inactive', 'USER_NOT_FOUND');
    }

    // Revoke old refresh token & issue a new pair (Rotation)
    await this.authRepo.deleteRefreshToken(input.refreshToken);
    const tokens = await this.generateTokenPair(userDoc.id, userDoc.email, userDoc.role as UserRole);

    return { tokens };
  }

  /**
   * Logout user by revoking refresh token.
   */
  async logout(refreshToken?: string): Promise<void> {
    if (refreshToken) {
      await this.authRepo.deleteRefreshToken(refreshToken);
    }
  }

  /**
   * Request password reset email token.
   */
  async forgotPassword(input: ForgotPasswordInput): Promise<void> {
    const userDoc = await this.authRepo.findByEmail(input.email);
    if (!userDoc) {
      return; // Silently return to prevent user enumeration
    }

    const resetToken = uuidv4();
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
    await this.authRepo.saveResetToken(userDoc.id, resetToken, expiresAt);

    logger.info(`Password reset requested for ${userDoc.email}`);
  }

  /**
   * Reset password using token.
   */
  async resetPassword(input: ResetPasswordInput): Promise<void> {
    const userDoc = await this.authRepo.findByResetToken(input.token);
    if (!userDoc) {
      throw new AppError(400, 'INVALID_RESET_TOKEN', 'Password reset token is invalid or expired.');
    }

    const passwordHash = await bcrypt.hash(input.password, config.bcryptSaltRounds);
    await this.authRepo.updatePassword(userDoc.id, passwordHash);

    logger.info(`Password successfully reset for user ${userDoc.id}`);
  }

  /**
   * Fetch current user profile.
   */
  async getMe(userId: string): Promise<IUser> {
    const userDoc = await this.authRepo.findById(userId);
    if (!userDoc) {
      throw new NotFoundError('User not found');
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
