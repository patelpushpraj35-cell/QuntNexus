'use client';

import React, { useState } from 'react';
import { Layers, HelpCircle, Activity, Info } from 'lucide-react';

interface QuantumDiagramViewerProps {
  type?: string;
  data?: any;
}

export const QuantumDiagramViewer: React.FC<QuantumDiagramViewerProps> = ({ type = 'bloch', data }) => {
  const [activeTheta, setActiveTheta] = useState<number>(0.785); // pi/4
  const [activePhi, setActivePhi] = useState<number>(1.047);   // pi/3

  if (type === 'bloch') {
    // Interactive SVG Bloch Sphere
    const r = 90;
    const cx = 130;
    const cy = 130;
    
    // Convert spherical coordinates (r, theta, phi) to projected 2D coordinates
    // x = r * sin(theta) * cos(phi)
    // y = r * sin(theta) * sin(phi)
    // z = r * cos(theta)
    // Projection: proj_x = cx + x * 0.9 - y * 0.4
    //             proj_y = cy - z * 0.9 + y * 0.3
    const sinT = Math.sin(activeTheta);
    const cosT = Math.cos(activeTheta);
    const sinP = Math.sin(activePhi);
    const cosP = Math.cos(activePhi);
    
    const x3d = r * sinT * cosP;
    const y3d = r * sinT * sinP;
    const z3d = r * cosT;
    
    const targetX = cx + (x3d * 0.85) - (y3d * 0.35);
    const targetY = cy - (z3d * 0.85) + (y3d * 0.25);

    // Amplitudes
    const alpha = Math.cos(activeTheta / 2).toFixed(3);
    const betaMag = Math.sin(activeTheta / 2).toFixed(3);

    return (
      <div className="my-6 p-5 rounded-2xl bg-slate-900 border border-slate-800 text-white shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <span className="p-1.5 rounded-lg bg-blue-500/20 text-blue-400">
              <Activity className="w-4 h-4" />
            </span>
            <h4 className="font-semibold text-sm text-slate-100">Interactive Bloch Sphere Visualizer</h4>
          </div>
          <span className="text-xs px-2.5 py-1 rounded-full bg-slate-800 text-slate-400 border border-slate-700">
            |ψ⟩ = cos(θ/2)|0⟩ + e^(iφ)sin(θ/2)|1⟩
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
          
          {/* SVG Sphere */}
          <div className="flex justify-center items-center py-2 bg-slate-950/60 rounded-xl border border-slate-800/80">
            <svg width="260" height="260" viewBox="0 0 260 260" className="overflow-visible">
              {/* Outer circle */}
              <circle cx={cx} cy={cy} r={r} fill="none" stroke="#334155" strokeWidth="2" strokeDasharray="4 4" />
              
              {/* Equator ellipse */}
              <ellipse cx={cx} cy={cy} rx={r} ry={r * 0.35} fill="none" stroke="#475569" strokeWidth="1.5" />
              
              {/* Axes */}
              {/* Z-axis (Vertical: |0> at top, |1> at bottom) */}
              <line x1={cx} y1={cy - r - 15} x2={cx} y2={cy + r + 15} stroke="#64748b" strokeWidth="1.5" />
              <text x={cx} y={cy - r - 20} textAnchor="middle" fill="#38bdf8" fontSize="12" fontWeight="bold">|0⟩ (+z)</text>
              <text x={cx} y={cy + r + 30} textAnchor="middle" fill="#38bdf8" fontSize="12" fontWeight="bold">|1⟩ (-z)</text>

              {/* X-axis */}
              <line x1={cx - r * 0.7} y1={cy + r * 0.5} x2={cx + r * 0.7} y2={cy - r * 0.5} stroke="#64748b" strokeWidth="1.2" strokeDasharray="2 2" />
              <text x={cx - r * 0.7 - 12} y={cy + r * 0.5 + 8} fill="#94a3b8" fontSize="10">+x (|+⟩)</text>

              {/* Y-axis */}
              <line x1={cx - r - 10} y1={cy} x2={cx + r + 10} y2={cy} stroke="#64748b" strokeWidth="1.2" />
              <text x={cx + r + 16} y={cy + 4} fill="#94a3b8" fontSize="10">+y (|i+⟩)</text>

              {/* State Vector Arrow */}
              <line
                x1={cx}
                y1={cy}
                x2={targetX}
                y2={targetY}
                stroke="#6366f1"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
              <circle cx={targetX} cy={targetY} r="6" fill="#a855f7" className="animate-pulse" />
              <circle cx={cx} cy={cy} r="3" fill="#cbd5e1" />
            </svg>
          </div>

          {/* Controls & Metrics */}
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-xs font-medium text-slate-300 mb-1">
                <span>Polar Angle θ (Superposition): {(activeTheta * (180 / Math.PI)).toFixed(1)}°</span>
                <span className="text-blue-400">P(|0⟩) = {(parseFloat(alpha) ** 2 * 100).toFixed(1)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max={Math.PI}
                step="0.05"
                value={activeTheta}
                onChange={(e) => setActiveTheta(parseFloat(e.target.value))}
                className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-medium text-slate-300 mb-1">
                <span>Azimuthal Angle φ (Relative Phase): {(activePhi * (180 / Math.PI)).toFixed(1)}°</span>
                <span className="text-purple-400">P(|1⟩) = {(parseFloat(betaMag) ** 2 * 100).toFixed(1)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max={2 * Math.PI}
                step="0.05"
                value={activePhi}
                onChange={(e) => setActivePhi(parseFloat(e.target.value))}
                className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-purple-500"
              />
            </div>

            <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 text-xs font-mono space-y-1">
              <div className="text-slate-400">Current Qubit Statevector:</div>
              <div className="text-indigo-300 font-bold">
                |ψ⟩ = {alpha}|0⟩ + ({betaMag} · e^i{(activePhi * (180 / Math.PI)).toFixed(0)}°)|1⟩
              </div>
              <div className="text-emerald-400 text-[11px] pt-1">
                Normalization: |α|² + |β|² = {(parseFloat(alpha)**2 + parseFloat(betaMag)**2).toFixed(3)} ≈ 1.000 ✓
              </div>
            </div>
          </div>

        </div>
      </div>
    );
  }

  if (type === 'comparison') {
    return (
      <div className="my-6 p-5 rounded-2xl bg-gradient-to-br from-slate-900 to-indigo-950 border border-indigo-900/40 text-white shadow-xl">
        <h4 className="font-semibold text-sm text-slate-200 mb-3 flex items-center space-x-2">
          <Layers className="w-4 h-4 text-indigo-400" />
          <span>Classical vs Quantum Architectural Comparison</span>
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
            <div className="font-bold text-amber-400 text-sm mb-1.5">Classical Bit (0 or 1)</div>
            <ul className="space-y-1.5 text-slate-300 list-disc list-inside">
              <li>Deterministic state: exclusively 0 or 1 at any moment</li>
              <li>Logic gates (AND, OR, NOT) are typically non-reversible</li>
              <li>Landauer's limit: heat dissipated on bit erasure</li>
              <li>Arbitrary data copying is natively permitted</li>
            </ul>
          </div>
          <div className="p-3.5 rounded-xl bg-indigo-950/70 border border-indigo-800/60">
            <div className="font-bold text-cyan-400 text-sm mb-1.5">Quantum Qubit (α|0⟩ + β|1⟩)</div>
            <ul className="space-y-1.5 text-slate-300 list-disc list-inside">
              <li>Superposition: coexists across continuum of basis states</li>
              <li>All unitary gates are strictly reversible (U†U = I)</li>
              <li>No heat dissipated during pure unitary evolution</li>
              <li>No-Cloning Theorem: arbitrary unknown states cannot be copied</li>
            </ul>
          </div>
        </div>
      </div>
    );
  }

  // Default Circuit / Flowchart view
  return (
    <div className="my-6 p-5 rounded-2xl bg-slate-900 border border-slate-800 text-white shadow-lg">
      <div className="flex items-center space-x-2 mb-3">
        <Info className="w-4 h-4 text-blue-400" />
        <h4 className="font-semibold text-sm">Quantum Algorithmic Flow</h4>
      </div>
      <div className="flex items-center justify-between overflow-x-auto py-3 px-2 gap-3 text-center text-xs">
        <div className="flex-1 min-w-[110px] p-2.5 rounded-xl bg-slate-800 border border-slate-700">
          <div className="font-bold text-blue-400">1. Initialize</div>
          <div className="text-slate-400 mt-1">|00...0⟩ Ground state</div>
        </div>
        <div className="text-slate-600 font-bold">→</div>
        <div className="flex-1 min-w-[110px] p-2.5 rounded-xl bg-indigo-950/80 border border-indigo-800">
          <div className="font-bold text-indigo-400">2. Superposition</div>
          <div className="text-slate-400 mt-1">Hadamard H gates</div>
        </div>
        <div className="text-slate-600 font-bold">→</div>
        <div className="flex-1 min-w-[110px] p-2.5 rounded-xl bg-purple-950/80 border border-purple-800">
          <div className="font-bold text-purple-400">3. Entangle/Oracle</div>
          <div className="text-slate-400 mt-1">CNOT & Phase Gates</div>
        </div>
        <div className="text-slate-600 font-bold">→</div>
        <div className="flex-1 min-w-[110px] p-2.5 rounded-xl bg-emerald-950/80 border border-emerald-800">
          <div className="font-bold text-emerald-400">4. Measure</div>
          <div className="text-slate-400 mt-1">Classical bits result</div>
        </div>
      </div>
    </div>
  );
};
