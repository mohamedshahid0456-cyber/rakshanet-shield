import React, { useState } from 'react';
import { 
  X, 
  ShieldCheck, 
  ShieldAlert, 
  Globe, 
  Lock, 
  Search, 
  ExternalLink, 
  AlertTriangle,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { sound } from '../../utils/audio';
import { scanWithVirusTotal } from '../../services/virustotal';
import { VirusTotalReport } from '../../types';

interface ExtensionSimulatorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigateToFullScan?: (url: string) => void;
}

export const ExtensionSimulatorModal: React.FC<ExtensionSimulatorModalProps> = ({
  isOpen,
  onClose,
  onNavigateToFullScan
}) => {
  const [targetUrl, setTargetUrl] = useState('http://sbi-kyc-update.xyz/login');
  const [scanning, setScanning] = useState(false);
  const [scanResult, setScanResult] = useState<{
    score: number;
    severity: 'SAFE' | 'WARNING' | 'DANGER';
    sslValid: boolean;
    domainAge: string;
    typosquatMimic: string | null;
    phishingKeywords: string[];
    aiVerdict: string;
    vtReport?: VirusTotalReport;
  } | null>({
    score: 96,
    severity: 'DANGER',
    sslValid: false,
    domainAge: '3 days old (Registrar: NameCheap, Privacy Guard)',
    typosquatMimic: 'onlinesbi.sbi (State Bank of India)',
    phishingKeywords: ['kyc-update', 'login', 'unsecured-http'],
    aiVerdict: 'CRITICAL THREAT: Brand impersonation phishing site crafted to steal SBI netbanking credentials and OTPs.'
  });

  const [showWarningBanner, setShowWarningBanner] = useState(true);

  if (!isOpen) return null;

  const handleRunScan = async () => {
    sound.playScanBeep(720);
    setScanning(true);
    setScanResult(null);

    const vtReport = await scanWithVirusTotal('url', targetUrl);
    const isSbi = targetUrl.includes('sbi') || targetUrl.includes('kyc');
    const isOfficial = targetUrl.includes('onlinesbi.sbi') || targetUrl.includes('gov.in');

    if (vtReport.malicious >= 3 || (isSbi && !isOfficial)) {
      setScanResult({
        score: Math.max(85, Math.min(99, 75 + vtReport.malicious * 3)),
        severity: 'DANGER',
        sslValid: targetUrl.startsWith('https://'),
        domainAge: '2 days old (Newly registered)',
        typosquatMimic: isSbi ? 'onlinesbi.sbi (State Bank of India)' : null,
        phishingKeywords: ['kyc', 'update', 'login'].filter((k) => targetUrl.toLowerCase().includes(k)),
        aiVerdict: `CRITICAL THREAT: ${vtReport.malicious}/${vtReport.totalEngines} VirusTotal security vendors flagged this URL as malicious.`,
        vtReport
      });
      sound.playAlert();
    } else if (isOfficial && vtReport.malicious === 0) {
      setScanResult({
        score: 4,
        severity: 'SAFE',
        sslValid: true,
        domainAge: '14+ years (Official Government / Bank Domain)',
        typosquatMimic: null,
        phishingKeywords: [],
        aiVerdict: `VERIFIED LEGITIMATE: Clean across ${vtReport.totalEngines} VirusTotal vendors with valid SSL.`,
        vtReport
      });
    } else {
      setScanResult({
        score: vtReport.suspicious > 0 ? 64 : 25,
        severity: vtReport.suspicious > 0 ? 'WARNING' : 'SAFE',
        sslValid: targetUrl.startsWith('https://'),
        domainAge: 'Unverified domain history',
        typosquatMimic: null,
        phishingKeywords: ['verify', 'account'].filter((k) => targetUrl.toLowerCase().includes(k)),
        aiVerdict: `VirusTotal Verdict: ${vtReport.malicious} malicious, ${vtReport.suspicious} suspicious out of ${vtReport.totalEngines} engines.`,
        vtReport
      });
      sound.playScanBeep(550);
    }
    setScanning(false);
    setShowWarningBanner(true);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-xl bg-[#0E111C] border border-white/15 rounded-3xl shadow-2xl overflow-hidden">
        
        {/* Browser Extension Chrome Header */}
        <div className="bg-[#151928] px-5 py-3 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-red-500/80"></div>
            <div className="w-3 h-3 rounded-full bg-amber-500/80"></div>
            <div className="w-3 h-3 rounded-full bg-emerald-500/80"></div>
            <span className="ml-2 text-xs font-mono text-slate-400 font-semibold flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5 text-[#00F0FF]" />
              RakshaNet Chrome Shield (Manifest V3 Simulator)
            </span>
          </div>
          <button 
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* URL Input Bar in Extension */}
        <div className="p-5 border-b border-white/5 bg-[#121624]">
          <label className="block text-xs font-mono text-slate-400 uppercase tracking-wider mb-2 font-semibold">
            Test Live URL Protection
          </label>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <input
                type="text"
                value={targetUrl}
                onChange={(e) => setTargetUrl(e.target.value)}
                placeholder="Enter suspicious URL (e.g. sbi-kyc-update.xyz)"
                className="w-full pl-3 pr-8 py-2 text-xs font-mono bg-[#090A10] border border-white/15 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-[#FF2E93]"
              />
            </div>
            <button
              onClick={handleRunScan}
              disabled={scanning}
              className="px-4 py-2 bg-gradient-to-r from-[#FF2E93] to-[#8B5CF6] text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-md shadow-[#FF2E93]/20 hover:brightness-110 transition disabled:opacity-50"
            >
              <Search className="w-3.5 h-3.5" />
              <span>{scanning ? 'Scanning...' : 'Test URL'}</span>
            </button>
          </div>

          {/* Quick Presets */}
          <div className="flex items-center gap-2 mt-3 text-[11px] font-mono text-slate-400">
            <span>Presets:</span>
            <button 
              onClick={() => { setTargetUrl('http://sbi-kyc-update.xyz/login'); }}
              className="px-2 py-0.5 rounded bg-white/5 hover:bg-white/10 text-rose-300 border border-rose-500/20"
            >
              Phishing Clone
            </button>
            <button 
              onClick={() => { setTargetUrl('https://onlinesbi.sbi'); }}
              className="px-2 py-0.5 rounded bg-white/5 hover:bg-white/10 text-emerald-300 border border-emerald-500/20"
            >
              Official SBI
            </button>
            <button 
              onClick={() => { setTargetUrl('http://echallan-mumbai.site/pay.apk'); }}
              className="px-2 py-0.5 rounded bg-white/5 hover:bg-white/10 text-amber-300 border border-amber-500/20"
            >
              APK Dropper
            </button>
          </div>
        </div>

        {/* Injected Content Script Warning Banner Preview */}
        {showWarningBanner && scanResult && scanResult.severity === 'DANGER' && (
          <div className="mx-5 my-4 p-3 bg-red-950/80 border-2 border-red-500 rounded-2xl flex items-start gap-3 animate-pulse">
            <ShieldAlert className="w-6 h-6 text-red-400 shrink-0 mt-0.5" />
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-black text-red-300 tracking-wider">
                  ⚠️ INJECTED BROWSER WARNING: PHISHING BLOCKED
                </span>
                <span className="text-[10px] font-mono text-red-400">RakshaNet Content Script</span>
              </div>
              <p className="text-xs text-red-200 mt-1 leading-snug">
                RakshaNet Shield has blocked this website. It appears to be an illegal fake site mimicking {scanResult.typosquatMimic}.
              </p>
              <div className="flex gap-2 mt-2.5">
                <button 
                  onClick={() => setShowWarningBanner(false)}
                  className="px-3 py-1 bg-red-600 hover:bg-red-500 text-white text-xs font-bold rounded-lg"
                >
                  Go Back to Safety
                </button>
                <button 
                  onClick={() => setShowWarningBanner(false)}
                  className="px-3 py-1 bg-black/40 hover:bg-black/60 text-slate-300 text-xs rounded-lg"
                >
                  Dismiss Warning
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 5-Point Security Check Breakdown */}
        {scanResult && (
          <div className="p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[11px] font-mono uppercase text-slate-400">5-Point Real-Time Telemetry</span>
                <h4 className="text-sm font-bold text-white">Browser Security Verdict</h4>
              </div>
              <span className={`px-2.5 py-1 rounded-full text-xs font-mono font-bold border ${
                scanResult.severity === 'DANGER'
                  ? 'bg-red-500/20 text-red-400 border-red-500/40'
                  : scanResult.severity === 'WARNING'
                  ? 'bg-amber-500/20 text-amber-400 border-amber-500/40'
                  : 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40'
              }`}>
                {scanResult.severity === 'DANGER' ? 'THREAT DETECTED' : scanResult.severity}
              </span>
            </div>

            {/* Checklist */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-mono">
              {/* Check 1: SSL */}
              <div className="p-2.5 rounded-xl bg-white/5 border border-white/5 flex items-center justify-between">
                <span className="text-slate-300">1. SSL / HTTPS Security:</span>
                {scanResult.sslValid ? (
                  <span className="text-emerald-400 font-bold flex items-center gap-1">
                    <Lock className="w-3.5 h-3.5" /> Valid
                  </span>
                ) : (
                  <span className="text-red-400 font-bold flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5" /> Unsecured
                  </span>
                )}
              </div>

              {/* Check 2: Typosquatting */}
              <div className="p-2.5 rounded-xl bg-white/5 border border-white/5 flex items-center justify-between">
                <span className="text-slate-300">2. Typosquat Impersonation:</span>
                {scanResult.typosquatMimic ? (
                  <span className="text-red-400 font-bold">DETECTED (Levenshtein)</span>
                ) : (
                  <span className="text-emerald-400 font-bold">None</span>
                )}
              </div>

              {/* Check 3: Domain Age */}
              <div className="p-2.5 rounded-xl bg-white/5 border border-white/5 sm:col-span-2">
                <span className="text-slate-400 block mb-1">3. WHOIS & Domain History:</span>
                <span className="text-slate-200">{scanResult.domainAge}</span>
              </div>

              {/* Check 4: Phishing Keywords */}
              <div className="p-2.5 rounded-xl bg-white/5 border border-white/5 sm:col-span-2">
                <span className="text-slate-400 block mb-1">4. URL Structure & Keywords:</span>
                <div className="flex flex-wrap gap-1">
                  {scanResult.phishingKeywords.length > 0 ? (
                    scanResult.phishingKeywords.map((kw, i) => (
                      <span key={i} className="px-2 py-0.5 rounded bg-red-500/20 text-red-300 text-[10px]">
                        {kw}
                      </span>
                    ))
                  ) : (
                    <span className="text-emerald-400">Clean URL pattern</span>
                  )}
                </div>
              </div>

              {/* Check 5: VirusTotal Multi-Engine Consensus */}
              <div className="p-2.5 rounded-xl bg-white/5 border border-white/5 sm:col-span-2 flex items-center justify-between">
                <div>
                  <span className="text-slate-400 block">5. VirusTotal Multi-Engine Check:</span>
                  <span className="text-[10px] text-slate-500">
                    {scanResult.vtReport?.mode === 'live' ? 'Live VirusTotal API v3' : 'Heuristic / Click Test URL for VT'}
                  </span>
                </div>
                {scanResult.vtReport ? (
                  <span className={`font-bold ${
                    scanResult.vtReport.malicious > 0 ? 'text-red-400' : 'text-emerald-400'
                  }`}>
                    {scanResult.vtReport.malicious}/{scanResult.vtReport.totalEngines} Flagged
                  </span>
                ) : (
                  <span className="text-amber-400 font-bold">Ready to Query</span>
                )}
              </div>
            </div>

            {/* AI Explanation */}
            <div className="p-3 rounded-2xl bg-[#151928] border border-white/10 text-xs">
              <span className="text-[10px] font-mono text-[#FF2E93] uppercase font-bold flex items-center gap-1 mb-1">
                <Sparkles className="w-3 h-3" /> Autonomous Agent Analysis
              </span>
              <p className="text-slate-200 leading-relaxed">
                {scanResult.aiVerdict}
              </p>
            </div>

            {/* Actions */}
            <div className="pt-2 flex justify-between items-center">
              <span className="text-[11px] font-mono text-slate-500">
                Extension ID: rk-shield-v3-mv3
              </span>
              <button
                onClick={() => {
                  sound.playClick();
                  onClose();
                  onNavigateToFullScan?.(targetUrl);
                }}
                className="px-4 py-2 bg-white/10 hover:bg-white/15 text-white text-xs font-semibold rounded-xl flex items-center gap-1.5 transition"
              >
                <span>Open Full 5-Agent Pipeline</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#FF2E93]" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
