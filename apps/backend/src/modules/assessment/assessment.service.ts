import { AssessmentRepository } from './assessment.repository';
import { StartSessionInput, SubmitAnswersInput } from './assessment.validation';
import { NotFoundError, AppError, logger } from '../../shared';
import { percentage } from '@mindloom/utils';

export class AssessmentService {
  constructor(private assessmentRepo: AssessmentRepository = new AssessmentRepository()) {}

  /**
   * List all active categories.
   */
  async getCategories() {
    const categories = await this.assessmentRepo.getCategories();
    return categories.map((c) => ({
      id: c.id || c._id.toString(),
      name: c.name,
      slug: c.slug,
      description: c.description,
      shortDescription: c.shortDescription,
      icon: c.icon,
      color: c.color,
      riskLevel: c.riskLevel,
      displayOrder: c.displayOrder,
    }));
  }

  /**
   * List questionnaires for a category.
   */
  async getQuestionnairesByCategory(categoryId: string) {
    const questionnaires = await this.assessmentRepo.getQuestionnairesByCategory(categoryId);
    return questionnaires.map((q) => ({
      id: q.id || q._id.toString(),
      title: q.title,
      slug: q.slug,
      abbreviation: q.abbreviation,
      description: q.description,
      totalQuestions: q.totalQuestions,
      estimatedMinutes: q.estimatedMinutes,
      version: q.version,
    }));
  }

  /**
   * Start a new assessment session for a questionnaire.
   */
  async startSession(patientId: string, input: StartSessionInput) {
    const questionnaire = await this.assessmentRepo.getQuestionnaireById(input.questionnaireId);
    if (!questionnaire || !questionnaire.isActive) {
      throw new NotFoundError('Questionnaire');
    }

    const questions = await this.assessmentRepo.getQuestionsByQuestionnaireId(questionnaire.id || questionnaire._id.toString());
    if (!questions.length) {
      throw new AppError(400, 'NO_QUESTIONS', 'No questions found for this questionnaire');
    }

    const session = await this.assessmentRepo.createSession({
      patientId,
      questionnaireId: questionnaire.id || questionnaire._id.toString(),
      categoryId: questionnaire.categoryId.toString(),
      totalQuestions: questions.length,
      triggeredBy: input.triggeredBy,
      conversationId: input.conversationId,
    });

    logger.info(`Assessment session started for patient ${patientId} (Questionnaire: ${questionnaire.title})`);

    return {
      session: {
        id: session.id || session._id.toString(),
        questionnaireId: session.questionnaireId.toString(),
        categoryId: session.categoryId.toString(),
        status: session.status,
        totalQuestions: session.totalQuestions,
        currentQuestionIndex: session.currentQuestionIndex,
        startedAt: session.startedAt.toISOString(),
      },
      questionnaire: {
        title: questionnaire.title,
        abbreviation: questionnaire.abbreviation,
        instructions: questionnaire.instructions,
        timeframeText: questionnaire.timeframeText,
      },
      questions: questions.map((q) => ({
        id: q.id || q._id.toString(),
        text: q.text,
        helpText: q.helpText,
        questionType: q.questionType,
        order: q.order,
        options: q.options,
        isRequired: q.isRequired,
      })),
    };
  }

  /**
   * Get current session state and questions.
   */
  async getSession(sessionId: string, patientId: string) {
    const session = await this.assessmentRepo.getSessionById(sessionId);
    if (!session || session.patientId.toString() !== patientId) {
      throw new NotFoundError('Assessment session');
    }

    const questionnaire = await this.assessmentRepo.getQuestionnaireById(session.questionnaireId.toString());
    const questions = await this.assessmentRepo.getQuestionsByQuestionnaireId(session.questionnaireId.toString());
    const existingAnswers = await this.assessmentRepo.getAnswersForSession(sessionId);
    const savedAnswers: Record<string, number> = {};
    for (const ans of existingAnswers) {
      savedAnswers[ans.questionId.toString()] = ans.selectedOptionIndex;
    }

    return {
      session: {
        id: session.id || session._id.toString(),
        questionnaireId: session.questionnaireId.toString(),
        categoryId: session.categoryId.toString(),
        status: session.status,
        totalQuestions: session.totalQuestions,
        currentQuestionIndex: session.currentQuestionIndex,
        startedAt: session.startedAt.toISOString(),
      },
      questionnaire: {
        title: questionnaire?.title || '',
        abbreviation: questionnaire?.abbreviation || '',
        instructions: questionnaire?.instructions || '',
        timeframeText: questionnaire?.timeframeText || '',
      },
      questions: questions.map((q) => ({
        id: q.id || q._id.toString(),
        text: q.text,
        helpText: q.helpText,
        questionType: q.questionType,
        order: q.order,
        options: q.options,
        isRequired: q.isRequired,
      })),
      savedAnswers,
    };
  }

