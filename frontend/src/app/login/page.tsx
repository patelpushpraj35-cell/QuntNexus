'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { Atom, Lock, Mail, ArrowRight, Sparkles, Eye, EyeOff, Orbit, ShieldCheck } from 'lucide-react';

export default function LoginPage() {
  const { login } = useAuth();
  const { t } = useLanguage();
  const router = useRouter();

  const [email, setEmail] = useState<string>('student@quantnexus.com');
  const [password, setPassword] = useState<string>('Student@2026');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [forgotMsg, setForgotMsg] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError(null);
      setForgotMsg(null);
      const user = await login(email, password);
      if (user.role === 'admin') {
        router.push('/admin');
      } else {
        router.push('/dashboard');
      }
    } catch (err: any) {
      setError(err.message || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  const setDemoCredentials = (role: 'student' | 'admin') => {
    setError(null);
    setForgotMsg(null);
    if (role === 'admin') {
      setEmail('admin@quantnexus.com');
      setPassword('Admin@QuantNexus2026!');
    } else {
      setEmail('student@quantnexus.com');
      setPassword('Student@2026');
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-[#f7f8fc] p-4 dark:bg-[#080d18] sm:p-8">
      <div className="grid w-full max-w-6xl overflow-hidden rounded-[1.75rem] border border-slate-200 bg-white shadow-2xl shadow-slate-900/10 dark:border-slate-800 dark:bg-slate-950 lg:min-h-[650px] lg:grid-cols-[0.88fr_1.12fr]">
        <aside className="relative isolate overflow-hidden bg-[#080d18] px-6 py-7 text-white sm:px-9 sm:py-9 lg:flex lg:flex-col lg:justify-between lg:p-11">
          <div className="absolute inset-0 -z-10 opacity-50 [background-image:linear-gradient(rgba(148,163,184,0.07)_1px,transparent_1px),linear-gradient(90deg,rgba(148,163,184,0.07)_1px,transparent_1px)] [background-size:38px_38px]" />
          <div className="absolute -right-20 top-8 -z-10 h-64 w-64 rounded-full bg-indigo-500/25 blur-[90px]" />
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-200/20 bg-cyan-200/10 text-cyan-100">
              <Atom className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold tracking-wide">QuantNexus</p>
              <p className="text-[11px] text-slate-400">Quantum learning, connected</p>
            </div>
          </div>

          <div className="relative mt-8 lg:mt-0">
            <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-cyan-200/20 bg-cyan-200/[0.08] text-cyan-200">
              <Orbit className="h-7 w-7" />
            </div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-cyan-200">Your quantum journey</p>
            <h2 className="mt-3 max-w-md text-2xl font-semibold leading-tight tracking-tight sm:text-3xl">
              Understand the ideas behind the next computing era.
            </h2>
            <p className="mt-4 max-w-md text-sm leading-6 text-slate-300">
              Pick up where you left off, explore a circuit, and turn abstract concepts into clear intuition.
            </p>
            <div className="mt-7 hidden space-y-3 sm:block">
              {['Learn concepts in a guided sequence', 'Experiment in an interactive quantum lab', 'Track progress as your skills grow'].map((item) => (
                <div key={item} className="flex items-center gap-2.5 text-sm text-slate-300">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-cyan-300/10 text-cyan-200">
                    <ShieldCheck className="h-3.5 w-3.5" />
                  </span>
                  {item}
                </div>
              ))}
            </div>
          </div>

          <p className="mt-7 hidden text-xs text-slate-500 lg:block">A thoughtful path from fundamentals to quantum circuits.</p>
        </aside>

        <div className="flex items-center justify-center px-5 py-8 sm:px-10 sm:py-10 lg:px-14">
          <div className="w-full max-w-md animate-fade-in-up">
            <div className="mb-7">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-indigo-600 dark:text-cyan-300">Welcome back</p>
              <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950 dark:text-white">Sign in to your account</h1>
              <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">Continue your personalized quantum computing journey.</p>
            </div>

            <div className="mb-6 rounded-2xl border border-slate-200 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-slate-900/70">
              <div className="mb-3 flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
                <Sparkles className="h-4 w-4 text-indigo-500 dark:text-cyan-300" />
                Try a demo account
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setDemoCredentials('student')}
                  aria-pressed={email === 'student@quantnexus.com'}
                  className={`rounded-xl border px-3 py-3 text-left transition ${
                    email === 'student@quantnexus.com'
                      ? 'border-indigo-400 bg-white shadow-sm dark:border-indigo-500 dark:bg-slate-800'
                      : 'border-slate-200 bg-white/60 hover:border-indigo-300 dark:border-slate-700 dark:bg-slate-900'
                  }`}
                >
                  <span className="block text-xs font-bold text-slate-900 dark:text-white">Student</span>
                  <span className="mt-1 block truncate text-[11px] text-slate-500">student@quantnexus.com</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDemoCredentials('admin')}
                  aria-pressed={email === 'admin@quantnexus.com'}
                  className={`rounded-xl border px-3 py-3 text-left transition ${
                    email === 'admin@quantnexus.com'
                      ? 'border-violet-400 bg-white shadow-sm dark:border-violet-500 dark:bg-slate-800'
                      : 'border-slate-200 bg-white/60 hover:border-violet-300 dark:border-slate-700 dark:bg-slate-900'
                  }`}
                >
                  <span className="block text-xs font-bold text-slate-900 dark:text-white">Administrator</span>
                  <span className="mt-1 block truncate text-[11px] text-slate-500">admin@quantnexus.com</span>
                </button>
              </div>
            </div>

            {error && (
              <div role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300">
                {error}
              </div>
            )}
            {forgotMsg && (
              <div role="status" className="mb-4 rounded-xl border border-indigo-200 bg-indigo-50 p-3 text-xs font-medium text-indigo-800 dark:border-indigo-900 dark:bg-indigo-950/50 dark:text-indigo-200">
                {forgotMsg}
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label htmlFor="login-email" className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">Email address</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                  <input id="login-email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="input pl-10" />
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label htmlFor="login-password" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Password</label>
                  <button
                    type="button"
                    onClick={() => setForgotMsg('Demo Student: Student@2026 | Demo Admin: Admin@QuantNexus2026! — Contact your administrator to reset custom account passwords.')}
                    className="text-[11px] font-semibold text-indigo-600 hover:underline dark:text-cyan-300"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                  <input id="login-password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" className="input pl-10 pr-10" />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} aria-label="Toggle password visibility" className="absolute right-3 top-2.5 text-slate-400 transition hover:text-indigo-600 dark:hover:text-cyan-300">
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button type="submit" disabled={loading} className="btn-primary mt-2 w-full py-3 disabled:cursor-not-allowed disabled:opacity-50">
                <span>{loading ? 'Authenticating...' : 'Sign in'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            <p className="mt-6 border-t border-slate-200 pt-5 text-center text-xs text-slate-500 dark:border-slate-800">
              New to QuantNexus?{' '}
              <Link href="/register" className="font-bold text-indigo-600 hover:underline dark:text-cyan-300">Create an account</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
