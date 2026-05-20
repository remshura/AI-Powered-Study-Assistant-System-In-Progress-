import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { errorHandler } from './middleware/errorHandler.js';

const app = express();
const PORT = process.env.PORT || 5000;
const DEMO = process.env.DEMO_MODE === 'true';

app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173', credentials: true }));
app.use(express.json({ limit: '10mb' }));

const aiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 20,
  message: { error: 'Too many AI requests, please wait a moment' },
});

if (DEMO) {
  const demoRoutes = (await import('./routes/demo.js')).default;
  app.use('/api', demoRoutes);
  console.log('Running in DEMO mode — no MongoDB or OpenAI required');
} else {
  const connectDB = (await import('./config/db.js')).default;
  const authRoutes = (await import('./routes/auth.js')).default;
  const documentRoutes = (await import('./routes/documents.js')).default;
  const quizRoutes = (await import('./routes/quiz.js')).default;
  const chatRoutes = (await import('./routes/chat.js')).default;
  const statsRoutes = (await import('./routes/stats.js')).default;

  app.use('/api/auth', authRoutes);
  app.use('/api/documents', documentRoutes);
  app.use('/api/quiz', aiLimiter, quizRoutes);
  app.use('/api/chat', aiLimiter, chatRoutes);
  app.use('/api/stats', statsRoutes);

  await connectDB();
}

app.use(errorHandler);

app.listen(PORT, () => console.log(`Server running on port ${PORT}${DEMO ? ' (DEMO)' : ''}`));
