import { describe, it, expect, beforeEach, vi } from 'vitest';
import { PatientService } from './patient.service';

describe('PatientService', () => {
  let patientService: PatientService;
  let mockPatientRepo: any;

  beforeEach(() => {
    mockPatientRepo = {
      findByUserId: vi.fn(),
      createDefaultProfile: vi.fn(),
      updateProfile: vi.fn(),
      recordConsent: vi.fn(),
      getDashboardSummary: vi.fn(),
      softDeleteAccount: vi.fn(),
    };

    patientService = new PatientService(mockPatientRepo);
  });

  describe('getProfile', () => {
    it('should return patient profile if found', async () => {
      mockPatientRepo.findByUserId.mockResolvedValue({
        _id: 'p-123',
        userId: 'u-123',
        consentGiven: true,
        profileCompleteness: 50,
      });

      const result = await patientService.getProfile('u-123');

      expect(result.id).toBe('p-123');
      expect(result.consentGiven).toBe(true);
      expect(mockPatientRepo.findByUserId).toHaveBeenCalledWith('u-123');
    });

    it('should create default profile if none exists', async () => {
      mockPatientRepo.findByUserId.mockResolvedValue(null);
      mockPatientRepo.createDefaultProfile.mockResolvedValue({
        _id: 'p-new',
        userId: 'u-123',
        consentGiven: false,
        profileCompleteness: 15,
      });

      const result = await patientService.getProfile('u-123');

      expect(result.id).toBe('p-new');
      expect(mockPatientRepo.createDefaultProfile).toHaveBeenCalledWith('u-123');
    });
  });

  describe('recordConsent', () => {
    it('should record consent and return timestamp', async () => {
      const now = new Date();
      mockPatientRepo.recordConsent.mockResolvedValue({
        consentGiven: true,
        consentDate: now,
      });

      const result = await patientService.recordConsent('u-123', { consentGiven: true });

      expect(result.consentGiven).toBe(true);
      expect(result.consentDate).toBe(now.toISOString());
    });
  });
});
