import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import {
  FileText, Brain, MessageSquare, ArrowLeft, Trash2,
  BookOpen, Sparkles, Clock, Hash, Loader2,
} from 'lucide-react';
import { documents, quiz as quizApi } from '../services/api';
import toast from 'react-hot-toast';

const tabs = [
  { id: 'summary', label: 'AI Summary', icon: Sparkles },
  { id: 'original', label: 'Original Text', icon: BookOpen },
];

export default function DocumentView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [doc, setDoc] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('summary');
  const [generatingQuiz, setGeneratingQuiz] = useState(false);
  const [questionCount, setQuestionCount] = useState(5);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await documents.get(id);
        setDoc(res.data.document);
      } catch {
        toast.error('Document not found');
        navigate('/dashboard');
      } finally {
        setLoading(false);
      }
    };
    load();
    const interval = setInterval(async () => {
      if (doc?.status === 'processing') {
        const res = await documents.get(id);
        setDoc(res.data.document);
        if (res.data.document.status !== 'processing') clearInterval(interval);
      }
    }, 3000);
    return () => clearInterval(interval);
  }, [id]);

  const handleGenerateQuiz = async () => {
    setGeneratingQuiz(true);
    try {
      const res = await quizApi.generate(id, questionCount);
      toast.success('Quiz generated!');
      navigate(`/quiz/${res.data.quiz._id}`);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to generate quiz');
    } finally {
      setGeneratingQuiz(false);
    }
  };

  const handleDelete = async () => {
    try {
      await documents.delete(id);
      toast.success('Document deleted');
      navigate('/dashboard');
    } catch {
      toast.error('Failed to delete');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 text-brand-400 animate-spin" />
      </div>
    );
  }

  if (!doc) return null;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-start gap-4">
        <button
          onClick={() => navigate('/dashboard')}
          className="p-2 rounded-xl glass text-slate-400 hover:text-white transition-colors shrink-0 mt-1"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex-1 min-w-0">
          <h1 className="text-2xl font-bold text-white truncate">{doc.title}</h1>
          <div className="flex flex-wrap items-center gap-3 mt-2">
            <span className="flex items-center gap-1.5 text-xs text-slate-500">
              <FileText className="w-3.5 h-3.5" />
              {doc.fileType?.toUpperCase()}
            </span>
            <span className="flex items-center gap-1.5 text-xs text-slate-500">
              <Hash className="w-3.5 h-3.5" />
              {doc.wordCount?.toLocaleString()} words
            </span>
            <span className="flex items-center gap-1.5 text-xs text-slate-500">
              <Clock className="w-3.5 h-3.5" />
              {new Date(doc.createdAt).toLocaleDateString()}
            </span>
            <span className={`text-xs px-2 py-0.5 rounded-full ${
              doc.status === 'ready' ? 'bg-emerald-500/15 text-emerald-400' :
              doc.status === 'processing' ? 'bg-amber-500/15 text-amber-400 animate-pulse' :
              'bg-red-500/15 text-red-400'
            }`}>
              {doc.status === 'processing' ? 'AI Processing...' : doc.status}
            </span>
          </div>
          {doc.keyTopics?.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-3">
              {doc.keyTopics.map(topic => (
                <span key={topic} className="text-xs px-2.5 py-1 rounded-full bg-brand-500/10 text-brand-400 border border-brand-500/20">
                  {topic}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap gap-3">
        <div className="flex items-center gap-2 card !p-3 flex-wrap">
          <Brain className="w-5 h-5 text-purple-400 shrink-0" />
          <select
            value={questionCount}
            onChange={e => setQuestionCount(Number(e.target.value))}
            className="bg-white/[0.04] border border-white/[0.08] rounded-lg px-2 py-1.5 text-sm text-white focus:outline-none focus:border-brand-500/50"
          >
            {[3, 5, 10, 15, 20].map(n => (
              <option key={n} value={n} className="bg-surface-2">{n} questions</option>
            ))}
          </select>
          <button
            onClick={handleGenerateQuiz}
            disabled={generatingQuiz || doc.status !== 'ready'}
            className="btn-primary !py-2 !px-4 text-sm"
          >
            {generatingQuiz ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Generate Quiz'}
          </button>
        </div>

        <Link
          to={`/chat/${doc._id}`}
          className="btn-secondary !py-2 !px-4 text-sm"
        >
          <MessageSquare className="w-4 h-4" />
          Chat About This
        </Link>

        <button
          onClick={handleDelete}
          className="ml-auto p-2.5 rounded-xl text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-all"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 rounded-xl bg-white/[0.03] border border-white/[0.06] w-fit">
        {tabs.map(({ id: tabId, label, icon: Icon }) => (
          <button
            key={tabId}
            onClick={() => setActiveTab(tabId)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === tabId
                ? 'bg-brand-500/15 text-brand-400 shadow-sm'
                : 'text-slate-400 hover:text-white hover:bg-white/[0.04]'
            }`}
          >
            <Icon className="w-4 h-4" />
            {label}
          </button>
        ))}
      </div>

      {/* Content */}
      <motion.div
        key={activeTab}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="card"
      >
        {activeTab === 'summary' ? (
          doc.summary ? (
            <div className="prose prose-invert prose-sm max-w-none prose-headings:text-white prose-p:text-slate-300 prose-li:text-slate-300 prose-strong:text-white prose-a:text-brand-400">
              <ReactMarkdown>{doc.summary}</ReactMarkdown>
            </div>
          ) : (
            <div className="text-center py-12">
              <Loader2 className="w-8 h-8 text-brand-400 animate-spin mx-auto mb-3" />
              <p className="text-slate-400">AI is generating your summary...</p>
              <p className="text-sm text-slate-600 mt-1">This usually takes 10-30 seconds</p>
            </div>
          )
        ) : (
          <pre className="whitespace-pre-wrap text-sm text-slate-300 leading-relaxed max-h-[600px] overflow-y-auto font-sans">
            {doc.rawText}
          </pre>
        )}
      </motion.div>
    </div>
  );
}
