'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { Sidebar } from '@/components/layout/Sidebar';
import { apiRequest } from '@/lib/api';
import {
  Lock,
  CheckCircle2,
  Clock,
  ArrowRight,
  BookOpen,
  AlertCircle,
  HelpCircle,
  FileCheck,
  Search
} from 'lucide-react';

export default function ChaptersListPage() {
  const { user, loading: authLoading } = useAuth();
  const { t, language } = useLanguage();
  const router = useRouter();

  const [chapters, setChapters] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'unlocked' | 'completed'>('all');
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
      return;
    }

    if (user) {
      fetchChapters();
    }
  }, [user, authLoading]);

  const fetchChapters = async () => {
    try {
      setLoading(true);
      const data = await apiRequest('/api/chapters');
      setChapters(data);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch chapters');
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (ch: any) => {
    if (!ch.is_unlocked && user?.role !== 'admin') {
      return (
        <span className="badge-slate">
          <Lock className="w-3 h-3" />
          <span>{t('locked')}</span>
        </span>
      );
    }

    switch (ch.status) {
      case 'approved':
      case 'completed':
        return (
          <span className="badge-green">
            <CheckCircle2 className="w-3 h-3" />
            <span>{t('approved')}</span>
          </span>
        );
      case 'submitted':
        return (
          <span className="badge-cyan">
            <Clock className="w-3 h-3" />
            <span>{t('submitted')}</span>
          </span>
        );
      case 'assignment_pending':
        return (
          <span className="badge-purple">
            <FileCheck className="w-3 h-3" />
            <span>{t('assignmentPending')}</span>
          </span>
        );
      case 'quiz_failed':
        return (
          <span className="badge-red">
            <AlertCircle className="w-3 h-3" />
            <span>{t('quizFailed')}</span>
          </span>
        );
      case 'quiz_pending':
        return (
          <span className="badge-amber">
            <HelpCircle className="w-3 h-3" />
            <span>{t('quizPending')}</span>
          </span>
        );
      default:
        return (
          <span className="badge-indigo">
            <BookOpen className="w-3 h-3" />
            <span>{t('inProgress')}</span>
          </span>
        );
    }
  };

  const filteredChapters = chapters.filter((ch) => {
    const title = (language === 'hi' && ch.title_hi ? ch.title_hi : ch.title) || '';
    const desc = (language === 'hi' && ch.description_hi ? ch.description_hi : ch.description) || '';
    const matchesSearch =
      title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      desc.toLowerCase().includes(searchQuery.toLowerCase()) ||
      `chapter ${ch.chapter_number}`.includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;
    if (filterStatus === 'unlocked') return ch.is_unlocked || user?.role === 'admin';
    if (filterStatus === 'completed') return ch.status === 'approved' || ch.status === 'completed';
    return true;
  });

  return (
    <div className="flex-1 flex w-full">
      <Sidebar />

      <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 mb-6 border-b border-indigo-100 dark:border-slate-800 gap-4">
          <div>
            <div className="section-label">Structured Quantum Curriculum</div>
            <h1 className="section-title">
              {t('allChapters')} ({chapters.length || 20} Chapters)
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Pass each chapter&apos;s quiz (≥70%) and instructor-reviewed assignment to unlock the next chapter.
            </p>
          </div>

          <div className="flex items-center space-x-2 text-xs font-semibold text-indigo-700 dark:text-indigo-300 bg-white dark:bg-slate-800 px-4 py-2.5 rounded-xl border border-indigo-100 dark:border-slate-700 shadow-sm shrink-0">
            <span>Pass Threshold:</span>
            <span className="text-emerald-600 dark:text-emerald-400 font-bold">70% Score</span>
          </div>
        </div>

        {/* Search & Filter Bar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-6">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-indigo-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search chapters (e.g. Qubit, Bloch Sphere, Grover)..."
              className="input pl-10"
            />
          </div>

          <div className="flex items-center gap-1.5 bg-white dark:bg-slate-900 p-1 rounded-xl border border-indigo-100 dark:border-slate-800 shadow-sm">
            {(['all', 'unlocked', 'completed'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilterStatus(tab)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-all ${
                  filterStatus === tab
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-indigo-50 dark:hover:bg-slate-800'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-9 h-9 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : error ? (
          <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950 text-red-600 text-sm border border-red-200">{error}</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredChapters.map((ch) => {
              const isLocked = !ch.is_unlocked && user?.role !== 'admin';
              const title = language === 'hi' && ch.title_hi ? ch.title_hi : ch.title;
              const desc = language === 'hi' && ch.description_hi ? ch.description_hi : ch.description;
              const pct = Math.round(((ch.completed_subchapters || 0) / Math.max(1, ch.total_subchapters || 1)) * 100);

              return (
                <div
                  key={ch.id}
                  className={`p-6 rounded-2xl border transition-all flex flex-col justify-between ${
                    isLocked
                      ? 'bg-slate-50/80 dark:bg-slate-900/40 border-slate-200/70 dark:border-slate-800/60 opacity-80'
                      : 'card-hover'
                  }`}
                >
                  <div>
                    {/* Top row */}
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900">
                        Chapter {ch.chapter_number}
                      </span>
                      {getStatusBadge(ch)}
                    </div>

                    <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2 line-clamp-1">
                      {title}
                    </h3>

                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed mb-4 line-clamp-2">
                      {desc}
                    </p>

                    {/* Subchapters progress */}
                    <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-2">
                      <span>Subchapters completed:</span>
                      <span className="font-bold text-indigo-600 dark:text-indigo-400">
                        {ch.completed_subchapters || 0} / {ch.total_subchapters || 2} ({pct}%)
                      </span>
                    </div>
                    <div className="w-full bg-indigo-100/70 dark:bg-slate-800 h-2 rounded-full overflow-hidden mb-5">
                      <div
                        className="bg-gradient-to-r from-indigo-600 to-cyan-500 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  {/* Action Link */}
                  {isLocked ? (
                    <div className="w-full py-2.5 px-4 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-400 text-xs font-semibold flex items-center justify-center space-x-2 cursor-not-allowed">
                      <Lock className="w-3.5 h-3.5" />
                      <span>Complete Chapter {ch.chapter_number - 1} to unlock</span>
                    </div>
                  ) : (
                    <Link
                      href={`/chapters/${ch.id}`}
                      className="btn-primary w-full py-2.5 text-xs"
                    >
                      <span>Study Chapter</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  )}
                </div>
              );
            })}
          </div>
        )}

      </main>
    </div>
  );
}
