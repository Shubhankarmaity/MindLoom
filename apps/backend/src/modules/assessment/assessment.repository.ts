import {
  PsychologyCategory,
  Questionnaire,
  Question,
  AssessmentSession,
  AssessmentAnswer,
  AssessmentResult,
  IAssessmentSessionDocument,
  IAssessmentResultDocument,
} from '../../models';

export class AssessmentRepository {
  async getCategories() {
    return PsychologyCategory.find({ isActive: true }).sort({ displayOrder: 1 }).exec();
  }

  async getCategoryBySlug(slug: string) {
    return PsychologyCategory.findOne({ slug, isActive: true }).exec();
  }

  async getQuestionnairesByCategory(categoryId: string) {
    return Questionnaire.find({ categoryId, isActive: true }).sort({ title: 1 }).exec();
  }

  async getQuestionnaireById(id: string) {
    return Questionnaire.findById(id).exec();
  }

  async getQuestionsByQuestionnaireId(questionnaireId: string) {
    return Question.find({ questionnaireId }).sort({ order: 1 }).exec();
  }

  async createSession(data: {
    patientId: string;
    questionnaireId: string;
    categoryId: string;
    totalQuestions: number;
    triggeredBy?: string;
    conversationId?: string;
  }): Promise<IAssessmentSessionDocument> {
    const expiresAt = new Date(Date.now() + 2 * 60 * 60 * 1000); // 2 hours expiry
    return AssessmentSession.create({
      ...data,
      status: 'in-progress',
      currentQuestionIndex: 0,
      startedAt: new Date(),
      expiresAt,
    });
  }

  async getSessionById(sessionId: string): Promise<IAssessmentSessionDocument | null> {
    return AssessmentSession.findById(sessionId).exec();
  }

  async updateSessionProgress(sessionId: string, currentQuestionIndex: number, isComplete = false): Promise<void> {
    const update: Record<string, any> = { currentQuestionIndex };
    if (isComplete) {
      update.status = 'completed';
      update.completedAt = new Date();
    }
    await AssessmentSession.findByIdAndUpdate(sessionId, { $set: update });
  }

  async saveAnswer(sessionId: string, answer: {
    questionId: string;
    selectedOptionIndex: number;
    selectedOptionLabel?: string;
    rawScore: number;
    adjustedScore: number;
    questionOrder: number;
    timeTakenSeconds?: number;
  }) {
    return AssessmentAnswer.findOneAndUpdate(
      { sessionId, questionId: answer.questionId },
      { $set: answer },
      { upsert: true, new: true },
    );
  }

  async getAnswersForSession(sessionId: string) {
    return AssessmentAnswer.find({ sessionId }).sort({ questionOrder: 1 }).exec();
  }

  async createResult(resultData: {
    sessionId: string;
    patientId: string;
    questionnaireId: string;
    categoryId: string;
    rawScore: number;
    totalScore: number;
    maxPossibleScore: number;
    percentage: number;
    subscaleResults?: { name: string; score: number; maxScore: number; percentage?: number }[];
    severity: { level: string; label: string; color?: string };
    interpretation: string;
    recommendation?: string;
    requiresProfessionalReferral: boolean;
    riskFlagsDetected?: string[];
    isBaseline: boolean;
    previousResultId?: string;
    changeFromPrevious?: { scoreDelta: number; trend: 'improving' | 'stable' | 'worsening' };
  }): Promise<IAssessmentResultDocument> {
    return AssessmentResult.create(resultData);
  }

  async getResultBySessionId(sessionId: string): Promise<IAssessmentResultDocument | null> {
    return AssessmentResult.findOne({ sessionId })
      .populate('questionnaireId', 'title abbreviation categoryId')
      .populate('categoryId', 'name slug')
      .exec();
  }

  async getPreviousResult(patientId: string, questionnaireId: string): Promise<IAssessmentResultDocument | null> {
    return AssessmentResult.findOne({ patientId, questionnaireId })
      .sort({ createdAt: -1 })
      .exec();
  }

  async getHistoryByPatient(patientId: string, categoryId?: string, limit = 20) {
    const query: Record<string, any> = { patientId };
    if (categoryId) query.categoryId = categoryId;

    return AssessmentResult.find(query)
      .populate('questionnaireId', 'title abbreviation')
      .populate('categoryId', 'name color')
      .sort({ createdAt: -1 })
      .limit(limit)
      .exec();
  }
}
