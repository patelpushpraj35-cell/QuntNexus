'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import {
  Atom,
  ArrowRight,
  BookOpen,
  Check,
  Cpu,
  FlaskConical,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';

const features = [
  {
    icon: BookOpen,
    label: 'A guided curriculum',
    title: 'Build understanding, one concept at a time.',
    description:
      'Move from qubits and measurement to entanglement and algorithms through a structured, 20-chapter learning path.',
    tone: 'indigo',
  },
  {
    icon: FlaskConical,
    label: 'A hands-on quantum lab',
    title: 'Turn quantum theory into working circuits.',
    description:
      'Compose gates visually, run supported circuit commands, and inspect statevectors and measurement probabilities.',
    tone: 'cyan',
  },
  {
    icon: ShieldCheck,
    label: 'Progress that means something',
    title: 'Practice, demonstrate, and keep moving.',
    description:
      'Check your understanding with chapter quizzes, submit lab work, and unlock new material as you progress.',
    tone: 'violet',
  },
];

export default function HomePage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      router.push('/dashboard');
    }
  }, [user, loading, router]);

  return (
    <div className="flex-1 bg-[#f7f8fc] dark:bg-[#080d18]">
      <section className="relative isolate overflow-hidden bg-[#080d18] text-white">
        <div className="absolute inset-0 -z-10 opacity-60 [background-image:linear-gradient(rgba(148,163,184,0.07)_1px,transparent_1px),linear-gradient(90deg,rgba(148,163,184,0.07)_1px,transparent_1px)] [background-size:52px_52px]" />
        <div className="absolute -left-40 top-12 -z-10 h-96 w-96 rounded-full bg-indigo-600/25 blur-[120px]" />
        <div className="absolute -right-32 bottom-0 -z-10 h-96 w-96 rounded-full bg-cyan-500/15 blur-[120px]" />

        <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:px-10 lg:py-24">
          <div className="animate-fade-in-up">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-white/[0.06] px-3.5 py-2 text-xs font-semibold tracking-wide text-cyan-100">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-300 opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-cyan-300" />
              </span>
              QUANTUM COMPUTING, MADE PRACTICAL
            </div>

            <h1 className="max-w-3xl text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
              Learn the language
              <span className="block bg-gradient-to-r from-cyan-200 via-indigo-200 to-violet-300 bg-clip-text pb-2 text-transparent">
                of the quantum world.
              </span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-slate-300 sm:text-lg sm:leading-8">
              A guided learning experience that connects the math, the ideas, and
              the circuits—so you can build real intuition for quantum computing.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/register"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-cyan-300 px-5 text-sm font-bold text-slate-950 shadow-lg shadow-cyan-950/30 transition hover:bg-cyan-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-200"
              >
                Start learning
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/login"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-5 text-sm font-semibold text-white transition hover:border-white/30 hover:bg-white/[0.08]"
              >
                <Sparkles className="h-4 w-4 text-cyan-200" />
                Explore the demo
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm text-slate-300">
              {['20 guided chapters', 'Interactive circuit lab', 'Learn at your pace'].map((item) => (
                <span key={item} className="inline-flex items-center gap-2">
                  <Check className="h-4 w-4 text-cyan-300" />
                  {item}
                </span>
              ))}
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[34rem] animate-fade-in-up [animation-delay:120ms]">
            <div className="absolute -inset-5 rounded-[2rem] bg-gradient-to-br from-indigo-500/20 to-cyan-400/10 blur-2xl" />
            <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#0e1627]/95 shadow-2xl shadow-black/40">
              <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-300/10 text-cyan-200">
                    <Cpu className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">Quantum circuit</p>
                    <p className="text-xs text-slate-400">Bell state · 2 qubits</p>
                  </div>
                </div>
                <span className="rounded-full border border-emerald-300/15 bg-emerald-300/10 px-2.5 py-1 text-[11px] font-medium text-emerald-200">
                  SIMULATED
                </span>
              </div>

              <div className="space-y-5 px-5 py-6 sm:px-7">
                <div className="grid grid-cols-[2rem_1fr] items-center gap-x-3 gap-y-5 font-mono text-xs">
                  <span className="text-slate-500">q0</span>
                  <div className="relative flex h-10 items-center">
                    <div className="absolute inset-x-0 h-px bg-slate-600" />
                    <span className="relative z-10 flex h-9 w-10 items-center justify-center rounded-lg border border-indigo-300/30 bg-indigo-400/15 font-semibold text-indigo-100">H</span>
                    <span className="relative z-10 ml-10 flex h-9 w-10 items-center justify-center rounded-lg border border-cyan-300/30 bg-cyan-300/15 font-semibold text-cyan-100">●</span>
                    <span className="relative z-10 ml-10 flex h-9 w-10 items-center justify-center rounded-lg border border-violet-300/30 bg-violet-400/15 font-semibold text-violet-100">M</span>
                  </div>
                  <span className="text-slate-500">q1</span>
                  <div className="relative flex h-10 items-center">
                    <div className="absolute inset-x-0 h-px bg-slate-600" />
                    <span className="relative z-10 ml-[5.25rem] h-10 w-px bg-cyan-300/60" />
                    <span className="relative z-10 ml-10 flex h-9 w-10 items-center justify-center rounded-lg border border-cyan-300/30 bg-cyan-300/15 font-semibold text-cyan-100">X</span>
                    <span className="relative z-10 ml-10 flex h-9 w-10 items-center justify-center rounded-lg border border-violet-300/30 bg-violet-400/15 font-semibold text-violet-100">M</span>
                  </div>
                </div>

                <div className="rounded-2xl border border-white/[0.08] bg-[#090f1c] p-4">
                  <div className="mb-4 flex items-center justify-between">
                    <div>
                      <p className="text-xs font-medium text-slate-300">Measurement probabilities</p>
                      <p className="mt-1 text-[11px] text-slate-500">Expected Bell-state outcomes</p>
                    </div>
                    <Atom className="h-4 w-4 text-cyan-200" />
                  </div>
                  <div className="grid grid-cols-4 items-end gap-3">
                    {[['00', 72], ['01', 5], ['10', 5], ['11', 72]].map(([label, height]) => (
                      <div key={label} className="flex flex-col items-center gap-2">
                        <div className="flex h-16 w-full items-end rounded-md bg-white/[0.035] p-1">
                          <div
                            className="w-full rounded-sm bg-gradient-to-t from-indigo-500 to-cyan-300"
                            style={{ height: `${height}%` }}
                          />
                        </div>
                        <span className="font-mono text-[11px] text-slate-400">|{label}⟩</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-between border-t border-white/[0.08] px-5 py-3 text-[11px] text-slate-500">
                <span>Explore gates. See the state change.</span>
                <span className="font-mono text-cyan-200/80">H → CNOT → M</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:px-10 lg:py-20">
        <div className="mb-9 max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-600 dark:text-cyan-300">
            Learn with purpose
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
            From first principles to hands-on practice.
          </h2>
          <p className="mt-4 text-base leading-7 text-slate-600 dark:text-slate-400">
            Build a strong foundation, test your understanding, and make each
            quantum concept tangible.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {features.map(({ icon: Icon, label, title, description, tone }) => (
            <article
              key={label}
              className="group rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-xl hover:shadow-indigo-950/[0.06] dark:border-slate-800 dark:bg-slate-900/70 dark:hover:border-indigo-800"
            >
              <div className={`mb-7 flex h-11 w-11 items-center justify-center rounded-xl border ${
                tone === 'cyan'
                  ? 'border-cyan-200 bg-cyan-50 text-cyan-700 dark:border-cyan-900 dark:bg-cyan-950/50 dark:text-cyan-300'
                  : tone === 'violet'
                    ? 'border-violet-200 bg-violet-50 text-violet-700 dark:border-violet-900 dark:bg-violet-950/50 dark:text-violet-300'
                    : 'border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-indigo-900 dark:bg-indigo-950/50 dark:text-indigo-300'
              }`}>
                <Icon className="h-5 w-5" />
              </div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">{label}</p>
              <h3 className="mt-2 text-lg font-semibold leading-snug text-slate-900 dark:text-white">{title}</h3>
              <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-400">{description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="px-5 pb-16 sm:px-8 lg:px-10 lg:pb-20">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 rounded-3xl border border-indigo-100 bg-gradient-to-r from-indigo-50 via-white to-cyan-50 p-7 dark:border-slate-800 dark:from-slate-900 dark:via-slate-900 dark:to-indigo-950/50 sm:flex-row sm:items-center sm:p-10">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-indigo-600 dark:text-cyan-300">Your next idea starts here</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
              Ready to explore what qubits can do?
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">
              Start with the fundamentals. Build toward circuits, algorithms, and deeper intuition.
            </p>
          </div>
          <Link href="/register" className="btn-primary shrink-0">
            Create your account
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
