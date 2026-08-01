import axios from 'axios';
import { Response } from 'express';
import { AIRepository } from './ai.repository';
import { StartConversationInput, SendMessageInput } from './ai.validation';
import { config } from '../../config';
import { NotFoundError, logger } from '../../shared';

export class AIService {
  constructor(private aiRepo: AIRepository = new AIRepository()) {}

  /**
   * Start a new AI interview session.
   */
  async createConversation(patientId: string, input: StartConversationInput) {
    const doc = await this.aiRepo.createConversation(patientId, input.sessionType);
    logger.info(`AI conversation started for patient ${patientId} (Session ID: ${doc.id})`);
    return this.formatConversation(doc);
  }

  /**
   * Get conversation transcript & details by ID.
   */
  async getConversation(conversationId: string, patientId: string) {
    const doc = await this.aiRepo.getById(conversationId);
    if (!doc || doc.patientId.toString() !== patientId) {
      throw new NotFoundError('AI Conversation');
    }
    return this.formatConversation(doc);
  }

  /**
   * Get list of patient's past AI conversations.
   */
  async getPatientHistory(patientId: string) {
    const docs = await this.aiRepo.getPatientConversations(patientId);
    return docs.map((d) => this.formatConversation(d));
  }

  /**
   * Process user message and stream assistant response via Server-Sent Events (SSE).
   */
  async processStreamMessage(
    conversationId: string,
    patientId: string,
    input: SendMessageInput,
    res: Response,
  ) {
    const doc = await this.aiRepo.getById(conversationId);
    if (!doc || doc.patientId.toString() !== patientId) {
      throw new NotFoundError('AI Conversation');
    }

    // Save user message
    await this.aiRepo.addMessage(conversationId, { role: 'user', content: input.content });

    // Setup SSE Headers
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders();

    try {
      // Call internal FastAPI microservice
      const aiResponse = await axios.post(
        `${config.aiServiceUrl}/ai/v1/conversation/process`,
        {
          conversationId,
          sessionType: doc.sessionType,
          latestMessage: input.content,
          messageHistory: doc.messages.map((m) => ({ role: m.role, content: m.content })),
          accumulatedSymptoms: doc.extractedSymptoms.map((s) => s.symptom),
        },
        {
          headers: {
            'X-Internal-API-Key': config.aiInternalApiKey,
            'Content-Type': 'application/json',
          },
          timeout: 10000,
        },
      );

      const aiData = aiResponse.data;
      const fullReply: string = aiData.reply || 'Thank you for sharing.';

      // Stream reply tokens word-by-word with delay to simulate real-time typing
      const words = fullReply.split(' ');
      for (let i = 0; i < words.length; i++) {
        const chunk = (i === 0 ? '' : ' ') + words[i];
        res.write(`data: ${JSON.stringify({ type: 'token', content: chunk })}\n\n`);
        await new Promise((resolve) => setTimeout(resolve, 35));
      }

      // Update AI Conversation Metadata in DB
      await this.aiRepo.addMessage(conversationId, { role: 'assistant', content: fullReply });
      await this.aiRepo.updateMetadata(conversationId, {
        phase: aiData.conversationPhase,
        extractedSymptoms: aiData.extractedSymptoms,
        predictedCategories: (aiData.predictedCategories || []).map((cat: string) => ({
          categoryName: cat,
          confidence: 0.85,
        })),
        recommendedQuestionnaires: (aiData.recommendedQuestionnaires || []).map((q: any) => ({
          questionnaireName: q.name,
          reason: q.reason,
        })),
        riskFlags: aiData.riskAlert
          ? [{ type: aiData.riskAlert.type, severity: aiData.riskAlert.severity, actionTaken: 'crisis-banner-shown' }]
          : undefined,
      });

      // Send completion metadata frame
      res.write(
        `data: ${JSON.stringify({
          type: 'complete',
          extractedSymptoms: aiData.extractedSymptoms,
          recommendedQuestionnaires: aiData.recommendedQuestionnaires,
          riskAlert: aiData.riskAlert,
          phase: aiData.conversationPhase,
        })}\n\n`,
      );

      res.write('data: [DONE]\n\n');
      res.end();
    } catch (error) {
      logger.error('AI Processing error:', error);

      // Fallback SSE message on error
      const fallbackMsg = "I'm sorry, I ran into a brief glitch processing that. Could you try sharing that again?";
      res.write(`data: ${JSON.stringify({ type: 'token', content: fallbackMsg })}\n\n`);
      await this.aiRepo.addMessage(conversationId, { role: 'assistant', content: fallbackMsg });

      res.write(`data: ${JSON.stringify({ type: 'complete' })}\n\n`);
      res.write('data: [DONE]\n\n');
      res.end();
    }
  }

  // ──── Helper: Format Conversation Document ────

  private formatConversation(doc: any) {
    const obj = doc.toObject ? doc.toObject() : doc;
    return {
      id: obj._id ? obj._id.toString() : obj.id,
      patientId: obj.patientId ? obj.patientId.toString() : '',
      sessionType: obj.sessionType,
      status: obj.status,
      messages: (obj.messages || []).map((m: any) => ({
        role: m.role,
        content: m.content,
        timestamp: m.timestamp ? new Date(m.timestamp).toISOString() : new Date().toISOString(),
      })),
      extractedSymptoms: obj.extractedSymptoms || [],
      predictedCategories: obj.predictedCategories || [],
      recommendedQuestionnaires: obj.recommendedQuestionnaires || [],
      riskFlags: obj.riskFlags || [],
      conversationPhase: obj.conversationPhase || 'greeting',
      startedAt: obj.startedAt ? new Date(obj.startedAt).toISOString() : new Date().toISOString(),
    };
  }
}
