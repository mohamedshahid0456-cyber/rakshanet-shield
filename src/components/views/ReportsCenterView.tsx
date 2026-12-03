import React, { useState } from 'react';
import { 
  FileText, 
  Printer, 
  Copy, 
  ExternalLink, 
  ShieldCheck, 
  Clock, 
  CheckCircle2, 
  AlertCircle,
  Search,
  Download,
  X
} from 'lucide-react';
import { MOCK_SAVED_REPORTS } from '../../services/mockData';
import { ScamAnalysis, FIRDetails } from '../../types';
import { MultiAgentPipeline } from '../../services/aiPipeline';
import { sound } from '../../utils/audio';
import { generateFIRPdf, openPrintableFIRWindow } from '../../utils/pdfGenerator';
import { FloatingSecurityCard } from '../common/FloatingSecurityCard';

interface ReportsCenterViewProps {
  userReports?: ScamAnalysis[];
  onOpenReportWizard: () => void;
}

export const ReportsCenterView: React.FC<ReportsCenterViewProps> = ({
  userReports = [],
  onOpenReportWizard
}) => {
  const allReports = [...userReports, ...MOCK_SAVED_REPORTS];
  const [selectedReport, setSelectedReport] = useState<ScamAnalysis | null>(allReports[0] || null);
  const [activeFIR, setActiveFIR] = useState<FIRDetails | null>(
    allReports[0] ? MultiAgentPipeline.generateFIRBundle(allReports[0]) : null
  );
  const [copied, setCopied] = useState(false);

  const handleSelect = (rep: ScamAnalysis) => {
    sound.playClick();
    setSelectedReport(rep);
    setActiveFIR(MultiAgentPipeline.generateFIRBundle(rep));
  };

  const handleCopy = () => {
    if (activeFIR) {
      navigator.clipboard.writeText(activeFIR.fullSummary);
      setCopied(true);
      sound.playClick();
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDownloadPDF = () => {
    if (activeFIR) {
      sound.playClick();
      generateFIRPdf(activeFIR);
    }
  };

  const handlePrint = () => {
    sound.playClick();
    if (activeFIR) {
      openPrintableFIRWindow(activeFIR);
    } else {
      window.print();
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fadeIn">
      
      {/* Header */}
      <div className="glass-panel p-6 rounded-3xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-400">
              SECTION 06 • LEGAL EVIDENCE REPOSITORY
            </span>
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          </div>
          <h1 className="text-3xl font-display font-black text-white mt-1">
            FIR & Investigation Evidence Center
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
            Archived scam dossiers, cryptographic evidence hashes, and police-ready complaints for cybercrime.gov.in.
          </p>
        </div>

        <button
          onClick={() => {
            sound.playClick();
            onOpenReportWizard();
          }}
          className="px-5 py-2.5 bg-gradient-to-r from-[#FF2E93] to-[#8B5CF6] text-white font-bold text-xs rounded-xl shadow-lg transition self-start sm:self-auto"
        >
          Draft New FIR Bundle
        </button>
      </div>

      {/* Main Content Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Reports List Column */}
        <div className="glass-panel p-5 rounded-3xl border border-white/10 space-y-3">
          <span className="text-xs font-mono text-slate-400 font-bold uppercase tracking-wider block mb-2">
            Filed Incident Bundles ({allReports.length})
          </span>

          <div className="space-y-2.5 max-h-[600px] overflow-y-auto">
            {allReports.map((rep) => {
              const isSelected = selectedReport?.id === rep.id;
              return (
                <FloatingSecurityCard
                  key={rep.id}
                  tiltStrength={4}
                  onClick={() => handleSelect(rep)}
                  className={`p-4 rounded-2xl border cursor-pointer text-left ${
                    isSelected
                      ? 'bg-[#181D30] border-[#FF2E93] shadow-md shadow-[#FF2E93]/15'
                      : 'bg-[#0E111C] border-white/5 hover:border-white/15'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-mono font-bold text-white">
                      {rep.id}
                    </span>
                    <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full ${
                      rep.severity === 'CRITICAL'
                        ? 'bg-red-500/20 text-red-400'
                        : 'bg-amber-500/20 text-amber-400'
                    }`}>
                      {rep.scamType}
                    </span>
                  </div>

                  <p className="text-xs text-slate-300 line-clamp-2 mb-2 font-mono">
                    {rep.rawInput}
                  </p>

                  <div className="flex items-center justify-between text-[10px] font-mono text-slate-500">
                    <span>Threat Score: {rep.riskScore}/100</span>
                    <span className="text-emerald-400 font-bold">FIR Drafted</span>
                  </div>
                </FloatingSecurityCard>
              );
            })}
          </div>
        </div>

        {/* Selected FIR Document Viewer */}
        <div className="lg:col-span-2 glass-panel p-6 sm:p-8 rounded-3xl border border-white/10 space-y-6">
          {activeFIR && selectedReport ? (
            <>
              {/* Document Actions Bar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-white/10 gap-3">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-red-600/20 text-red-400">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white">
                      {activeFIR.firNumber}
                    </h3>
                    <span className="text-xs font-mono text-slate-400">
                      Standardized Police Dossier • Section 154 CrPC
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleDownloadPDF}
                    className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-[#FF2E93] to-[#8B5CF6] text-white text-xs font-mono font-bold flex items-center gap-1.5 shadow-md shadow-[#FF2E93]/20 hover:brightness-110 transition"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download PDF</span>
                  </button>

                  <button
                    onClick={handlePrint}
                    className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-mono font-medium flex items-center gap-1.5 border border-white/10 transition"
                  >
                    <Printer className="w-3.5 h-3.5 text-[#00F0FF]" />
                    <span>Print View</span>
                  </button>

                  <button
                    onClick={handleCopy}
                    className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-mono text-slate-300 border border-white/10 flex items-center gap-1.5 transition"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>{copied ? 'Copied!' : 'Copy'}</span>
                  </button>

                  <a
                    href="https://cybercrime.gov.in"
                    target="_blank"
                    rel="noreferrer"
                    className="px-3.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-mono font-bold flex items-center gap-1.5 transition"
                  >
                    <span>e-File</span>
                    <ExternalLink className="w-3.5 h-3.5 text-[#00F0FF]" />
                  </a>
                </div>
              </div>

              {/* Status Stepper in FIR */}
              <div className="p-4 rounded-2xl bg-[#090C16] border border-white/5 grid grid-cols-3 gap-2 text-center text-xs font-mono">
                <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
                  <span className="font-bold block">1. AI Analyzed</span>
                  <span className="text-[10px] text-slate-400">5 Agents Pass</span>
                </div>
                <div className="p-2 rounded-xl bg-purple-500/10 border border-purple-500/30 text-purple-400">
                  <span className="font-bold block">2. FIR Formatted</span>
                  <span className="text-[10px] text-slate-400">Sections 419, 420</span>
                </div>
                <div className="p-2 rounded-xl bg-blue-500/10 border border-blue-500/30 text-blue-400">
                  <span className="font-bold block">3. Ready for I4C</span>
                  <span className="text-[10px] text-slate-400">cybercrime.gov.in</span>
                </div>
              </div>

              {/* Legal Act Applicability */}
              <div>
                <span className="text-xs font-mono text-slate-400 font-bold uppercase tracking-wider block mb-2">
                  Applicable Statutory Provisions:
                </span>
                <div className="flex flex-wrap gap-2">
                  {activeFIR.legalActs.map((act, i) => (
                    <span 
                      key={i} 
                      className="px-2.5 py-1 rounded-lg bg-white/5 text-purple-300 text-xs font-mono border border-white/10"
                    >
                      {act}
                    </span>
                  ))}
                </div>
              </div>

              {/* Full Text Document */}
              <div className="p-5 rounded-2xl bg-[#070912] border border-white/10 font-mono text-xs text-slate-300 whitespace-pre-line leading-relaxed max-h-[360px] overflow-y-auto">
                {activeFIR.fullSummary}
              </div>

              {/* Forensic Hash Ledger */}
              <div className="p-3 rounded-xl bg-white/5 border border-white/5 text-[11px] font-mono text-slate-400 flex items-center justify-between">
                <span>Evidence Hash: {activeFIR.evidenceHashes[0]}</span>
                <span className="text-emerald-400 font-bold">Sec 65B Compliant</span>
              </div>
            </>
          ) : (
            <div className="p-12 text-center text-xs font-mono text-slate-400">
              No report selected. Choose an incident from the list to preview the court-admissible FIR bundle.
            </div>
          )}
        </div>

      </div>

    </div>
  );
};
