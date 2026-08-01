import { describe, it, expect, beforeEach, vi } from 'vitest';
import { AIService } from './ai.service';

describe('AIService', () => {
  let aiService: AIService;
  let mockAIRepo: any;

  beforeEach(() => {
    mockAIRepo = {
      createConversation: vi.fn(),
      getById: vi.fn(),
      getPatientConversations: vi.fn(),
      addMessage: vi.fn(),
      updateMetadata: vi.fn(),
    };

    aiService = new AIService(mockAIRepo);
  });

  describe('createConversation', () => {
    it('should create new AI conversation session and format output', async () => {
      mockAIRepo.createConversation.mockResolvedValue({
        id: 'conv-123',
        patientId: 'p-123',
        sessionType: 'initial-interview',
        status: 'active',
        messages: [{ role: 'assistant', content: 'Hello', timestamp: new Date() }],
        extractedSymptoms: [],
        startedAt: new Date(),
      });

      const result = await aiService.createConversation('p-123', { sessionType: 'initial-interview' });

      expect(result.id).toBe('conv-123');
      expect(result.sessionType).toBe('initial-interview');
      expect(result.messages.length).toBe(1);
      expect(mockAIRepo.createConversation).toHaveBeenCalledWith('p-123', 'initial-interview');
    });
  });
});
