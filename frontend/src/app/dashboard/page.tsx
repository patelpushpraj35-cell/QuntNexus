'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { Sidebar } from '@/components/layout/Sidebar';
import { apiRequest } from '@/lib/api';
import {
  GraduationCap,
  Flame,
  Clock,
  Award,
  ArrowRight,
  CheckCircle,
  TrendingUp,
  BrainCircuit,
  FlaskConical,
  Bot
} from 'lucide-react';

export default function DashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const { t, language } = useLanguage();
  const router = useRouter();

  const [dashboardData, setDashboardData] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
      return;
    }

    if (user) {
      fetchDashboard();
    }
  }, [user, authLoading]);

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      const data = await apiRequest('/api/student/dashboard');
      setDashboardData(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center space-y-3">
          <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-slate-600 font-medium">Loading your quantum dashboard...</p>
        </div>
      </div>
    );
  }

  const d = dashboardData || {};

  return (
    <div className="flex-1 flex w-full">
      <Sidebar />
      
      <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
            {error}
          </div>
        )}

        {/* Top Welcome Banner */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-600 p-6 sm:p-8 text-white shadow-xl shadow-indigo-500/20 mb-8 animate-fade-in-up">
          <div className="relative z-10 max-w-2xl">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-xs font-semibold uppercase tracking-wider mb-3">
              <BrainCircuit className="w-3.5 h-3.5 text-cyan-200" />
              <span>Personalized Quantum Track</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              {t('welcomeBack')}, {user?.full_name || 'Student'}!
            </h1>
            <p className="mt-2 text-sm sm:text-base text-indigo-100 font-normal leading-relaxed">
              Continue your journey into quantum mechanics, superposition, algorithms, and practical circuit programming.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                href={`/chapters/${d.recommended_chapter?.chapter_id || 1}`}
                className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-white text-indigo-700 hover:bg-indigo-50 font-bold text-sm shadow-md transition-all hover:scale-[1.02]"
              >
                <span>{t('continueLearning')}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              
              <Link
                href="/quantum-lab"
                className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white font-semibold text-sm backdrop-blur-md border border-white/25 transition-colors"
              >
                <FlaskConical className="w-4 h-4" />
                <span>Open Quantum Lab</span>
              </Link>

              <Link
                href="/quantum-expert"
                className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-sm backdrop-blur-md border border-white/20 transition-colors"
              >
                <Bot className="w-4 h-4" />
                <span>Ask Quantum Expert</span>
              </Link>
            </div>
          </div>

          {/* Decorative background glow circles */}
          <div className="absolute right-0 top-0 -mt-10 -mr-10 w-80 h-80 bg-cyan-400/25 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute right-40 bottom-0 -mb-10 w-60 h-60 bg-violet-400/25 rounded-full blur-2xl pointer-events-none" />
        </div>

        {/* 4 Stat Overview Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8 stagger">
          
          {/* Card 1: Overall Progress */}
          <div className="card-hover p-5 animate-fade-in-up">
            <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-3">
              <span className="text-xs font-bold uppercase tracking-wider">{t('overallProgress')}</span>
              <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-950 flex items-center justify-center text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-800">
                <GraduationCap className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-extrabold text-slate-900 dark:text-white">
              {d.overall_progress_percentage || 0}%
            </div>
            <div className="mt-2.5 w-full bg-indigo-100/70 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
              <div
                className="bg-gradient-to-r from-indigo-600 to-cyan-500 h-2 rounded-full transition-all duration-500"
                style={{ width: `${Math.min(100, Math.max(4, d.overall_progress_percentage || 0))}%` }}
              />
            </div>
            <p className="mt-2.5 text-xs text-slate-500 dark:text-slate-400">
              {d.completed_chapters_count || 0} of {d.total_chapters_count || 20} {t('completedChapters')}
            </p>
          </div>

          {/* Card 2: Day Streak */}
          <div className="card-hover p-5 animate-fade-in-up">
            <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-3">
              <span className="text-xs font-bold uppercase tracking-wider">{t('learningStreak')}</span>
              <div className="w-9 h-9 rounded-xl bg-amber-50 dark:bg-amber-950 flex items-center justify-center text-amber-500 border border-amber-100 dark:border-amber-800">
                <Flame className="w-4 h-4 fill-amber-500" />
              </div>
            </div>
            <div className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-baseline space-x-1.5">
              <span>{d.streak_count || 1}</span>
              <span className="text-sm font-medium text-slate-500">days</span>
            </div>
            <p className="mt-4 text-xs text-emerald-600 dark:text-emerald-400 font-semibold">
              Active learning streak maintained!
            </p>
          </div>

          {/* Card 3: Quiz Score Average */}
          <div className="card-hover p-5 animate-fade-in-up">
            <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-3">
              <span className="text-xs font-bold uppercase tracking-wider">{t('avgQuizScore')}</span>
              <div className="w-9 h-9 rounded-xl bg-violet-50 dark:bg-violet-950 flex items-center justify-center text-violet-600 dark:text-violet-400 border border-violet-100 dark:border-violet-800">
                <CheckCircle className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-extrabold text-slate-900 dark:text-white">
              {d.average_quiz_score || 0}%
            </div>
            <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
              {d.total_quizzes_taken || 0} quizzes attempted (≥70% pass criteria)
            </p>
          </div>

          {/* Card 4: Learning Time */}
          <div className="card-hover p-5 animate-fade-in-up">
            <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-3">
              <span className="text-xs font-bold uppercase tracking-wider">{t('totalLearningTime')}</span>
              <div className="w-9 h-9 rounded-xl bg-cyan-50 dark:bg-cyan-950 flex items-center justify-center text-cyan-600 dark:text-cyan-400 border border-cyan-100 dark:border-cyan-800">
                <Clock className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-extrabold text-slate-900 dark:text-white">
              {Math.floor((d.total_learning_time_minutes || 0) / 60)}h {(d.total_learning_time_minutes || 0) % 60}m
            </div>
            <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
              {d.assignments_approved_count || 0} assignments approved
            </p>
          </div>

        </div>

        {/* 2-Column Section: Recommended Next Lesson + Learning Overview */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          
          {/* Recommended Next Lesson Card (1 Col) */}
          <div className="card p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
                  {t('recommendedLesson')}
                </span>
                <span className="badge-indigo">
                  Chapter {d.recommended_chapter?.chapter_number || 1}
                </span>
              </div>

              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
                {d.recommended_chapter?.title || 'Introduction to Quantum Computing'}
              </h3>
              
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed mb-4">
                {d.recommended_chapter?.description || 'Learn core principles, statevector representations, and run quantum circuits.'}
              </p>

              <div className="p-3.5 rounded-xl bg-indigo-50/60 dark:bg-slate-800/60 border border-indigo-100 dark:border-slate-800 text-xs space-y-1 mb-5">
                <div className="flex justify-between text-slate-600 dark:text-slate-300">
                  <span>Current Status:</span>
                  <span className="font-bold capitalize text-indigo-600 dark:text-indigo-400">
                    {d.recommended_chapter?.status?.replace('_', ' ') || 'In Progress'}
                  </span>
                </div>
              </div>
            </div>

            <Link
              href={`/chapters/${d.recommended_chapter?.chapter_id || 1}`}
              className="btn-primary w-full py-3"
            >
              <span>{t('continueLearning')}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Learning overview based on saved account data */}
          <div className="lg:col-span-2 card p-6 flex flex-col justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1">
                Learning Overview
              </h3>
              <p className="text-xs text-slate-500 mb-6">
                Real-time summary of your quantum mastery metrics recorded in your account.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-2xl bg-indigo-50/60 dark:bg-slate-800/60 border border-indigo-100 dark:border-slate-700/60">
                  <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">Quizzes Attempted</p>
                  <p className="mt-1.5 text-3xl font-extrabold text-slate-900 dark:text-white">{d.total_quizzes_taken || 0}</p>
                </div>
                <div className="p-4 rounded-2xl bg-violet-50/60 dark:bg-slate-800/60 border border-violet-100 dark:border-slate-700/60">
                  <p className="text-xs font-semibold text-violet-600 dark:text-violet-400">Chapters Completed</p>
                  <p className="mt-1.5 text-3xl font-extrabold text-slate-900 dark:text-white">
                    {d.completed_chapters_count || 0} <span className="text-base font-semibold text-slate-400">/ {d.total_chapters_count || 20}</span>
                  </p>
                </div>
                <div className="p-4 rounded-2xl bg-cyan-50/60 dark:bg-slate-800/60 border border-cyan-100 dark:border-slate-700/60">
                  <p className="text-xs font-semibold text-cyan-600 dark:text-cyan-400">XP Earned</p>
                  <p className="mt-1.5 text-3xl font-extrabold text-slate-900 dark:text-white">{d.xp || 0}</p>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-indigo-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-slate-500">Ready to explore all 20 chapters or test a circuit?</span>
              <div className="flex items-center gap-2">
                <Link href="/chapters" className="btn-secondary btn-sm">All Chapters</Link>
                <Link href="/progress" className="btn-ghost btn-sm">View Badges</Link>
              </div>
            </div>
          </div>

        </div>

        {/* Bottom Section: Badges & Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Achievement Badges (1 Col) */}
          <div className="card p-6">
            <h3 className="text-base font-bold text-slate-900 dark:text-white mb-4 flex items-center space-x-2">
              <Award className="w-5 h-5 text-amber-500" />
              <span>Earned Achievements</span>
            </h3>

            <div className="space-y-3">
              {(d.badges && d.badges.length > 0) ? (
                d.badges.map((b: any, idx: number) => (
                  <div
                    key={idx}
                    className="flex items-center space-x-3 p-3 rounded-xl bg-amber-50/60 dark:bg-slate-800/50 border border-amber-200/60 dark:border-slate-800"
                  >
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-400 to-orange-500 flex items-center justify-center text-white font-bold shadow-sm shrink-0">
                      <Award className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
                        {language === 'hi' && b.name_hi ? b.name_hi : b.name}
                      </h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {language === 'hi' && b.description_hi ? b.description_hi : b.description}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-6 text-xs text-slate-500 bg-indigo-50/40 dark:bg-slate-800/40 rounded-xl border border-indigo-100/60 dark:border-slate-800 px-4">
                  Complete Chapter 1 to unlock your first Quantum Beginner badge!
                </div>
              )}
            </div>
          </div>

          {/* Recent Activity Log (2 Cols) */}
          <div className="lg:col-span-2 card p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center space-x-2">
                <TrendingUp className="w-5 h-5 text-indigo-600" />
                <span>Recent Learning Activity</span>
              </h3>
              <Link href="/quizzes" className="text-xs text-indigo-600 dark:text-indigo-400 font-semibold hover:underline">
                View All History
              </Link>
            </div>

            <div className="divide-y divide-indigo-100/70 dark:divide-slate-800">
              {(d.recent_activity && d.recent_activity.length > 0) ? (
                d.recent_activity.map((act: any, idx: number) => (
                  <div key={idx} className="py-3 flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold ${
                        act.status === 'Passed' || act.status === 'Approved'
                          ? 'bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400'
                          : 'bg-amber-50 dark:bg-amber-950 text-amber-600 dark:text-amber-400'
                      }`}>
                        {act.type === 'quiz' ? 'Q' : 'A'}
                      </div>
                      <div>
                        <div className="text-sm font-medium text-slate-900 dark:text-white">{act.title}</div>
                        <div className="text-xs text-slate-400">{new Date(act.timestamp).toLocaleDateString()}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className={act.status === 'Passed' || act.status === 'Approved' ? 'badge-green' : 'badge-amber'}>
                        {act.score ? `${act.status} (${act.score})` : act.status}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-xs text-slate-500">
                  No previous activity recorded yet. Start Chapter 1 above!
                </div>
              )}
            </div>
          </div>

        </div>

      </main>
    </div>
  );
}
