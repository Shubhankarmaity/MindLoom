import { Request, Response } from 'express';
import { AssessmentAnswer, AssessmentResult, Mood } from '../../models';
import { sendSuccess, AppError } from '../../shared';

/**
 * GET /api/v1/patient/analytics
 * Retrieve historical assessment trends, severity progression, subscale breakdown, and mood statistics
 */
export async function getPatientAnalytics(req: Request, res: Response): Promise<void> {
  try {
    const userId = (req as any).user?.userId || (req as any).user?.id || (req.query.userId as string);
    if (!userId) {
      throw new AppError(401, 'UNAUTHORIZED', 'User ID is required for analytics');
    }

    // Fetch assessment results for this patient sorted by date ascending
    const assessmentResults = await AssessmentResult.find({ patientId: userId })
      .populate('questionnaireId', 'title abbreviation slug categoryId maxScore')
      .sort({ createdAt: 1 })
      .lean();

    // Fetch mood logs
    const moodLogs = await Mood.find({ userId }).sort({ timestamp: 1 }).lean();

    // Format time series data per questionnaire scale abbreviation
    const trendsByScale: Record<string, Array<{ date: string; score: number; severity: string }>> = {
      SMHA: [],
      'PHQ-9': [],
      'GAD-7': [],
      'PSS-10': [],
      ISI: [],
    };

    const latestByScale: Record<
      string,
      {
        title: string;
        abbreviation: string;
        totalScore: number;
        maxPossibleScore: number;
        percentage: number;
        severity: { level: string; label: string; color?: string };
        interpretation: string;
        recommendation?: string;
        requiresProfessionalReferral: boolean;
        riskFlagsDetected: string[];
        subscaleResults: { name: string; score: number; maxScore: number; percentage?: number }[];
        completedAt: string;
      }
    > = {};

    assessmentResults.forEach((result: any) => {
      const q = result.questionnaireId || {};
      const code = q.abbreviation || q.slug || 'PHQ-9';
      const createdDate = new Date(result.createdAt || result.completedAt || Date.now());
      const formattedDate = createdDate.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      });

      const severityLabel =
        typeof result.severity === 'string'
          ? result.severity
          : result.severity?.label || 'Assessed';

      if (!trendsByScale[code]) {
        trendsByScale[code] = [];
      }

      trendsByScale[code].push({
        date: formattedDate,
        score: result.totalScore || 0,
        severity: severityLabel,
      });

      latestByScale[code] = {
        title: q.title || code,
        abbreviation: code,
        totalScore: result.totalScore || 0,
        maxPossibleScore: result.maxPossibleScore || q.maxScore || 0,
        percentage: result.percentage || 0,
        severity:
          typeof result.severity === 'object' && result.severity !== null
            ? result.severity
            : { level: severityLabel.toLowerCase(), label: severityLabel, color: '#6366f1' },
        interpretation: result.interpretation || '',
        recommendation: result.recommendation || '',
        requiresProfessionalReferral: Boolean(result.requiresProfessionalReferral),
        riskFlagsDetected: result.riskFlagsDetected || [],
        subscaleResults: result.subscaleResults || [],
        completedAt: createdDate.toISOString(),
      };
    });

    const totalAssessments = assessmentResults.length;
    const totalMoodLogs = moodLogs.length;
    const phq9List = trendsByScale['PHQ-9'] || [];
    const gad7List = trendsByScale['GAD-7'] || [];
    const smhaList = trendsByScale['SMHA'] || [];

    const smhaSectionMeta = [
      { code: 'SMHA-STRESS', label: 'Stress-Related Conditions', maxScore: 60 },
      { code: 'SMHA-ANXIETY', label: 'Anxiety Disorders', maxScore: 64 },
      { code: 'SMHA-MOOD', label: 'Mood Disorders', maxScore: 104 },
      { code: 'SMHA-TRAUMA', label: 'Trauma-Related Disorders', maxScore: 16 },
      { code: 'SMHA-OCD', label: 'OCD & Related Disorders', maxScore: 16 },
    ];

    const smhaDisorderProfile = smhaSectionMeta.map((sec) => {
      const latest = latestByScale[sec.code];
      if (!latest) {
        return {
          code: sec.code,
          name: sec.label,
          completed: false,
          score: 0,
          maxScore: sec.maxScore,
          percentage: 0,
          severity: 'Not Taken',
          color: '#64748b',
        };
      }
      const pct =
        latest.percentage ||
        Math.round((latest.totalScore / (latest.maxPossibleScore || sec.maxScore || 1)) * 100);
      return {
        code: sec.code,
        name: sec.label,
        completed: true,
        score: latest.totalScore,
        maxScore: latest.maxPossibleScore || sec.maxScore,
        percentage: pct,
        severity: latest.severity?.label || 'Assessed',
        color: latest.severity?.color || '#6366f1',
      };
    });

    const latestDemoResult = [...assessmentResults]
      .reverse()
      .find((r: any) => (r.questionnaireId?.abbreviation || r.questionnaireId?.slug) === 'SMHA-DEMO');

    let smhaDemographics: Array<{ question: string; answer: string }> = [];
    if (latestDemoResult?.sessionId) {
      const demoAnswers = await AssessmentAnswer.find({ sessionId: latestDemoResult.sessionId })
        .populate('questionId', 'text')
        .sort({ questionOrder: 1 })
        .lean();
      smhaDemographics = demoAnswers.map((a: any) => ({
        question: a.questionId?.text || `Question ${a.questionOrder}`,
        answer: a.selectedOptionLabel || 'Not answered',
      }));
    }

    sendSuccess(res, {
      totalAssessments,
      totalMoodLogs,
      latestPhq9: phq9List.length > 0 ? phq9List[phq9List.length - 1] : null,
      latestGad7: gad7List.length > 0 ? gad7List[gad7List.length - 1] : null,
      latestSmha: latestByScale['SMHA'] || null,
      latestSmhaTrend: smhaList.length > 0 ? smhaList[smhaList.length - 1] : null,
      smhaDemographicsCompleted: Boolean(latestByScale['SMHA-DEMO']),
      smhaDemographics,
      smhaDisorderProfile,
      latestByScale,
      trendsByScale,
      moodLogs: moodLogs.slice(-14),
    });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({
      success: false,
      error: {
        code: error.code || 'ANALYTICS_ERROR',
        message: error.message || 'Failed to compute analytics',
      },
    });
  }
}
