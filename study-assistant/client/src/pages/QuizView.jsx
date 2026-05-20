import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft, ArrowRight, CheckCircle, XCircle,
  Trophy, RotateCcw, Loader2, Brain, Target,
} from 'lucide-react';
import { quiz as quizApi } from '../services/api';
import toast from 'react-hot-toast';

export default function QuizView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(true);
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [selected, setSelected] = useState(null);
  const [results, setResults] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [showExplanation, setShowExplanation] = useState(false);

  useEffect(() => {
    quizApi.get(id)
      .then(res => {
        setQuiz(res.data.quiz);
        setAnswers(new Array(res.data.quiz.questions.length).fill(-1));
      })
      .catch(() => {
        toast.error('Quiz not found');
        navigate('/dashboard');
      })
      .finally(() => setLoading(false));
  }, [id]);

  const question = quiz?.questions[current];
  const total = quiz?.questions.length || 0;
  const progress = ((current + 1) / total) * 100;
  const allAnswered = answers.every(a => a >= 0);

  const selectAnswer = (idx) => {
    if (results) return;
    setSelected(idx);
    const newAnswers = [...answers];
    newAnswers[current] = idx;
    setAnswers(newAnswers);
  };

  const nextQuestion = () => {
    if (current < total - 1) {
      setCurrent(current + 1);
      setSelected(answers[current + 1] >= 0 ? answers[current + 1] : null);
      setShowExplanation(false);
    }
  };

  const prevQuestion = () => {
    if (current > 0) {
      setCurrent(current - 1);
      setSelected(answers[current - 1] >= 0 ? answers[current - 1] : null);
      setShowExplanation(false);
    }
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const res = await quizApi.submit(id, answers);
      setResults(res.data);
      setCurrent(0);
      setShowExplanation(true);
    } catch (err) {
      toast.error('Failed to submit quiz');
    } finally {
      setSubmitting(false);
    }
  };

  const restart = () => {
    setAnswers(new Array(total).fill(-1));
    setResults(null);
    setCurrent(0);
    setSelected(null);
    setShowExplanation(false);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 text-brand-400 animate-spin" />
      </div>
    );
  }

  if (!quiz) return null;

  const currentResult = results?.results?.[current];

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button onClick={() => navigate(-1)} className="p-2 rounded-xl glass text-slate-400 hover:text-white transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex-1 min-w-0">
          <h1 className="text-xl font-bold text-white truncate">{quiz.title}</h1>
          <p className="text-sm text-slate-500">
            {results ? `Score: ${results.score}/${results.total} (${results.percentage}%)` : `Question ${current + 1} of ${total}`}
          </p>
        </div>
        {results && (
          <button onClick={restart} className="btn-secondary !py-2 !px-4 text-sm">
            <RotateCcw className="w-4 h-4" />
            Retry
          </button>
        )}
      </div>

      {/* Score Banner */}
      <AnimatePresence>
        {results && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className={`card !p-6 text-center ${
              results.percentage >= 80 ? 'border-emerald-500/20' :
              results.percentage >= 50 ? 'border-amber-500/20' :
              'border-red-500/20'
            }`}
          >
            <div className={`w-16 h-16 rounded-2xl mx-auto mb-4 flex items-center justify-center ${
              results.percentage >= 80 ? 'bg-emerald-500/15' :
              results.percentage >= 50 ? 'bg-amber-500/15' :
              'bg-red-500/15'
            }`}>
              <Trophy className={`w-8 h-8 ${
                results.percentage >= 80 ? 'text-emerald-400' :
                results.percentage >= 50 ? 'text-amber-400' :
                'text-red-400'
              }`} />
            </div>
            <p className="text-4xl font-bold text-white mb-1">{results.percentage}%</p>
            <p className="text-slate-400">
              {results.score} out of {results.total} correct
              {results.percentage >= 80 ? ' — Excellent!' :
               results.percentage >= 50 ? ' — Keep studying!' :
               ' — Review the material and try again'}
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Progress Bar */}
      <div className="relative h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
        <motion.div
          className="absolute left-0 top-0 h-full rounded-full bg-gradient-to-r from-brand-500 to-purple-500"
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.3 }}
        />
      </div>

      {/* Question dots */}
      <div className="flex justify-center gap-1.5 flex-wrap">
        {quiz.questions.map((_, i) => {
          let dotColor = 'bg-white/[0.08]';
          if (results) {
            dotColor = results.results[i].correct ? 'bg-emerald-500' : 'bg-red-500';
          } else if (answers[i] >= 0) {
            dotColor = 'bg-brand-500';
          }
          if (i === current) dotColor += ' ring-2 ring-white/30';

          return (
            <button
              key={i}
              onClick={() => { setCurrent(i); setSelected(answers[i] >= 0 ? answers[i] : null); setShowExplanation(!!results); }}
              className={`w-3 h-3 rounded-full transition-all ${dotColor}`}
            />
          );
        })}
      </div>

      {/* Question Card */}
      <AnimatePresence mode="wait">
        <motion.div
          key={current}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.2 }}
          className="card"
        >
          <div className="flex items-start gap-3 mb-6">
            <div className="w-8 h-8 rounded-lg bg-brand-500/15 flex items-center justify-center shrink-0 mt-0.5">
              <span className="text-sm font-bold text-brand-400">{current + 1}</span>
            </div>
            <p className="text-lg text-white font-medium leading-relaxed">{question.question}</p>
          </div>

          <div className="space-y-3">
            {question.options.map((option, i) => {
              let optionStyle = 'border-white/[0.06] hover:border-brand-500/30 hover:bg-white/[0.03]';
              const isSelected = (results ? answers[current] : selected) === i;

              if (isSelected && !results) {
                optionStyle = 'border-brand-500/50 bg-brand-500/10';
              }
              if (results) {
                if (i === question.correctAnswer) {
                  optionStyle = 'border-emerald-500/50 bg-emerald-500/10';
                } else if (isSelected && i !== question.correctAnswer) {
                  optionStyle = 'border-red-500/50 bg-red-500/10';
                }
              }

              return (
                <button
                  key={i}
                  onClick={() => selectAnswer(i)}
                  disabled={!!results}
                  className={`w-full flex items-center gap-3 p-4 rounded-xl border text-left transition-all ${optionStyle}`}
                >
                  <span className={`w-7 h-7 rounded-full border flex items-center justify-center text-xs font-bold shrink-0 ${
                    isSelected ? 'border-brand-400 text-brand-400' : 'border-white/[0.15] text-slate-500'
                  }`}>
                    {String.fromCharCode(65 + i)}
                  </span>
                  <span className="text-sm text-slate-200 flex-1">{option}</span>
                  {results && i === question.correctAnswer && <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0" />}
                  {results && isSelected && i !== question.correctAnswer && <XCircle className="w-5 h-5 text-red-400 shrink-0" />}
                </button>
              );
            })}
          </div>

          {/* Explanation */}
          <AnimatePresence>
            {showExplanation && currentResult && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-4 p-4 rounded-xl bg-brand-500/5 border border-brand-500/10"
              >
                <p className="text-sm text-slate-300">
                  <span className="font-semibold text-brand-400">Explanation: </span>
                  {question.explanation}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </AnimatePresence>

      {/* Navigation */}
      <div className="flex items-center justify-between">
        <button
          onClick={prevQuestion}
          disabled={current === 0}
          className="btn-secondary !py-2.5 disabled:opacity-30"
        >
          <ArrowLeft className="w-4 h-4" />
          Previous
        </button>

        {current === total - 1 && !results ? (
          <button
            onClick={handleSubmit}
            disabled={!allAnswered || submitting}
            className="btn-primary"
          >
            {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Target className="w-4 h-4" />}
            Submit Quiz
          </button>
        ) : (
          <button
            onClick={nextQuestion}
            disabled={current === total - 1}
            className="btn-primary disabled:opacity-30"
          >
            Next
            <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}
