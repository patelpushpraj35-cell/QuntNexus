'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { Sidebar } from '@/components/layout/Sidebar';
import { apiRequest } from '@/lib/api';
import { Award, Flame, Zap, Compass, Cpu, Sliders, CheckCircle2, Trophy } from 'lucide-react';

export default function MyProgressPage() {
  const { user, loading: authLoading } = useAuth();
  const { t, language } = useLanguage();
  const router = useRouter();

  const [dashboard, setDashboard] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
      return;
    }
    if (user) {
      loadData();
    }
  }, [user, authLoading]);

  const loadData = async () => {
    try {
      setLoading(true);
      const data = await apiRequest('/api/student/dashboard');
      setDashboard(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const ALL_BADGES = [
    {
      key: 'quantum_beginner',
      title: 'Quantum Beginner',
      title_hi: 'क्वांटम शुरुआत',
      desc: 'Completed your first chapter in the quantum learning path.',
      desc_hi: 'क्वांटम लर्निंग पाथ में अपना पहला अध्याय पूरा किया।',
      icon: Award,
      xp: 100,
    },
    {
      key: 'qubit_explorer',
      title: 'Qubit Explorer',
      title_hi: 'क्यूबिट खोजकर्ता',
      desc: 'Mastered the physics of single-qubit states and the Bloch sphere.',
      desc_hi: 'एकल-क्यूबिट अवस्थाओं और ब्लॉक स्फीयर के भौतिकी में महारत हासिल की।',
      icon: Compass,
      xp: 250,
    },
    {
      key: 'gate_master',
      title: 'Gate Master',
      title_hi: 'गेट मास्टर',
      desc: 'Constructed and simulated circuits with all elementary quantum gates.',
      desc_hi: 'सभी बुनियादी क्वांटम गेट्स के साथ परिपथ बनाए और सिमुलेट किए।',
      icon: Cpu,
      xp: 350,
    },
    {
      key: 'circuit_builder',
      title: 'Circuit Builder',
      title_hi: 'परिपथ निर्माता',
      desc: 'Built, tested, and ran your first multi-qubit entangled circuit in the Quantum Lab.',
      desc_hi: 'क्वांटम लैब में अपना पहला बहु-क्यूबिट उलझा हुआ परिपथ बनाया।',
      icon: Sliders,
      xp: 500,
    },
    {
      key: 'quantum_algorithm_explorer',
      title: 'Algorithm Explorer',
      title_hi: 'एल्गोरिदम अन्वेषक',
      desc: 'Successfully executed Deutsch-Jozsa, Grover, and Teleportation algorithms.',
      desc_hi: 'डॉयच-जोज़ा, ग्रोवर और टेलीपोर्टेशन एल्गोरिदम सफलतापूर्वक निष्पादित किए।',
      icon: Zap,
      xp: 1000,
    },
  ];

  const earnedKeys = new Set((dashboard?.badges || []).map((b: any) => b.badge_key));

  return (
    <div className="flex-1 flex w-full">
      <Sidebar />

      <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
        <div className="pb-6 mb-6 border-b border-indigo-100 dark:border-slate-800">
          <div className="section-label">Achievements &amp; Gamification</div>
          <h1 className="section-title">
            {t('myProgress')} &amp; Gamification
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
            Track your quantum experience points (XP), mastery levels, day streaks, and achievement badges.
          </p>
        </div>

        {/* Level & XP Banner */}
        <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-600 text-white shadow-xl shadow-indigo-500/20 mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-amber-400 to-orange-500 flex items-center justify-center text-white shadow-lg shrink-0">
              <Trophy className="w-8 h-8" />
            </div>
            <div>
              <div className="text-xs font-bold text-amber-200 uppercase tracking-wider">Current Standing</div>
              <h2 className="text-2xl font-black">Level {dashboard?.current_level || 1} Quantum Scholar</h2>
              <div className="flex items-center space-x-3 text-xs text-indigo-100 mt-1">
                <span className="flex items-center space-x-1 text-amber-300 font-semibold">
                  <Flame className="w-3.5 h-3.5 fill-amber-300" />
                  <span>{dashboard?.streak_count || 1} Day Streak</span>
                </span>
                <span>•</span>
                <span className="flex items-center space-x-1 text-cyan-200 font-semibold">
                  <Zap className="w-3.5 h-3.5 fill-cyan-200" />
                  <span>{dashboard?.xp || 0} Total XP Earned</span>
                </span>
              </div>
            </div>
          </div>

          <div className="sm:text-right bg-white/10 backdrop-blur-md px-5 py-3 rounded-2xl border border-white/20">
            <div className="text-xs text-indigo-100">Chapters Completed</div>
            <div className="text-xl font-extrabold text-white">
              {dashboard?.completed_chapters_count || 0} / {dashboard?.total_chapters_count || 20}
            </div>
            <div className="text-xs text-emerald-300 font-bold mt-0.5">
              {dashboard?.overall_progress_percentage || 0}% Complete
            </div>
          </div>
        </div>

        {/* Badges Grid */}
        <h3 className="text-base font-bold text-slate-900 dark:text-white mb-4">
          Achievement Badges Catalog
        </h3>

        {loading ? (
          <div className="py-12 flex justify-center">
            <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {ALL_BADGES.map((b) => {
              const isEarned = earnedKeys.has(b.key);
              const Icon = b.icon;
              const title = language === 'hi' ? b.title_hi : b.title;
              const desc = language === 'hi' ? b.desc_hi : b.desc;

              return (
                <div
                  key={b.key}
                  className={`p-5 rounded-2xl border transition-all flex flex-col justify-between ${
                    isEarned
                      ? 'card ring-2 ring-amber-400/40 border-amber-300/80 dark:border-amber-700/60'
                      : 'bg-white/60 dark:bg-slate-900/40 border-indigo-100/70 dark:border-slate-800 opacity-75'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                        isEarned
                          ? 'bg-gradient-to-tr from-amber-400 to-orange-500 text-white shadow-md'
                          : 'bg-indigo-50 dark:bg-slate-800 text-indigo-400 dark:text-slate-500'
                      }`}>
                        <Icon className="w-6 h-6" />
                      </div>

                      <span className={isEarned ? 'badge-amber' : 'badge-slate'}>
                        +{b.xp} XP
                      </span>
                    </div>

                    <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-1">
                      {title}
                    </h4>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed mb-4">
                      {desc}
                    </p>
                  </div>

                  <div className="text-[11px] font-semibold flex items-center space-x-1.5 pt-3 border-t border-indigo-100/60 dark:border-slate-800">
                    {isEarned ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                        <span className="text-emerald-600 dark:text-emerald-400">Unlocked &amp; Claimed</span>
                      </>
                    ) : (
                      <span className="text-slate-400">Complete milestones to unlock</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
