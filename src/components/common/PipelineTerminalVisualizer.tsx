import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Cpu,
  FileCheck2,
  FileText,
  Radar,
  Search,
  Shield,
  CheckCircle2,
  Loader2
} from 'lucide-react';
import { AgentStepResult } from '../../types';

export type Step4Phase = 'intro' | 'agents' | 'connections' | 'connected';

interface AgentBlueprint {
  agentName: string;
  role: string;
  color: string;
  defaultStatus: string;
  x: number; // In SVG 760x380 viewBox
  y: number;
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
}

const CORE_X = 380;
const CORE_Y = 190;

const AGENT_BLUEPRINTS: AgentBlueprint[] = [
  {
    agentName: 'TextAnalysisAgent',
    role: 'NLP Scrutinizer & Intent Dissector',
    color: '#00F0FF',
    defaultStatus: 'Parsing urgency cues & manipulation intent...',
    x: 380,
    y: 58,
    icon: FileText
  },
  {
    agentName: 'EntityExtractionAgent',
    role: 'Forensic Artifact & Indicator Harvester',
    color: '#A855F7',
    defaultStatus: 'Isolating UPI VPAs, phone numbers & domains...',
    x: 618,
    y: 146,
    icon: Search
  },
  {
    agentName: 'URLThreatAgent',
    role: 'Digital Reputation & VirusTotal Telemetry',
    color: '#FF2E93',
    defaultStatus: 'Cross-checking URL hashes & live blocklists...',
    x: 546,
    y: 312,
    icon: Radar
  },
  {
    agentName: 'RiskScoringAgent',
    role: 'Multi-Perspective Risk Fusion Engine',
    color: '#F59E0B',
    defaultStatus: 'Computing weighted composite threat index...',
    x: 214,
    y: 312,
    icon: Cpu
  },
  {
    agentName: 'ReportGenerationAgent',
    role: 'FIR-Ready Legal & Forensic Synthesizer',
    color: '#10B981',
    defaultStatus: 'Compiling court-admissible Section 65B bundle...',
    x: 142,
    y: 146,
    icon: FileCheck2
  }
];

function buildCurvedPath(x1: number, y1: number, x2: number, y2: number, bend: number): string {
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.max(1, Math.hypot(dx, dy));
  const cx = mx - (dy / len) * bend;
  const cy = my + (dx / len) * bend;
  return `M ${x1} ${y1} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${x2} ${y2}`;
}

interface PipelineTerminalVisualizerProps {
  agentSteps: AgentStepResult[];
  backendCompleted: boolean;
  onSequenceComplete: () => void;
}

