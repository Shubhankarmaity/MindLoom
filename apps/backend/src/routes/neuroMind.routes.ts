import { Router, Request, Response } from 'express';
import { User, Mood, ChatMessage, AssessmentSimple } from '../models';

const router = Router();

/**
 * POST /api/users/sync
 * Create or update user profile
 */
router.post('/users/sync', async (req: Request, res: Response) => {
  try {
    const { email, name, avatarUrl } = req.body;
    if (!email) {
      return res.status(400).json({ success: false, message: 'Email is required' });
    }

    const nameParts = (name || '').trim().split(' ');
    const firstName = nameParts[0] || email.split('@')[0];
    const lastName = nameParts.slice(1).join(' ') || 'User';

    let user = await User.findOne({ email });
    if (user) {
      user.firstName = firstName;
      user.lastName = lastName;
      await user.save();
    } else {
      user = await User.create({
        email,
        firstName,
        lastName,
        role: 'patient',
        passwordHash: 'OAUTH_EXTERNAL_USER',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'User synchronized successfully',
      data: {
        id: user._id,
        email: user.email,
        name: `${user.firstName} ${user.lastName}`,
        avatarUrl: avatarUrl || '',
        createdAt: user.createdAt,
      },
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * GET /api/moods?userId=:id
 * Retrieve all mood logs for a user
 */
router.get('/moods', async (req: Request, res: Response) => {
  try {
    const userId = (req.query.userId as string) || (req.query.id as string);
    if (!userId) {
      return res.status(400).json({ success: false, message: 'userId query parameter is required' });
    }

    const moods = await Mood.find({ userId }).sort({ timestamp: -1 });
    return res.status(200).json({
      success: true,
      count: moods.length,
      data: moods,
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * POST /api/moods
 * Log a new daily mood entry
 */
router.post('/moods', async (req: Request, res: Response) => {
  try {
    const { userId, moodScore, moodLabel, tags, journalNote } = req.body;
    if (!userId || !moodScore || !moodLabel) {
      return res.status(400).json({
        success: false,
        message: 'userId, moodScore (1-5), and moodLabel are required',
      });
    }

    const moodEntry = await Mood.create({
      userId,
      moodScore,
      moodLabel,
      tags: tags || [],
      journalNote: journalNote || '',
      timestamp: new Date(),
    });

    return res.status(201).json({
      success: true,
      message: 'Mood entry logged successfully',
      data: moodEntry,
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * GET /api/chat/history?userId=:id
 * Get chat message history
 */
router.get('/chat/history', async (req: Request, res: Response) => {
  try {
    const userId = (req.query.userId as string) || (req.query.id as string);
    const sessionId = req.query.sessionId as string;

    const query: any = {};
    if (userId) query.userId = userId;
    if (sessionId) query.sessionId = sessionId;

    const messages = await ChatMessage.find(query).sort({ timestamp: 1 });
    return res.status(200).json({
      success: true,
      count: messages.length,
      data: messages,
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * POST /api/chat/message
 * Save a new user or AI/therapist message
 */
router.post('/chat/message', async (req: Request, res: Response) => {
  try {
    const { userId, sessionId, sender, text } = req.body;
    if (!userId || !text) {
      return res.status(400).json({
        success: false,
        message: 'userId and text are required',
      });
    }

    const message = await ChatMessage.create({
      userId,
      sessionId: sessionId || 'default_session',
      sender: sender || 'user',
      text,
      timestamp: new Date(),
    });

    return res.status(201).json({
      success: true,
      message: 'Message saved successfully',
      data: message,
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * POST /api/assessments
 * Save PHQ-9 or GAD-7 screening results
 */
router.post('/assessments', async (req: Request, res: Response) => {
  try {
    const { userId, type, score, interpretation } = req.body;
    if (!userId || !type || score === undefined) {
      return res.status(400).json({
        success: false,
        message: 'userId, type (PHQ-9/GAD-7), and score are required',
      });
    }

    const assessment = await AssessmentSimple.create({
      userId,
      type,
      score,
      interpretation: interpretation || `Scored ${score} on ${type}`,
      date: new Date(),
    });

    return res.status(201).json({
      success: true,
      message: 'Assessment results saved successfully',
      data: assessment,
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * GET /api/assessments?userId=:id
 * Get historical test scores
 */
router.get('/assessments', async (req: Request, res: Response) => {
  try {
    const userId = (req.query.userId as string) || (req.query.id as string);
    if (!userId) {
      return res.status(400).json({ success: false, message: 'userId query parameter is required' });
    }

    const assessments = await AssessmentSimple.find({ userId }).sort({ date: -1 });
    return res.status(200).json({
      success: true,
      count: assessments.length,
      data: assessments,
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

export const neuroMindRoutes = router;
