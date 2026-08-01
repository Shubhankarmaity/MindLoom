import { Request, Response, NextFunction } from 'express';
import { PatientService } from './patient.service';
import { sendSuccess } from '../../shared';

export class PatientController {
  constructor(private patientService: PatientService = new PatientService()) {}

  getProfile = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.user!.userId;
      const profile = await this.patientService.getProfile(userId);
      return sendSuccess(res, { profile }, 'Profile retrieved');
    } catch (error) {
      next(error);
    }
  };

  updateProfile = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.user!.userId;
      const profile = await this.patientService.updateProfile(userId, req.body);
      return sendSuccess(res, { profile }, 'Profile updated successfully');
    } catch (error) {
      next(error);
    }
  };

  recordConsent = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.user!.userId;
      const result = await this.patientService.recordConsent(userId, req.body);
      return sendSuccess(res, result, 'Consent recorded successfully');
    } catch (error) {
      next(error);
    }
  };

  getDashboard = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.user!.userId;
      const dashboard = await this.patientService.getDashboard(userId);
      return sendSuccess(res, { dashboard }, 'Dashboard summary retrieved');
    } catch (error) {
      next(error);
    }
  };

  deleteAccount = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.user!.userId;
      await this.patientService.deleteAccount(userId, req.body);
      return sendSuccess(
        res,
        { deletionScheduled: true, gracePeriodDays: 30 },
        'Account deletion scheduled. You have 30 days to reactivate.',
      );
    } catch (error) {
      next(error);
    }
  };
}
