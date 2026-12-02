'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { Sidebar } from '@/components/layout/Sidebar';
import { apiRequest } from '@/lib/api';
import {
  Play,
  RotateCcw,
  Code2,
  Cpu,
  Layers,
  Sparkles,
  BarChart3,
  Terminal,
  Activity,
  Compass,
  FileCode,
  Save,
  CheckCircle2,
  Trash2
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell
} from 'recharts';
import { QuantumExpertChat } from '@/components/QuantumExpertChat';

interface Gate {
  type: string;
  target: number;
  control?: number;
  step: number;
}

const AVAILABLE_GATES = [
  { name: 'H', desc: 'Hadamard (Superposition)', color: 'bg-indigo-600 hover:bg-indigo-500' },
  { name: 'X', desc: 'Pauli-X (NOT Gate)', color: 'bg-blue-600 hover:bg-blue-500' },
  { name: 'Y', desc: 'Pauli-Y (Bit+Phase)', color: 'bg-cyan-600 hover:bg-cyan-500' },
  { name: 'Z', desc: 'Pauli-Z (Phase Flip)', color: 'bg-teal-600 hover:bg-teal-500' },
  { name: 'S', desc: 'Phase Gate (pi/2)', color: 'bg-violet-600 hover:bg-violet-500' },
  { name: 'T', desc: 'pi/8 Gate (pi/4)', color: 'bg-purple-600 hover:bg-purple-500' },
  { name: 'CNOT', desc: 'Controlled NOT', color: 'bg-emerald-600 hover:bg-emerald-500' },
  { name: 'SWAP', desc: 'Swap Two Qubits', color: 'bg-amber-600 hover:bg-amber-500' },
  { name: 'M', desc: 'Measure Qubit', color: 'bg-rose-600 hover:bg-rose-500' },
];

