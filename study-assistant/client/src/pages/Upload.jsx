import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDropzone } from 'react-dropzone';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload as UploadIcon, FileText, X, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { documents } from '../services/api';
import toast from 'react-hot-toast';

const ACCEPTED = {
  'application/pdf': ['.pdf'],
  'text/plain': ['.txt'],
  'text/markdown': ['.md'],
};

export default function Upload() {
  const [file, setFile] = useState(null);
  const [title, setTitle] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState(null);
  const navigate = useNavigate();

  const onDrop = useCallback((accepted) => {
    if (accepted.length > 0) {
      const f = accepted[0];
      setFile(f);
      setTitle(f.name.replace(/\.[^.]+$/, ''));
      setUploadStatus(null);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: ACCEPTED,
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024,
    onDropRejected: () => toast.error('Invalid file. Use PDF, TXT, or MD (max 10MB)'),
  });

  const handleUpload = async () => {
    if (!file) return;
    setUploading(true);
    setUploadStatus(null);

    const formData = new FormData();
    formData.append('file', file);
    formData.append('title', title);

    try {
      const res = await documents.upload(formData);
      setUploadStatus('success');
      toast.success('Document uploaded! AI is processing...');
      setTimeout(() => navigate(`/documents/${res.data.document._id}`), 1500);
    } catch (err) {
      setUploadStatus('error');
      toast.error(err.response?.data?.error || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const removeFile = () => {
    setFile(null);
    setTitle('');
    setUploadStatus(null);
  };

  const fileSize = file ? (file.size / 1024).toFixed(1) + ' KB' : '';
  const fileExt = file?.name.split('.').pop().toUpperCase();

  return (
    <div className="max-w-2xl mx-auto space-y-8 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold text-white">Upload Study Material</h1>
        <p className="text-slate-400 mt-1">Drop your notes and let AI do the heavy lifting</p>
      </div>

      {/* Dropzone */}
      <motion.div
        whileHover={{ scale: 1.005 }}
        whileTap={{ scale: 0.995 }}
      >
        <div
          {...getRootProps()}
          className={`relative rounded-2xl border-2 border-dashed p-12 text-center cursor-pointer transition-all duration-300
            ${isDragActive
              ? 'border-brand-400 bg-brand-500/10 shadow-lg shadow-brand-500/10'
              : 'border-white/[0.08] hover:border-brand-500/30 hover:bg-white/[0.02]'
            }
            ${file ? 'border-emerald-500/30 bg-emerald-500/5' : ''}
          `}
        >
          <input {...getInputProps()} />

          <AnimatePresence mode="wait">
            {!file ? (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-4"
              >
                <div className={`w-16 h-16 rounded-2xl mx-auto flex items-center justify-center transition-colors ${
                  isDragActive ? 'bg-brand-500/20' : 'bg-white/[0.04]'
                }`}>
                  <UploadIcon className={`w-8 h-8 ${isDragActive ? 'text-brand-400' : 'text-slate-500'}`} />
                </div>
                <div>
                  <p className="text-white font-medium">
                    {isDragActive ? 'Drop it here!' : 'Drag & drop your file here'}
                  </p>
                  <p className="text-sm text-slate-500 mt-1">or click to browse — PDF, TXT, MD up to 10MB</p>
                </div>

                <div className="flex items-center justify-center gap-3 pt-2">
                  {['PDF', 'TXT', 'MD'].map(ext => (
                    <span key={ext} className="px-3 py-1.5 rounded-lg bg-white/[0.04] text-xs font-medium text-slate-400">
                      .{ext.toLowerCase()}
                    </span>
                  ))}
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="file"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="flex items-center gap-4"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="w-14 h-14 rounded-xl bg-brand-500/15 flex items-center justify-center shrink-0">
                  <FileText className="w-7 h-7 text-brand-400" />
                </div>
                <div className="flex-1 text-left min-w-0">
                  <p className="text-white font-medium truncate">{file.name}</p>
                  <p className="text-sm text-slate-500">{fileExt} — {fileSize}</p>
                </div>
                {uploadStatus === 'success' && <CheckCircle className="w-6 h-6 text-emerald-400 shrink-0" />}
                {uploadStatus === 'error' && <AlertCircle className="w-6 h-6 text-red-400 shrink-0" />}
                {!uploading && !uploadStatus && (
                  <button
                    onClick={removeFile}
                    className="p-2 rounded-lg hover:bg-white/[0.06] text-slate-500 hover:text-white transition-colors shrink-0"
                  >
                    <X className="w-5 h-5" />
                  </button>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      {/* Title Input + Upload Button */}
      <AnimatePresence>
        {file && !uploadStatus && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-4"
          >
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Document Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="input-field"
                placeholder="e.g., Chapter 5 — Data Structures"
              />
            </div>

            <button
              onClick={handleUpload}
              disabled={uploading || !title.trim()}
              className="btn-primary w-full"
            >
              {uploading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Uploading & Processing...
                </>
              ) : (
                <>
                  <UploadIcon className="w-5 h-5" />
                  Upload & Generate Summary
                </>
              )}
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Tips */}
      <div className="card">
        <h3 className="text-sm font-semibold text-white mb-3">Tips for best results</h3>
        <ul className="space-y-2 text-sm text-slate-400">
          <li className="flex items-start gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-brand-400 mt-1.5 shrink-0" />
            Use well-structured notes with clear headings and sections
          </li>
          <li className="flex items-start gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-brand-400 mt-1.5 shrink-0" />
            Text-based PDFs work best — scanned images may not extract properly
          </li>
          <li className="flex items-start gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-brand-400 mt-1.5 shrink-0" />
            Upload one topic at a time for more focused summaries and quizzes
          </li>
        </ul>
      </div>
    </div>
  );
}