  /**
   * Submit answer(s) and compute results if complete.
   */
  async submitAnswers(sessionId: string, patientId: string, input: SubmitAnswersInput) {
    const session = await this.assessmentRepo.getSessionById(sessionId);
    if (!session || session.patientId.toString() !== patientId) {
      throw new NotFoundError('Assessment session');
    }

    if (session.status === 'completed') {
      throw new AppError(409, 'SESSION_ALREADY_COMPLETE', 'This session has already been completed.');
    }

    const questions = await this.assessmentRepo.getQuestionsByQuestionnaireId(session.questionnaireId.toString());
    const questionsMap = new Map(questions.map((q) => [q.id || q._id.toString(), q]));

    // Process and save each answer
    for (const ans of input.answers) {
      const qDoc = questionsMap.get(ans.questionId);
      if (!qDoc) continue;

      const selectedOpt = qDoc.options[ans.selectedOptionIndex];
      const rawVal = selectedOpt ? selectedOpt.value : 0;

      // Handle reverse scoring
      let adjustedScore = rawVal;
      if (qDoc.isReverse && qDoc.options.length > 0) {
        const maxOptVal = Math.max(...qDoc.options.map((o) => o.value));
        adjustedScore = maxOptVal - rawVal;
      }

      await this.assessmentRepo.saveAnswer(sessionId, {
        questionId: ans.questionId,
        selectedOptionIndex: ans.selectedOptionIndex,
        selectedOptionLabel: selectedOpt ? selectedOpt.label : undefined,
        rawScore: rawVal,
        adjustedScore,
        questionOrder: qDoc.order,
        timeTakenSeconds: ans.timeTakenSeconds,
      });
    }

    // Update progress index
    const lastAnswerOrder = Math.max(...input.answers.map((a) => questionsMap.get(a.questionId)?.order || 1));
    const isFinished = input.isComplete || lastAnswerOrder >= questions.length;

    await this.assessmentRepo.updateSessionProgress(sessionId, lastAnswerOrder, isFinished);

    if (isFinished) {
      const resultDoc = await this.calculateAndStoreResult(session, patientId);
      return {
        session: { id: sessionId, status: 'completed' },
        resultId: resultDoc.id || resultDoc._id.toString(),
      };
    }

    return {
      session: { id: sessionId, status: 'in-progress', currentQuestionIndex: lastAnswerOrder },
      resultId: null,
    };
  }

  /**
   * Get finalized assessment result by session ID.
   */
  async getResult(sessionId: string, patientId: string) {
    const result = await this.assessmentRepo.getResultBySessionId(sessionId);
    if (!result || result.patientId.toString() !== patientId) {
      throw new NotFoundError('Assessment result');
    }

    const questionnaire = result.questionnaireId as any;
    const severityRanges = (await this.assessmentRepo.getQuestionnaireById(questionnaire._id || questionnaire.id))?.severityRanges || [];
    const resultObj = result as any;

    return {
      result: {
        id: result.id || result._id.toString(),
        sessionId: result.sessionId.toString(),
        questionnaire: {
          title: questionnaire.title,
          abbreviation: questionnaire.abbreviation,
          category: (result.categoryId as any)?.name || 'General',
        },
        scores: {
          rawScore: result.rawScore,
          totalScore: result.totalScore,
          maxPossibleScore: result.maxPossibleScore,
          percentage:
            result.percentage ??
            (result.maxPossibleScore > 0 ? percentage(result.totalScore, result.maxPossibleScore) : 0),
        },
        subscaleResults: result.subscaleResults || [],
        severity: result.severity,
        interpretation: result.interpretation,
        recommendation: result.recommendation,
        requiresProfessionalReferral: result.requiresProfessionalReferral,
        riskFlagsDetected: result.riskFlagsDetected || [],
        isBaseline: result.isBaseline,
        changeFromPrevious: result.changeFromPrevious,
        createdAt: resultObj.createdAt ? new Date(resultObj.createdAt).toISOString() : new Date().toISOString(),
      },
      severityScale: severityRanges.map((r) => ({
        label: r.label,
        min: r.min,
        max: r.max,
        color: r.color,
      })),
    };
  }

