'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { apiRequest } from '@/lib/api';
import {
  HelpCircle,
  Clock,
  CheckCircle2,
  XCircle,
  RotateCcw,
  ArrowRight,
  ArrowLeft,
  Award,
  AlertTriangle,
  FileCheck
} from 'lucide-react';

export default function ChapterQuizPage() {
  const params = useParams();
  const chapterId = params.id as string;
  const router = useRouter();
  const { user, loading: authLoading, refreshUser } = useAuth();
  const { t, language } = useLanguage();

  const [quizData, setQuizData] = useState<any>(null);
  const [currentQIndex, setCurrentQIndex] = useState<number>(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, string>>({});
  const [secondsRemaining, setSecondsRemaining] = useState<number>(600);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [quizResult, setQuizResult] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
      return;
    }
    if (chapterId) {
      fetchQuiz();
    }
  }, [chapterId, user, authLoading]);

  // Timer countdown
  useEffect(() => {
    if (!quizData || quizResult) return;
    const interval = setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          handleSubmitQuiz(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [quizData, quizResult]);

  const fetchQuiz = async (includeLatest = true) => {
    try {
      setLoading(true);
      setError(null);
      if (!includeLatest) {
        setQuizResult(null);
        setSelectedAnswers({});
        setCurrentQIndex(0);
      }
      const data = await apiRequest(
        `/api/quizzes/chapter/${chapterId}?include_latest=${includeLatest}`
      );
      setQuizData(data);
      setSecondsRemaining((data.time_limit_minutes || 10) * 60);
      if (includeLatest && data.latest_attempt) {
        setQuizResult(data.latest_attempt);
        const restoredAnswers: Record<number, string> = {};
        data.latest_attempt.answers_review?.forEach((review: any) => {
          if (review.selected_option) {
            restoredAnswers[review.question_id] = review.selected_option;
          }
        });
        setSelectedAnswers(restoredAnswers);
        setCurrentQIndex(0);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load chapter quiz');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectOption = (questionId: number, option: string) => {
    if (quizResult) return; // Locked once evaluated
    setSelectedAnswers((prev) => ({
      ...prev,
      [questionId]: option
    }));
  };

  const handleSubmitQuiz = async (allowIncomplete = false) => {
    if (!quizData || submitting) return;
    if (!allowIncomplete && answeredCount < quizData.questions.length) {
      alert(`Please answer all ${quizData.questions.length} questions before submitting.`);
      return;
    }
    try {
      setSubmitting(true);
      const totalTimeSpent = (quizData.time_limit_minutes * 60) - secondsRemaining;
      
      const payload = {
        quiz_id: quizData.quiz_id,
        time_spent_seconds: Math.max(1, totalTimeSpent),
        answers: quizData.questions.map((q: any) => ({
          question_id: q.id,
          selected_option: selectedAnswers[q.id] || ""
        }))
      };

      const result = await apiRequest('/api/quizzes/submit', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
      setQuizResult(result);
      await refreshUser();
    } catch (err: any) {
      alert(err.message || 'Error submitting quiz');
    } finally {
      setSubmitting(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-[70vh]">
        <div className="flex flex-col items-center space-y-3">
          <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-slate-500 font-medium">Preparing quiz assessment...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="max-w-md w-full p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center shadow-lg">
          <div className="w-12 h-12 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-600 mx-auto flex items-center justify-center mb-4">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Quiz Locked</h2>
          <p className="text-xs text-slate-500 mb-6">{error}</p>
          <Link
            href={`/chapters/${chapterId}`}
            className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Review Chapter Content</span>
          </Link>
        </div>
      </div>
    );
  }

  const questions = quizData.questions || [];
  const currentQ = questions[currentQIndex] || questions[0];

  const formatTimer = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const answeredCount = Object.keys(selectedAnswers).filter(k => selectedAnswers[Number(k)]).length;

  return (
    <div className="flex-1 w-full p-4 sm:p-6 lg:p-8">
      
      {/* Top Header */}
      <div className="flex items-center justify-between pb-4 mb-6 border-b border-slate-200 dark:border-slate-800">
        <div>
          <Link
            href={`/chapters/${chapterId}`}
            className="inline-flex items-center space-x-1.5 text-xs text-slate-500 hover:text-blue-600 transition-colors mb-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Chapter Learning</span>
          </Link>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
            {language === 'hi' && quizData.title_hi ? quizData.title_hi : quizData.title}
          </h1>
        </div>

        {/* Timer */}
        {!quizResult && (
          <div className="flex items-center space-x-2 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-mono text-sm font-bold">
            <Clock className="w-4 h-4 text-amber-500" />
            <span>{formatTimer(secondsRemaining)}</span>
          </div>
        )}
      </div>

      {/* RESULT MODAL / BANNER IF COMPLETED */}
      {quizResult && (
        <div className={`p-6 rounded-2xl mb-8 border shadow-lg ${
          quizResult.passed
            ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800 text-emerald-950 dark:text-emerald-100'
            : 'bg-rose-50 dark:bg-rose-950/40 border-rose-300 dark:border-rose-800 text-rose-950 dark:text-rose-100'
        }`}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start space-x-4">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold text-white shadow-md ${
                quizResult.passed ? 'bg-emerald-600' : 'bg-rose-600'
              }`}>
                {quizResult.passed ? <CheckCircle2 className="w-7 h-7" /> : <XCircle className="w-7 h-7" />}
              </div>
              <div>
                <h2 className="text-lg font-bold">
                  {quizResult.passed ? t('congratulationsPassed') : t('failedRetakePrompt')}
                </h2>
                <p className="text-xs opacity-80 mt-1">
                  Your Score: <span className="font-extrabold text-sm">{quizResult.score_percentage}%</span> ({quizResult.correct_answers} of {quizResult.total_questions} correct) • Required: ≥{quizResult.passing_score_percentage}%
                </p>
                {quizResult.passed && (
                  <div className="mt-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                    + {quizResult.xp_earned} XP Awarded! Assignment section is now officially unlocked.
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center space-x-3">
              {!quizResult.passed ? (
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href={`/chapters/${chapterId}`}
                    className="px-4 py-2.5 rounded-xl border border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-bold flex items-center space-x-2"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Return to Chapter</span>
                  </Link>
                  <button
                    onClick={() => fetchQuiz(false)}
                    className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold flex items-center space-x-2 shadow-sm"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>{t('retakeQuiz')}</span>
                  </button>
                </div>
              ) : (
                quizResult.next_chapter_id ? (
                  <Link
                    href={`/chapters/${quizResult.next_chapter_id}`}
                    className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center space-x-2 shadow-md"
                  >
                    <span>Move to Next Chapter</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                ) : (
                  <Link
                    href={`/chapters/${chapterId}/assignment`}
                    className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center space-x-2 shadow-md"
                  >
                    <FileCheck className="w-4 h-4" />
                    <span>{t('proceedToAssignment')}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                )
              )}
            </div>
          </div>
        </div>
      )}

      {/* Question Selector Tabs */}
      <div className="flex items-center space-x-2 mb-6 overflow-x-auto pb-2">
        {questions.map((q: any, idx: number) => {
          const isAnswered = !!selectedAnswers[q.id];
          const isCurrent = idx === currentQIndex;

          return (
            <button
              key={q.id}
              onClick={() => setCurrentQIndex(idx)}
              className={`w-10 h-10 rounded-xl font-bold text-xs transition-all flex items-center justify-center ${
                isCurrent
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20 ring-2 ring-blue-400'
                  : isAnswered
                  ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
              }`}
            >
              {idx + 1}
            </button>
          );
        })}
      </div>

      {/* Active Question Box */}
      {currentQ && (
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm mb-6">
          <div className="text-xs font-bold text-blue-600 dark:text-blue-400 mb-2">
            {t('question')} {currentQIndex + 1} {t('of')} {questions.length}
          </div>

          <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-relaxed mb-6">
            {language === 'hi' && currentQ.question_text_hi ? currentQ.question_text_hi : currentQ.question_text}
          </h3>

          {/* Options A, B, C, D */}
          <div className="space-y-3">
            {[
              { key: 'A', text: currentQ.option_a, text_hi: currentQ.option_a_hi },
              { key: 'B', text: currentQ.option_b, text_hi: currentQ.option_b_hi },
              { key: 'C', text: currentQ.option_c, text_hi: currentQ.option_c_hi },
              { key: 'D', text: currentQ.option_d, text_hi: currentQ.option_d_hi },
            ].map((opt) => {
              const isSelected = selectedAnswers[currentQ.id] === opt.key;
              const optText = language === 'hi' && opt.text_hi ? opt.text_hi : opt.text;

              // If results evaluated, show correct/incorrect color styling
              let reviewStyle = '';
              if (quizResult) {
                const reviewItem = quizResult.answers_review?.find((r: any) => r.question_id === currentQ.id);
                if (reviewItem) {
                  if (opt.key === reviewItem.correct_option) {
                    reviewStyle = 'bg-emerald-100 dark:bg-emerald-950/80 border-emerald-500 text-emerald-900 dark:text-emerald-200';
                  } else if (isSelected && !reviewItem.is_correct) {
                    reviewStyle = 'bg-rose-100 dark:bg-rose-950/80 border-rose-500 text-rose-900 dark:text-rose-200';
                  }
                }
              }

              return (
                <button
                  key={opt.key}
                  disabled={!!quizResult}
                  onClick={() => handleSelectOption(currentQ.id, opt.key)}
                  className={`w-full text-left p-4 rounded-xl text-xs sm:text-sm font-medium border transition-all flex items-start space-x-3 ${
                    reviewStyle || (
                      isSelected
                        ? 'bg-blue-50 dark:bg-blue-950/70 border-blue-500 text-blue-900 dark:text-blue-100 font-semibold ring-1 ring-blue-500'
                        : 'bg-white dark:bg-slate-800/60 border-slate-200 dark:border-slate-700/80 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                    )
                  }`}
                >
                  <span className={`w-6 h-6 rounded-lg flex items-center justify-center font-bold text-xs flex-shrink-0 ${
                    isSelected
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                  }`}>
                    {opt.key}
                  </span>
                  <span className="flex-1 mt-0.5">{optText}</span>
                </button>
              );
            })}
          </div>

          {/* Explanation Callout if evaluated */}
          {quizResult && (
            (() => {
              const rev = quizResult.answers_review?.find((r: any) => r.question_id === currentQ.id);
              if (!rev) return null;
              const expl = language === 'hi' && rev.explanation_hi ? rev.explanation_hi : rev.explanation;

              return (
                <div className={`mt-6 p-4 rounded-xl text-xs leading-relaxed border ${
                  rev.is_correct
                    ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
                    : 'bg-amber-50 dark:bg-amber-950/30 border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-200'
                }`}>
                  <div className="font-bold mb-1">
                    {rev.is_correct ? '✓ Correct Answer' : `✕ Incorrect (Correct: Option ${rev.correct_option})`}
                  </div>
                  <p>{expl}</p>
                </div>
              );
            })()
          )}

          {/* Question Navigation Prev / Next */}
          <div className="flex items-center justify-between mt-8 pt-4 border-t border-slate-100 dark:border-slate-800">
            <button
              onClick={() => setCurrentQIndex(Math.max(0, currentQIndex - 1))}
              disabled={currentQIndex === 0}
              className="px-4 py-2 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40"
            >
              Previous Question
            </button>

            {currentQIndex < questions.length - 1 ? (
              <button
                onClick={() => setCurrentQIndex(currentQIndex + 1)}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white"
              >
                Next Question
              </button>
            ) : !quizResult ? (
              <button
                onClick={() => handleSubmitQuiz(false)}
                disabled={submitting}
                className="px-6 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-md shadow-emerald-600/20"
              >
                {submitting ? 'Evaluating...' : t('submitQuiz')}
              </button>
            ) : null}
          </div>

        </div>
      )}

      {/* Bottom Submit Action Bar if not yet submitted */}
      {!quizResult && (
        <div className="p-4 rounded-2xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
          <div className="text-slate-500">
            Answered <span className="font-bold text-slate-900 dark:text-white">{answeredCount}</span> of {questions.length} questions
          </div>

          <button
            onClick={() => handleSubmitQuiz(false)}
            disabled={submitting || answeredCount === 0}
            className="px-6 py-2.5 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-50 shadow-md shadow-blue-500/20"
          >
            {submitting ? 'Grading Responses...' : t('submitQuiz')}
          </button>
        </div>
      )}

    </div>
  );
}
