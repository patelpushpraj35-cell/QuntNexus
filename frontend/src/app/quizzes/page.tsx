'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { Sidebar } from '@/components/layout/Sidebar';
import { apiRequest } from '@/lib/api';
import { CheckCircle2, XCircle, ArrowRight, RotateCcw } from 'lucide-react';

export default function QuizHistoryPage() {
  const { user, loading: authLoading } = useAuth();
  const { t } = useLanguage();
  const router = useRouter();

  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
      return;
    }
    if (user) {
      fetchHistory();
    }
  }, [user, authLoading]);

  const fetchHistory = async () => {
    try {
      setLoading(true);
      const data = await apiRequest('/api/quizzes/history');
      setHistory(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 flex w-full">
      <Sidebar />

      <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
        <div className="pb-6 mb-6 border-b border-indigo-100 dark:border-slate-800">
          <div className="section-label">Assessments</div>
          <h1 className="section-title">
            {t('quizHistory')}
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
            Review past scores, completion status, and time spent across chapter assessments.
          </p>
        </div>

        {loading ? (
          <div className="py-20 flex justify-center">
            <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : history.length === 0 ? (
          <div className="card p-12 text-center">
            <CheckCircle2 className="w-12 h-12 text-indigo-300 dark:text-slate-700 mx-auto mb-3" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1">No Quiz Attempts Recorded</h3>
            <p className="text-xs text-slate-500 mb-6 max-w-sm mx-auto">
              Complete your first chapter reading and test your quantum mechanics knowledge.
            </p>
            <Link href="/chapters" className="btn-primary">
              <span>Go to Chapters</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="q-table">
                <thead>
                  <tr>
                    <th>Chapter Quiz</th>
                    <th>Score</th>
                    <th>Correct Answers</th>
                    <th>Time Spent</th>
                    <th>Outcome</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {history.map((att) => (
                    <tr key={att.attempt_id}>
                      <td className="font-semibold text-slate-900 dark:text-white">
                        Chapter {att.chapter_number}: {att.chapter_title}
                      </td>
                      <td className="font-extrabold text-sm text-indigo-600 dark:text-indigo-400">
                        {att.score_percentage}%
                      </td>
                      <td className="text-slate-600 dark:text-slate-400">
                        {att.correct_answers} / {att.total_questions} questions
                      </td>
                      <td className="text-slate-500 font-mono text-xs">
                        {Math.floor(att.time_spent_seconds / 60)}m {att.time_spent_seconds % 60}s
                      </td>
                      <td>
                        <span className={att.passed ? 'badge-green' : 'badge-red'}>
                          {att.passed ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                          <span>{att.passed ? 'Passed (≥70%)' : 'Retake Needed'}</span>
                        </span>
                      </td>
                      <td>
                        <Link
                          href={`/chapters/${att.chapter_id}/quiz`}
                          className="inline-flex items-center space-x-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Retake</span>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