export default function QuantumLabPage() {
  const { user } = useAuth();
  const { t } = useLanguage();

  // Mode: Circuit Builder vs Code Editor
  const [activeTab, setActiveTab] = useState<'builder' | 'code'>('builder');

  // Circuit Builder State
  const [numQubits, setNumQubits] = useState<number>(2);
  const [shots, setShots] = useState<number>(1024);
  const [selectedGate, setSelectedGate] = useState<string>('H');
  const [cnotControl, setCnotControl] = useState<number>(0);
  const [circuitGates, setCircuitGates] = useState<Gate[]>([
    { type: 'H', target: 0, step: 0 },
    { type: 'CNOT', control: 0, target: 1, step: 1 }
  ]);

  // Code Editor State
  const [codeLanguage, setCodeLanguage] = useState<'python' | 'qasm'>('python');
  const [codeContent, setCodeContent] = useState<string>(
    "# Bell state using supported circuit commands\nqc = QuantumCircuit(2)\nqc.h(0)\nqc.cx(0, 1)\nqc.measure_all()\nqc.draw()\n"
  );
  const [prebuiltTemplates, setPrebuiltTemplates] = useState<any>({});

  // Simulation Results
  const [simResults, setSimResults] = useState<any>(null);
  const [running, setRunning] = useState<boolean>(false);
  const [activeResultsTab, setActiveResultsTab] = useState<'probs' | 'statevector' | 'bloch' | 'console'>('probs');
  const [tutorOpen, setTutorOpen] = useState(false);

  useEffect(() => {
    fetchTemplates();
  }, []);

  const fetchTemplates = async () => {
    try {
      const data = await apiRequest('/api/quantum-lab/experiments/prebuilt');
      setPrebuiltTemplates(data);
    } catch (e) {
      console.error(e);
    }
  };

  const handlePlaceGate = (qubitIdx: number, stepIdx: number) => {
    // If gate already exists on this qubit and step, remove it
    const existingIdx = circuitGates.findIndex(g => (g.target === qubitIdx || g.control === qubitIdx) && g.step === stepIdx);
    if (existingIdx >= 0) {
      setCircuitGates(circuitGates.filter((_, idx) => idx !== existingIdx));
      return;
    }

    if (selectedGate === 'CNOT' || selectedGate === 'SWAP') {
      if (cnotControl === qubitIdx) {
        alert("Control and target qubits cannot be the same!");
        return;
      }
      setCircuitGates([
        ...circuitGates,
        { type: selectedGate, control: cnotControl, target: qubitIdx, step: stepIdx }
      ]);
    } else {
      setCircuitGates([
        ...circuitGates,
        { type: selectedGate, target: qubitIdx, step: stepIdx }
      ]);
    }
  };

  const handleRunCircuit = async () => {
    try {
      setRunning(true);
      const res = await apiRequest('/api/quantum-lab/run-circuit', {
        method: 'POST',
        body: JSON.stringify({
          num_qubits: numQubits,
          gates: circuitGates,
          shots: shots
        })
      });
      setSimResults(res);
    } catch (err: any) {
      alert(err.message || 'Simulation error');
    } finally {
      setRunning(false);
    }
  };

  const handleRunCode = async () => {
    try {
      setRunning(true);
      const res = await apiRequest('/api/quantum-lab/run-code', {
        method: 'POST',
        body: JSON.stringify({
          code: codeContent,
          language: codeLanguage,
          shots: shots
        })
      });
      setSimResults(res);
      setActiveResultsTab('console');
    } catch (err: any) {
      alert(err.message || 'Code execution error');
    } finally {
      setRunning(false);
    }
  };

  const loadPrebuiltExperiment = (key: string) => {
    const exp = prebuiltTemplates[key];
    if (!exp) return;
    setNumQubits(exp.num_qubits || 2);
    setCircuitGates(exp.gates || []);
    setCodeContent(codeLanguage === 'qasm' ? exp.qasm_code : exp.python_code);
  };

  // Prepare chart data
  const probChartData = simResults?.probabilities
    ? Object.entries(simResults.probabilities).map(([state, prob]) => ({
        state: `|${state}⟩`,
        probability: Number(prob),
        counts: simResults.counts?.[state] || 0
      }))
    : [];

  return (
    <div className="flex-1 flex w-full">
      <Sidebar />

      <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 mb-6 border-b border-slate-200 dark:border-slate-800 gap-4">
          <div>
            <div className="inline-flex items-center space-x-2 text-xs font-semibold px-2.5 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400 mb-2 border border-blue-200 dark:border-blue-900">
              <Cpu className="w-3.5 h-3.5" />
              <span>NumPy Statevector Simulator</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              {t('quantumLab')}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500">
              Build circuits or run the supported Python circuit commands and OpenQASM 2.0 subset.
            </p>
          </div>

          {/* Tab Switcher: Builder vs Code */}
          <div className="flex items-center space-x-2 bg-slate-100 dark:bg-slate-800/80 p-1 rounded-xl border border-slate-200 dark:border-slate-700/60">
            <button
              onClick={() => setActiveTab('builder')}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                activeTab === 'builder'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Cpu className="w-4 h-4" />
              <span>{t('circuitBuilder')}</span>
            </button>
            <button
              onClick={() => setActiveTab('code')}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                activeTab === 'code'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Code2 className="w-4 h-4" />
              <span>{t('codeEditor')}</span>
            </button>
          </div>
          <button
            onClick={() => setTutorOpen(true)}
            className="flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold"
          >
            <Sparkles className="w-4 h-4" />
            <span>Ask Quantum Expert</span>
          </button>
        </div>

        {/* Prebuilt Templates Selector */}
        <div className="mb-6 p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center space-x-1.5">
            <Sparkles className="w-4 h-4 text-amber-500" />
            <span>Beginner-Friendly Prebuilt Experiments</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              { key: 'qubit', label: '1. Create a Qubit' },
              { key: 'hadamard', label: '2. Hadamard Gate' },
              { key: 'entanglement', label: '3. Create Entanglement' },
              { key: 'bell_state', label: '4. Bell State' },
              { key: 'teleportation', label: '5. Quantum Teleportation' },
              { key: 'grover', label: "6. Grover's Demo" },
            ].map(item => (
              <button
                key={item.key}
                onClick={() => loadPrebuiltExperiment(item.key)}
                className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-950/50 hover:text-blue-600 dark:hover:text-blue-400 text-xs font-semibold text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 transition-colors"
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* WORKSPACE AREA */}
        {activeTab === 'builder' ? (
          <div className="space-y-6">
            
            {/* Top Toolbar: Gate Palette & Qubit Controls */}
            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-wrap items-center justify-between gap-4">
              
              {/* Gate selector */}
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs font-bold text-slate-500 mr-2">Select Gate:</span>
                {AVAILABLE_GATES.map((g) => (
                  <button
                    key={g.name}
                    onClick={() => setSelectedGate(g.name)}
                    className={`w-9 h-9 rounded-xl font-mono text-xs font-bold text-white transition-all ${g.color} ${
                      selectedGate === g.name ? 'ring-2 ring-white scale-105 shadow-md' : 'opacity-80'
                    }`}
                    title={g.desc}
                  >
                    {g.name}
                  </button>
                ))}
              </div>

              {/* Multi-qubit CNOT control selector if active */}
              {(selectedGate === 'CNOT' || selectedGate === 'SWAP') && (
                <div className="flex items-center space-x-2 text-xs">
                  <span className="text-slate-500 font-semibold">Control Qubit:</span>
                  <select
                    value={cnotControl}
                    onChange={(e) => setCnotControl(Number(e.target.value))}
                    className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono text-xs"
                  >
                    {Array.from({ length: numQubits }).map((_, i) => (
                      <option key={i} value={i}>q[{i}]</option>
                    ))}
                  </select>
                </div>
              )}

              {/* Circuit Controls: Qubits count, Reset & Run */}
              <div className="flex items-center space-x-3">
                <div className="flex items-center space-x-1.5 text-xs">
                  <span className="text-slate-500">Qubits:</span>
                  <select
                    value={numQubits}
                    onChange={(e) => setNumQubits(Number(e.target.value))}
                    className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold"
                  >
                    {[1, 2, 3, 4, 5].map(n => (
                      <option key={n} value={n}>{n} Qubits</option>
                    ))}
                  </select>
                </div>

                <button
                  onClick={() => setCircuitGates([])}
                  className="p-2 rounded-xl text-slate-500 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40 border border-slate-200 dark:border-slate-700 transition-colors"
                  title="Clear all gates"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>

                <button
                  onClick={handleRunCircuit}
                  disabled={running}
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md shadow-blue-500/20 disabled:opacity-50 flex items-center space-x-1.5 transition-all"
                >
                  <Play className="w-3.5 h-3.5 fill-white" />
                  <span>{running ? 'Simulating...' : t('runCircuit')}</span>
                </button>
              </div>

            </div>

            {/* Interactive Circuit Grid Workspace */}
            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 text-white shadow-xl overflow-x-auto">
              <div className="min-w-[650px] space-y-6">
                {Array.from({ length: numQubits }).map((_, qIdx) => (
                  <div key={qIdx} className="flex items-center space-x-4">
                    
                    {/* Qubit Label */}
                    <div className="w-16 font-mono text-xs font-bold text-indigo-400 flex items-center space-x-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-indigo-500 animate-pulse" />
                      <span>q[{qIdx}]</span>
                    </div>

                    {/* Step Slots across wire */}
                    <div className="flex-1 flex items-center relative">
                      {/* Horizontal Wire Line */}
                      <div className="absolute left-0 right-0 h-0.5 bg-slate-700 z-0" />

                      {/* 8 Execution Step Slots */}
                      <div className="relative z-10 flex-1 grid grid-cols-8 gap-3">
                        {Array.from({ length: 8 }).map((_, stepIdx) => {
                          const gateOnSlot = circuitGates.find(
                            g => (g.target === qIdx || g.control === qIdx) && g.step === stepIdx
                          );

                          return (
                            <button
                              key={stepIdx}
                              onClick={() => handlePlaceGate(qIdx, stepIdx)}
                              className={`h-11 rounded-xl font-mono text-xs font-bold border transition-all flex items-center justify-center ${
                                gateOnSlot
                                  ? gateOnSlot.control === qIdx
                                    ? 'bg-emerald-600 text-white border-emerald-400 shadow-md'
                                    : 'bg-blue-600 text-white border-blue-400 shadow-md'
                                  : 'bg-slate-950/80 hover:bg-slate-800 border-slate-800 hover:border-slate-600 text-slate-500'
                              }`}
                            >
                              {gateOnSlot ? (
                                gateOnSlot.control === qIdx ? '● (Ctrl)' : gateOnSlot.type
                              ) : (
                                <span className="opacity-0 hover:opacity-100 text-[10px] text-slate-400">+</span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="w-10 text-right font-mono text-xs text-slate-600">[M]</div>
                  </div>
                ))}
              </div>

              <div className="mt-4 pt-4 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
                <span>Tip: Click any slot to place the selected gate. Click an existing gate to remove it.</span>
                <span className="font-mono text-indigo-400">{circuitGates.length} Gates in Circuit</span>
              </div>
            </div>

          </div>
        ) : (
          /* CODE EDITOR VIEW */
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <span className="text-xs font-semibold text-slate-500">Language:</span>
                <button
                  onClick={() => setCodeLanguage('python')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold ${
                    codeLanguage === 'python'
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  Python (Circuit Commands)
                </button>
                <button
                  onClick={() => setCodeLanguage('qasm')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold ${
                    codeLanguage === 'qasm'
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  OpenQASM 2.0
                </button>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setCodeContent('')}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-white"
                >
                  Clear
                </button>
                <button
                  onClick={handleRunCode}
                  disabled={running}
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md shadow-blue-500/20 flex items-center space-x-1.5"
                >
                  <Play className="w-3.5 h-3.5 fill-white" />
                  <span>{running ? 'Executing Code...' : t('runCode')}</span>
                </button>
              </div>
            </div>

            {/* Code Editor Textarea */}
            <div className="rounded-2xl bg-slate-950 border border-slate-800 p-4 font-mono text-xs text-slate-200 shadow-xl">
              <textarea
                value={codeContent}
                onChange={(e) => setCodeContent(e.target.value)}
                rows={14}
                className="w-full bg-transparent border-0 text-slate-200 focus:outline-none resize-none font-mono text-sm leading-relaxed"
                placeholder="# Example: qc = QuantumCircuit(2)&#10;qc.h(0)&#10;qc.cx(0, 1)"
              />
            </div>
          </div>
        )}

        {/* RESULTS & TELEMETRY SECTION */}
        <div className="mt-8 p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 mb-4 border-b border-slate-200 dark:border-slate-800 gap-3">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center space-x-2">
                <Activity className="w-5 h-5 text-indigo-500" />
                <span>Quantum Simulation Results & Analytics</span>
              </h3>
              {simResults && (
                <p className="text-xs text-slate-400">
                  Execution completed in {simResults.execution_time_ms} ms with {shots} shots
                </p>
              )}
            </div>

            {/* Sub-tabs */}
            <div className="flex items-center space-x-1.5 text-xs font-semibold bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
              <button
                onClick={() => setActiveResultsTab('probs')}
                className={`px-3 py-1.5 rounded-lg ${
                  activeResultsTab === 'probs'
                    ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-sm font-bold'
                    : 'text-slate-500'
                }`}
              >
                Probabilities & Counts
              </button>
              <button
                onClick={() => setActiveResultsTab('statevector')}
                className={`px-3 py-1.5 rounded-lg ${
                  activeResultsTab === 'statevector'
                    ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-sm font-bold'
                    : 'text-slate-500'
                }`}
              >
                Statevector
              </button>
              <button
                onClick={() => setActiveResultsTab('bloch')}
                className={`px-3 py-1.5 rounded-lg ${
                  activeResultsTab === 'bloch'
                    ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-sm font-bold'
                    : 'text-slate-500'
                }`}
              >
                Bloch Vectors
              </button>
              <button
                onClick={() => setActiveResultsTab('console')}
                className={`px-3 py-1.5 rounded-lg ${
                  activeResultsTab === 'console'
                    ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-sm font-bold'
                    : 'text-slate-500'
                }`}
              >
                Output Console
              </button>
            </div>
          </div>

          {!simResults ? (
            <div className="py-12 text-center text-xs text-slate-400">
              Run the circuit or execute code above to view statevector amplitudes, measurement histograms, and Bloch sphere vectors.
            </div>
          ) : (
            <div>
              {/* Tab 1: Probabilities Bar Chart */}
              {activeResultsTab === 'probs' && (
                <div>
                  <div className="h-64 w-full mb-4">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={probChartData}>
                        <XAxis dataKey="state" stroke="#94a3b8" fontSize={12} />
                        <YAxis stroke="#94a3b8" fontSize={12} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: '#0f172a',
                            borderColor: '#1e293b',
                            borderRadius: '0.75rem',
                            color: '#fff',
                            fontSize: '12px'
                          }}
                        />
                        <Bar dataKey="probability" fill="#6366f1" radius={[6, 6, 0, 0]}>
                          {probChartData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={index % 2 === 0 ? '#6366f1' : '#a855f7'} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
                    {probChartData.map((item) => (
                      <div key={item.state} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60">
                        <div className="font-bold text-slate-900 dark:text-white">{item.state}</div>
                        <div className="text-indigo-500 font-semibold">{(item.probability * 100).toFixed(1)}% prob</div>
                        <div className="text-slate-400 text-[11px]">{item.counts} counts</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Tab 2: Statevector Table */}
              {activeResultsTab === 'statevector' && (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs font-mono text-left">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400">
                        <th className="py-2 px-3">Basis State</th>
                        <th className="py-2 px-3">Real (Re)</th>
                        <th className="py-2 px-3">Imag (Im)</th>
                        <th className="py-2 px-3">Magnitude |α|</th>
                        <th className="py-2 px-3">Phase (rad)</th>
                        <th className="py-2 px-3">Probability |α|²</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {simResults.statevector?.map((row: any) => (
                        <tr key={row.basis_state} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                          <td className="py-2.5 px-3 font-bold text-blue-500">{row.basis_state}</td>
                          <td className="py-2.5 px-3 text-slate-700 dark:text-slate-300">{row.real}</td>
                          <td className="py-2.5 px-3 text-slate-700 dark:text-slate-300">{row.imag}</td>
                          <td className="py-2.5 px-3 text-slate-900 dark:text-white font-semibold">{row.magnitude}</td>
                          <td className="py-2.5 px-3 text-slate-400">{row.phase_rad}</td>
                          <td className="py-2.5 px-3 font-bold text-emerald-500">{(row.probability * 100).toFixed(1)}%</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Tab 3: Bloch Vectors */}
              {activeResultsTab === 'bloch' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 text-xs font-mono">
                  {simResults.bloch_vectors?.map((bv: any) => (
                    <div key={bv.qubit} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2">
                      <div className="font-bold text-sm text-indigo-500">Qubit q[{bv.qubit}] Bloch Vector</div>
                      <div className="flex justify-between"><span>⟨X⟩:</span> <span className="font-bold text-slate-800 dark:text-white">{bv.x}</span></div>
                      <div className="flex justify-between"><span>⟨Y⟩:</span> <span className="font-bold text-slate-800 dark:text-white">{bv.y}</span></div>
                      <div className="flex justify-between"><span>⟨Z⟩:</span> <span className="font-bold text-slate-800 dark:text-white">{bv.z}</span></div>
                      <div className="flex justify-between border-t border-slate-200 dark:border-slate-700 pt-1 text-slate-400">
                        <span>θ: {(bv.theta * (180/Math.PI)).toFixed(1)}°</span>
                        <span>φ: {(bv.phi * (180/Math.PI)).toFixed(1)}°</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Tab 4: Console Output */}
              {activeResultsTab === 'console' && (
                <div className="p-4 rounded-xl bg-slate-950 font-mono text-xs text-slate-200 border border-slate-800 whitespace-pre-wrap leading-relaxed">
                  {simResults.error ? (
                    <div className="text-rose-400 font-bold mb-2">Error: {simResults.error}</div>
                  ) : null}
                  {simResults.circuit_ascii && (
                    <div className="text-emerald-400 mb-3">{simResults.circuit_ascii}</div>
                  )}
                  {simResults.output_log || "Execution output stream is clear."}
                </div>
              )}
            </div>
          )}
        </div>

        {tutorOpen && (
          <div className="fixed inset-0 z-50 bg-slate-950/50 p-3 sm:p-8 flex items-center justify-center" onClick={() => setTutorOpen(false)}>
            <div className="w-full max-w-3xl relative" onClick={event => event.stopPropagation()}>
              <button onClick={() => setTutorOpen(false)} className="absolute -top-3 -right-3 z-10 w-8 h-8 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200">×</button>
              <QuantumExpertChat
                topic="Quantum Lab: circuit and code assistant"
                executionResults={simResults || undefined}
                compact
              />
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
