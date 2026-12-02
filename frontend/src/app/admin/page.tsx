'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { Sidebar } from '@/components/layout/Sidebar';
import { apiRequest } from '@/lib/api';
import {
  ShieldAlert,
  Users,
  GraduationCap,
  FileCheck,
  BarChart3,
  Search,
  CheckCircle2,
  XCircle,
  Download,
  Plus,
  Trash2,
  Edit,
  ArrowRight,
  TrendingUp,
  Clock,
  Award
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
  PieChart,
  Pie
} from 'recharts';

export default function AdminDashboardPage() {
  const { user, loading: authLoading, isAdmin } = useAuth();
  const { t } = useLanguage();
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<'analytics' | 'assignments' | 'students' | 'chapters'>('analytics');
  
  // Data States
  const [analytics, setAnalytics] = useState<any>(null);
  const [students, setStudents] = useState<any[]>([]);
  const [studentSearch, setStudentSearch] = useState<string>('');
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [submissionFilter, setSubmissionFilter] = useState<string>('submitted'); // submitted, approved, rejected, all
  const [feedbackText, setFeedbackText] = useState<Record<number, string>>({});
  const [chapters, setChapters] = useState<any[]>([]);
  
  // New Chapter Modal State
  const [showNewChapterModal, setShowNewChapterModal] = useState<boolean>(false);
  const [newChapterTitle, setNewChapterTitle] = useState<string>('');
  const [newChapterDesc, setNewChapterDesc] = useState<string>('');

  const [loading, setLoading] = useState<boolean>(true);
  const [actionLoading, setActionLoading] = useState<boolean>(false);

  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        router.push('/login');
        return;
      }
      if (user.role !== 'admin') {
        router.push('/dashboard');
        return;
      }
      loadAdminData();
    }
  }, [user, authLoading]);

  const loadAdminData = async () => {
    try {
      setLoading(true);
      const [analyticsData, studentsData, submissionsData, chaptersData] = await Promise.all([
        apiRequest('/api/admin/analytics'),
        apiRequest('/api/admin/students'),
        apiRequest('/api/admin/assignments/submissions?status_filter=all'),
        apiRequest('/api/chapters')
      ]);
      setAnalytics(analyticsData);
      setStudents(studentsData);
      setSubmissions(submissionsData);
      setChapters(chaptersData);
    } catch (e: any) {
      alert(e.message || 'Failed to load admin data');
    } finally {
      setLoading(false);
    }
  };

  const handleReviewSubmission = async (submissionId: number, status: 'approved' | 'rejected') => {
    try {
      setActionLoading(true);
      const fb = feedbackText[submissionId] || (status === 'approved' ? 'Excellent quantum analysis! Approved.' : 'Please revise according to requirements.');
      await apiRequest('/api/admin/assignments/review', {
        method: 'POST',
        body: JSON.stringify({
          submission_id: submissionId,
          status: status,
          admin_feedback: fb
        })
      });
      alert(`Assignment ${status}. Student progression updated.`);
      await loadAdminData();
    } catch (err: any) {
      alert(err.message || 'Review failed');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCreateChapter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newChapterTitle) return;
    try {
      setActionLoading(true);
      await apiRequest('/api/admin/chapters/create', {
        method: 'POST',
        body: JSON.stringify({
          title: newChapterTitle,
          description: newChapterDesc,
          learning_objectives: ["Understand novel quantum mechanics principles", "Implement circuits in Quantum Lab"]
        })
      });
      setShowNewChapterModal(false);
      setNewChapterTitle('');
      setNewChapterDesc('');
      await loadAdminData();
    } catch (err: any) {
      alert(err.message || 'Failed to create chapter');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteChapter = async (chapterId: number) => {
    if (!confirm('Are you sure you want to delete this chapter? This cannot be undone.')) return;
    try {
      setActionLoading(true);
      await apiRequest(`/api/admin/chapters/${chapterId}`, {
        method: 'DELETE'
      });
      await loadAdminData();
    } catch (err: any) {
      alert(err.message || 'Failed to delete chapter');
    } finally {
      setActionLoading(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-[70vh]">
        <div className="flex flex-col items-center space-y-3">
          <div className="w-10 h-10 border-4 border-purple-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-slate-500 font-medium">Securing Administrator Console...</p>
        </div>
      </div>
    );
  }

  const filteredStudents = students.filter(s =>
    s.full_name?.toLowerCase().includes(studentSearch.toLowerCase()) ||
    s.email?.toLowerCase().includes(studentSearch.toLowerCase())
  );

  const filteredSubmissions = submissions.filter(s =>
    submissionFilter === 'all' ? true : s.status === submissionFilter
  );

  const COLORS = ['#6366f1', '#3b82f6', '#10b981', '#f59e0b', '#ec4899'];

  return (
    <div className="flex-1 flex w-full">
      <Sidebar />

      <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 mb-6 border-b border-slate-200 dark:border-slate-800 gap-4">
          <div>
            <div className="inline-flex items-center space-x-1.5 text-xs font-semibold px-2.5 py-0.5 rounded-full bg-purple-50 dark:bg-purple-950 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800 mb-2">
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>Full Administrator Privileges</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              {t('adminDashboard')}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500">
              Manage student accounts, review mandatory assignments, adjust chapters, and inspect platform analytics.
            </p>
          </div>

          {/* Module Selector Tabs */}
          <div className="flex items-center space-x-1.5 bg-slate-100 dark:bg-slate-800/80 p-1 rounded-xl border border-slate-200 dark:border-slate-700/60 overflow-x-auto">
            {[
              { id: 'analytics', label: t('analyticsTab'), icon: BarChart3 },
              { id: 'assignments', label: t('assignmentsTab'), icon: FileCheck },
              { id: 'students', label: t('studentsTab'), icon: Users },
              { id: 'chapters', label: t('chaptersTab'), icon: GraduationCap },
            ].map(tab => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center space-x-1.5 px-3 py-2 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                    activeTab === tab.id
                      ? 'bg-purple-600 text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* TAB 1: PLATFORM ANALYTICS */}
        {activeTab === 'analytics' && analytics && (
          <div className="space-y-6">
            
            {/* Top 4 Metric Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
                <span className="text-xs font-semibold text-slate-400 uppercase">Total Registered Students</span>
                <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-2">
                  {analytics.total_students}
                </div>
                <div className="text-xs text-purple-600 dark:text-purple-400 font-semibold mt-2">
                  {analytics.active_students_7d} active this week
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
                <span className="text-xs font-semibold text-slate-400 uppercase">Pending Submissions</span>
                <div className="text-2xl font-extrabold text-amber-500 mt-2">
                  {analytics.pending_assignments_count}
                </div>
                <div className="text-xs text-slate-500 mt-2">
                  {analytics.total_assignments_submitted} total submitted
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
                <span className="text-xs font-semibold text-slate-400 uppercase">Platform Avg Quiz Score</span>
                <div className="text-2xl font-extrabold text-blue-600 dark:text-blue-400 mt-2">
                  {analytics.average_quiz_score}%
                </div>
                <div className="text-xs text-emerald-500 font-semibold mt-2">
                  Passing rate requirement: 70%
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
                <span className="text-xs font-semibold text-slate-400 uppercase">Learning Chapters</span>
                <div className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-2">
                  {chapters.length}
                </div>
                <div className="text-xs text-slate-500 mt-2">
                  Active in curriculum
                </div>
              </div>
            </div>

            {/* Chapter Completion Bar Chart */}
            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
              <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2">
                Chapter Completion & Progression Funnel
              </h3>
              <p className="text-xs text-slate-500 mb-6">Number of students who have completed each quantum chapter</p>

              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analytics.chapter_completion_stats || []}>
                    <XAxis dataKey="chapter_number" stroke="#94a3b8" fontSize={12} />
                    <YAxis stroke="#94a3b8" fontSize={12} allowDecimals={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0f172a',
                        borderColor: '#1e293b',
                        borderRadius: '0.75rem',
                        color: '#fff',
                        fontSize: '12px'
                      }}
                    />
                    <Bar dataKey="completed_count" name="Completed" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="in_progress_count" name="In Progress" fill="#38bdf8" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Quiz Score Distribution */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {analytics.score_distribution?.map((b: any) => (
                <div key={b.range} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60">
                  <div className="text-xs font-semibold text-slate-400">{b.range} Quiz Score Bracket</div>
                  <div className="text-xl font-bold text-slate-900 dark:text-white mt-1">{b.count} Attempts</div>
                </div>
              ))}
            </div>

          </div>
        )}

        {/* TAB 2: ASSIGNMENT REVIEWS */}
        {activeTab === 'assignments' && (
          <div className="space-y-6">
            
            {/* Filter buttons */}
            <div className="flex items-center space-x-2 text-xs font-semibold">
              {['submitted', 'approved', 'rejected', 'all'].map(status => (
                <button
                  key={status}
                  onClick={() => setSubmissionFilter(status)}
                  className={`px-3 py-1.5 rounded-xl capitalize transition-colors ${
                    submissionFilter === status
                      ? 'bg-purple-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
                  }`}
                >
                  {status === 'submitted' ? 'Pending Review' : status}
                </button>
              ))}
            </div>

            {filteredSubmissions.length === 0 ? (
              <div className="py-16 text-center text-xs text-slate-400 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
                No submissions found matching filter '{submissionFilter}'.
              </div>
            ) : (
              <div className="space-y-4">
                {filteredSubmissions.map(sub => (
                  <div
                    key={sub.id}
                    className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 mb-3 border-b border-slate-100 dark:border-slate-800 gap-2">
                      <div>
                        <div className="text-xs font-bold text-purple-600 dark:text-purple-400">
                          Chapter {sub.chapter_number}: {sub.chapter_title}
                        </div>
                        <div className="text-sm font-bold text-slate-900 dark:text-white">
                          Student: {sub.student_name} ({sub.student_email})
                        </div>
                      </div>

                      <div className="flex items-center space-x-2">
                        <span className={`text-xs px-2.5 py-1 rounded-full font-bold capitalize ${
                          sub.status === 'approved'
                            ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                            : sub.status === 'rejected'
                            ? 'bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300'
                            : 'bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300'
                        }`}>
                          {sub.status}
                        </span>

                        <a
                          href={`/api/assignments/download/${sub.id}`}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center space-x-1 px-3 py-1.5 rounded-lg bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400 text-xs font-semibold hover:bg-blue-100"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>{sub.file_name}</span>
                        </a>
                      </div>
                    </div>

                    {sub.submission_notes && (
                      <p className="text-xs text-slate-500 mb-4 bg-slate-50 dark:bg-slate-800/40 p-2.5 rounded-lg">
                        <span className="font-semibold text-slate-700 dark:text-slate-300">Student Note: </span>
                        {sub.submission_notes}
                      </p>
                    )}

                    {/* Review Feedback input & Action Buttons */}
                    <div className="space-y-3 pt-2">
                      <div>
                        <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                          Instructor Evaluation & Feedback
                        </label>
                        <input
                          type="text"
                          defaultValue={sub.admin_feedback || ''}
                          onChange={(e) => setFeedbackText({ ...feedbackText, [sub.id]: e.target.value })}
                          placeholder="Provide constructive feedback for student..."
                          className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                        />
                      </div>

                      <div className="flex items-center space-x-3">
                        <button
                          onClick={() => handleReviewSubmission(sub.id, 'approved')}
                          disabled={actionLoading || sub.status === 'approved'}
                          className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white text-xs font-bold flex items-center space-x-1.5 shadow-sm"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>{t('approve')}</span>
                        </button>

                        <button
                          onClick={() => handleReviewSubmission(sub.id, 'rejected')}
                          disabled={actionLoading || sub.status === 'rejected'}
                          className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-40 text-white text-xs font-bold flex items-center space-x-1.5 shadow-sm"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>{t('reject')}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

          </div>
        )}

        {/* TAB 3: STUDENT MANAGEMENT */}
        {activeTab === 'students' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div className="relative flex-1 max-w-sm">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  value={studentSearch}
                  onChange={(e) => setStudentSearch(e.target.value)}
                  placeholder="Search students by name or email..."
                  className="w-full pl-9 pr-4 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <span className="text-xs text-slate-400 font-semibold">
                {filteredStudents.length} Students Registered
              </span>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-400 font-semibold uppercase">
                  <tr>
                    <th className="py-3 px-4">Student</th>
                    <th className="py-3 px-4">Level / XP</th>
                    <th className="py-3 px-4">Streak</th>
                    <th className="py-3 px-4">Completed Chapters</th>
                    <th className="py-3 px-4">Avg Quiz Score</th>
                    <th className="py-3 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredStudents.map(st => (
                    <tr key={st.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="py-3 px-4 font-semibold text-slate-900 dark:text-white">
                        <div>{st.full_name}</div>
                        <div className="text-[11px] text-slate-400 font-normal">{st.email}</div>
                      </td>
                      <td className="py-3 px-4">
                        <span className="font-bold text-indigo-500">Lvl {st.current_level}</span> ({st.xp} XP)
                      </td>
                      <td className="py-3 px-4 font-semibold text-amber-500">
                        {st.streak_count} Days
                      </td>
                      <td className="py-3 px-4 font-semibold text-slate-800 dark:text-slate-200">
                        {st.completed_chapters} / {chapters.length}
                      </td>
                      <td className="py-3 px-4 font-bold text-blue-600 dark:text-blue-400">
                        {st.average_quiz_score}% ({st.total_quizzes} attempts)
                      </td>
                      <td className="py-3 px-4">
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
                          Active
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 4: CHAPTER MANAGEMENT */}
        {activeTab === 'chapters' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Course Curriculum ({chapters.length} Chapters)
              </h3>
              <button
                onClick={() => setShowNewChapterModal(true)}
                className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold flex items-center space-x-1.5 shadow-sm"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Create New Chapter</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {chapters.map(ch => (
                <div key={ch.id} className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex items-start justify-between">
                  <div>
                    <div className="text-xs font-bold text-purple-600 dark:text-purple-400 mb-1">
                      Chapter {ch.chapter_number}
                    </div>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-1">
                      {ch.title}
                    </h4>
                    <p className="text-xs text-slate-400 line-clamp-2">
                      {ch.description}
                    </p>
                  </div>
                  <button
                    onClick={() => handleDeleteChapter(ch.id)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40"
                    title="Delete Chapter"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            {/* Create Chapter Modal */}
            {showNewChapterModal && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
                <form onSubmit={handleCreateChapter} className="max-w-md w-full p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4">
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    Create New Quantum Chapter
                  </h3>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Chapter Title
                    </label>
                    <input
                      type="text"
                      required
                      value={newChapterTitle}
                      onChange={(e) => setNewChapterTitle(e.target.value)}
                      placeholder="e.g., Variational Quantum Eigensolver"
                      className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Description
                    </label>
                    <textarea
                      required
                      value={newChapterDesc}
                      onChange={(e) => setNewChapterDesc(e.target.value)}
                      placeholder="Summary of learning content and objectives..."
                      rows={3}
                      className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>

                  <div className="flex items-center justify-end space-x-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowNewChapterModal(false)}
                      className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-white"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={actionLoading}
                      className="px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold"
                    >
                      Create Chapter
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        )}

      </main>
    </div>
  );
}
