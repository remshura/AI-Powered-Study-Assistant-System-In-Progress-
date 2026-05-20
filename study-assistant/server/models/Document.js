import mongoose from 'mongoose';

const documentSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  title: { type: String, required: true, trim: true },
  originalName: { type: String, required: true },
  fileType: { type: String, enum: ['pdf', 'txt', 'md', 'docx'], required: true },
  rawText: { type: String, required: true },
  summary: { type: String, default: '' },
  keyTopics: [{ type: String }],
  wordCount: { type: Number, default: 0 },
  status: { type: String, enum: ['processing', 'ready', 'error'], default: 'processing' },
}, { timestamps: true });

documentSchema.pre('save', function (next) {
  if (this.isModified('rawText')) {
    this.wordCount = this.rawText.split(/\s+/).filter(Boolean).length;
  }
  next();
});

export default mongoose.model('Document', documentSchema);
