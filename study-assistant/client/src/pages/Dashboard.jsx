import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FileText, Brain, MessageSquare, TrendingUp,
  Upload, ArrowRight, Clock, Sparkles, Zap, Target,
} from 'lucide-react';
import { stats as statsApi, documents as docsApi, quiz as quizApi } from '../services/api';
import { useAuth } from '../context/AuthContext';

const statCards = [
  { key: 'documents', label: 'Documents', icon: FileText, color: 'from-brand-500 to-brand-600', bg: 'bg-brand-500/10', text: 'text-brand-400' },
  { key: 'quizzes', label: 'Quizzes', icon: Brain, color: 'from-emerald-500 to-emerald-600', bg: 'bg-emerald-500/10', text: 'text-emerald-400' },
  { key: 'chatSessions', label: 'Chat Sessions', icon: MessageSquare, color: 'from-cyan-500 to-cyan-600', bg: 'bg-cyan-500/10', text: 'text-cyan-400' },
  { key: 'avgScore', label: 'Avg Quiz Score', icon: Target, color: 'from-amber-500 to-amber-600', bg: 'bg-amber-500/10', text: 'text-amber-400', suffix: '%' },
];

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    statsApi.dashboard()
      .then(res => setData(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const firstName = user?.name?.split(' ')[0] || 'there';

  if (loading) return <DashboardSkeleton />;

  const s = data?.stats || {};

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">
            Welcome back, <span className="gradient-text">{firstName}</span>
          </h1>
          <p className="text-slate-400 mt-1">Here's your study progress overview</p>
        </div>
        <Link to="/upload" className="btn-primary shrink-0">
          <Upload className="w-4 h-4" />
          Upload Notes
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map(({ key, label, icon: Icon, bg, text, suffix }, i) => (
          <motion.div
            key={key}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="card group"
          >
            <div className="flex items-start justify-between mb-4">
              <div className={`w-10 h-10 rounded-xl ${bg} flex items-center justify-center`}>
                <Icon className={`w-5 h-5 ${text}`} />
              </div>
              <TrendingUp className="w-4 h-4 text-emerald-400 opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
            <p className="text-3xl font-bold text-white">{s[key] || 0}{suffix}</p>
            <p className="text-sm text-slate-500 mt-1">{label}</p>
          </motion.div>
        ))}
      </div>

      {/* Quick Actions + Recent Docs */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="card lg:col-span-1"
        >
          <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Zap className="w-5 h-5 text-amber-400" />
            Quick Actions
          </h2>
          <div className="space-y-3">
            <Link
              to="/upload"
              className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.04] transition-all group"
            >
              <div className="w-9 h-9 rounded-lg bg-brand-500/15 flex items-center justify-center">
                <Upload className="w-4 h-4 text-brand-400" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-white">Upload Notes</p>
                <p className="text-xs text-slate-500">PDF, TXT, or Markdown</p>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-600 group-hover:text-brand-400 transition-colors" />
            </Link>

            <div className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/[0.04]">
              <div className="w-9 h-9 rounded-lg bg-purple-500/15 flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-purple-400" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-white">AI Study Tip</p>
                <p className="text-xs text-slate-500">Review your weakest topics first</p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Recent Documents */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="card lg:col-span-2"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-white flex items-center gap-2">
              <Clock className="w-5 h-5 text-brand-400" />
              Recent Documents
            </h2>
          </div>

          {(!data?.recentDocuments || data.recentDocuments.length === 0) ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 rounded-2xl bg-brand-500/10 flex items-center justify-center mx-auto mb-4">
                <FileText className="w-8 h-8 text-brand-400" />
              </div>
              <p className="text-slate-400 mb-2">No documents yet</p>
              <p className="text-sm text-slate-600 mb-4">Upload your first study material to get started</p>
              <Link to="/upload" className="btn-primary text-sm">
                <Upload className="w-4 h-4" />
                Upload Now
              </Link>
            </div>
          ) : (
            <div className="space-y-2">
              {data.recentDocuments.map((doc) => (
                <Link
                  key={doc._id}
                  to={`/documents/${doc._id}`}
                  className="flex items-center gap-4 p-3 rounded-xl hover:bg-white/[0.04] transition-all group"
                >
                  <div className="w-10 h-10 rounded-lg bg-brand-500/10 flex items-center justify-center shrink-0">
                    <FileText className="w-5 h-5 text-brand-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-white truncate">{doc.title}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-xs text-slate-500 uppercase">{doc.fileType}</span>
                      {doc.keyTopics?.slice(0, 2).map(t => (
                        <span key={t} className="text-xs px-2 py-0.5 rounded-full bg-brand-500/10 text-brand-400">{t}</span>
                      ))}
                    </div>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    doc.status === 'ready' ? 'bg-emerald-500/15 text-emerald-400' :
                    doc.status === 'processing' ? 'bg-amber-500/15 text-amber-400' :
                    'bg-red-500/15 text-red-400'
                  }`}>
                    {doc.status}
                  </span>
                  <ArrowRight className="w-4 h-4 text-slate-600 group-hover:text-brand-400 transition-colors" />
                </Link>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-8 animate-pulse">
      <div className="h-10 w-72 bg-white/[0.04] rounded-xl" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="card">
            <div className="w-10 h-10 rounded-xl bg-white/[0.04] mb-4" />
            <div className="h-8 w-16 bg-white/[0.04] rounded-lg mb-2" />
            <div className="h-4 w-24 bg-white/[0.04] rounded" />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card h-48" />
        <div className="card lg:col-span-2 h-48" />
      </div>
    </div>
  );
}
