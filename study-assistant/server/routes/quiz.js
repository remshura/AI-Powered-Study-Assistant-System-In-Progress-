import { Router } from 'express';
import { z } from 'zod';
import { authenticate } from '../middleware/auth.js';
import Document from '../models/Document.js';
import Quiz from '../models/Quiz.js';
import { generateQuiz } from '../services/aiService.js';

const router = Router();

router.post('/generate', authenticate, async (req, res, next) => {
  try {
    const { documentId, questionCount } = z.object({
      documentId: z.string(),
      questionCount: z.number().int().min(1).max(20).default(5),
    }).parse(req.body);

    const doc = await Document.findOne({ _id: documentId, userId: req.user._id });
    if (!doc) return res.status(404).json({ error: 'Document not found' });

    const quizData = await generateQuiz(doc.rawText, questionCount);
    const quiz = await Quiz.create({
      userId: req.user._id,
      documentId,
      title: `Quiz: ${doc.title}`,
      questions: quizData.questions,
    });

    res.status(201).json({ quiz });
  } catch (err) {
    next(err);
  }
});

router.get('/', authenticate, async (req, res, next) => {
  try {
    const quizzes = await Quiz.find({ userId: req.user._id })
      .populate('documentId', 'title')
      .select('-questions.correctAnswer -questions.explanation')
      .sort({ createdAt: -1 })
      .limit(50);
    res.json({ quizzes });
  } catch (err) {
    next(err);
  }
});

router.get('/:id', authenticate, async (req, res, next) => {
  try {
    const quiz = await Quiz.findOne({ _id: req.params.id, userId: req.user._id })
      .populate('documentId', 'title');
    if (!quiz) return res.status(404).json({ error: 'Quiz not found' });
    res.json({ quiz });
  } catch (err) {
    next(err);
  }
});

router.post('/:id/submit', authenticate, async (req, res, next) => {
  try {
    const { answers } = z.object({
      answers: z.array(z.number()),
    }).parse(req.body);

    const quiz = await Quiz.findOne({ _id: req.params.id, userId: req.user._id });
    if (!quiz) return res.status(404).json({ error: 'Quiz not found' });

    let score = 0;
    const results = quiz.questions.map((q, i) => {
      const correct = q.correctAnswer === answers[i];
      if (correct) score++;
      return {
        question: q.question,
        yourAnswer: answers[i],
        correctAnswer: q.correctAnswer,
        correct,
        explanation: q.explanation,
      };
    });

    quiz.attempts.push({ score, total: quiz.questions.length, answers });
    quiz.bestScore = Math.max(quiz.bestScore, score);
    await quiz.save();

    res.json({
      score,
      total: quiz.questions.length,
      percentage: Math.round((score / quiz.questions.length) * 100),
      results,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
