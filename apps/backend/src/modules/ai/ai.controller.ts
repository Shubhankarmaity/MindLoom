import { Request, Response, NextFunction } from 'express';
import { AIService } from './ai.service';
import { sendSuccess, sendCreated } from '../../shared';

export class AIController {
  constructor(private aiService: AIService = new AIService()) {}

  createConversation = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const patientId = req.user!.userId;
      const conversation = await this.aiService.createConversation(patientId, req.body);
      return sendCreated(res, { conversation }, 'AI interview session started');
    } catch (error) {
      next(error);
    }
  };

  getConversation = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const patientId = req.user!.userId;
      const conversationId = req.params.conversationId as string;
      const conversation = await this.aiService.getConversation(conversationId, patientId);
      return sendSuccess(res, { conversation }, 'Conversation transcript retrieved');
    } catch (error) {
      next(error);
    }
  };

  getHistory = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const patientId = req.user!.userId;
      const conversations = await this.aiService.getPatientHistory(patientId);
      return sendSuccess(res, { conversations }, 'AI conversation history retrieved');
    } catch (error) {
      next(error);
    }
  };

  sendMessageStream = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const patientId = req.user!.userId;
      const conversationId = req.params.conversationId as string;
      await this.aiService.processStreamMessage(conversationId, patientId, req.body, res);
    } catch (error) {
      next(error);
    }
  };
}
