import mongoose from 'mongoose';

const questionSchema = new mongoose.Schema({
  question: { type: String, required: true },
  options: [{ type: String, required: true }],
  correctAnswer: { type: Number, required: true },
  explanation: { type: String, default: '' },
}, { _id: false });

const quizSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  documentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Document', required: true },
  title: { type: String, required: true },
  questions: [questionSchema],
  attempts: [{
    score: Number,
    total: Number,
    answers: [Number],
    completedAt: { type: Date, default: Date.now },
  }],
  bestScore: { type: Number, default: 0 },
}, { timestamps: true });

export default mongoose.model('Quiz', quizSchema);
