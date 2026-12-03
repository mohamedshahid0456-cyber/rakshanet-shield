import React, { useEffect, useRef, useState } from 'react';
import {
  Terminal,
  Search,
  Radar,
  Cpu,
  FileText,
  Shield,
  CheckCircle2,
  ArrowRight,
  Layers
} from 'lucide-react';
import { sound } from '../../utils/audio';

export interface DefenseAgentNode {
  id: string;
  stepNum: string;
  name: string;
  role: string;
  weight: string;
  status: 'ONLINE';
  latency: string;
  accuracy: string;
  colorDark: string;
  colorLight: string;
  colorLabel: string;
  details: string;
  dataSource: string;
  icon: React.ReactNode;
  xPct: number;
  yPct: number;
  svgX: number;
  svgY: number;
}

export const DEFENSE_AGENTS: DefenseAgentNode[] = [
  {
    id: 'agent-1',
    stepNum: '01',
    name: 'TextAnalysisAgent',
    role: 'NLP Scrutinizer & Intent Dissector',
    weight: '40% Weight',
    status: 'ONLINE',
    latency: '35ms',
    accuracy: '97.8%',
    colorDark: '#00F0FF',
    colorLight: '#0284C7',
    colorLabel: 'Cyan',
    details:
      'Analyzes scam urgency triggers, coercion phrases, and semantic fraud intent via OpenRouter Llama 3.3 70B + regex heuristics.',
    dataSource: 'OpenRouter API + 47 Scam Pattern Rules',
    icon: <Terminal className="w-5 h-5" />,
    xPct: 50,
    yPct: 14,
    svgX: 450,
    svgY: 73
  },
  {
    id: 'agent-2',
    stepNum: '02',
    name: 'EntityExtractionAgent',
    role: 'Forensic Artifact & Indicator Harvester',
    weight: '10% Weight',
    status: 'ONLINE',
    latency: '28ms',
    accuracy: '99.1%',
    colorDark: '#A78BFA',
    colorLight: '#6D28D9',
    colorLabel: 'Violet',
    details:
      'Extracts Indian UPI VPAs, +91 phone numbers, URLs, bank accounts, crypto wallets, and INR monetary claims from evidence.',
    dataSource: 'NPCI VPA + Telco CDR + Regex Extractors',
    icon: <Search className="w-5 h-5" />,
    xPct: 82,
    yPct: 37,
    svgX: 738,
    svgY: 192
  },
  {
    id: 'agent-3',
    stepNum: '03',
    name: 'URLThreatAgent',
    role: 'Digital Reputation & VirusTotal Forensics',
    weight: '20% Weight',
    status: 'ONLINE',
    latency: '54ms',
    accuracy: '96.9%',
    colorDark: '#FF2E93',
    colorLight: '#BE185D',
    colorLabel: 'Magenta',
    details:
      'Runs Levenshtein brand typosquatting checks against Indian banks/gov portals and queries 90+ VirusTotal v3 engines.',
    dataSource: 'VirusTotal API v3 + Trusted Domain DB',
    icon: <Radar className="w-5 h-5" />,
    xPct: 72,
    yPct: 82,
    svgX: 648,
    svgY: 426
  },
  {
    id: 'agent-4',
    stepNum: '04',
    name: 'RiskScoringAgent',
    role: 'Multi-Perspective Risk Fusion Engine',
    weight: '25% + Fusion',
    status: 'ONLINE',
    latency: '19ms',
    accuracy: '99.5%',
    colorDark: '#FBBF24',
    colorLight: '#B45309',
    colorLabel: 'Amber',
    details:
      'Combines Text, Confidence, URL, Entity Density, and Evidence integrity into a calibrated 0–100 composite threat score.',
    dataSource: 'Weighted Multi-Agent Fusion Engine',
    icon: <Cpu className="w-5 h-5" />,
    xPct: 28,
    yPct: 82,
    svgX: 252,
    svgY: 426
  },
  {
    id: 'agent-5',
    stepNum: '05',
    name: 'ReportGenerationAgent',
    role: 'FIR-Ready Legal & Forensic Synthesizer',
    weight: 'Output',
    status: 'ONLINE',
    latency: '82ms',
    accuracy: '99.0%',
    colorDark: '#34D399',
    colorLight: '#047857',
    colorLabel: 'Green',
    details:
      'Generates court-ready Section 154 CrPC Police FIR PDFs citing IPC 419/420 & IT Act 66C/66D plus 1930 Golden Hour steps.',
    dataSource: 'jsPDF Legal Engine + 1930 Protocol',
    icon: <FileText className="w-5 h-5" />,
    xPct: 18,
    yPct: 37,
    svgX: 162,
    svgY: 192
  }
];