  /**
   * Get patient assessment history.
   */
  async getHistory(patientId: string, categoryId?: string, limit = 20) {
    const results = await this.assessmentRepo.getHistoryByPatient(patientId, categoryId, limit);

    return results.map((r: any) => ({
      id: r.id || r._id.toString(),
      questionnaire: r.questionnaireId?.abbreviation || r.questionnaireId?.title || 'Assessment',
      category: r.categoryId?.name || 'General',
      totalScore: r.totalScore,
      maxScore: r.maxPossibleScore,
      severity: r.severity?.label || 'Assessed',
      severityColor: r.severity?.color || '#6366f1',
      trend: r.changeFromPrevious?.trend || null,
      completedAt: r.createdAt ? new Date(r.createdAt).toISOString() : new Date().toISOString(),
    }));
  }

  // ──── Private Helper: Calculate & Store Result ────

  private async calculateAndStoreResult(session: any, patientId: string) {
    const answers = await this.assessmentRepo.getAnswersForSession(session._id || session.id);
    const questionnaire = await this.assessmentRepo.getQuestionnaireById(session.questionnaireId.toString());

    if (!questionnaire) {
      throw new NotFoundError('Questionnaire');
    }

    const totalScore = answers.reduce((sum, a) => sum + a.adjustedScore, 0);
    const rawScore = answers.reduce((sum, a) => sum + a.rawScore, 0);
    const maxPossibleScore = questionnaire.maxScore;
    const scorePct = maxPossibleScore > 0 ? percentage(totalScore, maxPossibleScore) : 0;

    // Compute subscale breakdown if configured on the questionnaire
    const subscaleResults = (questionnaire.subscales || []).map((sub) => {
      const idxSet = new Set(sub.questionIndices || []);
      const subAnswers = answers.filter((a) => idxSet.has(a.questionOrder));
      const subScore = subAnswers.reduce((sum, a) => sum + a.adjustedScore, 0);
      const subMax = sub.maxScore || sub.questionIndices.length * 4 || 1;
      return {
        name: sub.name,
        score: subScore,
        maxScore: subMax,
        percentage: percentage(subScore, subMax),
      };
    });

    // Check for personal safety / self-harm risk flags
    const riskFlagsDetected: string[] = [];
    const safetySubscale = subscaleResults.find((s) => s.name.toLowerCase().includes('safety'));
    if (safetySubscale && safetySubscale.score >= 3) {
      riskFlagsDetected.push('personal-safety-alert');
    }

    // Match severity range from questionnaire schema
    const fallbackSeverity = {
      label: 'Assessed',
      min: 0,
      max: maxPossibleScore,
      color: '#f59e0b',
      interpretation: 'Score evaluated.',
      recommendation: 'Follow daily therapy exercises.',
      requiresProfessionalReferral: false,
    };

    let matchedSeverity = questionnaire.severityRanges[0] || fallbackSeverity;
    for (const range of questionnaire.severityRanges) {
      if (totalScore >= range.min && totalScore <= range.max) {
        matchedSeverity = range;
        break;
      }
    }

    // Check previous result for trend calculation
    const previousResult = await this.assessmentRepo.getPreviousResult(patientId, questionnaire.id || questionnaire._id.toString());
    let changeFromPrevious: any = undefined;
    let isBaseline = true;

    if (previousResult) {
      isBaseline = false;
      const delta = totalScore - previousResult.totalScore;
      let trend: 'improving' | 'stable' | 'worsening' = 'stable';
      if (delta < -1) trend = 'improving';
      else if (delta > 1) trend = 'worsening';

      changeFromPrevious = {
        scoreDelta: delta,
        trend,
      };
    }

    return this.assessmentRepo.createResult({
      sessionId: session._id || session.id,
      patientId,
      questionnaireId: questionnaire.id || questionnaire._id.toString(),
      categoryId: questionnaire.categoryId.toString(),
      rawScore,
      totalScore,
      maxPossibleScore,
      percentage: scorePct,
      subscaleResults,
      severity: {
        level: (matchedSeverity.label || 'Assessed').toLowerCase().replace(/\s+/g, '-'),
        label: matchedSeverity.label || 'Assessed',
        color: matchedSeverity.color || '#f59e0b',
      },
      interpretation: matchedSeverity.interpretation || 'Score evaluated.',
      recommendation: matchedSeverity.recommendation || 'Follow daily therapy exercises.',
      requiresProfessionalReferral:
        Boolean(matchedSeverity.requiresProfessionalReferral) || riskFlagsDetected.length > 0,
      riskFlagsDetected,
      isBaseline,
      previousResultId: previousResult ? (previousResult.id || previousResult._id.toString()) : undefined,
      changeFromPrevious,
    });
  }
}
