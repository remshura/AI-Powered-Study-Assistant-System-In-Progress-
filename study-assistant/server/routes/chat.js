import { Router } from 'express';
import { z } from 'zod';
import { authenticate } from '../middleware/auth.js';
import Document from '../models/Document.js';
import ChatSession from '../models/ChatSession.js';
import { chatWithDocument } from '../services/aiService.js';

const router = Router();

router.post('/send', authenticate, async (req, res, next) => {
  try {
    const { documentId, sessionId, message } = z.object({
      documentId: z.string(),
      sessionId: z.string().optional(),
      message: z.string().min(1).max(2000),
    }).parse(req.body);

    const doc = await Document.findOne({ _id: documentId, userId: req.user._id });
    if (!doc) return res.status(404).json({ error: 'Document not found' });

    let session;
    if (sessionId) {
      session = await ChatSession.findOne({ _id: sessionId, userId: req.user._id });
      if (!session) return res.status(404).json({ error: 'Chat session not found' });
    } else {
      session = await ChatSession.create({
        userId: req.user._id,
        documentId,
        title: message.slice(0, 60),
      });
    }

    session.messages.push({ role: 'user', content: message });

    const aiMessages = session.messages.map(m => ({ role: m.role, content: m.content }));
    const reply = await chatWithDocument(aiMessages, doc.rawText);

    session.messages.push({ role: 'assistant', content: reply });
    await session.save();

    res.json({
      sessionId: session._id,
      reply,
      messageCount: session.messageCount,
    });
  } catch (err) {
    next(err);
  }
});

router.get('/sessions', authenticate, async (req, res, next) => {
  try {
    const sessions = await ChatSession.find({ userId: req.user._id })
      .populate('documentId', 'title')
      .select('title documentId messageCount createdAt updatedAt')
      .sort({ updatedAt: -1 })
      .limit(50);
    res.json({ sessions });
  } catch (err) {
    next(err);
  }
});

router.get('/sessions/:id', authenticate, async (req, res, next) => {
  try {
    const session = await ChatSession.findOne({ _id: req.params.id, userId: req.user._id })
      .populate('documentId', 'title');
    if (!session) return res.status(404).json({ error: 'Session not found' });
    res.json({ session });
  } catch (err) {
    next(err);
  }
});

export default router;
