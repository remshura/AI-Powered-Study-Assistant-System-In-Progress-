import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema({
  role: { type: String, enum: ['user', 'assistant'], required: true },
  content: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
}, { _id: false });

const chatSessionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  documentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Document', required: true },
  title: { type: String, default: 'New Chat' },
  messages: [messageSchema],
  messageCount: { type: Number, default: 0 },
}, { timestamps: true });

chatSessionSchema.pre('save', function (next) {
  this.messageCount = this.messages.length;
  next();
});

export default mongoose.model('ChatSession', chatSessionSchema);
