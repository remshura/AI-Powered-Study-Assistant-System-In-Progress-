import { Router } from 'express';
import jwt from 'jsonwebtoken';
import { demoUser, store, id, sampleQuestions, sampleSummary, sampleRawText, getChatReply } from '../services/demoService.js';

const router = Router();

function demoAuth(req, res, next) {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  try {
    jwt.verify(header.split(' ')[1], process.env.JWT_SECRET);
    req.user = { ...demoUser, _id: demoUser._id };
    next();
  } catch {
    res.status(401).json({ error: 'Invalid token' });
  }
}

function makeToken() {
  return jwt.sign({ id: demoUser._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
}

// Auth
router.post('/auth/register', (req, res) => {
  try {
    const { name, email } = req.body || {};
    const user = { ...demoUser, name: name || demoUser.name, email: email || demoUser.email };
    res.status(201).json({ user, token: makeToken() });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ error: err.message });
  }
});

router.post('/auth/login', (req, res) => {
  try {
    res.json({ user: demoUser, token: makeToken() });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: err.message });
  }
});

router.get('/auth/me', demoAuth, (req, res) => {
  res.json({ user: demoUser });
});

router.put('/auth/profile', demoAuth, (req, res) => {
  if (req.body.name) demoUser.name = req.body.name;
  res.json({ user: demoUser });
});

// Documents
router.get('/documents', demoAuth, (req, res) => {
  const docs = store.documents.map(({ rawText, ...rest }) => rest);
  res.json({ documents: docs });
});

router.get('/documents/:id', demoAuth, (req, res) => {
  const doc = store.documents.find(d => d._id === req.params.id);
  if (!doc) return res.status(404).json({ error: 'Document not found' });
  res.json({ document: doc });
});

router.post('/documents/upload', demoAuth, (req, res) => {
  const docId = id();
  const title = req.body.title || 'Uploaded Document';

  const newDoc = {
    _id: docId,
    userId: demoUser._id,
    title,
    originalName: 'upload.pdf',
    fileType: 'pdf',
    rawText: sampleRawText,
    summary: '',
    keyTopics: [],
    wordCount: sampleRawText.split(/\s+/).length,
    status: 'processing',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  store.documents.unshift(newDoc);
  res.status(201).json({ document: newDoc });

  setTimeout(() => {
    newDoc.summary = sampleSummary;
    newDoc.keyTopics = ['Arrays', 'Linked Lists', 'Binary Search Trees', 'Hash Tables', 'Graphs'];
    newDoc.status = 'ready';
    newDoc.updatedAt = new Date().toISOString();
  }, 3000);
});

router.delete('/documents/:id', demoAuth, (req, res) => {
  const idx = store.documents.findIndex(d => d._id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Document not found' });
  store.documents.splice(idx, 1);
  res.json({ message: 'Document deleted' });
});

// Quiz
router.post('/quiz/generate', demoAuth, (req, res) => {
  const { documentId, questionCount = 5 } = req.body;
  const doc = store.documents.find(d => d._id === documentId);
  if (!doc) return res.status(404).json({ error: 'Document not found' });

  const quizId = id();
  const questions = sampleQuestions.slice(0, questionCount);
  const quiz = {
    _id: quizId,
    userId: demoUser._id,
    documentId,
    title: `Quiz: ${doc.title}`,
    questions,
    attempts: [],
    bestScore: 0,
    createdAt: new Date().toISOString(),
  };
  store.quizzes.unshift(quiz);
  res.status(201).json({ quiz });
});

router.get('/quiz', demoAuth, (req, res) => {
  const quizzes = store.quizzes.map(q => ({
    ...q,
    documentId: { _id: q.documentId, title: store.documents.find(d => d._id === q.documentId)?.title || 'Document' },
    questions: q.questions.map(({ correctAnswer, explanation, ...rest }) => rest),
  }));
  res.json({ quizzes });
});

router.get('/quiz/:id', demoAuth, (req, res) => {
  const quiz = store.quizzes.find(q => q._id === req.params.id);
  if (!quiz) return res.status(404).json({ error: 'Quiz not found' });
  const populated = {
    ...quiz,
    documentId: { _id: quiz.documentId, title: store.documents.find(d => d._id === quiz.documentId)?.title || 'Document' },
  };
  res.json({ quiz: populated });
});

router.post('/quiz/:id/submit', demoAuth, (req, res) => {
  const quiz = store.quizzes.find(q => q._id === req.params.id);
  if (!quiz) return res.status(404).json({ error: 'Quiz not found' });

  const { answers } = req.body;
  let score = 0;
  const results = quiz.questions.map((q, i) => {
    const correct = q.correctAnswer === answers[i];
    if (correct) score++;
    return { question: q.question, yourAnswer: answers[i], correctAnswer: q.correctAnswer, correct, explanation: q.explanation };
  });

  quiz.attempts.push({ score, total: quiz.questions.length, answers, completedAt: new Date().toISOString() });
  quiz.bestScore = Math.max(quiz.bestScore, score);

  res.json({ score, total: quiz.questions.length, percentage: Math.round((score / quiz.questions.length) * 100), results });
});

// Chat
router.post('/chat/send', demoAuth, (req, res) => {
  const { documentId, sessionId, message } = req.body;
  let session;

  if (sessionId) {
    session = store.chatSessions.find(s => s._id === sessionId);
  }
  if (!session) {
    session = {
      _id: id(),
      userId: demoUser._id,
      documentId,
      title: message.slice(0, 60),
      messages: [],
      messageCount: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    store.chatSessions.unshift(session);
  }

  session.messages.push({ role: 'user', content: message, timestamp: new Date().toISOString() });
  const reply = getChatReply(message);
  session.messages.push({ role: 'assistant', content: reply, timestamp: new Date().toISOString() });
  session.messageCount = session.messages.length;
  session.updatedAt = new Date().toISOString();

  res.json({ sessionId: session._id, reply, messageCount: session.messageCount });
});

router.get('/chat/sessions', demoAuth, (req, res) => {
  const sessions = store.chatSessions.map(s => ({
    _id: s._id,
    title: s.title,
    documentId: { _id: s.documentId, title: store.documents.find(d => d._id === s.documentId)?.title || 'Document' },
    messageCount: s.messageCount,
    createdAt: s.createdAt,
    updatedAt: s.updatedAt,
  }));
  res.json({ sessions });
});

router.get('/chat/sessions/:id', demoAuth, (req, res) => {
  const session = store.chatSessions.find(s => s._id === req.params.id);
  if (!session) return res.status(404).json({ error: 'Session not found' });
  res.json({ session });
});

// Stats
router.get('/stats/dashboard', demoAuth, (req, res) => {
  const totalAttempts = store.quizzes.reduce((sum, q) => sum + q.attempts.length, 0);
  const avgScore = totalAttempts > 0
    ? Math.round(store.quizzes.flatMap(q => q.attempts).reduce((sum, a) => sum + (a.score / a.total) * 100, 0) / totalAttempts)
    : 0;

  res.json({
    stats: {
      documents: store.documents.length,
      quizzes: store.quizzes.length,
      chatSessions: store.chatSessions.length,
      avgScore,
      totalAttempts,
      weeklyActivity: totalAttempts,
      studyStreak: demoUser.studyStreak,
    },
    recentDocuments: store.documents.slice(0, 5).map(({ rawText, ...rest }) => rest),
  });
});

export default router;
