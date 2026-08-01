import { Request, Response, NextFunction } from 'express';
import { AssessmentService } from './assessment.service';
import { sendSuccess, sendCreated } from '../../shared';

export class AssessmentController {
  constructor(private assessmentService: AssessmentService = new AssessmentService()) {}

  getCategories = async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const categories = await this.assessmentService.getCategories();
      return sendSuccess(res, { categories }, 'Categories retrieved');
    } catch (error) {
      next(error);
    }
  };

  getQuestionnaires = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const categoryId = req.params.categoryId as string;
      const questionnaires = await this.assessmentService.getQuestionnairesByCategory(categoryId);
      return sendSuccess(res, { questionnaires }, 'Questionnaires retrieved');
    } catch (error) {
      next(error);
    }
  };

  startSession = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const patientId = req.user!.userId;
      const result = await this.assessmentService.startSession(patientId, req.body);
      return sendCreated(res, result, 'Assessment session started');
    } catch (error) {
      next(error);
    }
  };

  getSession = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const patientId = req.user!.userId;
      const sessionId = req.params.sessionId as string;
      const result = await this.assessmentService.getSession(sessionId, patientId);
      return sendSuccess(res, result, 'Session state retrieved');
    } catch (error) {
      next(error);
    }
  };

  submitAnswers = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const patientId = req.user!.userId;
      const sessionId = req.params.sessionId as string;
      const result = await this.assessmentService.submitAnswers(sessionId, patientId, req.body);
      return sendSuccess(res, result, 'Answers recorded');
    } catch (error) {
      next(error);
    }
  };

  getResult = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const patientId = req.user!.userId;
      const sessionId = req.params.sessionId as string;
      const result = await this.assessmentService.getResult(sessionId, patientId);
      return sendSuccess(res, result, 'Assessment results retrieved');
    } catch (error) {
      next(error);
    }
  };

  getHistory = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const patientId = req.user!.userId;
      const categoryId = req.query.categoryId as string | undefined;
      const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 20;

      const history = await this.assessmentService.getHistory(patientId, categoryId, limit);
      return sendSuccess(res, { history }, 'Assessment history retrieved');
    } catch (error) {
      next(error);
    }
  };
}
