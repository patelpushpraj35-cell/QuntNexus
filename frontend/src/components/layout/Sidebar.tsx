'use client';

import React, { Suspense } from 'react';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { useLanguage } from '@/context/LanguageContext';
import { useAuth } from '@/context/AuthContext';
import {
  LayoutDashboard,
  BookOpen,
  GraduationCap,
  FlaskConical,
  FileCheck,
  CheckCircle2,
  TrendingUp,
  User,
  Settings,
  LogOut,
  ShieldAlert,
  Bot
} from 'lucide-react';

const SidebarInner: React.FC = () => {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { t } = useLanguage();
  const { logout, isAdmin, user } = useAuth();

  const currentTab = searchParams?.get('tab');

  const navItems = [
    { name: t('dashboard'), href: '/dashboard', icon: LayoutDashboard, match: (p: string) => p === '/dashboard' },
    { name: t('myLearning'), href: '/chapters/1', icon: BookOpen, match: (p: string) => /^\/chapters\/\d+/.test(p) },
    { name: t('allChapters'), href: '/chapters', icon: GraduationCap, match: (p: string) => p === '/chapters' },
    { name: t('quantumLab'), href: '/quantum-lab', icon: FlaskConical, match: (p: string) => p.startsWith('/quantum-lab') },
    { name: 'Quantum Expert', href: '/quantum-expert', icon: Bot, match: (p: string) => p.startsWith('/quantum-expert') },
    { name: t('myAssignments'), href: '/assignments', icon: FileCheck, match: (p: string) => p.startsWith('/assignments') },
    { name: t('quizHistory'), href: '/quizzes', icon: CheckCircle2, match: (p: string) => p.startsWith('/quizzes') },
    { name: t('myProgress'), href: '/progress', icon: TrendingUp, match: (p: string) => p.startsWith('/progress') },
    { name: t('profile'), href: '/profile', icon: User, match: (p: string) => p === '/profile' && currentTab !== 'settings' },
    { name: t('settings'), href: '/profile?tab=settings', icon: Settings, match: (p: string) => p === '/profile' && currentTab === 'settings' },
  ];

  return (
    <aside className="w-64 flex-shrink-0 hidden lg:block border-r border-indigo-100/80 dark:border-slate-800 bg-white/75 dark:bg-slate-900/50 backdrop-blur-md min-h-[calc(100vh-4rem)] p-4">
      <div className="flex flex-col h-full justify-between">
        
        {/* Navigation list */}
        <div className="space-y-1">
          <div className="px-3 pb-2 text-[11px] font-bold text-indigo-500/80 dark:text-slate-500 uppercase tracking-wider">
            Platform Navigation
          </div>

          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = item.match(pathname);
            
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${
                  isActive
                    ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-semibold shadow-md shadow-indigo-500/20'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-indigo-50/80 dark:hover:bg-slate-800/60 hover:text-indigo-700 dark:hover:text-white'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-indigo-400 dark:text-slate-500'}`} />
                <span>{item.name}</span>
              </Link>
            );
          })}

          {/* Admin link */}
          {isAdmin && (
            <div className="pt-4 mt-4 border-t border-indigo-100 dark:border-slate-800">
              <div className="px-3 pb-2 text-[11px] font-bold text-violet-600 dark:text-violet-400 uppercase tracking-wider">
                Administration
              </div>
              <Link
                href="/admin"
                className={`flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  pathname.startsWith('/admin')
                    ? 'bg-gradient-to-r from-violet-600 to-purple-600 text-white font-semibold shadow-md shadow-violet-500/20'
                    : 'text-violet-700 dark:text-violet-400 hover:bg-violet-50 dark:hover:bg-violet-950/40'
                }`}
              >
                <ShieldAlert className={`w-4 h-4 ${pathname.startsWith('/admin') ? 'text-white' : 'text-violet-600 dark:text-violet-400'}`} />
                <span>{t('adminPanel')}</span>
              </Link>
            </div>
          )}
        </div>

        {/* Bottom Student Summary & Logout */}
        <div className="pt-4 mt-6 border-t border-indigo-100 dark:border-slate-800 space-y-2.5">
          {user && (
            <Link
              href="/profile"
              className="block px-3.5 py-3 rounded-xl bg-gradient-to-br from-indigo-50 to-violet-50/80 dark:from-slate-800/80 dark:to-slate-800/40 border border-indigo-100 dark:border-slate-700/60 hover:border-indigo-300 transition-colors"
            >
              <div className="text-xs font-bold text-slate-900 dark:text-slate-200 truncate">
                {user.full_name}
              </div>
              <div className="text-[11px] font-medium text-indigo-600 dark:text-indigo-400 capitalize mt-0.5">
                {user.role} • {t('currentLevel')} {user.current_level} • {user.xp} XP
              </div>
            </Link>
          )}

          <button
            type="button"
            onClick={logout}
            className="w-full flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors"
          >
            <LogOut className="w-4 h-4 text-red-500" />
            <span>{t('logout')}</span>
          </button>
        </div>

      </div>
    </aside>
  );
};

export const Sidebar: React.FC = () => (
  <Suspense fallback={<aside className="w-64 flex-shrink-0 hidden lg:block border-r border-indigo-100/80 dark:border-slate-800 bg-white/75 dark:bg-slate-900/50 min-h-[calc(100vh-4rem)] p-4" />}>
    <SidebarInner />
  </Suspense>
);
