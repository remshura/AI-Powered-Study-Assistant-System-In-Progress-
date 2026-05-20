import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import Document from '../models/Document.js';
import Quiz from '../models/Quiz.js';
import ChatSession from '../models/ChatSession.js';

const router = Router();

router.get('/dashboard', authenticate, async (req, res, next) => {
  try {
    const userId = req.user._id;

    const [docCount, quizzes, chatCount, recentDocs] = await Promise.all([
      Document.countDocuments({ userId }),
      Quiz.find({ userId }).select('bestScore attempts createdAt'),
      ChatSession.countDocuments({ userId }),
      Document.find({ userId })
        .select('title fileType status keyTopics createdAt')
        .sort({ createdAt: -1 })
        .limit(5),
    ]);

    const totalQuizzes = quizzes.length;
    const totalAttempts = quizzes.reduce((sum, q) => sum + q.attempts.length, 0);
    const avgScore = totalAttempts > 0
      ? Math.round(
          quizzes.flatMap(q => q.attempts).reduce((sum, a) => sum + (a.score / a.total) * 100, 0) / totalAttempts
        )
      : 0;

    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const weeklyActivity = quizzes
      .flatMap(q => q.attempts)
      .filter(a => a.completedAt >= weekAgo)
      .length;

    res.json({
      stats: {
        documents: docCount,
        quizzes: totalQuizzes,
        chatSessions: chatCount,
        avgScore,
        totalAttempts,
        weeklyActivity,
        studyStreak: req.user.studyStreak,
      },
      recentDocuments: recentDocs,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
