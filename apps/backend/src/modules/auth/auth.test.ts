import { describe, it, expect, beforeEach, vi } from 'vitest';
import { AuthService } from './auth.service';
import { UserRole } from '@mindloom/shared-types';

describe('AuthService', () => {
  let authService: AuthService;
  let mockAuthRepo: any;

  beforeEach(() => {
    mockAuthRepo = {
      findByEmail: vi.fn(),
      findById: vi.fn(),
      createUser: vi.fn(),
      updateLastLogin: vi.fn(),
      incrementFailedAttempts: vi.fn(),
      lockAccount: vi.fn(),
      resetFailedAttempts: vi.fn(),
      saveRefreshToken: vi.fn(),
      getRefreshToken: vi.fn(),
      deleteRefreshToken: vi.fn(),
      saveResetToken: vi.fn(),
      updatePassword: vi.fn(),
      findByResetToken: vi.fn(),
    };

    authService = new AuthService(mockAuthRepo);
  });

  describe('register', () => {
    it('should successfully register a new patient user', async () => {
      mockAuthRepo.findByEmail.mockResolvedValue(null);
      mockAuthRepo.createUser.mockResolvedValue({
        id: 'user-123',
        email: 'aria@example.com',
        firstName: 'Aria',
        lastName: 'Sharma',
        role: UserRole.PATIENT,
        isActive: true,
        isVerified: false,
        createdAt: new Date(),
      });

      const result = await authService.register({
        firstName: 'Aria',
        lastName: 'Sharma',
        email: 'aria@example.com',
        password: 'Password123!',
        confirmPassword: 'Password123!',
      });

      expect(result.user.email).toBe('aria@example.com');
      expect(result.tokens.accessToken).toBeDefined();
      expect(result.tokens.refreshToken).toBeDefined();
      expect(mockAuthRepo.createUser).toHaveBeenCalled();
    });

    it('should throw ConflictError if email already exists', async () => {
      mockAuthRepo.findByEmail.mockResolvedValue({ id: 'existing-id' });

      await expect(
        authService.register({
          firstName: 'Aria',
          lastName: 'Sharma',
          email: 'aria@example.com',
          password: 'Password123!',
          confirmPassword: 'Password123!',
        }),
      ).rejects.toThrow('An account with this email already exists');
    });
  });
});