export const PipelineTerminalVisualizer: React.FC<PipelineTerminalVisualizerProps> = ({
  agentSteps,
  backendCompleted,
  onSequenceComplete
}) => {
  const [isLight, setIsLight] = useState(
    () => typeof document !== 'undefined' && document.documentElement.getAttribute('data-mode') === 'light'
  );
  const [reducedMotion, setReducedMotion] = useState(
    () =>
      typeof window !== 'undefined' &&
      Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
  );
  const [phase, setPhase] = useState<Step4Phase>(() => (reducedMotion ? 'connected' : 'intro'));
  const [revealedCount, setRevealedCount] = useState<number>(() => (reducedMotion ? 5 : 0));
  const [meshConnected, setMeshConnected] = useState<boolean>(() => reducedMotion);
  const completedCallbackFiredRef = useRef(false);
  const onSequenceCompleteRef = useRef(onSequenceComplete);

  useEffect(() => {
    onSequenceCompleteRef.current = onSequenceComplete;
  }, [onSequenceComplete]);

  useEffect(() => {
    const syncMode = () => {
      setIsLight(document.documentElement.getAttribute('data-mode') === 'light');
    };
    syncMode();
    const obs = new MutationObserver(syncMode);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-mode'] });

    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const syncMotion = () => setReducedMotion(Boolean(mq?.matches));
    mq?.addEventListener?.('change', syncMotion);

    return () => {
      obs.disconnect();
      mq?.removeEventListener?.('change', syncMotion);
    };
  }, []);

  // Deterministic ~4.05s milestone clock decoupled from backend speed with discrete state updates only
  useEffect(() => {
    completedCallbackFiredRef.current = false;

    if (reducedMotion) {
      setPhase('connected');
      setRevealedCount(5);
      setMeshConnected(true);
      completedCallbackFiredRef.current = true;
      onSequenceCompleteRef.current();
      return;
    }

    setPhase('intro');
    setRevealedCount(0);
    setMeshConnected(false);

    const startTime = performance.now();
    let lastStage = -1;
    let rafId = 0;

    // 0: intro (0ms)
    // 1..5: reveal Agent 1..5 sequentially (400, 830, 1260, 1690, 2120 ms)
    // 6: phase 3 - complete outer agent connections & highlight core (2650 ms)
    // 7: phase 4 - final connected state & handoff notification (4050 ms)
    const milestones = [0, 400, 830, 1260, 1690, 2120, 2650, 4050];

    const stepTick = (now: number) => {
      const elapsed = now - startTime;
      let targetStage = 0;
      for (let i = milestones.length - 1; i >= 0; i--) {
        if (elapsed >= milestones[i]) {
          targetStage = i;
          break;
        }
      }

      if (targetStage !== lastStage) {
        lastStage = targetStage;
        if (targetStage === 0) {
          setPhase('intro');
          setRevealedCount(0);
          setMeshConnected(false);
        } else if (targetStage >= 1 && targetStage <= 5) {
          setPhase('agents');
          setRevealedCount(targetStage);
        } else if (targetStage === 6) {
          setPhase('connections');
          setRevealedCount(5);
          setMeshConnected(true);
        } else if (targetStage >= 7) {
          setPhase('connected');
          setRevealedCount(5);
          setMeshConnected(true);
          if (!completedCallbackFiredRef.current) {
            completedCallbackFiredRef.current = true;
            onSequenceCompleteRef.current();
          }
          return;
        }
      }

      if (elapsed < 4100) {
        rafId = requestAnimationFrame(stepTick);
      }
    };

    rafId = requestAnimationFrame(stepTick);
    return () => cancelAnimationFrame(rafId);
  }, [reducedMotion]);

  const radialPaths = useMemo(
    () =>
      AGENT_BLUEPRINTS.map((ag, idx) =>
        buildCurvedPath(CORE_X, CORE_Y, ag.x, ag.y, idx % 2 === 0 ? 18 : -18)
      ),
    []
  );

  const ringPaths = useMemo(
    () =>
      AGENT_BLUEPRINTS.map((ag, idx) => {
        const next = AGENT_BLUEPRINTS[(idx + 1) % AGENT_BLUEPRINTS.length];
        return buildCurvedPath(ag.x, ag.y, next.x, next.y, -22);
      }),
    []
  );

  const evidenceStep = agentSteps.find((s) => s.agentName === 'EvidenceAnalysisAgent');
  const getAgentRecord = (agentName: string) =>
    agentSteps.find((s) => s.agentName === agentName);

  const coreStatusText =
    phase === 'intro'
      ? 'INITIALIZING'
      : phase === 'agents'
      ? `LINKING ${revealedCount}/5`
      : phase === 'connections'
      ? 'SYNCING MESH'
      : backendCompleted
      ? 'ALL 5 VERIFIED'
      : 'FINALIZING';

  return (
    <div
      data-testid="step4-ai-terminal-visualizer"
      data-terminal-phase={phase}
      data-revealed-agents={revealedCount}
      className="rounded-3xl border p-4 sm:p-6 mb-6 relative overflow-hidden"
      style={{
        backgroundColor: isLight ? '#F8FAFC' : '#080C17',
        borderColor: isLight ? '#CBD5E1' : 'rgba(255,255,255,0.12)'
      }}
    >
      {/* Phase Heading Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div>
          <span
            className="text-[10px] font-mono font-bold uppercase tracking-widest block"
            style={{ color: isLight ? '#0284C7' : '#00F0FF' }}
          >
            AUTONOMOUS 5-AGENT TOPOLOGY • SEQUENTIAL EXECUTION
          </span>
          <h3
            className="text-sm sm:text-base font-display font-bold"
            style={{ color: isLight ? '#0F172A' : '#F8FAFC' }}
          >
            Neural Multi-Agent Defense Pipeline
          </h3>
        </div>
        <div className="flex items-center gap-2">
          {evidenceStep && (
            <span
              className="px-2.5 py-1 rounded-full text-[10px] font-mono font-semibold border"
              style={{
                backgroundColor: isLight ? '#EFF6FF' : 'rgba(56,189,248,0.12)',
                borderColor: isLight ? '#93C5FD' : 'rgba(56,189,248,0.35)',
                color: isLight ? '#1E40AF' : '#7DD3FC'
              }}
            >
              OCR Pre-Check: {evidenceStep.status === 'completed' ? 'Verified' : 'Scanning'}
            </span>
          )}
          <span
            className="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold border"
            style={{
              backgroundColor:
                phase === 'connected' && backendCompleted
                  ? isLight
                    ? '#ECFDF5'
                    : 'rgba(16,185,129,0.16)'
                  : isLight
                  ? '#FDF2F8'
                  : 'rgba(255,46,147,0.15)',
              borderColor:
                phase === 'connected' && backendCompleted
                  ? isLight
                    ? '#34D399'
                    : 'rgba(16,185,129,0.45)'
                  : isLight
                  ? '#DB2777'
                  : 'rgba(255,46,147,0.45)',
              color:
                phase === 'connected' && backendCompleted
                  ? isLight
                    ? '#065F46'
                    : '#34D399'
                  : isLight
                  ? '#9D174D'
                  : '#FF6BB5'
            }}
          >
            {coreStatusText}
          </span>
        </div>
      </div>

      {/* Desktop / Tablet Connected Topology Canvas (SVG Paths + Fixed Coordinates = Zero Layout Shift) */}
      <div className="hidden md:block relative w-full max-w-[760px] mx-auto" style={{ aspectRatio: '760 / 380' }}>
        <svg
          viewBox="0 0 760 380"
          className="w-full h-full overflow-visible"
          role="img"
          aria-label="5-Agent AI Terminal Topology Graph"
        >
          {/* Subtle Static Orbital Reference Ellipse */}
          <ellipse
            cx={CORE_X}
            cy={CORE_Y}
            rx="236"
            ry="136"
            fill="none"
            stroke={isLight ? 'rgba(15,23,42,0.10)' : 'rgba(255,255,255,0.08)'}
            strokeWidth="1.2"
            strokeDasharray="4 6"
          />

          {/* Phase 3: Outer Peer-to-Peer Orbital Mesh Connections */}
          {ringPaths.map((d, idx) => {
            const color = AGENT_BLUEPRINTS[idx].color;
            return (
              <g key={`ring-${idx}`}>
                <path
                  d={d}
                  fill="none"
                  stroke={color}
                  strokeWidth="1.6"
                  strokeOpacity={meshConnected ? (isLight ? 0.52 : 0.65) : 0}
                  strokeDasharray="1"
                  strokeDashoffset={meshConnected ? 0 : 1}
                  pathLength={1}
                  style={{
                    transition: reducedMotion
                      ? 'none'
                      : `stroke-dashoffset 600ms cubic-bezier(0.22, 1, 0.36, 1) ${idx * 90}ms, stroke-opacity 250ms ease`
                  }}
                />
                {meshConnected && !reducedMotion && (
                  <circle r="3" fill={color} opacity="0.9">
                    <animateMotion dur="2.2s" begin={`${idx * 0.25}s`} repeatCount="indefinite" path={d} />
                  </circle>
                )}
              </g>
            );
          })}

          {/* Phase 2: Sequential Core -> Agent Radial Path Drawing + Travelling Pulses */}
          {radialPaths.map((d, idx) => {
            const agent = AGENT_BLUEPRINTS[idx];
            const isRevealed = idx < revealedCount;
            return (
              <g key={`radial-${agent.agentName}`}>
                <path
                  d={d}
                  fill="none"
                  stroke={agent.color}
                  strokeWidth={isRevealed ? 2.5 : 1.5}
                  strokeOpacity={isRevealed ? (isLight ? 0.85 : 0.92) : 0}
                  strokeDasharray="1"
                  strokeDashoffset={isRevealed ? 0 : 1}
                  pathLength={1}
                  strokeLinecap="round"
                  style={{
                    transition: reducedMotion
                      ? 'none'
                      : 'stroke-dashoffset 380ms cubic-bezier(0.22, 1, 0.36, 1), stroke-opacity 200ms ease'
                  }}
                />
                {isRevealed && !reducedMotion && (
                  <circle r="4.2" fill={agent.color}>
                    <animateMotion dur="1.15s" repeatCount="indefinite" path={d} />
                  </circle>
                )}
              </g>
            );
          })}
        </svg>

        {/* Central Orchestration Core (Appears in Phase 1: 0-400ms) */}
        <div
          className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center justify-center rounded-2xl border px-3.5 py-2.5 text-center shadow-lg transition-all duration-300"
          style={{
            left: `${(CORE_X / 760) * 100}%`,
            top: `${(CORE_Y / 380) * 100}%`,
            width: '148px',
            backgroundColor: isLight ? '#FFFFFF' : '#0E1528',
            borderColor:
              phase === 'connected'
                ? '#10B981'
                : phase === 'connections'
                ? '#FF2E93'
                : '#00F0FF',
            boxShadow:
              phase === 'intro'
                ? '0 0 22px rgba(0, 240, 255, 0.38)'
                : phase === 'connected'
                ? '0 0 24px rgba(16, 185, 129, 0.36)'
                : '0 0 20px rgba(255, 46, 147, 0.28)'
          }}
        >
          <div className="flex items-center gap-1.5 mb-0.5">
            <Shield
              className="w-4 h-4 shrink-0"
              style={{ color: phase === 'connected' ? '#10B981' : '#00F0FF' }}
            />
            <span
              className="text-[11px] font-mono font-bold tracking-wider"
              style={{ color: isLight ? '#0F172A' : '#FFFFFF' }}
            >
              RAKSHANET CORE
            </span>
          </div>
          <span
            className="text-[9px] font-mono font-bold uppercase tracking-wider"
            style={{
              color:
                phase === 'connected'
                  ? isLight
                    ? '#047857'
                    : '#34D399'
                  : isLight
                  ? '#BE185D'
                  : '#FF6BB5'
            }}
          >
            {coreStatusText}
          </span>
        </div>

        {/* 5 Sequential Agent Nodes Anchored to Exact SVG Coordinates */}
        {AGENT_BLUEPRINTS.map((ag, idx) => {
          const isVisible = idx < revealedCount;
          const record = getAgentRecord(ag.agentName);
          const isDone = phase === 'connected' ? true : record?.status === 'completed';
          const IconComponent = ag.icon;
          const statusLabel = record?.summary
            ? record.summary
            : isDone
            ? `${ag.role} complete`
            : ag.defaultStatus;

          return (
            <div
              key={ag.agentName}
              data-step4-agent={ag.agentName}
              data-agent-visible={isVisible ? 'true' : 'false'}
              className="absolute -translate-x-1/2 -translate-y-1/2 rounded-2xl border p-2.5 shadow-lg will-change-transform"
              style={{
                left: `${(ag.x / 760) * 100}%`,
                top: `${(ag.y / 380) * 100}%`,
                width: '204px',
                backgroundColor: isLight ? '#FFFFFF' : '#0D1322',
                borderColor: isVisible ? ag.color : 'transparent',
                opacity: isVisible ? 1 : 0,
                transform: `scale(${isVisible ? 1 : 0.88})`,
                transition: reducedMotion
                  ? 'none'
                  : 'opacity 320ms cubic-bezier(0.22, 1, 0.36, 1), transform 320ms cubic-bezier(0.22, 1, 0.36, 1)'
              }}
            >
              <div className="flex items-center justify-between gap-1.5 mb-1">
                <div className="flex items-center gap-1.5 min-w-0">
                  <div
                    className="w-6 h-6 rounded-lg flex items-center justify-center shrink-0"
                    style={{
                      backgroundColor: `${ag.color}20`,
                      border: `1px solid ${ag.color}55`
                    }}
                  >
                    <IconComponent className="w-3.5 h-3.5" style={{ color: ag.color }} />
                  </div>
                  <span
                    className="text-[11px] font-mono font-bold truncate"
                    style={{ color: isLight ? '#0F172A' : '#F8FAFC' }}
                  >
                    {ag.agentName}
                  </span>
                </div>
                {isDone ? (
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-emerald-500" />
                ) : (
                  <Loader2
                    className={`w-3.5 h-3.5 shrink-0 ${!reducedMotion ? 'animate-spin' : ''}`}
                    style={{ color: ag.color }}
                  />
                )}
              </div>
              <p
                className="text-[10px] font-mono leading-snug line-clamp-2"
                style={{ color: isLight ? '#475569' : '#CBD5E1' }}
              >
                {statusLabel}
              </p>
            </div>
          );
        })}
      </div>

      {/* Mobile Sequential Connected Stack (<768px) */}
      <div className="md:hidden space-y-2.5">
        <div
          className="rounded-2xl border p-3 flex items-center justify-between"
          style={{
            backgroundColor: isLight ? '#FFFFFF' : '#0E1528',
            borderColor: phase === 'connected' ? '#10B981' : '#00F0FF'
          }}
        >
          <div className="flex items-center gap-2">
            <Shield
              className="w-4 h-4"
              style={{ color: phase === 'connected' ? '#10B981' : '#00F0FF' }}
            />
            <span
              className="text-xs font-mono font-bold"
              style={{ color: isLight ? '#0F172A' : '#FFFFFF' }}
            >
              RAKSHANET CORE
            </span>
          </div>
          <span
            className="text-[10px] font-mono font-bold"
            style={{ color: isLight ? '#BE185D' : '#FF6BB5' }}
          >
            {coreStatusText}
          </span>
        </div>

        <div className="pl-4 border-l-2 space-y-2" style={{ borderColor: isLight ? '#CBD5E1' : 'rgba(255,255,255,0.16)' }}>
          {AGENT_BLUEPRINTS.map((ag, idx) => {
            const isVisible = idx < revealedCount;
            const record = getAgentRecord(ag.agentName);
            const IconComponent = ag.icon;
            return (
              <div
                key={`mob-${ag.agentName}`}
                className="rounded-xl border p-2.5 transition-all duration-300"
                style={{
                  backgroundColor: isLight ? '#FFFFFF' : '#0D1322',
                  borderColor: isVisible ? ag.color : 'rgba(148,163,184,0.2)',
                  opacity: isVisible ? 1 : 0.35
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <IconComponent className="w-3.5 h-3.5 shrink-0" style={{ color: ag.color }} />
                    <span
                      className="text-xs font-mono font-bold truncate"
                      style={{ color: isLight ? '#0F172A' : '#F8FAFC' }}
                    >
                      {ag.agentName}
                    </span>
                  </div>
                  <span
                    className="text-[10px] font-mono font-bold shrink-0"
                    style={{ color: isVisible ? ag.color : '#64748B' }}
                  >
                    {isVisible ? (record?.status === 'completed' || phase === 'connected' ? 'CONNECTED' : 'ACTIVE') : 'QUEUED'}
                  </span>
                </div>
                {isVisible && (
                  <p
                    className="text-[10px] font-mono mt-1 leading-snug"
                    style={{ color: isLight ? '#475569' : '#CBD5E1' }}
                  >
                    {record?.summary || ag.defaultStatus}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
