'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { Sidebar } from '@/components/layout/Sidebar';
import { apiRequest } from '@/lib/api';
import { FileCheck, Download, ArrowRight } from 'lucide-react';

export default function MyAssignmentsPage() {
  const { user, loading: authLoading } = useAuth();
  const { t } = useLanguage();
  const router = useRouter();

  const [submissions, setSubmissions] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
      return;
    }
    if (user) {
      fetchSubmissions();
    }
  }, [user, authLoading]);

  const fetchSubmissions = async () => {
    try {
      setLoading(true);
      const data = await apiRequest('/api/assignments/my-submissions');
      setSubmissions(data);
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
          <div className="section-label">Coursework &amp; Reviews</div>
          <h1 className="section-title">
            {t('myAssignments')}
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
            Track your uploaded quantum assignments, instructor feedback, and chapter unlock approvals.
          </p>
        </div>

        {loading ? (
          <div className="py-20 flex justify-center">
            <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : submissions.length === 0 ? (
          <div className="card p-12 text-center">
            <FileCheck className="w-12 h-12 text-indigo-300 dark:text-slate-700 mx-auto mb-3" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1">No Assignments Submitted Yet</h3>
            <p className="text-xs text-slate-500 mb-6 max-w-sm mx-auto">
              Pass your first chapter quiz with at least 70% score to unlock and submit mandatory assignments.
            </p>
            <Link href="/chapters" className="btn-primary">
              <span>Explore Chapters</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {submissions.map((sub) => (
              <div
                key={sub.id}
                className="card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <div className="text-xs font-bold text-violet-600 dark:text-violet-400">
                    Chapter {sub.chapter_number}
                  </div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1">
                    {sub.chapter_title}
                  </h3>
                  <div className="text-xs text-slate-500 flex flex-wrap items-center gap-2">
                    <span>File: <strong className="text-slate-700 dark:text-slate-300">{sub.file_name}</strong></span>
                    <span>•</span>
                    <span>Submitted: {new Date(sub.created_at).toLocaleDateString()}</span>
                  </div>

                  {sub.admin_feedback && (
                    <div className="mt-3 p-3 rounded-xl bg-indigo-50/70 dark:bg-slate-800/60 border border-indigo-100 dark:border-slate-700 text-xs">
                      <span className="font-semibold text-indigo-600 dark:text-indigo-400">Instructor Feedback: </span>
                      <span className="text-slate-700 dark:text-slate-300">{sub.admin_feedback}</span>
                    </div>
                  )}
                </div>

                <div className="flex items-center space-x-3">
                  <span className={
                    sub.status === 'approved'
                      ? 'badge-green capitalize'
                      : sub.status === 'rejected'
                      ? 'badge-red capitalize'
                      : 'badge-indigo capitalize'
                  }>
                    {sub.status}
                  </span>

                  <a
                    href={`/api/assignments/download/${sub.id}`}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-secondary btn-sm p-2.5"
                    title="Download File"
                  >
                    <Download className="w-4 h-4" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
