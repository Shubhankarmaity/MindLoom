import { api } from '../../services/api';
import type { IApiResponse, IPsychologyCategory, IQuestionnaire, IQuestion } from '@mindloom/shared-types';

export interface StartSessionResponse {
  session: {
    id: string;
    questionnaireId: string;
    categoryId: string;
    status: string;
    totalQuestions: number;
    currentQuestionIndex: number;
    startedAt: string;
  };
  questionnaire: {
    title: string;
    abbreviation?: string;
    instructions?: string;
    timeframeText?: string;
  };
  questions: IQuestion[];
  savedAnswers?: Record<string, number>;
}

export interface AssessmentResultData {
  result: {
    id: string;
    sessionId: string;
    questionnaire: {
      title: string;
      abbreviation?: string;
      category: string;
    };
    scores: {
      rawScore: number;
      totalScore: number;
      maxPossibleScore: number;
      percentage: number;
    };
    subscaleResults?: Array<{
      name: string;
      score: number;
      maxScore: number;
      percentage?: number;
    }>;
    severity: {
      level: string;
      label: string;
      color?: string;
    };
    interpretation: string;
    recommendation?: string;
    requiresProfessionalReferral: boolean;
    riskFlagsDetected?: string[];
    isBaseline: boolean;
    changeFromPrevious?: {
      scoreDelta: number;
      trend: 'improving' | 'stable' | 'worsening';
    };
    createdAt: string;
  };
  severityScale: Array<{
    label: string;
    min: number;
    max: number;
    color?: string;
  }>;
}

export interface AssessmentHistoryItem {
  id: string;
  questionnaire: string;
  category: string;
  totalScore: number;
  maxScore: number;
  severity: string;
  severityColor: string;
  trend: string | null;
  completedAt: string;
}

export const assessmentService = {
  async getCategories(): Promise<IPsychologyCategory[]> {
    const { data } = await api.get<IApiResponse<{ categories: IPsychologyCategory[] }>>('/assessment/categories');
    return data.data.categories;
  },

  async getQuestionnaires(categoryId: string): Promise<IQuestionnaire[]> {
    const { data } = await api.get<IApiResponse<{ questionnaires: IQuestionnaire[] }>>(
      `/assessment/questionnaires/${categoryId}`,
    );
    return data.data.questionnaires;
  },

  async startSession(questionnaireId: string, triggeredBy = 'self-selected'): Promise<StartSessionResponse> {
    const { data } = await api.post<IApiResponse<StartSessionResponse>>('/assessment/sessions', {
      questionnaireId,
      triggeredBy,
    });
    return data.data;
  },

  async getSession(sessionId: string): Promise<StartSessionResponse> {
    const { data } = await api.get<IApiResponse<StartSessionResponse>>(`/assessment/sessions/${sessionId}`);
    return data.data;
  },

  async submitAnswers(
    sessionId: string,
    answers: Array<{ questionId: string; selectedOptionIndex: number; timeTakenSeconds?: number }>,
    isComplete = false,
  ): Promise<{ session: { id: string; status: string }; resultId: string | null }> {
    const { data } = await api.post<IApiResponse<{ session: { id: string; status: string }; resultId: string | null }>>(
      `/assessment/sessions/${sessionId}/answers`,
      { answers, isComplete },
    );
    return data.data;
  },

  async getResult(sessionId: string): Promise<AssessmentResultData> {
    const { data } = await api.get<IApiResponse<AssessmentResultData>>(`/assessment/sessions/${sessionId}/results`);
    return data.data;
  },

  async getHistory(categoryId?: string): Promise<AssessmentHistoryItem[]> {
    const { data } = await api.get<IApiResponse<{ history: AssessmentHistoryItem[] }>>('/assessment/history', {
      params: { categoryId },
    });
    return data.data.history;
  },
};
