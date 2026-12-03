import React, { useState, useEffect, useRef } from 'react';
import { 
  Terminal, 
  ArrowRight, 
  ArrowLeft, 
  ShieldAlert, 
  Upload, 
  FileText, 
  CheckCircle, 
  Cpu, 
  Search, 
  AlertTriangle, 
  Copy, 
  Printer, 
  Download,
  RefreshCw, 
  Sparkles, 
  PhoneCall, 
  Lock, 
  ExternalLink,
  Layers,
  FileCheck
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { sound } from '../../utils/audio';
import { MultiAgentPipeline } from '../../services/aiPipeline';
import { computeFileSHA256 } from '../../services/virustotal';
import { ScamCategory, ScamAnalysis, AgentStepResult, FIRDetails } from '../../types';
import { PRESET_SCAM_EXAMPLES } from '../../services/mockData';
import { RiskDial } from '../common/RiskDial';
import { generateFIRPdf, openPrintableFIRWindow } from '../../utils/pdfGenerator';
import { PipelineTerminalVisualizer } from '../common/PipelineTerminalVisualizer';
import { FloatingSecurityCard } from '../common/FloatingSecurityCard';

interface ReportScamViewProps {
  initialText?: string;
  initialCategory?: ScamCategory;
  onSaveReport?: (analysis: ScamAnalysis) => void;
}

export const ReportScamView: React.FC<ReportScamViewProps> = ({
  initialText = '',
  initialCategory,
  onSaveReport
}) => {
  const [step, setStep] = useState<number>(initialText ? 2 : 1);
  const [scamType, setScamType] = useState<ScamCategory | 'Auto-Detect'>(initialCategory || 'Auto-Detect');
  const [incidentText, setIncidentText] = useState(initialText || '');
  const [senderContact, setSenderContact] = useState('');
  const [amountLoss, setAmountLoss] = useState('');
  const [evidenceFileName, setEvidenceFileName] = useState<string>('');
  const [evidenceHash, setEvidenceHash] = useState<string>('');
  const [evidencePreview, setEvidencePreview] = useState<string | null>(null);

  // Terminal & Pipeline Execution State
  const [isExecuting, setIsExecuting] = useState(false);
  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const [terminalLogs, setTerminalLogs] = useState<string[]>([]);
  const [currentAgentSteps, setCurrentAgentSteps] = useState<AgentStepResult[]>([]);
  const [analysisResult, setAnalysisResult] = useState<ScamAnalysis | null>(null);
  const [firBundle, setFirBundle] = useState<FIRDetails | null>(null);
  const [copiedFIR, setCopiedFIR] = useState(false);
  const [visualSequenceDone, setVisualSequenceDone] = useState(false);
  const [backendDone, setBackendDone] = useState(false);
  const pendingResultRef = useRef<{ result: ScamAnalysis; fir: FIRDetails } | null>(null);
  const runIdRef = useRef(0);

  const categories: ScamCategory[] = [
    'Phishing',
    'Banking Fraud',
    'KYC Fraud',
    'Electricity Bill Scam',
    'APK Malware',
    'Job Scam',
    'Investment Fraud',
    'QR Scam',
    'Lottery Scam',
    'Crypto Scam',
    'Romance Scam'
  ];

  // If initial text is passed, automatically select matching preset if any
  useEffect(() => {
    if (initialText) {
      setIncidentText(initialText);
      setStep(2);
    }
  }, [initialText]);

  const handleSelectPreset = (presetId: string) => {
    sound.playClick();
    const preset = PRESET_SCAM_EXAMPLES.find(p => p.id === presetId);
    if (preset) {
      setIncidentText(preset.text);
      setScamType(preset.category);
      setSenderContact(preset.sender);
      setEvidenceFileName(preset.evidenceHint || 'screenshot_evidence.png');
      setEvidencePreview('mock-screenshot');
      setStep(2);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      sound.playClick();
      setEvidenceFileName(file.name);
      setEvidencePreview(URL.createObjectURL(file));
      try {
        const hash = await computeFileSHA256(file);
        setEvidenceHash(hash);
      } catch {
        setEvidenceHash('');
      }
    }
  };

  useEffect(() => {
    if (step !== 4 || !backendDone || !visualSequenceDone || !pendingResultRef.current) return;
    const activeRunId = runIdRef.current;
    const handoffTimer = window.setTimeout(() => {
      if (runIdRef.current !== activeRunId || !pendingResultRef.current) return;
      const { result, fir } = pendingResultRef.current;
      setAnalysisResult(result);
      setFirBundle(fir);
      setIsExecuting(false);
      setStep(5);
      sound.playSuccess();
      onSaveReport?.(result);

      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.6 }
      });
    }, 280);
    return () => window.clearTimeout(handoffTimer);
  }, [step, backendDone, visualSequenceDone, onSaveReport]);

  const runPipeline = async () => {
    sound.playScanBeep(650);
    const currentRunId = ++runIdRef.current;
    pendingResultRef.current = null;
    setVisualSequenceDone(false);
    setBackendDone(false);
    setStep(4);
    setIsExecuting(true);
    setTerminalLogs([]);
    setCurrentAgentSteps([]);

    const addLog = (msg: string) => {
      setTerminalLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${msg}`]);
    };

    addLog('>> Initializing RakshaNet Shield Autonomous Orchestrator v2.6...');
    addLog('>> Loading 5 Agent Pipeline + VirusTotal API v3 Telemetry...');

    try {
      const result = await MultiAgentPipeline.analyze(
        `${incidentText} ${senderContact ? `Sender: ${senderContact}` : ''} ${amountLoss ? `Amount: ₹${amountLoss}` : ''}`,
        evidenceFileName || undefined,
        (stepUpdate) => {
          if (runIdRef.current !== currentRunId) return;
          setCurrentAgentSteps(prev => {
            const idx = prev.findIndex(s => s.id === stepUpdate.id);
            if (idx >= 0) {
              const updated = [...prev];
              updated[idx] = stepUpdate;
              return updated;
            }
            return [...prev, stepUpdate];
          });
          addLog(`[AGENT EXEC] ${stepUpdate.agentName} -> ${stepUpdate.summary}`);
        },
        evidenceHash || undefined
      );

      if (runIdRef.current !== currentRunId) return;
      const generatedFIR = MultiAgentPipeline.generateFIRBundle(result);
      pendingResultRef.current = { result, fir: generatedFIR };
      setCurrentAgentSteps(result.stepsExecution);
      setBackendDone(true);
    } catch (err) {
      if (runIdRef.current !== currentRunId) return;
      addLog(`[ERROR] Pipeline orchestration halted: ${err}`);
      setIsExecuting(false);
    }
  };

  const handleCopyFIR = () => {
    if (firBundle) {
      navigator.clipboard.writeText(firBundle.fullSummary);
      setCopiedFIR(true);
      sound.playClick();
      setTimeout(() => setCopiedFIR(false), 2500);
    }
  };

  const handleDownloadPDF = () => {
    if (firBundle) {
      sound.playClick();
      generateFIRPdf(firBundle);
    }
  };

  const handlePrintFIR = () => {
    sound.playClick();
    if (firBundle) {
      openPrintableFIRWindow(firBundle);
    } else {
      window.print();
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      
      {/* Wizard Progress Stepper */}
      <div className="no-print mb-8">
        <div className="flex items-center justify-between max-w-3xl mx-auto">
          {[
            { num: 1, label: 'Type' },
            { num: 2, label: 'Details' },
            { num: 3, label: 'Evidence' },
            { num: 4, label: 'AI Terminal' },
            { num: 5, label: 'Results & FIR' }
          ].map((s, idx) => {
            const isActive = step === s.num;
            const isCompleted = step > s.num;
            return (
              <React.Fragment key={s.num}>
                <div className="flex flex-col items-center">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-mono font-bold text-xs transition-all ${
                    isCompleted
                      ? 'bg-emerald-500 text-black shadow-md shadow-emerald-500/30'
                      : isActive
                      ? 'bg-gradient-to-r from-[#FF2E93] to-[#8B5CF6] text-white shadow-lg shadow-[#FF2E93]/30 ring-2 ring-[#FF2E93]/50'
                      : 'bg-white/5 text-slate-500 border border-white/10'
                  }`}>
                    {isCompleted ? <CheckCircle className="w-4 h-4 text-black stroke-[3]" /> : s.num}
                  </div>
                  <span className={`text-[11px] font-mono mt-1.5 font-medium ${
                    isActive ? 'text-[#FF2E93] font-bold' : isCompleted ? 'text-emerald-400' : 'text-slate-500'
                  }`}>
                    {s.label}
                  </span>
                </div>
                {idx < 4 && (
                  <div className={`flex-1 h-[2px] mx-2 transition-all ${
                    step > idx + 1 ? 'bg-emerald-500' : 'bg-white/10'
                  }`} />
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* STEP 1: Select Scam Category */}
      {step === 1 && (
        <div className="glass-panel p-6 sm:p-10 rounded-3xl border border-white/10 max-w-4xl mx-auto animate-fadeIn">
          <div className="text-center max-w-xl mx-auto mb-8">
            <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#FF2E93]">
              STEP 01 • SCAM CLASSIFICATION
            </span>
            <h2 className="text-2xl sm:text-3xl font-display font-black text-white mt-1">
              Select Scam Category
            </h2>
            <p className="text-slate-400 text-xs sm:text-sm mt-1">
              Choose the suspected scheme or select Auto-Detect to let the 5-Agent pipeline determine it.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            <button
              onClick={() => {
                sound.playClick();
                setScamType('Auto-Detect');
                setStep(2);
              }}
              className="col-span-2 sm:col-span-3 lg:col-span-4 p-4 rounded-2xl bg-gradient-to-r from-[#FF2E93]/15 via-[#8B5CF6]/15 to-[#00F0FF]/15 border border-[#FF2E93]/40 flex items-center justify-between text-left hover:brightness-110 transition group"
            >
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-[#FF2E93] text-white">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white group-hover:text-[#FF2E93] transition">
                    Not Sure? Autonomous Multi-Agent Detection
                  </h4>
                  <p className="text-xs text-slate-300">
                    The AI engine automatically analyzes vocabulary, urgency patterns, and forensic artifacts.
                  </p>
                </div>
              </div>
              <ArrowRight className="w-5 h-5 text-[#FF2E93] group-hover:translate-x-1 transition-transform shrink-0" />
            </button>

            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => {
                  sound.playClick();
                  setScamType(cat);
                  setStep(2);
                }}
                className={`p-3.5 rounded-2xl border text-left transition flex flex-col justify-between ${
                  scamType === cat
                    ? 'bg-[#FF2E93]/20 border-[#FF2E93] text-white'
                    : 'bg-white/5 border-white/10 hover:border-white/20 text-slate-300 hover:text-white'
                }`}
              >
                <span className="text-xs font-mono text-slate-400 block mb-1">
                  CATEGORY
                </span>
                <span className="text-sm font-bold block">{cat}</span>
              </button>
            ))}
          </div>

          {/* Quick Presets Drawer */}
          <div className="mt-8 pt-6 border-t border-white/10">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400 block mb-3">
              ⚡ Or load a pre-configured real-world case study:
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {PRESET_SCAM_EXAMPLES.map((preset) => (
                <button
                  key={preset.id}
                  onClick={() => handleSelectPreset(preset.id)}
                  className="p-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/15 text-left transition group"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white group-hover:text-[#FF2E93] transition">
                      {preset.name}
                    </span>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-white/10 text-slate-400">
                      {preset.category}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1 line-clamp-1 font-mono">
                    {preset.sender}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* STEP 2: Incident Details */}
      {step === 2 && (
        <div className="glass-panel p-6 sm:p-10 rounded-3xl border border-white/10 max-w-4xl mx-auto animate-fadeIn">
          <div className="flex items-center justify-between mb-6">
            <div>
              <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#FF2E93]">
                STEP 02 • THREAT DETAILS
              </span>
              <h2 className="text-2xl font-display font-black text-white mt-1">
                Suspicious Message / Incident Text
              </h2>
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-[#FF2E93]/20 text-[#FF2E93] border border-[#FF2E93]/30">
              {scamType}
            </span>
          </div>

          <div className="space-y-5">
            <div>
              <label className="block text-xs font-mono text-slate-400 uppercase font-semibold mb-2">
                Paste the SMS, WhatsApp text, Email, or Call Transcript *
              </label>
              <textarea
                rows={5}
                value={incidentText}
                onChange={(e) => setIncidentText(e.target.value)}
                placeholder="e.g. Dear customer your SBI netbanking is blocked within 24 hours. Click http://sbi-kyc-update.xyz to update Aadhaar or call 9821477291..."
                className="w-full p-4 rounded-2xl bg-[#0B0E18] border border-white/15 text-white placeholder-slate-500 font-mono text-xs sm:text-sm focus:outline-none focus:border-[#FF2E93] focus:ring-1 focus:ring-[#FF2E93]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono text-slate-400 uppercase font-semibold mb-2">
                  Sender Phone / Header / UPI (Optional)
                </label>
                <input
                  type="text"
                  value={senderContact}
                  onChange={(e) => setSenderContact(e.target.value)}
                  placeholder="e.g. +91 98214 77291 or VM-SBI"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#0B0E18] border border-white/15 text-white placeholder-slate-500 font-mono text-xs focus:outline-none focus:border-[#FF2E93]"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-400 uppercase font-semibold mb-2">
                  Amount Demanded or Lost in ₹ (Optional)
                </label>
                <input
                  type="text"
                  value={amountLoss}
                  onChange={(e) => setAmountLoss(e.target.value)}
                  placeholder="e.g. ₹25,000 or ₹1,500"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#0B0E18] border border-white/15 text-white placeholder-slate-500 font-mono text-xs focus:outline-none focus:border-[#FF2E93]"
                />
              </div>
            </div>

            {/* Quick Test Presets Selector if blank */}
            <div className="p-4 rounded-2xl bg-[#121624] border border-white/5">
              <span className="text-[11px] font-mono text-slate-400 block mb-2 font-semibold">
                QUICK LOAD VERIFIED TEST INCIDENTS:
              </span>
              <div className="flex flex-wrap gap-2">
                {PRESET_SCAM_EXAMPLES.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => handleSelectPreset(p.id)}
                    className="px-2.5 py-1 text-xs font-mono rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border border-white/10 transition"
                  >
                    {p.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Stepper Buttons */}
            <div className="flex items-center justify-between pt-4">
              <button
                onClick={() => {
                  sound.playClick();
                  setStep(1);
                }}
                className="px-5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 font-semibold text-xs flex items-center gap-2 transition"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>

              <button
                disabled={!incidentText.trim()}
                onClick={() => {
                  sound.playClick();
                  setStep(3);
                }}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#FF2E93] to-[#8B5CF6] text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-[#FF2E93]/30 hover:brightness-110 transition disabled:opacity-40"
              >
                <span>Next: Evidence Upload</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STEP 3: Evidence Upload */}
      {step === 3 && (
        <div className="glass-panel p-6 sm:p-10 rounded-3xl border border-white/10 max-w-4xl mx-auto animate-fadeIn">
          <div className="text-center max-w-xl mx-auto mb-8">
            <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#00F0FF]">
              STEP 03 • EVIDENCE AUTOMATION
            </span>
            <h2 className="text-2xl sm:text-3xl font-display font-black text-white mt-1">
              Multi-Modal Artifact Upload
            </h2>
            <p className="text-slate-400 text-xs sm:text-sm mt-1">
              Attach screenshots, payment receipts, or APK files. EvidenceAnalysisAgent will run OCR and extract checksums.
            </p>
          </div>

          <div className="max-w-2xl mx-auto space-y-6">
            {/* Upload Box */}
            <label className="border-2 border-dashed border-white/20 hover:border-[#FF2E93]/60 rounded-3xl p-8 flex flex-col items-center justify-center cursor-pointer bg-[#0E111C]/60 hover:bg-[#121626] transition group">
              <input
                type="file"
                accept=".png,.jpg,.jpeg,.pdf,.apk,.mp3"
                onChange={handleFileUpload}
                className="hidden"
              />
              <div className="p-4 rounded-2xl bg-white/5 group-hover:bg-[#FF2E93]/20 text-[#FF2E93] transition mb-3">
                <Upload className="w-6 h-6" />
              </div>
              <span className="text-sm font-bold text-white group-hover:text-[#FF2E93] transition">
                {evidenceFileName ? `Selected: ${evidenceFileName}` : 'Click to Upload Screenshot or Artifact'}
              </span>
              <span className="text-xs font-mono text-slate-500 mt-1">
                Supports PNG, JPG, PDF, APK (Max 50MB)
              </span>
            </label>

            {/* Attached Evidence Preview Card */}
            {evidenceFileName && (
              <div className="p-4 rounded-2xl bg-[#131726] border border-white/10 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400">
                    <FileCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-white block">
                      {evidenceFileName}
                    </span>
                    <span className="text-[10px] font-mono text-slate-400 block">
                      OCR Buffering Enabled • {evidenceHash ? `SHA-256: ${evidenceHash.slice(0, 20)}...` : 'SHA-256 Checksum Ready'}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setEvidenceFileName('');
                    setEvidenceHash('');
                    setEvidencePreview(null);
                  }}
                  className="text-xs font-mono text-rose-400 hover:underline"
                >
                  Remove
                </button>
              </div>
            )}

            {/* Notice */}
            <div className="p-4 rounded-2xl bg-white/5 border border-white/5 text-xs text-slate-400 font-mono flex items-start gap-2.5">
              <Lock className="w-4 h-4 text-[#00F0FF] shrink-0 mt-0.5" />
              <span>
                All uploaded evidence is hashed client-side with cryptographic integrity protection, ensuring court admissibility under Section 65B of the Indian Evidence Act.
              </span>
            </div>

            {/* Navigation */}
            <div className="flex items-center justify-between pt-4">
              <button
                onClick={() => {
                  sound.playClick();
                  setStep(2);
                }}
                className="px-5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 font-semibold text-xs flex items-center gap-2 transition"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>

              <button
                onClick={runPipeline}
                className="px-8 py-3 rounded-xl bg-gradient-to-r from-[#FF2E93] via-[#C084FC] to-[#00F0FF] text-white font-bold text-xs flex items-center gap-2 shadow-xl shadow-[#FF2E93]/30 hover:brightness-110 transition"
              >
                <Cpu className="w-4 h-4" />
                <span>Execute 5-Agent Multi-Agent Pipeline</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STEP 4: AI Terminal Execution (Autonomous Multi-Agent Processing) */}
      {step === 4 && (
        <div className="glass-panel p-6 sm:p-10 rounded-3xl border border-white/10 max-w-4xl mx-auto animate-fadeIn relative overflow-hidden">
          <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-6">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-[#FF2E93] animate-pulse"></div>
              <span className="text-xs font-mono font-bold text-white tracking-wider uppercase">
                Autonomous AI Orchestrator Execution Pipeline
              </span>
            </div>
            <span className="text-xs font-mono text-[#FF2E93]">
              {backendDone && visualSequenceDone ? 'ANALYSIS COMPLETE' : 'PROCESSING IN REAL-TIME...'}
            </span>
          </div>

          {/* Smooth 4-Second Sequential 5-Agent Topology & Connection Visualizer */}
          <PipelineTerminalVisualizer
            agentSteps={currentAgentSteps}
            backendCompleted={backendDone}
            onSequenceComplete={() => setVisualSequenceDone(true)}
          />

          {/* Sequential Agent Matrix Progress */}
          <div className="space-y-3 mb-6">
            {currentAgentSteps.map((agent) => (
              <div 
                key={agent.id}
                className="p-3.5 rounded-2xl bg-[#090C16] border border-white/10 flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <div className={`w-2.5 h-2.5 rounded-full ${
                    agent.status === 'completed' 
                      ? 'bg-emerald-400' 
                      : 'bg-[#FF2E93] animate-pulse'
                  }`} />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-white font-mono">{agent.agentName}</span>
                      <span className="text-[10px] font-mono text-slate-400">({agent.role})</span>
                    </div>
                    <p className="text-[11px] text-slate-300 font-mono mt-0.5">{agent.summary}</p>
                  </div>
                </div>
                <div className="text-right font-mono text-xs">
                  <span className="text-emerald-400 font-bold">
                    {agent.status === 'completed' ? 'PASS' : 'RUNNING'}
                  </span>
                  <span className="text-slate-500 block text-[10px]">{agent.durationMs}ms</span>
                </div>
              </div>
            ))}
          </div>

          {/* Terminal Console Output */}
          <div className="rounded-2xl bg-[#06080F] p-4 border border-white/10 font-mono text-xs text-slate-300 max-h-60 overflow-y-auto space-y-1">
            <div className="text-[#FF2E93] font-bold">
              [RAKSHANET-ORCHESTRATOR] Initializing multi-perspective heuristics...
            </div>
            {terminalLogs.map((log, idx) => (
              <div key={idx} className="leading-relaxed">
                <span className="text-slate-500 mr-2">{'>'}</span>
                <span className={log.includes('[AGENT EXEC]') ? 'text-[#00F0FF]' : 'text-slate-300'}>
                  {log}
                </span>
              </div>
            ))}
            {isExecuting && (
              <div className="flex items-center gap-2 text-slate-500">
                <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#FF2E93]" />
                <span>Synchronizing cross-layer verdict with weighted heuristics...</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* STEP 5: Results & Legal FIR Generation */}
      {step === 5 && analysisResult && firBundle && (
        <div className="space-y-8 animate-fadeIn">
          
          {/* Top Verdict Banner */}
          <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-white/10 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex flex-col sm:flex-row items-center gap-6 text-center sm:text-left">
              <RiskDial 
                score={analysisResult.riskScore} 
                severity={analysisResult.severity} 
                confidence={analysisResult.confidence}
                size={190}
              />
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                  <span className="text-xs font-mono font-bold text-slate-400 uppercase">
                    Incident ID: {analysisResult.id}
                  </span>
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-mono font-bold ${
                    analysisResult.severity === 'CRITICAL' 
                      ? 'bg-red-500/20 text-red-400 border border-red-500/40' 
                      : 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                  }`}>
                    {analysisResult.scamType} • {analysisResult.severity}
                  </span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-display font-black text-white">
                  Multi-Agent Threat Assessment
                </h2>
                <p className="text-xs sm:text-sm text-slate-300 max-w-xl leading-relaxed">
                  {analysisResult.explanation}
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row md:flex-col gap-2.5 w-full md:w-auto shrink-0">
              <button
                onClick={handleDownloadPDF}
                className="px-5 py-3 rounded-xl bg-gradient-to-r from-[#FF2E93] to-[#8B5CF6] text-white font-bold text-xs flex items-center justify-center gap-2 hover:brightness-110 transition shadow-lg shadow-[#FF2E93]/25"
              >
                <Download className="w-4 h-4" />
                <span>Download Official FIR (PDF)</span>
              </button>
              <button
                onClick={handlePrintFIR}
                className="px-5 py-3 rounded-xl bg-white/10 hover:bg-white/15 text-white font-semibold text-xs flex items-center justify-center gap-2 border border-white/10 transition"
              >
                <Printer className="w-4 h-4 text-[#00F0FF]" />
                <span>Print / Pop-out Window</span>
              </button>
              <button
                onClick={handleCopyFIR}
                className="px-5 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 font-semibold text-xs flex items-center justify-center gap-2 border border-white/5 transition"
              >
                <Copy className="w-4 h-4 text-slate-400" />
                <span>{copiedFIR ? 'Copied to Clipboard!' : 'Copy Complaint Text'}</span>
              </button>
              <a
                href="https://cybercrime.gov.in"
                target="_blank"
                rel="noreferrer"
                className="px-5 py-3 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-red-600/30 hover:brightness-110 transition"
              >
                <span>File on cybercrime.gov.in</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* Forensic Threat Indicators & AI Reasoning */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Extracted Forensic Threat Indicators */}
            <div className="glass-panel p-6 rounded-3xl border border-white/10">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Search className="w-4 h-4 text-[#FF2E93]" />
                  <h3 className="text-base font-bold text-white">Forensic Threat Indicators</h3>
                </div>
                <span className="text-xs font-mono text-slate-400">
                  {analysisResult.indicators.length} Isolated
                </span>
              </div>

              {analysisResult.indicators.length > 0 ? (
                <div className="space-y-2.5">
                  {analysisResult.indicators.map((ind) => (
                    <div 
                      key={ind.id}
                      className="p-3 rounded-2xl bg-[#0F1322] border border-white/5 flex items-center justify-between"
                    >
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className="px-1.5 py-0.2 rounded text-[10px] font-mono font-bold bg-[#FF2E93]/20 text-[#FF2E93]">
                            {ind.type}
                          </span>
                          <span className="text-xs font-mono font-bold text-white select-all">
                            {ind.value}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400">{ind.description}</p>
                      </div>
                      <span className="text-[10px] font-mono text-red-400 font-bold shrink-0 ml-2">
                        {ind.risk}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-6 text-center text-xs font-mono text-slate-400 bg-white/5 rounded-2xl">
                  No malicious digital URLs or VPAs directly extracted. Social engineering vector identified.
                </div>
              )}

              {/* Actionable Recommendations */}
              <div className="mt-6 pt-5 border-t border-white/10">
                <h4 className="text-xs font-mono font-bold text-[#00F0FF] uppercase mb-2">
                  3 Actionable Immediate Safeguards:
                </h4>
                <ul className="space-y-2 text-xs text-slate-300">
                  {analysisResult.recommendations.map((rec, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="w-4 h-4 rounded-full bg-[#00F0FF]/20 text-[#00F0FF] flex items-center justify-center font-mono font-bold text-[10px] shrink-0 mt-0.5">
                        {i + 1}
                      </span>
                      <span>{rec}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Explainable AI Reasoning Chain */}
            <div className="glass-panel p-6 rounded-3xl border border-white/10">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Cpu className="w-4 h-4 text-purple-400" />
                  <h3 className="text-base font-bold text-white">Explainable AI Reasoning Chain</h3>
                </div>
                <span className="text-xs font-mono text-purple-400">
                  Multi-Perspective
                </span>
              </div>

              <div className="space-y-3">
                {analysisResult.aiReasoning.map((reason, i) => (
                  <div key={i} className="p-3 rounded-2xl bg-white/5 border border-white/5 flex items-start gap-2.5">
                    <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span className="text-xs text-slate-300 leading-relaxed font-mono">
                      {reason}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-6 pt-5 border-t border-white/10 flex items-center justify-between text-xs font-mono text-slate-400">
                <span>Verification: Cryptographic SHA-256</span>
                <span className="text-emerald-400 font-bold">Court Admissible</span>
              </div>
            </div>

          </div>

          {/* VirusTotal Multi-Engine Consensus Card */}
          {analysisResult.virusTotal && (
            <div className="glass-panel p-6 rounded-3xl border border-white/10 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <ShieldAlert className="w-5 h-5 text-[#00F0FF]" />
                  <div>
                    <h3 className="text-base font-bold text-white">VirusTotal Multi-Engine Consensus</h3>
                    <span className="text-xs font-mono text-slate-400 break-all">
                      Target ({analysisResult.virusTotal.type}): {analysisResult.virusTotal.target}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-mono font-bold border ${
                    analysisResult.virusTotal.mode === 'live'
                      ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                      : 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                  }`}>
                    {analysisResult.virusTotal.mode === 'live' ? 'LIVE VIRUSTOTAL API v3' : 'SIMULATED VT ENGINE'}
                  </span>
                  {analysisResult.virusTotal.permalink && (
                    <a
                      href={analysisResult.virusTotal.permalink}
                      target="_blank"
                      rel="noreferrer"
                      className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-mono text-white flex items-center gap-1 transition"
                    >
                      <span>VT GUI</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center font-mono">
                <div className="p-3 rounded-2xl bg-red-500/10 border border-red-500/20">
                  <span className="text-2xl font-black text-red-400 block">{analysisResult.virusTotal.malicious}</span>
                  <span className="text-[10px] text-slate-400 uppercase">Malicious</span>
                </div>
                <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/20">
                  <span className="text-2xl font-black text-amber-400 block">{analysisResult.virusTotal.suspicious}</span>
                  <span className="text-[10px] text-slate-400 uppercase">Suspicious</span>
                </div>
                <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/20">
                  <span className="text-2xl font-black text-emerald-400 block">{analysisResult.virusTotal.harmless}</span>
                  <span className="text-[10px] text-slate-400 uppercase">Clean</span>
                </div>
                <div className="p-3 rounded-2xl bg-white/5 border border-white/10">
                  <span className="text-2xl font-black text-white block">{analysisResult.virusTotal.totalEngines}</span>
                  <span className="text-[10px] text-slate-400 uppercase">Total Vendors</span>
                </div>
              </div>

              {analysisResult.virusTotal.flaggedVendors.length > 0 && (
                <div>
                  <span className="text-[11px] font-mono text-slate-400 block mb-2">
                    Flagged Security Vendors:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {analysisResult.virusTotal.flaggedVendors.map((v, i) => (
                      <span key={i} className="px-2.5 py-1 rounded-lg bg-red-500/15 border border-red-500/30 text-[11px] font-mono text-red-300">
                        {v.engine}: <strong className="text-white">{v.result}</strong>
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {analysisResult.virusTotal.mode === 'simulated' && analysisResult.virusTotal.error && (
                <p className="text-[11px] font-mono text-amber-300/80">
                  ℹ️ {analysisResult.virusTotal.error}. Add a free VirusTotal key in Settings for live vendor detections.
                </p>
              )}
            </div>
          )}

          {/* Section 03 & Section 07: Court-Admissible Official Police FIR Document Preview */}
          <div className="print-card glass-panel p-6 sm:p-8 rounded-3xl border border-white/15 bg-[#0B0E17]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-white/10 gap-2 mb-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-red-600/20 text-red-400">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[10px] font-mono text-red-400 font-bold uppercase tracking-wider">
                    POLICE-READY FORMAL COMPLAINT BUNDLE (SECTION 154 CrPC)
                  </span>
                  <h3 className="text-lg font-bold text-white">
                    {firBundle.firNumber}
                  </h3>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleDownloadPDF}
                  className="px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-[#FF2E93] to-[#8B5CF6] text-white text-xs font-bold font-mono flex items-center gap-1.5 shadow-md shadow-[#FF2E93]/20 hover:brightness-110 transition"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download PDF</span>
                </button>
                <button
                  onClick={handlePrintFIR}
                  className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-mono text-slate-300 border border-white/10 flex items-center gap-1.5 transition"
                >
                  <Printer className="w-3.5 h-3.5 text-[#00F0FF]" />
                  <span>Print View</span>
                </button>
                <button
                  onClick={handleCopyFIR}
                  className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-mono text-slate-300 border border-white/10 flex items-center gap-1.5 transition"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>{copiedFIR ? 'Copied' : 'Copy Draft'}</span>
                </button>
              </div>
            </div>

            {/* FIR Document Body */}
            <div className="p-4 sm:p-6 rounded-2xl bg-[#06080F] border border-white/5 font-mono text-xs text-slate-300 whitespace-pre-line leading-relaxed overflow-x-auto max-h-96 overflow-y-auto">
              {firBundle.fullSummary}
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between text-xs text-slate-500 font-mono gap-2">
              <span>Jurisdiction: State Cyber Division & Ministry of Home Affairs (I4C)</span>
              <span>Generated at: {firBundle.generatedAt}</span>
            </div>
          </div>

          {/* Reset / New Scan */}
          <div className="text-center pt-4">
            <button
              onClick={() => {
                sound.playClick();
                setStep(1);
                setIncidentText('');
                setSenderContact('');
                setAmountLoss('');
                setEvidenceFileName('');
                setEvidencePreview(null);
                setAnalysisResult(null);
              }}
              className="px-6 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 font-mono text-xs border border-white/10 transition"
            >
              Analyze Another Threat Incident
            </button>
          </div>

        </div>
      )}

    </div>
  );
};
