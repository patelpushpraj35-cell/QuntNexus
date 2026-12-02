'use client';

import React, { useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { apiRequest } from '@/lib/api';
import {
  FileCheck,
  UploadCloud,
  CheckCircle2,
  Clock,
  AlertTriangle,
  ArrowLeft,
  FileText,
  FileArchive,
  FileImage,
  MessageSquare,
  Lock,
  ArrowRight
} from 'lucide-react';

export default function ChapterAssignmentPage() {
  const params = useParams();
  const chapterId = params.id as string;
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const { t, language } = useLanguage();

  const [assignmentData, setAssignmentData] = useState<any>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [submissionNotes, setSubmissionNotes] = useState<string>('');
  const [uploading, setUploading] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
      return;
    }
    if (chapterId) {
      fetchAssignment();
    }
  }, [chapterId, user, authLoading]);

  const fetchAssignment = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await apiRequest(`/api/assignments/chapter/${chapterId}`);
      setAssignmentData(data);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch assignment details');
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile || !assignmentData) return;

    try {
      setUploading(true);
      const formData = new FormData();
      formData.append('file', selectedFile);
      if (submissionNotes) {
        formData.append('submission_notes', submissionNotes);
      }

      await apiRequest(`/api/assignments/upload/${assignmentData.id}`, {
        method: 'POST',
        body: formData,
      });

      setSelectedFile(null);
      setSubmissionNotes('');
      await fetchAssignment();
    } catch (err: any) {
      alert(err.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-[70vh]">
        <div className="flex flex-col items-center space-y-3">
          <div className="w-10 h-10 border-4 border-purple-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-slate-500 font-medium">Loading assignment portal...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="max-w-md w-full p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center shadow-lg">
          <div className="w-12 h-12 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-600 mx-auto flex items-center justify-center mb-4">
            <Lock className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Assignment Portal Locked</h2>
          <p className="text-xs text-slate-500 mb-6">{error}</p>
          <Link
            href={`/chapters/${chapterId}/quiz`}
            className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold"
          >
            <span>Pass Chapter Quiz (≥70%)</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  const title = language === 'hi' && assignmentData.title_hi ? assignmentData.title_hi : assignmentData.title;
  const desc = language === 'hi' && assignmentData.description_hi ? assignmentData.description_hi : assignmentData.description;
  const instructions = language === 'hi' && assignmentData.instructions_hi ? assignmentData.instructions_hi : assignmentData.instructions;
  const submission = assignmentData.user_submission;

  return (
    <div className="flex-1 w-full p-4 sm:p-6 lg:p-8">
      
      {/* Breadcrumb */}
      <div className="flex items-center justify-between pb-4 mb-6 border-b border-slate-200 dark:border-slate-800">
        <div>
          <Link
            href={`/chapters/${chapterId}`}
            className="inline-flex items-center space-x-1.5 text-xs text-slate-500 hover:text-blue-600 transition-colors mb-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Chapter Module</span>
          </Link>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white flex items-center space-x-2.5">
            <FileCheck className="w-6 h-6 text-purple-600 dark:text-purple-400" />
            <span>{title}</span>
          </h1>
        </div>

        <span className="text-xs font-semibold px-3 py-1.5 rounded-xl bg-purple-50 dark:bg-purple-950 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800">
          Max: {assignmentData.max_score} Pts
        </span>
      </div>

      {/* Description & Detailed Instructions Card */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm mb-6 space-y-4">
        <div>
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
            Assignment Overview
          </h3>
          <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
            {desc}
          </p>
        </div>

        <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60">
          <h4 className="text-xs font-bold text-purple-600 dark:text-purple-400 uppercase tracking-wider mb-2">
            Submission Instructions
          </h4>
          <div className="text-xs text-slate-600 dark:text-slate-300 space-y-2 whitespace-pre-line leading-relaxed">
            {instructions}
          </div>
        </div>
      </div>

      {/* Current Submission Status if any */}
      {submission && (
        <div className={`p-6 rounded-2xl mb-6 border shadow-sm ${
          submission.status === 'approved'
            ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800'
            : submission.status === 'rejected'
            ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-300 dark:border-rose-800'
            : 'bg-blue-50 dark:bg-blue-950/40 border-blue-300 dark:border-blue-800'
        }`}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
            <div className="flex items-center space-x-3">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-white ${
                submission.status === 'approved'
                  ? 'bg-emerald-600'
                  : submission.status === 'rejected'
                  ? 'bg-rose-600'
                  : 'bg-blue-600'
              }`}>
                {submission.status === 'approved' ? (
                  <CheckCircle2 className="w-6 h-6" />
                ) : (
                  <Clock className="w-6 h-6" />
                )}
              </div>
              <div>
                <div className="text-xs text-slate-500 uppercase font-semibold">Active Submission</div>
                <div className="text-base font-bold text-slate-900 dark:text-white capitalize">
                  Status: {submission.status}
                </div>
              </div>
            </div>

            <div className="text-xs text-slate-500">
              Submitted on: {new Date(submission.created_at).toLocaleString()}
            </div>
          </div>

          <div className="p-3 rounded-xl bg-white/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 text-xs flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <FileText className="w-4 h-4 text-purple-500" />
              <span className="font-semibold text-slate-800 dark:text-slate-200">{submission.file_name}</span>
              <span className="text-slate-400">({(submission.file_size / 1024).toFixed(1)} KB)</span>
            </div>
            <a
              href={`/api/assignments/download/${submission.id}`}
              className="text-blue-600 dark:text-blue-400 font-bold hover:underline"
              target="_blank"
              rel="noreferrer"
            >
              Download File
            </a>
          </div>

          {/* Instructor Feedback */}
          {submission.admin_feedback && (
            <div className="mt-4 p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs">
              <div className="font-bold text-purple-600 dark:text-purple-400 flex items-center space-x-1.5 mb-1">
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Instructor Review Feedback:</span>
              </div>
              <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                {submission.admin_feedback}
              </p>
            </div>
          )}

          {submission.status === 'approved' && (
            <div className="mt-4 p-3 rounded-xl bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-200 text-xs font-semibold flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Chapter officially completed! Next chapter has unlocked in your dashboard.</span>
            </div>
          )}
        </div>
      )}

      {/* Upload Box (Allowed if not approved or if rejected) */}
      {(!submission || submission.status !== 'approved') && (
        <form onSubmit={handleUpload} className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-2">
            {submission ? 'Upload Revised Document' : t('uploadAssignment')}
          </h3>
          <p className="text-xs text-slate-500 mb-4">{t('acceptedFormats')}</p>

          <div
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-purple-500 rounded-2xl p-8 text-center cursor-pointer transition-colors bg-slate-50/50 dark:bg-slate-800/30 mb-4"
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept=".pdf,.docx,.jpg,.jpeg,.png,.zip"
              className="hidden"
            />
            <UploadCloud className="w-10 h-10 text-purple-500 mx-auto mb-2" />
            {selectedFile ? (
              <div className="text-xs">
                <span className="font-bold text-purple-600 dark:text-purple-400">{selectedFile.name}</span>
                <span className="text-slate-400 ml-2">({(selectedFile.size / 1024).toFixed(1)} KB)</span>
              </div>
            ) : (
              <div>
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">{t('dragDropFiles')}</p>
                <p className="text-[11px] text-slate-400 mt-1">PDF, Word DOCX, PNG, JPG or ZIP</p>
              </div>
            )}
          </div>

          <div className="mb-4">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Submission Notes / Comments (Optional)
            </label>
            <textarea
              value={submissionNotes}
              onChange={(e) => setSubmissionNotes(e.target.value)}
              placeholder="Include notes about your simulation parameters, assumptions, or questions for the instructor..."
              rows={3}
              className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>

          <button
            type="submit"
            disabled={!selectedFile || uploading}
            className="w-full py-3 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs shadow-md shadow-purple-600/20 disabled:opacity-50 transition-all flex items-center justify-center space-x-2"
          >
            <UploadCloud className="w-4 h-4" />
            <span>{uploading ? 'Submitting File...' : 'Submit Assignment for Evaluation'}</span>
          </button>
        </form>
      )}

    </div>
  );
}
