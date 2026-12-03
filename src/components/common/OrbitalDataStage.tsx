import React, { useState } from 'react';
import { Shield, Zap } from 'lucide-react';
import { sound } from '../../utils/audio';

export interface OrbitalDataNode {
  id: string;
  label: string;
  sublabel: string;
  metric: string;
  severity?: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW' | 'ACTIVE';
  details: string[];
  actionLabel?: string;
  onAction?: () => void;
}

interface OrbitalDataStageProps {
  badge: string;
  title: string;
  centerLabel: string;
  centerSublabel: string;
  nodes: OrbitalDataNode[];
  activeNodeId?: string;
}

export const OrbitalDataStage: React.FC<OrbitalDataStageProps> = ({
  badge,
  title,
  centerLabel,
  centerSublabel,
  nodes,
  activeNodeId
}) => {
  const [selectedId, setSelectedId] = useState<string>(activeNodeId || nodes[0]?.id || '');
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const currentSelected =
    nodes.find((n) => n.id === (activeNodeId || selectedId)) || nodes[0];

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 10;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * -10;
    setTilt({ x, y });
  };

  const getSeverityStyles = (sev?: OrbitalDataNode['severity']) => {
    if (sev === 'CRITICAL')
      return {
        dot: 'bg-red-500 shadow-[0_0_12px_#ef4444]',
        border: 'border-red-500/45',
        badge: 'bg-red-500/20 text-red-400 border-red-500/30'
      };
    if (sev === 'HIGH')
      return {
        dot: 'bg-amber-400 shadow-[0_0_12px_#f59e0b]',
        border: 'border-amber-400/45',
        badge: 'bg-amber-500/20 text-amber-300 border-amber-500/30'
      };
    if (sev === 'MEDIUM')
      return {
        dot: 'bg-sky-400 shadow-[0_0_12px_#38bdf8]',
        border: 'border-sky-400/45',
        badge: 'bg-sky-500/20 text-sky-300 border-sky-500/30'
      };
    return {
      dot: 'bg-emerald-400 shadow-[0_0_12px_#10b981]',
      border: 'border-[#00F0FF]/40',
      badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
    };
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setTilt({ x: 0, y: 0 })}
      className="glass-panel p-5 sm:p-6 rounded-3xl border border-white/10 relative overflow-hidden"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div>
          <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#00F0FF]">
            {badge}
          </span>
          <h3 className="text-base sm:text-lg font-display font-bold text-white">{title}</h3>
        </div>
        <span className="text-[10px] font-mono px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-slate-300">
          Interactive 3D Orbit View • Click Any Node
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* 3D Orbital Constellation Stage */}
        <div
          className="lg:col-span-7 relative h-[270px] sm:h-[300px] flex items-center justify-center select-none"
          style={{ perspective: '950px' }}
        >
          <div
            className="relative w-full h-full flex items-center justify-center transition-transform duration-300 ease-out"
            style={{
              transformStyle: 'preserve-3d',
              transform: `rotateX(${tilt.y}deg) rotateY(${tilt.x}deg)`
            }}
          >
            {/* Tilted 3D Elliptical Orbits */}
            <div
              className="absolute w-[250px] h-[250px] sm:w-[300px] sm:h-[300px] rounded-full border border-[#00F0FF]/30 pointer-events-none"
              style={{
                transform: 'rotateX(68deg) rotateY(-18deg)',
                animation: 'orbit-spin 18s linear infinite'
              }}
            />
            <div
              className="absolute w-[210px] h-[210px] sm:w-[250px] sm:h-[250px] rounded-full border border-dashed border-[#FF2E93]/40 pointer-events-none"
              style={{
                transform: 'rotateX(66deg) rotateY(24deg)',
                animation: 'orbit-spin-reverse 13s linear infinite'
              }}
            />
            <div
              className="absolute w-[160px] h-[160px] sm:w-[190px] sm:h-[190px] rounded-full border border-purple-400/35 pointer-events-none"
              style={{
                transform: 'rotateX(75deg) rotateY(4deg)',
                animation: 'orbit-spin 9s linear infinite'
              }}
            />

            {/* Central Shield Core Node */}
            <div
              className="relative z-10 flex flex-col items-center justify-center w-24 h-24 rounded-2xl bg-gradient-to-br from-[#FF2E93]/25 to-[#00F0FF]/20 border border-white/20 backdrop-blur-xl shadow-2xl"
              style={{ transform: 'translateZ(24px)' }}
            >
              <Shield className="w-6 h-6 text-[#00F0FF] mb-1" />
              <span className="text-[10px] font-mono font-black text-white tracking-wider">
                {centerLabel}
              </span>
              <span className="text-[9px] font-mono text-slate-300">{centerSublabel}</span>
            </div>

            {/* Real Data Nodes Placed Along 3D Elliptical Orbit */}
            {nodes.slice(0, 6).map((node, idx, arr) => {
              const angle = (idx / Math.max(1, arr.length)) * Math.PI * 2 - Math.PI / 2;
              const rx = 40;
              const ry = 35;
              const leftPct = 50 + Math.cos(angle) * rx;
              const topPct = 50 + Math.sin(angle) * ry;
              const isSelected = currentSelected?.id === node.id;
              const st = getSeverityStyles(node.severity);

              return (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setSelectedId(node.id);
                  }}
                  style={{
                    left: `${leftPct}%`,
                    top: `${topPct}%`,
                    transform: `translate(-50%, -50%) translateZ(${isSelected ? 42 : 18}px)`
                  }}
                  className={`absolute z-20 px-2.5 py-1.5 rounded-xl backdrop-blur-md border text-left transition-all duration-200 btn-3d ${
                    isSelected
                      ? `bg-[#151A2E]/95 ${st.border} ring-2 ring-[#00F0FF]/50 scale-105 shadow-xl`
                      : 'bg-[#0E1220]/85 border-white/15 hover:border-white/35'
                  }`}
                >
                  <div className="flex items-center gap-1.5">
                    <span className={`w-2 h-2 rounded-full shrink-0 ${st.dot}`} />
                    <span className="text-[10px] font-mono font-bold text-white max-w-[105px] truncate">
                      {node.label}
                    </span>
                  </div>
                  <div className="text-[9px] font-mono text-slate-400 mt-0.5 truncate max-w-[115px]">
                    {node.metric}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Node Details Panel */}
        {currentSelected && (
          <div className="lg:col-span-5 glass-card p-5 rounded-2xl border border-white/10 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="text-[10px] font-mono text-slate-400 uppercase block">
                  {currentSelected.sublabel}
                </span>
                <h4 className="text-sm sm:text-base font-bold text-white font-mono break-all">
                  {currentSelected.label}
                </h4>
              </div>
              {currentSelected.severity && (
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold border shrink-0 ${
                    getSeverityStyles(currentSelected.severity).badge
                  }`}
                >
                  {currentSelected.severity}
                </span>
              )}
            </div>

            <div className="text-xs font-mono font-bold text-[#00F0FF]">
              {currentSelected.metric}
            </div>

            <ul className="space-y-1.5 text-xs text-slate-300 font-mono">
              {currentSelected.details.map((d, i) => (
                <li key={i} className="flex items-start gap-2">
                  <Zap className="w-3.5 h-3.5 text-[#FF2E93] shrink-0 mt-0.5" />
                  <span>{d}</span>
                </li>
              ))}
            </ul>

            {currentSelected.actionLabel && currentSelected.onAction && (
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  currentSelected.onAction?.();
                }}
                className="w-full mt-2 py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#FF2E93] to-[#8B5CF6] text-white text-xs font-mono font-bold btn-3d"
              >
                {currentSelected.actionLabel}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
