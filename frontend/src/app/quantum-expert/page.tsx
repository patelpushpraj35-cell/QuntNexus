'use client';

import React from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { QuantumExpertChat } from '@/components/QuantumExpertChat';

export default function QuantumExpertPage() {
  return (
    <div className="flex-1 flex w-full">
      <Sidebar />
      <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
        <div className="pb-5 mb-6 border-b border-indigo-100 dark:border-slate-800">
          <div className="section-label">AI Quantum Tutor</div>
          <h1 className="section-title">Quantum Expert</h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
            Your personalized quantum computing tutor for concepts, circuits, math, and Qiskit code.
          </p>
        </div>
        <QuantumExpertChat />
      </main>
    </div>
  );
}
