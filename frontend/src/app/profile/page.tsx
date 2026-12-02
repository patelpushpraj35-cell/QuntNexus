'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { useTheme } from '@/context/ThemeContext';
import { Sidebar } from '@/components/layout/Sidebar';
import { apiRequest } from '@/lib/api';
import { User, Settings, Save, CheckCircle2 } from 'lucide-react';

export default function ProfilePage() {
  const { user, loading: authLoading, refreshUser } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const router = useRouter();

  const [fullName, setFullName] = useState<string>('');
  const [phoneNumber, setPhoneNumber] = useState<string>('');
  const [bio, setBio] = useState<string>('');
  const [saving, setSaving] = useState<boolean>(false);
  const [savedSuccess, setSavedSuccess] = useState<boolean>(false);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
      return;
    }
    if (user) {
      setFullName(user.full_name || '');
      setPhoneNumber(user.phone_number || '');
      setBio(user.bio || '');
    }
  }, [user, authLoading]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      await apiRequest('/api/auth/profile', {
        method: 'PUT',
        body: JSON.stringify({
          full_name: fullName,
          phone_number: phoneNumber,
          bio: bio,
          preferred_language: language,
          preferred_theme: theme
        })
      });
      await refreshUser();
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch (err: any) {
      alert(err.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex-1 flex w-full">
      <Sidebar />

      <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
        <div className="pb-6 mb-6 border-b border-indigo-100 dark:border-slate-800">
          <div className="section-label">Account &amp; Preferences</div>
          <h1 className="section-title">
            {t('profile')} &amp; {t('settings')}
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
            Manage your personal credentials, contact info, language preferences, and interface theme.
          </p>
        </div>

        {savedSuccess && (
          <div className="mb-6 p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 text-xs font-semibold flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>Profile and preferences updated successfully!</span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Left Column: Profile Card */}
          <div className="card p-6 text-center flex flex-col items-center">
            <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-indigo-600 via-violet-600 to-cyan-500 text-white flex items-center justify-center font-bold text-2xl shadow-lg shadow-indigo-500/25 mb-4">
              {user?.full_name?.charAt(0).toUpperCase() || 'U'}
            </div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">{user?.full_name}</h2>
            <p className="text-xs text-slate-500 mb-3">{user?.email}</p>

            <span className="badge-indigo uppercase tracking-wider">
              {user?.role} Account
            </span>

            <div className="mt-6 w-full pt-6 border-t border-indigo-100 dark:border-slate-800 text-left space-y-2.5 text-xs">
              <div className="flex justify-between text-slate-500">
                <span>Account ID:</span>
                <span className="font-mono text-slate-800 dark:text-slate-200 font-bold">#{user?.id}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Level Standing:</span>
                <span className="font-bold text-indigo-600 dark:text-indigo-400">Level {user?.current_level}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Total XP:</span>
                <span className="font-bold text-slate-800 dark:text-slate-200">{user?.xp} XP</span>
              </div>
            </div>
          </div>

          {/* Right Column: Edit Profile Form & Settings */}
          <div className="md:col-span-2 space-y-6">
            <form onSubmit={handleSaveProfile} className="card p-6 space-y-4">
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center space-x-2">
                <User className="w-4 h-4 text-indigo-600" />
                <span>Personal Information</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="input"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Phone Number
                  </label>
                  <input
                    type="text"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="input"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Email Address (Read-only)
                </label>
                <input
                  type="email"
                  disabled
                  value={user?.email || ''}
                  className="input opacity-60 cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Bio / Research Interests
                </label>
                <textarea
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  rows={3}
                  placeholder="Tell us about your background in physics, engineering, or computing..."
                  className="input"
                />
              </div>

              {/* Preferences: Language & Theme */}
              <div className="pt-4 border-t border-indigo-100 dark:border-slate-800">
                <h4 className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider mb-3 flex items-center space-x-1.5">
                  <Settings className="w-3.5 h-3.5" />
                  <span>Platform Preferences</span>
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      Preferred Language
                    </label>
                    <select
                      value={language}
                      onChange={(e) => setLanguage(e.target.value as any)}
                      className="input"
                    >
                      <option value="en">English (US/UK)</option>
                      <option value="hi">हिन्दी (Hindi)</option>
                      <option value="hi-en">Hi-En (Hinglish)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      Visual Interface Theme
                    </label>
                    <select
                      value={theme}
                      onChange={(e) => {
                        if (e.target.value !== theme) toggleTheme();
                      }}
                      className="input"
                    >
                      <option value="light">Light Quantum Theme (Recommended)</option>
                      <option value="dark">Dark Theme</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="btn-primary"
                >
                  <Save className="w-4 h-4" />
                  <span>{saving ? 'Saving...' : 'Save Profile & Settings'}</span>
                </button>
              </div>
            </form>
          </div>

        </div>
      </main>
    </div>
  );
}
