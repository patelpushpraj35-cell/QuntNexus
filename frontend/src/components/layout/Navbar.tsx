'use client';

import React from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { useTheme } from '@/context/ThemeContext';
import { Atom, Moon, Sun, Flame, Zap, ShieldAlert, LogIn, LogOut, Sparkles } from 'lucide-react';

export const Navbar: React.FC = () => {
  const { user, logout, isAdmin } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="sticky top-0 z-40 w-full border-b border-indigo-100/80 dark:border-slate-800 bg-white/85 dark:bg-slate-900/85 backdrop-blur-xl shadow-sm shadow-indigo-500/5 transition-colors">
      <div className="w-full px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 sm:gap-3">
        
        {/* Brand Logo */}
        <Link href={user ? '/dashboard' : '/'} className="flex items-center space-x-2 sm:space-x-3 group shrink-0">
          <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-violet-600 to-cyan-500 flex items-center justify-center text-white shadow-md shadow-indigo-500/25 group-hover:scale-105 transition-transform">
            <Atom className="w-6 h-6 animate-spin-slow" />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-lg sm:text-xl font-extrabold tracking-tight bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-600 dark:from-indigo-400 dark:via-violet-300 dark:to-cyan-400 bg-clip-text text-transparent">
              QuantNexus
            </span>
            <span className="hidden sm:inline-flex items-center gap-1 text-[11px] px-2.5 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 font-semibold border border-indigo-200/70 dark:border-indigo-800">
              <Sparkles className="w-3 h-3 text-cyan-500" />
              Quantum LMS
            </span>
          </div>
        </Link>

        {/* Right Controls */}
        <div className="flex min-w-0 items-center space-x-1 sm:space-x-3">
          
          {/* User Gamification Badges (if logged in) */}
          {user && (
            <div className="hidden xl:flex items-center space-x-2.5 bg-indigo-50/70 dark:bg-slate-800/80 py-1.5 px-3.5 rounded-full border border-indigo-100 dark:border-slate-700/60 text-xs font-semibold">
              <div className="flex items-center space-x-1 text-amber-600 dark:text-amber-400">
                <Flame className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                <span>{user.streak_count} {t('learningStreak')}</span>
              </div>
              <span className="text-indigo-200 dark:text-slate-600">|</span>
              <div className="flex items-center space-x-1 text-indigo-600 dark:text-indigo-400">
                <Zap className="w-3.5 h-3.5 fill-indigo-500 text-indigo-500" />
                <span>{user.xp} XP</span>
              </div>
              <span className="text-indigo-200 dark:text-slate-600">|</span>
              <span className="text-violet-600 dark:text-violet-400">{t('currentLevel')} {user.current_level}</span>
            </div>
          )}

          {/* Admin Tag */}
          {isAdmin && (
            <Link
              href="/admin"
              className="flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl bg-violet-100/80 dark:bg-violet-950 text-violet-700 dark:text-violet-300 border border-violet-200 dark:border-violet-800 hover:bg-violet-200/80 transition-colors"
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{t('adminPanel')}</span>
            </Link>
          )}

          {/* 3-Language Selector: EN | हिन्दी | Hi-En */}
          <div className="hidden items-center bg-indigo-50/80 dark:bg-slate-800 rounded-xl p-1 border border-indigo-100 dark:border-slate-700 sm:flex">
            <button
              type="button"
              onClick={() => setLanguage('en')}
              className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-all ${
                language === 'en'
                  ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-sm'
                  : 'text-slate-500 hover:text-indigo-700 dark:hover:text-white'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLanguage('hi')}
              className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-all ${
                language === 'hi'
                  ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-sm'
                  : 'text-slate-500 hover:text-indigo-700 dark:hover:text-white'
              }`}
            >
              हिन्दी
            </button>
            <button
              type="button"
              onClick={() => setLanguage('hi-en')}
              className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-all ${
                language === 'hi-en'
                  ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-sm'
                  : 'text-slate-500 hover:text-indigo-700 dark:hover:text-white'
              }`}
            >
              Hi-En
            </button>
          </div>
          <select
            aria-label="Select language"
            value={language}
            onChange={(event) => setLanguage(event.target.value as 'en' | 'hi' | 'hi-en')}
            className="h-9 max-w-[74px] rounded-lg border border-indigo-100 bg-indigo-50 px-1.5 text-xs font-semibold text-slate-700 outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 sm:hidden"
          >
            <option value="en">EN</option>
            <option value="hi">हिन्दी</option>
            <option value="hi-en">Hi-En</option>
          </select>

          {/* Theme Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle Theme"
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="shrink-0 p-2 rounded-xl text-slate-600 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-white bg-indigo-50/60 dark:bg-slate-800 hover:bg-indigo-100/70 dark:hover:bg-slate-700 border border-indigo-100 dark:border-slate-700 transition-colors"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-600" />}
          </button>

          {/* User Profile / Logout */}
          {user ? (
            <div className="flex items-center space-x-2">
              <Link
                href="/profile"
                className="w-9 h-9 rounded-full bg-gradient-to-tr from-indigo-600 to-violet-600 text-white flex items-center justify-center font-bold text-xs shadow-sm shadow-indigo-500/30 ring-2 ring-indigo-500/20 hover:ring-indigo-500/50 transition-all"
                title={user.full_name}
              >
                {user.full_name.charAt(0).toUpperCase()}
              </Link>
              <button
                type="button"
                onClick={logout}
                title={t('logout')}
                className="p-2 rounded-xl text-slate-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 border border-transparent hover:border-red-200 dark:hover:border-red-900 transition-colors"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center space-x-2">
              <Link
                href="/login"
                aria-label="Log in"
                className="flex shrink-0 items-center justify-center whitespace-nowrap rounded-xl px-2 py-2 text-[11px] font-semibold text-slate-700 transition-colors hover:bg-indigo-50 dark:text-slate-300 dark:hover:bg-slate-800 sm:px-3.5 sm:text-xs"
              >
                <LogIn className="h-4 w-4 sm:hidden" />
                <span className="hidden sm:inline">Log In</span>
              </Link>
              <Link
                href="/register"
                className="btn-primary btn-sm shrink-0 whitespace-nowrap rounded-xl px-2 py-1.5 text-[10px] sm:px-3 sm:py-2 sm:text-xs"
              >
                Sign Up
              </Link>
            </div>
          )}

        </div>
      </div>
    </header>
  );
};
