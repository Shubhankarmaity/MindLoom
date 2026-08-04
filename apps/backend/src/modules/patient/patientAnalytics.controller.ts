import { Request, Response } from 'express';
import { AssessmentResult, Mood } from '../../models';
import { sendSuccess, AppError } from '../../shared';

/**
 * GET /api/v1/patient/analytics
 * Retrieve historical assessment trends, severity progression, and mood statistics
 */
export async function getPatientAnalytics(req: Request, res: Response): Promise<void> {
  try {
    const userId = (req as any).user?.id || (req.query.userId as string);
    if (!userId) {
      throw new AppError(401, 'UNAUTHORIZED', 'User ID is required for analytics');
    }

    // Fetch assessment results sorted by date ascending
    const assessmentResults = await AssessmentResult.find({ userId })
      .populate('questionnaireId', 'title code categoryId')
      .sort({ createdAt: 1 })
      .lean();

    // Fetch mood logs
    const moodLogs = await Mood.find({ userId }).sort({ timestamp: 1 }).lean();

    // Format time series data per questionnaire scale code (e.g. PHQ-9, GAD-7, PSS-10, ISI)
    const trendsByScale: Record<string, Array<{ date: string; score: number; severity: string }>> = {
      'PHQ-9': [],
      'GAD-7': [],
      'PSS-10': [],
      'ISI': [],
    };

    assessmentResults.forEach((result: any) => {
      const code = result.questionnaireId?.code || 'PHQ-9';
      const formattedDate = new Date(result.createdAt || result.completedAt || Date.now()).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      });

      if (!trendsByScale[code]) {
        trendsByScale[code] = [];
      }

      trendsByScale[code].push({
        date: formattedDate,
        score: result.totalScore || 0,
        severity: result.severity || 'Minimal',
      });
    });

    // Summary Statistics
    const totalAssessments = assessmentResults.length;
    const totalMoodLogs = moodLogs.length;
    const phq9List = trendsByScale['PHQ-9'] || [];
    const gad7List = trendsByScale['GAD-7'] || [];
    const latestPhq9 = phq9List.length > 0 ? phq9List[phq9List.length - 1] : null;
    const latestGad7 = gad7List.length > 0 ? gad7List[gad7List.length - 1] : null;

    sendSuccess(res, {
      totalAssessments,
      totalMoodLogs,
      latestPhq9,
      latestGad7,
      trendsByScale,
      moodLogs: moodLogs.slice(-14), // Last 14 entries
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
