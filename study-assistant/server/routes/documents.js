import { Router } from 'express';
import multer from 'multer';
import fs from 'fs/promises';
import path from 'path';
import { authenticate } from '../middleware/auth.js';
import Document from '../models/Document.js';
import { generateSummary, extractKeyTopics } from '../services/aiService.js';

const router = Router();

const storage = multer.diskStorage({
  destination: 'uploads/',
  filename: (_req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `${unique}${path.extname(file.originalname)}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = ['.pdf', '.txt', '.md'];
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, allowed.includes(ext));
  },
});

async function extractText(filePath, ext) {
  if (ext === '.txt' || ext === '.md') {
    return fs.readFile(filePath, 'utf-8');
  }
  if (ext === '.pdf') {
    const pdfParse = (await import('pdf-parse')).default;
    const buffer = await fs.readFile(filePath);
    const data = await pdfParse(buffer);
    return data.text;
  }
  throw new Error('Unsupported file type');
}

router.post('/upload', authenticate, upload.single('file'), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

    const ext = path.extname(req.file.originalname).toLowerCase();
    const rawText = await extractText(req.file.path, ext);
    const title = req.body.title || req.file.originalname.replace(/\.[^.]+$/, '');

    const doc = await Document.create({
      userId: req.user._id,
      title,
      originalName: req.file.originalname,
      fileType: ext.slice(1),
      rawText,
      status: 'processing',
    });

    res.status(201).json({ document: doc });

    try {
      const [summary, keyTopics] = await Promise.all([
        generateSummary(rawText),
        extractKeyTopics(rawText),
      ]);
      doc.summary = summary;
      doc.keyTopics = keyTopics;
      doc.status = 'ready';
      await doc.save();
    } catch {
      doc.status = 'error';
      await doc.save();
    }

    await fs.unlink(req.file.path).catch(() => {});
  } catch (err) {
    next(err);
  }
});

router.get('/', authenticate, async (req, res, next) => {
  try {
    const docs = await Document.find({ userId: req.user._id })
      .select('-rawText')
      .sort({ createdAt: -1 })
      .limit(50);
    res.json({ documents: docs });
  } catch (err) {
    next(err);
  }
});

router.get('/:id', authenticate, async (req, res, next) => {
  try {
    const doc = await Document.findOne({ _id: req.params.id, userId: req.user._id });
    if (!doc) return res.status(404).json({ error: 'Document not found' });
    res.json({ document: doc });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', authenticate, async (req, res, next) => {
  try {
    const doc = await Document.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!doc) return res.status(404).json({ error: 'Document not found' });
    res.json({ message: 'Document deleted' });
  } catch (err) {
    next(err);
  }
});

export default router;
