import { describe, it, expect, beforeEach, vi } from 'vitest';
import { AssessmentService } from './assessment.service';

describe('AssessmentService', () => {
  let assessmentService: AssessmentService;
  let mockAssessmentRepo: any;

  beforeEach(() => {
    mockAssessmentRepo = {
      getCategories: vi.fn(),
      getCategoryBySlug: vi.fn(),
      getQuestionnairesByCategory: vi.fn(),
      getQuestionnaireById: vi.fn(),
      getQuestionsByQuestionnaireId: vi.fn(),
      createSession: vi.fn(),
      getSessionById: vi.fn(),
      updateSessionProgress: vi.fn(),
      saveAnswer: vi.fn(),
      getAnswersForSession: vi.fn(),
      createResult: vi.fn(),
      getResultBySessionId: vi.fn(),
      getPreviousResult: vi.fn(),
      getHistoryByPatient: vi.fn(),
    };

    assessmentService = new AssessmentService(mockAssessmentRepo);
  });

  describe('getCategories', () => {
    it('should return formatted category list', async () => {
      mockAssessmentRepo.getCategories.mockResolvedValue([
        {
          id: 'cat-1',
          name: 'Depression',
          slug: 'depression',
          description: 'Depression domain',
          shortDescription: 'Short desc',
          icon: 'cloud-rain',
          color: '#6366f1',
          riskLevel: 'high',
          displayOrder: 1,
        },
      ]);

      const result = await assessmentService.getCategories();
      expect(result.length).toBe(1);
      expect(result[0]?.name).toBe('Depression');
      expect(result[0]?.slug).toBe('depression');
    });
  });

  describe('getQuestionnairesByCategory', () => {
    it('should include questionnaire slugs', async () => {
      mockAssessmentRepo.getQuestionnairesByCategory.mockResolvedValue([
        {
          id: 'q-1',
          title: 'Demographic Information',
          slug: 'smha-demographics',
          abbreviation: 'SMHA-DEMO',
        },
      ]);

      const result = await assessmentService.getQuestionnairesByCategory('cat-1');

      expect(result[0]?.slug).toBe('smha-demographics');
    });
  });

  describe('startSession', () => {
    it('should create session and return questionnaire with questions', async () => {
      mockAssessmentRepo.getQuestionnaireById.mockResolvedValue({
        id: 'q-1',
        title: 'PHQ-9',
        abbreviation: 'PHQ-9',
        instructions: 'Test instructions',
        categoryId: 'cat-1',
        isActive: true,
      });

      mockAssessmentRepo.getQuestionsByQuestionnaireId.mockResolvedValue([
        {
          id: 'q1',
          text: 'Little interest or pleasure',
          questionType: 'likert',
          options: [{ label: 'Not at all', value: 0 }],
          order: 1,
          isRequired: true,
        },
      ]);

      mockAssessmentRepo.createSession.mockResolvedValue({
        id: 's-123',
        questionnaireId: 'q-1',
        categoryId: 'cat-1',
        status: 'in-progress',
        totalQuestions: 1,
        currentQuestionIndex: 0,
        startedAt: new Date(),
      });

      const result = await assessmentService.startSession('p-123', {
        questionnaireId: 'q-1',
        triggeredBy: 'self-selected',
      });

      expect(result.session.id).toBe('s-123');
      expect(result.questions.length).toBe(1);
      expect(result.questionnaire.title).toBe('PHQ-9');
    });
  });
});
