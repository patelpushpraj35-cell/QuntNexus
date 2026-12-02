'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { Atom, Lock, Mail, User, Phone, ArrowRight, Orbit, Sparkles } from 'lucide-react';

export default function RegisterPage() {
  const { register } = useAuth();
  const router = useRouter();

  const [fullName, setFullName] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [phoneNumber, setPhoneNumber] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [confirmPassword, setConfirmPassword] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters long');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      await register({
        full_name: fullName,
        email: email,
        phone_number: phoneNumber || null,
        password: password,
        confirm_password: confirmPassword,
      });
      router.push('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-[#f7f8fc] p-4 dark:bg-[#080d18] sm:p-8">
      <div className="grid w-full max-w-6xl overflow-hidden rounded-[1.75rem] border border-slate-200 bg-white shadow-2xl shadow-slate-900/10 dark:border-slate-800 dark:bg-slate-950 lg:min-h-[700px] lg:grid-cols-[0.88fr_1.12fr]">
        <aside className="relative isolate overflow-hidden bg-[#080d18] px-6 py-7 text-white sm:px-9 sm:py-9 lg:flex lg:flex-col lg:justify-between lg:p-11">
          <div className="absolute inset-0 -z-10 opacity-50 [background-image:linear-gradient(rgba(148,163,184,0.07)_1px,transparent_1px),linear-gradient(90deg,rgba(148,163,184,0.07)_1px,transparent_1px)] [background-size:38px_38px]" />
          <div className="absolute -right-20 top-8 -z-10 h-64 w-64 rounded-full bg-cyan-500/20 blur-[90px]" />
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
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-cyan-200">Start with the fundamentals</p>
            <h2 className="mt-3 max-w-md text-2xl font-semibold leading-tight tracking-tight sm:text-3xl">
              A clearer way to think about quantum computing.
            </h2>
            <p className="mt-4 max-w-md text-sm leading-6 text-slate-300">
              Create your learning space and follow a practical path from core ideas to building and exploring circuits.
            </p>
            <div className="mt-7 hidden rounded-2xl border border-white/10 bg-white/[0.04] p-4 sm:block">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
                <Sparkles className="h-4 w-4 text-cyan-200" />
                Your learning path
              </div>
              <div className="mt-4 flex items-center gap-2 font-mono text-xs">
                <span className="rounded-lg border border-indigo-300/20 bg-indigo-400/10 px-2.5 py-2 text-indigo-100">Qubits</span>
                <span className="text-slate-500">→</span>
                <span className="rounded-lg border border-cyan-300/20 bg-cyan-300/10 px-2.5 py-2 text-cyan-100">Circuits</span>
                <span className="text-slate-500">→</span>
                <span className="rounded-lg border border-violet-300/20 bg-violet-400/10 px-2.5 py-2 text-violet-100">Algorithms</span>
              </div>
            </div>
          </div>

          <p className="mt-7 hidden text-xs text-slate-500 lg:block">Learn at your own pace. Practice as you go.</p>
        </aside>

        <div className="flex items-center justify-center px-5 py-8 sm:px-10 sm:py-10 lg:px-14">
          <div className="w-full max-w-md animate-fade-in-up">
            <div className="mb-7">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-indigo-600 dark:text-cyan-300">Create your account</p>
              <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950 dark:text-white">Begin your journey</h1>
              <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">Set up your profile to start learning quantum computing.</p>
            </div>

            {error && (
              <div role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300">
                {error}
              </div>
            )}

            <form onSubmit={handleRegister} className="space-y-4">
              <div>
                <label htmlFor="register-name" className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">Full name</label>
                <div className="relative">
                  <User className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                  <input id="register-name" type="text" autoComplete="name" required value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Your name" className="input pl-10" />
                </div>
              </div>

              <div>
                <label htmlFor="register-email" className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">Email address</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                  <input id="register-email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="input pl-10" />
                </div>
              </div>

              <div>
                <label htmlFor="register-phone" className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">Phone number <span className="font-normal text-slate-400">(optional)</span></label>
                <div className="relative">
                  <Phone className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                  <input id="register-phone" type="tel" autoComplete="tel" value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} placeholder="+91 98765 43210" className="input pl-10" />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="register-password" className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                    <input id="register-password" type="password" autoComplete="new-password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 6 characters" className="input pl-10" />
                  </div>
                </div>
                <div>
                  <label htmlFor="register-confirm-password" className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">Confirm password</label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                    <input id="register-confirm-password" type="password" autoComplete="new-password" required value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Enter it again" className="input pl-10" />
                  </div>
                </div>
              </div>

              <button type="submit" disabled={loading} className="btn-primary mt-2 w-full py-3 disabled:cursor-not-allowed disabled:opacity-50">
                <span>{loading ? 'Creating account...' : 'Create account'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            <p className="mt-6 border-t border-slate-200 pt-5 text-center text-xs text-slate-500 dark:border-slate-800">
              Already have an account?{' '}
              <Link href="/login" className="font-bold text-indigo-600 hover:underline dark:text-cyan-300">Sign in</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
