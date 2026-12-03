import React, { useState } from 'react';
import { 
  Shield, 
  Terminal, 
  ArrowRight, 
  Search, 
  Zap, 
  Cpu, 
  Lock, 
  FileText, 
  Users, 
  Radar, 
  CheckCircle2, 
  AlertTriangle,
  Flame,
  PhoneCall,
  ExternalLink,
  Layers,
  Sparkles
} from 'lucide-react';
import { sound } from '../../utils/audio';
import { PRESET_SCAM_EXAMPLES } from '../../services/mockData';
import { ScamCategory } from '../../types';
import { FloatingSecurityCard } from '../common/FloatingSecurityCard';
import { OrbitalDefenseStatus } from '../common/OrbitalDefenseStatus';

interface LandingViewProps {
  onStartReport: (presetText?: string, presetCategory?: ScamCategory) => void;
  onOpenDashboard: () => void;
  onOpenExtension: () => void;
  isLightMode?: boolean;
}

export const LandingView: React.FC<LandingViewProps> = ({
  onStartReport,
  onOpenDashboard,
  onOpenExtension,
  isLightMode = false
}) => {
  const [quickInput, setQuickInput] = useState('');
  const [selectedAgent, setSelectedAgent] = useState<number>(0);

  const handleQuickScan = () => {
    sound.playClick();
    if (quickInput.trim()) {
      onStartReport(quickInput);
    } else {
      // Pick the first preset if empty
      onStartReport(PRESET_SCAM_EXAMPLES[0].text, PRESET_SCAM_EXAMPLES[0].category);
    }
  };

  const agentSteps = [
    {
      num: '00',
      name: 'EvidenceAnalysisAgent',
      role: 'Pre-Processing OCR & Speech-To-Text',
      weight: 'Pre-Step',
      icon: <Layers className="w-5 h-5 text-pink-400" />,
      desc: 'Extracts raw text from uploaded screenshots, payment receipts, APK manifests, and audio recordings. Computes SHA-256 evidence integrity hashes.',
      spec: 'Puter.js OCR & STT • Sanitization regex • SHA-256 hash'
    },
    {
      num: '01',
      name: 'TextAnalysisAgent',
      role: 'NLP Scrutinizer & Intent Dissector',
      weight: '40% Weight',
      icon: <Terminal className="w-5 h-5 text-[#FF2E93]" />,
      desc: 'Scrutinizes text with 14 urgency keywords, 15 threat keywords, and 18 payment pressure phrases. Word-boundary regex eliminates false positives.',
      spec: '10 Scam categories • Semantic confidence scoring • Pressure index'
    },
    {
      num: '02',
      name: 'EntityExtractionAgent',
      role: 'Forensic Artifact & Indicator Harvester',
      weight: '10% Weight',
      icon: <Search className="w-5 h-5 text-[#00F0FF]" />,
      desc: 'Parses high-value threat indicators: Indian phone numbers (+91), UPI VPAs (@paytm, @ybl, @okhdfcbank), bank accounts, crypto wallets, and amounts.',
      spec: 'NPCI VPA Regex • Telco CDR pattern • Currency normalizer'
    },
    {
      num: '03',
      name: 'URLThreatAgent',
      role: 'Digital Reputation & Domain Forensics',
      weight: '20% Weight',
      icon: <Radar className="w-5 h-5 text-purple-400" />,
      desc: 'Analyzes 12 suspicious TLDs, IP-based routing, excessive subdomains, and runs Levenshtein distance typosquatting checks against 10 trusted Indian domains.',
      spec: 'Levenshtein Typosquatting • TLD Risk DB • SSL Verification'
    },
    {
      num: '04',
      name: 'RiskScoringAgent',
      role: 'Multi-Perspective Risk Fusion Engine',
      weight: 'Aggregator',
      icon: <Cpu className="w-5 h-5 text-amber-400" />,
      desc: 'Fuses multi-agent signals into a weighted mathematical composite: Text (40%) + Confidence (25%) + URL (20%) + Entity (10%) + Evidence (5%).',
      spec: 'Dynamic Thresholds: ≥80 Critical, ≥60 High, ≥35 Medium, <35 Low'
    },
    {
      num: '05',
      name: 'ReportGenerationAgent',
      role: 'FIR-Ready Legal & Forensic Synthesizer',
      weight: 'Output',
      icon: <FileText className="w-5 h-5 text-emerald-400" />,
      desc: 'Produces court-admissible evidence bundles, 3 actionable mitigation steps, and complete police complaints citing IPC 419, 420 & IT Act 66D for cybercrime.gov.in.',
      spec: 'FIR PDF Generator • Golden Hour 1930 Integration'
    }
  ];

  const categories: { name: ScamCategory; severity: string; icon: string; trigger: string }[] = [
    { name: 'Phishing', severity: 'CRITICAL', icon: '🎣', trigger: 'Fake bank login, verify account, KYC expired' },
    { name: 'Banking Fraud', severity: 'CRITICAL', icon: '🏦', trigger: 'OTP demand, debit card blocked, CVV harvest' },
    { name: 'APK Malware', severity: 'CRITICAL', icon: '🦠', trigger: 'Police fine APK, YONO update APK, AnyDesk' },
    { name: 'KYC Fraud', severity: 'HIGH', icon: '🪪', trigger: 'Aadhaar link deadline, SIM block KYC alert' },
    { name: 'Electricity Bill Scam', severity: 'HIGH', icon: '⚡', trigger: 'Power will be cut at 9:30 PM, call officer' },
    { name: 'Job Scam', severity: 'HIGH', icon: '💼', trigger: 'Like YouTube videos, earn ₹4500 daily, deposit fee' },
    { name: 'Investment Fraud', severity: 'HIGH', icon: '📈', trigger: 'Guaranteed 15% weekly profit, VIP stock group' },
    { name: 'QR Scam', severity: 'MEDIUM', icon: '📱', trigger: 'Scan this QR to receive payment on OLX' },
    { name: 'Lottery Scam', severity: 'HIGH', icon: '🎰', trigger: 'KBC ₹25 Lakh WhatsApp lottery winner' },
    { name: 'Crypto Scam', severity: 'HIGH', icon: '₿', trigger: 'Free USDT airdrop, connect wallet to claim' }
  ];

  return (
    <div className="space-y-20 pb-20">
      
      {/* Hero Section — High-Contrast Copy + Unobstructed 3D Shield & Orbits */}
      <section className="relative pt-8 sm:pt-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center min-h-[520px]">
          
          {/* Left Hero Copy on Solid High-Contrast Surface */}
          <div className="lg:col-span-6 text-center lg:text-left relative z-10 hero-readability-surface p-6 sm:p-8 rounded-3xl">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full rn-community-pink-box text-xs font-mono font-bold mb-5">
              <Sparkles className="w-3.5 h-3.5" />
              <span>AUTONOMOUS 5-AGENT CYBER DEFENSE PLATFORM</span>
            </div>

            {/* Headline */}
            <h1 className="text-3xl sm:text-5xl font-display font-black tracking-tight text-white leading-[1.1]">
              Stop Indian Cyber Scams <br className="hidden sm:inline" />
              <span className="text-gradient-pink">Before They Strike.</span>
            </h1>

            {/* Subtitle */}
            <p className="mt-4 text-sm sm:text-base text-slate-300 max-w-2xl mx-auto lg:mx-0 font-normal leading-relaxed">
              The autonomous multi-agent defense intelligence platform built specifically for Indian citizens. 
              Instantly dissects UPI traps, fake KYC threats, APK spyware, and generates court-admissible police FIR bundles.
            </p>

            {/* Quick Instant Scan Bar */}
            <div className="mt-6 max-w-xl mx-auto lg:mx-0">
              <div className="glass-card p-2 rounded-2xl flex flex-col sm:flex-row gap-2 border border-white/15">
                <div className="relative flex-1 flex items-center">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
                  <input
                    type="text"
                    aria-label="Paste suspicious SMS, UPI ID, or URL"
                    value={quickInput}
                    onChange={(e) => setQuickInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleQuickScan()}
                    placeholder="Paste SMS, UPI ID, or URL (e.g. sbi-kyc-update.xyz)"
                    className="w-full pl-10 pr-4 py-3 bg-transparent text-sm text-white placeholder-slate-400 focus:outline-none font-mono"
                  />
                </div>
                <button
                  onClick={handleQuickScan}
                  className="btn-3d rn-btn-pink px-6 py-3 font-bold text-sm rounded-xl flex items-center justify-center gap-2 shrink-0"
                >
                  <Zap className="w-4 h-4 fill-white" />
                  <span>Analyze Threat</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              {/* Quick Preset Chips */}
              <div className="mt-3 flex flex-wrap items-center justify-center lg:justify-start gap-2 text-xs font-mono text-slate-400">
                <span className="text-slate-500">Test presets:</span>
                {PRESET_SCAM_EXAMPLES.slice(0, 3).map((preset) => (
                  <button
                    key={preset.id}
                    onClick={() => {
                      sound.playClick();
                      onStartReport(preset.text, preset.category);
                    }}
                    className="nav-pill-3d px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border border-white/10 transition"
                  >
                    {preset.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Hero CTAs */}
            <div className="mt-6 flex flex-wrap items-center justify-center lg:justify-start gap-3">
              <button
                onClick={() => {
                  sound.playClick();
                  onStartReport();
                }}
                className="btn-3d px-6 py-3 rounded-xl bg-white text-slate-950 font-bold text-sm flex items-center gap-2 hover:bg-slate-200 shadow-lg"
              >
                <Terminal className="w-4 h-4 text-[#FF2E93]" />
                <span>Launch 5-Agent Wizard</span>
              </button>
              <button
                onClick={() => {
                  sound.playClick();
                  onOpenDashboard();
                }}
                className="btn-3d px-5 py-3 rounded-xl bg-white/10 hover:bg-white/15 text-white font-semibold text-sm border border-white/15 flex items-center gap-2"
              >
                <span>Live Command Center</span>
                <ArrowRight className="w-4 h-4 text-slate-400" />
              </button>
            </div>
          </div>

          {/* Right Column: Clear Interactive Window for the Three.js 3D Shield & 4 Elliptical Orbits */}
          <div className="lg:col-span-6 relative min-h-[320px] sm:min-h-[400px] lg:min-h-[500px] flex flex-col justify-between pointer-events-none">
            <div className="flex justify-end">
              <div className="px-3.5 py-1.5 rounded-full glass-card border border-[#00F0FF]/30 text-[11px] font-mono font-bold text-[#00F0FF] flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#00F0FF] animate-ping" />
                <span>3D SECURITY CORE • 4 ELLIPTICAL ORBITS</span>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 mt-auto pt-44">
              <div className="px-3 py-1.5 rounded-xl glass-card border border-white/15 text-[11px] font-mono text-slate-300">
                Move cursor for 3D parallax
              </div>
              <div className="px-3 py-1.5 rounded-xl glass-card border border-[#FF2E93]/30 text-[11px] font-mono font-bold text-[#FF2E93]">
                90+ VirusTotal Engines
              </div>
            </div>
          </div>
        </div>

        {/* Section 12: Platform Metrics Benchmarks */}
        <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-5xl mx-auto">
          <div className="glass-card p-5 rounded-2xl border border-white/5 text-center">
            <div className="text-3xl sm:text-4xl font-display font-black text-white">
              15,847<span className="text-[#FF2E93]">+</span>
            </div>
            <div className="text-xs font-mono uppercase tracking-wider text-slate-400 mt-1 font-semibold">
              Scams Detected
            </div>
          </div>

          <div className="glass-card p-5 rounded-2xl border border-white/5 text-center">
            <div className="text-3xl sm:text-4xl font-display font-black text-white">
              284,650<span className="text-[#00F0FF]">+</span>
            </div>
            <div className="text-xs font-mono uppercase tracking-wider text-slate-400 mt-1 font-semibold">
              Citizens Protected
            </div>
          </div>

          <div className="glass-card p-5 rounded-2xl border border-white/5 text-center">
            <div className="text-3xl sm:text-4xl font-display font-black text-white">
              ₹4.78<span className="text-emerald-400">Cr+</span>
            </div>
            <div className="text-xs font-mono uppercase tracking-wider text-slate-400 mt-1 font-semibold">
              Capital Protected
            </div>
          </div>

          <div className="glass-card p-5 rounded-2xl border border-white/5 text-center">
            <div className="text-3xl sm:text-4xl font-display font-black text-white">
              97.8<span className="text-purple-400">%</span>
            </div>
            <div className="text-xs font-mono uppercase tracking-wider text-slate-400 mt-1 font-semibold">
              AI Accuracy
            </div>
          </div>
        </div>
      </section>

      {/* Section 04: Signature Scroll-Driven Orbital Multi-Agent Defense Status */}
      <OrbitalDefenseStatus
        onRunWizard={() => onStartReport()}
        isLightMode={isLightMode}
      />

      {/* Section 05: Scam Classification Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
          <div>
            <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#00F0FF]">
              SECTION 05 • LOCALIZED DEFENSE
            </span>
            <h2 className="text-3xl font-display font-black text-white mt-1">
              10 India-Specific Scam Categories
            </h2>
            <p className="text-slate-400 text-sm mt-1">
              Trained on real Indian fraud schemes across WhatsApp, Telegram, UPI, and SMS.
            </p>
          </div>
          <button
            onClick={() => {
              sound.playClick();
              onStartReport();
            }}
            className="px-4 py-2 bg-white/10 hover:bg-white/15 text-white text-xs font-mono font-bold rounded-xl border border-white/10 transition self-start sm:self-auto"
          >
            Scan Any Scheme →
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {categories.map((cat, i) => (
            <div
              key={i}
              onClick={() => {
                sound.playClick();
                onStartReport(undefined, cat.name);
              }}
              className="glass-card p-4 rounded-2xl border border-white/10 hover:border-[#FF2E93]/40 cursor-pointer transition group"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-2xl">{cat.icon}</span>
                <span className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded-full ${
                  cat.severity === 'CRITICAL' 
                    ? 'bg-red-500/20 text-red-400 border border-red-500/30' 
                    : cat.severity === 'HIGH'
                    ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                    : 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                }`}>
                  {cat.severity}
                </span>
              </div>
              <h4 className="text-sm font-bold text-white group-hover:text-[#FF2E93] transition-colors">
                {cat.name}
              </h4>
              <p className="text-[11px] text-slate-400 mt-1 line-clamp-2">
                {cat.trigger}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Section 13: Platform Architectural Innovations */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="glass-panel p-8 sm:p-12 rounded-3xl border border-white/10 relative overflow-hidden">
          <div className="max-w-3xl mb-8">
            <span className="text-xs font-mono font-bold uppercase tracking-widest text-emerald-400">
              SECTION 13 • CORE HIGHLIGHTS
            </span>
            <h2 className="text-2xl sm:text-3xl font-display font-black text-white mt-1">
              Why RakshaNet Shield Leads
            </h2>
            <p className="text-slate-400 text-sm mt-2">
              7 key architectural innovations engineered for real-time citizen cyber defense.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm font-bold text-white">
                <CheckCircle2 className="w-4 h-4 text-[#FF2E93]" />
                <span>Agentic AI Orchestration</span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                5 specialized autonomous agents with independent dimensions and explainable reasoning chains instead of opaque black-box models.
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm font-bold text-white">
                <CheckCircle2 className="w-4 h-4 text-[#FF2E93]" />
                <span>Evidence Automation Pipeline</span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Screenshots & audio undergo automatic OCR and speech transcription to build multi-modal forensic evidence dossiers.
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm font-bold text-white">
                <CheckCircle2 className="w-4 h-4 text-[#FF2E93]" />
                <span>FIR-Ready Police Generator</span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Generates court-admissible complaint bundles citing IPC 419, 420 & IT Act 66D with direct export for cybercrime.gov.in.
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm font-bold text-white">
                <CheckCircle2 className="w-4 h-4 text-[#FF2E93]" />
                <span>Real-Time Threat Intelligence</span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Live threat radar syncing global CVE data with crowdsourced community inputs under 30-second refresh cycles.
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm font-bold text-white">
                <CheckCircle2 className="w-4 h-4 text-[#FF2E93]" />
                <span>India-Specific Threat Regex</span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Tailored parsing for +91 phones, UPI VPAs, Aadhaar, PAN, IFSC codes, KBC lottery, and electricity cutoff extortion.
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm font-bold text-white">
                <CheckCircle2 className="w-4 h-4 text-[#FF2E93]" />
                <span>Passive Chrome Shield</span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Manifest V3 browser extension evaluating URLs passively with Levenshtein typosquatting and automatic warning injections.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom Emergency Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="emergency-banner p-6 rounded-3xl bg-gradient-to-r from-red-950/60 via-[#181324] to-red-950/60 border border-red-500/30 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="p-3.5 rounded-2xl bg-red-600 text-white shrink-0 shadow-lg shadow-red-600/30">
              <PhoneCall className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold text-red-400">GOLDEN HOUR ASSISTANCE</span>
                <span className="w-2 h-2 rounded-full bg-red-500 animate-ping"></span>
              </div>
              <h3 className="text-lg font-bold text-white">
                Victim of a Cyber Fraud in the Last 2 Hours?
              </h3>
              <p className="text-xs text-slate-300 mt-0.5">
                Dial 1930 immediately to freeze financial transactions across beneficiary banks and UPI nodes before funds are siphoned.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <a
              href="tel:1930"
              className="px-5 py-2.5 bg-red-600 hover:bg-red-500 text-white font-bold text-xs rounded-xl shadow-lg transition"
            >
              Call 1930 Now
            </a>
            <a
              href="https://cybercrime.gov.in"
              target="_blank"
              rel="noreferrer"
              className="px-5 py-2.5 bg-white/10 hover:bg-white/15 text-white font-bold text-xs rounded-xl border border-white/10 flex items-center gap-1.5 transition"
            >
              <span>cybercrime.gov.in</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </section>

    </div>
  );
};
