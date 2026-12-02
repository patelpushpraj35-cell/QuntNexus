'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { apiRequest } from '@/lib/api';
import { QuantumDiagramViewer } from '@/components/diagrams/QuantumDiagramViewer';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle,
  Circle,
  HelpCircle,
  FileCheck,
  BookOpen,
  Award,
  Layers,
  Sparkles,
  Lock,
  ChevronRight,
  Lightbulb
} from 'lucide-react';

const QuantumExpertChat = dynamic(
  () => import('@/components/QuantumExpertChat').then((module) => module.QuantumExpertChat),
  { ssr: false }
);

export default function ChapterDetailPage() {
  const params = useParams();
  const chapterId = params.id as string;
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const { t, language } = useLanguage();

  const [chapter, setChapter] = useState<any>(null);
  const [selectedSubIndex, setSelectedSubIndex] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [completing, setCompleting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [tutorOpen, setTutorOpen] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
      return;
    }
    if (chapterId) {
      fetchChapterDetails();
    }
  }, [chapterId, user, authLoading]);

  const fetchChapterDetails = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await apiRequest(`/api/chapters/${chapterId}`);
      setChapter(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load chapter');
    } finally {
      setLoading(false);
    }
  };

  const handleMarkComplete = async (subchapterId: number) => {
    try {
      setCompleting(true);
      await apiRequest(`/api/chapters/subchapter/${subchapterId}/complete`, {
        method: 'POST'
      });
      await fetchChapterDetails();
    } catch (err: any) {
      alert(err.message || 'Failed to update progress');
    } finally {
      setCompleting(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-[70vh]">
        <div className="flex flex-col items-center space-y-3">
          <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-slate-500 font-medium">Opening quantum chapter module...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="max-w-md w-full p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center shadow-lg">
          <div className="w-12 h-12 rounded-full bg-red-100 dark:bg-red-950/60 text-red-600 mx-auto flex items-center justify-center mb-4">
            <Lock className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Access Restricted</h2>
          <p className="text-xs text-slate-500 mb-6">{error}</p>
          <Link
            href="/chapters"
            className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to All Chapters</span>
          </Link>
        </div>
      </div>
    );
  }

  const subchapters = chapter.subchapters_full || [];
  const currentSub = subchapters[selectedSubIndex] || subchapters[0] || {};
  const isCurrentCompleted = currentSub.is_completed;

  const title = language === 'hi' && chapter.title_hi ? chapter.title_hi : chapter.title;
  const desc = language === 'hi' && chapter.description_hi ? chapter.description_hi : chapter.description;
  const subTitle = language === 'hi' && currentSub.title_hi ? currentSub.title_hi : currentSub.title;
  const subContent = language === 'hi' && currentSub.content_hi ? currentSub.content_hi : currentSub.content;
  const concepts = (language === 'hi' && currentSub.important_concepts_hi?.length > 0)
    ? currentSub.important_concepts_hi
    : (currentSub.important_concepts || []);
  const objectives = (language === 'hi' && chapter.learning_objectives_hi?.length > 0)
    ? chapter.learning_objectives_hi
    : (chapter.learning_objectives || []);

  return (
    <div className="flex-1 flex flex-col min-h-[calc(100vh-4rem)]">
      
      {/* Top Breadcrumb Nav Bar */}
      <div className="border-b border-indigo-100 dark:border-slate-800 bg-white/80 dark:bg-slate-900/40 backdrop-blur-md px-4 sm:px-8 py-3 flex items-center justify-between text-xs">
        <div className="flex items-center space-x-2 text-slate-500">
          <Link href="/chapters" className="hover:text-indigo-600 transition-colors flex items-center space-x-1 font-medium">
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Chapters</span>
          </Link>
          <span>/</span>
          <span className="font-bold text-slate-900 dark:text-white truncate max-w-xs sm:max-w-md">
            Chapter {chapter.chapter_number}: {title}
          </span>
        </div>

        <div className="flex items-center space-x-2.5">
          <Link
            href={`/chapters/${chapter.id}/quiz`}
            className="flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 font-semibold border border-indigo-200 dark:border-indigo-900 hover:bg-indigo-100 transition-colors"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>{t('takeQuiz')}</span>
          </Link>
          
          <Link
            href={`/chapters/${chapter.id}/assignment`}
            className="flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl bg-violet-50 dark:bg-violet-950 text-violet-700 dark:text-violet-300 font-semibold border border-violet-200 dark:border-violet-900 hover:bg-violet-100 transition-colors"
          >
            <FileCheck className="w-3.5 h-3.5" />
            <span>{t('viewAssignment')}</span>
          </Link>
        </div>
      </div>

      {/* 3-Pane Responsive Layout */}
      <div className="flex-1 flex flex-col lg:flex-row w-full">
        
        {/* Left Pane: Subchapters Navigation (64) */}
        <aside className="w-full lg:w-72 border-r border-indigo-100 dark:border-slate-800 bg-white/65 dark:bg-slate-900/30 p-4 lg:p-6 flex-shrink-0">
          <div className="mb-4">
            <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Curriculum Navigation
            </span>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white mt-1">
              Chapter {chapter.chapter_number} Modules
            </h3>
          </div>

          <div className="space-y-1.5">
            {subchapters.map((sub: any, idx: number) => {
              const isActive = idx === selectedSubIndex;
              return (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => setSelectedSubIndex(idx)}
                  className={`w-full text-left p-3 rounded-xl text-xs font-medium transition-all flex items-start space-x-2.5 ${
                    isActive
                      ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-semibold shadow-md shadow-indigo-500/20'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-indigo-50/80 dark:hover:bg-slate-800'
                  }`}
                >
                  <span className="mt-0.5">
                    {sub.is_completed ? (
                      <CheckCircle className={`w-4 h-4 ${isActive ? 'text-white' : 'text-emerald-500'}`} />
                    ) : (
                      <Circle className={`w-4 h-4 ${isActive ? 'text-white/60' : 'text-slate-400'}`} />
                    )}
                  </span>
                  <div>
                    <div className="text-[11px] opacity-80">Module {sub.subchapter_number}</div>
                    <div className="line-clamp-1">{language === 'hi' && sub.title_hi ? sub.title_hi : sub.title}</div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Quick Quiz / Assignment Progress Pill */}
          <div className="mt-6 p-3.5 rounded-xl bg-slate-100 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 text-xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Quiz Status:</span>
              <span className={`font-semibold ${chapter.quiz_passed ? 'text-emerald-500' : 'text-amber-500'}`}>
                {chapter.quiz_passed ? 'Passed (≥70%)' : 'Pending'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Assignment:</span>
              <span className={`font-semibold ${chapter.assignment_approved ? 'text-emerald-500' : 'text-indigo-500'}`}>
                {chapter.assignment_approved ? 'Approved' : (chapter.assignment_submitted ? 'Submitted' : 'Pending')}
              </span>
            </div>
          </div>
        </aside>

        {/* Center Pane: Main Learning Content */}
        <section className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
          
          {/* Subchapter Title Header */}
          <div className="pb-6 mb-6 border-b border-slate-200 dark:border-slate-800">
            <div className="text-xs font-bold text-blue-600 dark:text-blue-400 mb-1">
              Module {currentSub.subchapter_number}
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              {subTitle}
            </h1>
          </div>

          {/* Educational Content */}
          <div className="prose dark:prose-invert max-w-none text-slate-800 dark:text-slate-200 leading-relaxed text-sm sm:text-base space-y-4">
            <div
              dangerouslySetInnerHTML={{
                __html: subContent?.replace(/\n\n/g, '<br/><br/>').replace(/### (.*?)\n/g, '<h3 class="text-lg font-bold text-slate-900 dark:text-white mt-4 mb-2">$1</h3>') || ''
              }}
            />
          </div>

          {/* Interactive Quantum Diagram if configured */}
          {currentSub.diagram_type && (
            <QuantumDiagramViewer
              type={currentSub.diagram_type}
              data={currentSub.diagram_data}
            />
          )}

          {/* Bottom Action Bar: Previous, Mark Complete, Next */}
          <div className="mt-10 pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
            <button
              onClick={() => setSelectedSubIndex(Math.max(0, selectedSubIndex - 1))}
              disabled={selectedSubIndex === 0}
              className="px-4 py-2 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed flex items-center space-x-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{t('previous')}</span>
            </button>

            <button
              onClick={() => handleMarkComplete(currentSub.id)}
              disabled={completing || isCurrentCompleted}
              className={`px-5 py-2.5 rounded-xl text-xs font-bold flex items-center space-x-2 shadow-sm transition-all ${
                isCurrentCompleted
                  ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 cursor-default'
                  : 'bg-emerald-600 hover:bg-emerald-700 text-white'
              }`}
            >
              <CheckCircle className="w-4 h-4" />
              <span>{isCurrentCompleted ? t('completedSubchapter') : (completing ? 'Saving...' : t('markComplete'))}</span>
            </button>

            {selectedSubIndex < subchapters.length - 1 ? (
              <button
                onClick={() => setSelectedSubIndex(selectedSubIndex + 1)}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white flex items-center space-x-1.5"
              >
                <span>{t('next')}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <Link
                href={`/chapters/${chapter.id}/quiz`}
                className="px-5 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white flex items-center space-x-1.5 shadow-md shadow-blue-500/20"
              >
                <span>{t('takeQuiz')}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            )}
          </div>

        </section>

        {/* Right Pane: Important Concepts, Objectives & Summary (72) */}
        <aside className="w-full lg:w-80 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/30 p-4 lg:p-6 flex-shrink-0 space-y-6">
          <button
            onClick={() => setTutorOpen(true)}
            className="w-full flex items-center justify-center space-x-2 py-3 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 text-white text-xs font-bold"
          >
            <Sparkles className="w-4 h-4" />
            <span>Explain this topic with Quantum Expert</span>
          </button>
          
          {/* Important Concepts */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-3 flex items-center space-x-1.5">
              <Lightbulb className="w-4 h-4 text-amber-500" />
              <span>{t('importantConcepts')}</span>
            </h4>
            <div className="flex flex-wrap gap-1.5">
              {concepts.map((concept: string, idx: number) => (
                <span
                  key={idx}
                  className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[11px] font-medium text-slate-700 dark:text-slate-300"
                >
                  {concept}
                </span>
              ))}
            </div>
          </div>

          {/* Learning Objectives */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-3 flex items-center space-x-1.5">
              <Sparkles className="w-4 h-4 text-blue-500" />
              <span>{t('objectives')}</span>
            </h4>
            <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-400">
              {objectives.map((obj: string, idx: number) => (
                <li key={idx} className="flex items-start space-x-2">
                  <span className="text-blue-500 font-bold">•</span>
                  <span>{obj}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Next Steps: Quiz & Assignment CTAs */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-slate-900 dark:to-indigo-950 border border-blue-100 dark:border-indigo-900/40 space-y-3">
            <h4 className="text-xs font-bold text-blue-900 dark:text-blue-300 uppercase tracking-wider">
              Assessment Progression
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Pass the chapter quiz with ≥70% score to unlock the mandatory assignment.
            </p>

            <Link
              href={`/chapters/${chapter.id}/quiz`}
              className="w-full flex items-center justify-center space-x-2 py-2.5 px-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-sm transition-colors"
            >
              <HelpCircle className="w-4 h-4" />
              <span>{t('takeQuiz')}</span>
            </Link>

            <Link
              href={`/chapters/${chapter.id}/assignment`}
              className="w-full flex items-center justify-center space-x-2 py-2.5 px-3 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold shadow-sm transition-colors"
            >
              <FileCheck className="w-4 h-4" />
              <span>{t('viewAssignment')}</span>
            </Link>
          </div>

        </aside>

        {tutorOpen && (
          <div className="fixed inset-0 z-50 bg-slate-950/50 p-3 sm:p-8 flex items-center justify-center" onClick={() => setTutorOpen(false)}>
            <div className="w-full max-w-3xl relative" onClick={event => event.stopPropagation()}>
              <button onClick={() => setTutorOpen(false)} className="absolute -top-3 -right-3 z-10 w-8 h-8 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200">×</button>
              <QuantumExpertChat
                chapterId={chapter.id}
                subchapterId={currentSub.id}
                topic={subTitle}
                compact
              />
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