// Perimeter curved orchestration links mirroring GitHub architecture-3d-orbits.svg
const ORBITAL_RING_LINKS = [
  { id: 'ring-1-2', d: 'M 450 73 Q 635 72 738 192', colorDark: '#00F0FF', colorLight: '#0284C7', dur: '2.6s', begin: '0s' },
  { id: 'ring-2-3', d: 'M 738 192 Q 795 315 648 426', colorDark: '#A78BFA', colorLight: '#6D28D9', dur: '2.6s', begin: '0.45s' },
  { id: 'ring-3-4', d: 'M 648 426 Q 450 495 252 426', colorDark: '#FF2E93', colorLight: '#BE185D', dur: '2.6s', begin: '0.9s' },
  { id: 'ring-4-5', d: 'M 252 426 Q 105 315 162 192', colorDark: '#FBBF24', colorLight: '#B45309', dur: '2.6s', begin: '1.35s' },
  { id: 'ring-5-1', d: 'M 162 192 Q 265 72 450 73', colorDark: '#34D399', colorLight: '#047857', dur: '2.6s', begin: '1.8s' }
];

interface OrbitalDefenseStatusProps {
  onRunWizard?: () => void;
  isLightMode?: boolean;
}

export const OrbitalDefenseStatus: React.FC<OrbitalDefenseStatusProps> = ({
  onRunWizard,
  isLightMode = false
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const [hasTriggered, setHasTriggered] = useState(false);
  const [revealPhase, setRevealPhase] = useState<number>(0);
  const [selectedAgentId, setSelectedAgentId] = useState<string>('agent-1');
  const [hoveredAgentId, setHoveredAgentId] = useState<string | null>(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setHasTriggered(true);
      setRevealPhase(9);
      return;
    }

    const node = sectionRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setHasTriggered(true);
          observer.disconnect();
        }
      },
      { threshold: 0.16 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!hasTriggered || revealPhase >= 9) return;

    const schedule: { delay: number; phase: number }[] = [
      { delay: 40, phase: 1 },
      { delay: 400, phase: 2 },
      { delay: 800, phase: 3 },
      { delay: 1150, phase: 4 },
      { delay: 1500, phase: 5 },
      { delay: 1850, phase: 6 },
      { delay: 2200, phase: 7 },
      { delay: 2450, phase: 8 },
      { delay: 3000, phase: 9 }
    ];

    const timers = schedule.map((item) =>
      window.setTimeout(() => {
        setRevealPhase((prev) => Math.max(prev, item.phase));
      }, item.delay)
    );

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [hasTriggered]);

  const activeAgent =
    DEFENSE_AGENTS.find((a) => a.id === (hoveredAgentId || selectedAgentId)) || DEFENSE_AGENTS[0];

  const phaseLabel =
    revealPhase === 0
      ? 'idle'
      : revealPhase < 9
      ? 'revealing'
      : 'connected';

  return (
    <section
      ref={sectionRef}
      id="orbital-defense-status"
      data-orbital-phase={phaseLabel}
      data-reveal-step={revealPhase}
      aria-labelledby="orbital-defense-heading"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
    >
      <div className="glass-panel rounded-3xl p-6 sm:p-10 space-y-8">
        {/* STEP 1: Heading & Supporting Subtitle */}
        <div
          className="text-center max-w-3xl mx-auto transition-all duration-500"
          style={{
            opacity: revealPhase >= 1 ? 1 : 0.25,
            transform: revealPhase >= 1 ? 'translateY(0px)' : 'translateY(10px)'
          }}
        >
          <span
            className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-mono font-bold uppercase tracking-widest mb-3 border"
            style={{
              backgroundColor: isLightMode ? '#E0F2FE' : 'rgba(0, 240, 255, 0.14)',
              borderColor: isLightMode ? '#7DD3FC' : 'rgba(0, 240, 255, 0.35)',
              color: isLightMode ? '#0369A1' : '#22D3EE'
            }}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>COORDINATED 5-AGENT MESH</span>
          </span>

          <h2
            id="orbital-defense-heading"
            className="text-2xl sm:text-4xl font-display font-black tracking-tight text-white"
          >
            ORBITAL MULTI-AGENT DEFENSE STATUS
          </h2>
          <p className="mt-2 text-sm sm:text-base text-slate-300">
            Five specialized defense agents working together through a coordinated intelligence system.
          </p>
        </div>

        {/* DESKTOP / TABLET RADIAL ORBITAL COMPOSITION (Reproducing GitHub architecture-3d-orbits.svg geometry & orbital pulses) */}
        <div
          className="hidden md:block relative w-full h-[540px] rounded-2xl overflow-hidden border"
          style={{
            backgroundColor: isLightMode ? '#F8FAFC' : '#080D1B',
            borderColor: isLightMode ? '#CBD5E1' : 'rgba(148, 163, 184, 0.22)'
          }}
        >
          <svg
            viewBox="0 0 900 520"
            className="absolute inset-0 w-full h-full pointer-events-none"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <defs>
              {/* Exact GitHub SVG 3-orbit curved paths centered at (450, 260) */}
              <path id="ghOrbit1" d="M 240,260 A 210,72 0 1,1 660,260 A 210,72 0 1,1 240,260" />
              <path id="ghOrbit2" d="M 260,260 A 190,64 0 1,0 640,260 A 190,64 0 1,0 260,260" />
              <path id="ghOrbit3" d="M 305,260 A 145,46 0 1,1 595,260 A 145,46 0 1,1 305,260" />
            </defs>

            {/* 3 Tilted Elliptical Orbits + Moving Spheres Matching GitHub architecture-3d-orbits.svg */}
            <g transform="rotate(-18 450 260)" opacity={revealPhase >= 2 ? 0.72 : 0.15}>
              <use
                href="#ghOrbit1"
                fill="none"
                stroke={isLightMode ? '#0284C7' : '#00F0FF'}
                strokeOpacity={isLightMode ? 0.35 : 0.45}
                strokeWidth="1.6"
              />
              {revealPhase >= 2 && (
                <>
                  <circle r="5.5" fill={isLightMode ? '#0284C7' : '#00F0FF'}>
                    <animateMotion dur="7s" repeatCount="indefinite">
                      <mpath href="#ghOrbit1" />
                    </animateMotion>
                  </circle>
                  <circle r="4" fill={isLightMode ? '#BE185D' : '#FF2E93'}>
                    <animateMotion dur="7s" begin="-3.5s" repeatCount="indefinite">
                      <mpath href="#ghOrbit1" />
                    </animateMotion>
                  </circle>
                </>
              )}
            </g>

            <g transform="rotate(22 450 260)" opacity={revealPhase >= 2 ? 0.72 : 0.15}>
              <use
                href="#ghOrbit2"
                fill="none"
                stroke={isLightMode ? '#BE185D' : '#FF2E93'}
                strokeOpacity={isLightMode ? 0.35 : 0.48}
                strokeWidth="1.6"
                strokeDasharray="6 5"
              />
              {revealPhase >= 2 && (
                <>
                  <circle r="5" fill={isLightMode ? '#6D28D9' : '#A855F7'}>
                    <animateMotion dur="5.5s" repeatCount="indefinite">
                      <mpath href="#ghOrbit2" />
                    </animateMotion>
                  </circle>
                  <circle r="4" fill={isLightMode ? '#B45309' : '#F59E0B'}>
                    <animateMotion dur="5.5s" begin="-2.75s" repeatCount="indefinite">
                      <mpath href="#ghOrbit2" />
                    </animateMotion>
                  </circle>
                </>
              )}
            </g>

            <g transform="rotate(4 450 260)" opacity={revealPhase >= 2 ? 0.65 : 0.12}>
              <use
                href="#ghOrbit3"
                fill="none"
                stroke={isLightMode ? '#047857' : '#10B981'}
                strokeOpacity={isLightMode ? 0.32 : 0.42}
                strokeWidth="1.3"
              />
              {revealPhase >= 2 && (
                <circle r="4" fill={isLightMode ? '#047857' : '#34D399'}>
                  <animateMotion dur="4.2s" repeatCount="indefinite">
                    <mpath href="#ghOrbit3" />
                  </animateMotion>
                </circle>
              )}
            </g>

            {/* GitHub Curved Perimeter Orbital Constellation Beams + Travelling Energy Orbs */}
            {ORBITAL_RING_LINKS.map((link, i) => {
              const linkColor = isLightMode ? link.colorLight : link.colorDark;
              const active = revealPhase >= 8;
              return (
                <g key={link.id}>
                  <path
                    id={link.id}
                    d={link.d}
                    fill="none"
                    stroke={linkColor}
                    strokeWidth="2"
                    strokeDasharray="7 7"
                    strokeOpacity={active ? 0.55 : 0}
                    style={{ transition: 'stroke-opacity 400ms ease' }}
                  >
                    <animate
                      attributeName="stroke-dashoffset"
                      from="28"
                      to="0"
                      dur="1.4s"
                      repeatCount="indefinite"
                    />
                  </path>
                  {revealPhase >= 9 && (
                    <circle r="4.5" fill={linkColor}>
                      <animateMotion
                        dur={link.dur}
                        begin={link.begin}
                        repeatCount="indefinite"
                      >
                        <mpath href={`#${link.id}`} />
                      </animateMotion>
                    </circle>
                  )}
                </g>
              );
            })}

            {/* 5 Distinct Colored Core-to-Agent Radial Connection Paths */}
            {DEFENSE_AGENTS.map((agent, index) => {
              const agentColor = isLightMode ? agent.colorLight : agent.colorDark;
              const isHighlighted = (hoveredAgentId || selectedAgentId) === agent.id;
              const nodeVisible = revealPhase >= index + 3;
              const lineDrawn = revealPhase >= 8;
              const pulsesActive = revealPhase >= 9;
              const pathId = `core-link-${agent.id}`;
              const d = `M 450 260 L ${agent.svgX} ${agent.svgY}`;

              return (
                <g key={agent.id}>
                  <path
                    id={pathId}
                    d={d}
                    fill="none"
                    stroke={agentColor}
                    strokeWidth={isHighlighted ? 3.5 : 2.3}
                    strokeOpacity={nodeVisible ? (isHighlighted ? 0.98 : 0.78) : 0}
                    strokeLinecap="round"
                    strokeDasharray="420"
                    strokeDashoffset={lineDrawn ? 0 : 420}
                    style={{
                      transition: `stroke-dashoffset 600ms cubic-bezier(0.16, 1, 0.3, 1) ${index * 80}ms, stroke-opacity 300ms ease, stroke-width 200ms ease`
                    }}
                  />

                  {pulsesActive && (
                    <circle r={isHighlighted ? 5.5 : 4} fill={agentColor}>
                      <animateMotion
                        dur={`${2.2 + index * 0.25}s`}
                        repeatCount="indefinite"
                        begin={`${index * 0.35}s`}
                      >
                        <mpath href={`#${pathId}`} />
                      </animateMotion>
                    </circle>
                  )}
                </g>
              );
            })}
          </svg>

          {/* STEP 2: Central RAKSHANET DEFENSE CORE */}
          <div
            className="absolute left-1/2 top-1/2 z-20 transition-all duration-500"
            style={{
              opacity: revealPhase >= 2 ? 1 : 0.15,
              transform: `translate(-50%, -50%) scale(${revealPhase >= 2 ? 1 : 0.9})`
            }}
          >
            <div
              className="w-44 h-44 rounded-full flex flex-col items-center justify-center text-center p-4 border-2 shadow-2xl"
              style={{
                backgroundColor: isLightMode ? '#FFFFFF' : '#0F172A',
                borderColor: isLightMode ? '#0284C7' : '#00F0FF',
                boxShadow: isLightMode
                  ? '0 16px 40px -10px rgba(2, 132, 199, 0.25)'
                  : '0 0 42px -6px rgba(0, 240, 255, 0.42)'
              }}
            >
              <div
                className="w-11 h-11 rounded-2xl flex items-center justify-center mb-1.5"
                style={{
                  backgroundColor: isLightMode ? '#FCE7F3' : 'rgba(255, 46, 147, 0.18)',
                  color: isLightMode ? '#BE185D' : '#FF2E93'
                }}
              >
                <Shield className="w-6 h-6" />
              </div>
              <span className="text-xs font-display font-black tracking-wide text-white leading-tight">
                RAKSHANET DEFENSE CORE
              </span>
              <span className="text-[10px] font-mono text-emerald-400 font-bold mt-1">
                {revealPhase >= 9 ? 'ALL 5 CONNECTED' : 'ORCHESTRATING'}
              </span>
            </div>
          </div>

          {/* STEPS 3–7: Five Distinct Agent Nodes Around the Core */}
          {DEFENSE_AGENTS.map((agent, index) => {
            const visible = revealPhase >= index + 3;
            const agentColor = isLightMode ? agent.colorLight : agent.colorDark;
            const isSelected = selectedAgentId === agent.id;
            const isHovered = hoveredAgentId === agent.id;

            return (
              <button
                key={agent.id}
                type="button"
                onClick={() => {
                  sound.playClick();
                  setSelectedAgentId(agent.id);
                }}
                onMouseEnter={() => setHoveredAgentId(agent.id)}
                onMouseLeave={() => setHoveredAgentId(null)}
                aria-pressed={isSelected}
                style={{
                  left: `${agent.xPct}%`,
                  top: `${agent.yPct}%`,
                  opacity: visible ? 1 : 0.08,
                  transform: `translate(-50%, -50%) translateY(${
                    visible ? (isHovered || isSelected ? -5 : 0) : 12
                  }px)`,
                  backgroundColor: isLightMode ? '#FFFFFF' : '#0F172A',
                  borderColor:
                    isHovered || isSelected
                      ? agentColor
                      : isLightMode
                      ? '#CBD5E1'
                      : 'rgba(148, 163, 184, 0.3)',
                  boxShadow:
                    isHovered || isSelected
                      ? `0 16px 32px -8px ${agentColor}55`
                      : isLightMode
                      ? '0 8px 24px -8px rgba(15, 23, 42, 0.12)'
                      : '0 12px 28px -8px rgba(0, 0, 0, 0.65)'
                }}
                className="absolute z-30 w-[230px] p-3.5 rounded-2xl border-2 text-left transition-all duration-300 cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <div className="flex items-center gap-2">
                    <span
                      className="p-1.5 rounded-xl"
                      style={{
                        backgroundColor: `${agentColor}24`,
                        color: agentColor
                      }}
                    >
                      {agent.icon}
                    </span>
                    <span
                      className="text-[11px] font-mono font-bold"
                      style={{ color: agentColor }}
                    >
                      AGENT {agent.stepNum}
                    </span>
                  </div>
                  <span
                    className="inline-flex items-center gap-1 text-[10px] font-mono font-bold px-2 py-0.5 rounded-full"
                    style={{
                      backgroundColor: isLightMode ? '#ECFDF5' : 'rgba(16, 185, 129, 0.16)',
                      color: isLightMode ? '#047857' : '#34D399'
                    }}
                  >
                    <span
                      className="w-1.5 h-1.5 rounded-full"
                      style={{ backgroundColor: agentColor }}
                    />
                    {agent.status}
                  </span>
                </div>

                <div className="text-sm font-display font-bold text-white leading-snug">
                  {agent.name}
                </div>
                <div className="text-xs text-slate-300 mt-0.5 leading-snug">
                  {agent.role}
                </div>
              </button>
            );
          })}
        </div>

        {/* MOBILE STACKED RADIAL VIEW */}
        <div className="md:hidden space-y-4">
          <div
            className="p-4 rounded-2xl border-2 flex items-center gap-3.5"
            style={{
              backgroundColor: isLightMode ? '#FFFFFF' : '#0F172A',
              borderColor: isLightMode ? '#0284C7' : '#00F0FF'
            }}
          >
            <div
              className="p-3 rounded-xl shrink-0"
              style={{
                backgroundColor: isLightMode ? '#FCE7F3' : 'rgba(255, 46, 147, 0.18)',
                color: isLightMode ? '#BE185D' : '#FF2E93'
              }}
            >
              <Shield className="w-6 h-6" />
            </div>
            <div>
              <div className="text-sm font-display font-black text-white">
                RAKSHANET DEFENSE CORE
              </div>
              <div className="text-xs font-mono text-emerald-400 font-bold">
                5 Agents Connected • Pre-step: EvidenceAnalysisAgent
              </div>
            </div>
          </div>

          <div className="space-y-3">
            {DEFENSE_AGENTS.map((agent, idx) => {
              const agentColor = isLightMode ? agent.colorLight : agent.colorDark;
              const isSelected = selectedAgentId === agent.id;
              const visible = revealPhase >= idx + 3 || revealPhase === 9;
              return (
                <button
                  key={agent.id}
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setSelectedAgentId(agent.id);
                  }}
                  style={{
                    opacity: visible ? 1 : 0.25,
                    backgroundColor: isLightMode ? '#FFFFFF' : '#0F172A',
                    borderColor: isSelected
                      ? agentColor
                      : isLightMode
                      ? '#CBD5E1'
                      : 'rgba(148, 163, 184, 0.28)',
                    borderLeftWidth: '5px',
                    borderLeftColor: agentColor
                  }}
                  className="w-full p-4 rounded-2xl border text-left transition-all"
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <div className="flex items-center gap-2">
                      <span style={{ color: agentColor }}>{agent.icon}</span>
                      <span className="text-sm font-display font-bold text-white">
                        {agent.name}
                      </span>
                    </div>
                    <span className="text-[11px] font-mono font-bold text-emerald-400">
                      {agent.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300">{agent.role}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Agent Details Panel */}
        <div
          className="p-5 sm:p-6 rounded-2xl border flex flex-col lg:flex-row lg:items-center justify-between gap-5"
          style={{
            backgroundColor: isLightMode ? '#F8FAFC' : '#0A101E',
            borderColor: isLightMode ? '#CBD5E1' : 'rgba(148, 163, 184, 0.26)'
          }}
        >
          <div className="space-y-2 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2.5">
              <span
                className="px-2.5 py-0.5 rounded-md text-xs font-mono font-bold"
                style={{
                  backgroundColor: `${isLightMode ? activeAgent.colorLight : activeAgent.colorDark}24`,
                  color: isLightMode ? activeAgent.colorLight : activeAgent.colorDark
                }}
              >
                STEP {activeAgent.stepNum} • {activeAgent.colorLabel.toUpperCase()} NODE
              </span>
              <span className="text-xs font-mono font-bold text-slate-300">
                {activeAgent.weight}
              </span>
              <span className="text-xs font-mono text-emerald-400 font-bold">
                Accuracy {activeAgent.accuracy} • Latency {activeAgent.latency}
              </span>
            </div>

            <h3 className="text-lg sm:text-xl font-display font-bold text-white">
              {activeAgent.name} — {activeAgent.role}
            </h3>

            <p className="text-sm text-slate-300 leading-relaxed">
              {activeAgent.details}
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-1 text-xs font-mono text-slate-400">
              <span>Data Source: {activeAgent.dataSource}</span>
              <span className="inline-flex items-center gap-1">
                <Layers className="w-3.5 h-3.5" />
                Intake Pre-Step: EvidenceAnalysisAgent (OCR + SHA-256)
              </span>
            </div>
          </div>

          {onRunWizard && (
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onRunWizard();
              }}
              className="btn-3d rn-btn-pink px-5 py-3 rounded-xl font-bold text-xs font-mono flex items-center justify-center gap-2 shrink-0"
            >
              <span>Run 5-Agent Pipeline</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </section>
  );
};
