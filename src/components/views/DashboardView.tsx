import React, { useState } from 'react';
import { 
  ShieldAlert, 
  Users, 
  IndianRupee, 
  Activity, 
  Terminal, 
  Cpu, 
  Radar, 
  Filter, 
  ArrowUpRight, 
  ExternalLink, 
  Clock, 
  AlertCircle,
  Sparkles,
  Search,
  CheckCircle2
} from 'lucide-react';
import { sound } from '../../utils/audio';
import { THREAT_TICKER_ITEMS, CATEGORY_BREAKDOWN_DATA, ATTACK_CHANNELS_DATA } from '../../services/mockData';
import { Severity } from '../../types';
import { FloatingSecurityCard } from '../common/FloatingSecurityCard';
import { OrbitalDefenseStatus } from '../common/OrbitalDefenseStatus';

interface DashboardViewProps {
  onStartReport: (text?: string) => void;
  onOpenExtension: () => void;
  onNavigateTab: (tab: any) => void;
  isLightMode?: boolean;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  onStartReport,
  onOpenExtension,
  onNavigateTab,
  isLightMode = false
}) => {
  const [filterSeverity, setFilterSeverity] = useState<string>('ALL');

  const statCards = [
    {
      title: 'Scams Detected',
      value: '15,847',
      change: '+14.2%',
      isPositive: true,
      timeframe: 'vs last week',
      icon: <ShieldAlert className="w-5 h-5 text-[#FF2E93]" />,
      accent: 'border-[#FF2E93]/30',
      glow: 'shadow-[#FF2E93]/10'
    },
    {
      title: 'Citizens Protected',
      value: '284,650',
      change: '+28.5%',
      isPositive: true,
      timeframe: 'active reach',
      icon: <Users className="w-5 h-5 text-[#00F0FF]" />,
      accent: 'border-[#00F0FF]/30',
      glow: 'shadow-[#00F0FF]/10'
    },
    {
      title: 'Capital Protected',
      value: '₹4.78 Cr',
      change: '+₹64.2 L',
      isPositive: true,
      timeframe: 'funds frozen',
      icon: <IndianRupee className="w-5 h-5 text-emerald-400" />,
      accent: 'border-emerald-500/30',
      glow: 'shadow-emerald-500/10'
    },
    {
      title: 'Active Threats Today',
      value: '127',
      change: '24 Feeds',
      isPositive: false,
      timeframe: 'live monitoring',
      icon: <Activity className="w-5 h-5 text-purple-400" />,
      accent: 'border-purple-500/30',
      glow: 'shadow-purple-500/10'
    }
  ];

  const agentTelemetry = [
    { name: 'EvidenceAnalysisAgent', status: 'ONLINE', latency: '42ms', accuracy: '98.4%', load: '18%' },
    { name: 'TextAnalysisAgent', status: 'ONLINE', latency: '35ms', accuracy: '97.8%', load: '45%' },
    { name: 'EntityExtractionAgent', status: 'ONLINE', latency: '28ms', accuracy: '99.1%', load: '32%' },
    { name: 'URLThreatAgent', status: 'ONLINE', latency: '54ms', accuracy: '96.9%', load: '61%' },
    { name: 'RiskScoringAgent', status: 'ONLINE', latency: '19ms', accuracy: '99.5%', load: '22%' },
    { name: 'ReportGenerationAgent', status: 'ONLINE', latency: '82ms', accuracy: '99.0%', load: '14%' }
  ];

  const telemetryFeed = [
    {
      id: 'EV-9921',
      time: 'Just now',
      type: 'Phishing',
      target: 'sbi-kyc-update.xyz',
      location: 'Delhi NCR',
      severity: 'CRITICAL',
      status: 'Blocked'
    },
    {
      id: 'EV-9920',
      time: '3m ago',
      type: 'Job Scam',
      target: 'taskmanager99@okhdfcbank',
      location: 'Hyderabad, TS',
      severity: 'HIGH',
      status: 'Flagged'
    },
    {
      id: 'EV-9919',
      time: '7m ago',
      type: 'APK Malware',
      target: 'mumbaipolice-echallan.site',
      location: 'Mumbai, MH',
      severity: 'CRITICAL',
      status: 'Quarantined'
    },
    {
      id: 'EV-9918',
      time: '12m ago',
      type: 'QR Scam',
      target: 'armypay.ind@okicici',
      location: 'Bengaluru, KA',
      severity: 'MEDIUM',
      status: 'Warning Issued'
    },
    {
      id: 'EV-9917',
      time: '18m ago',
      type: 'Electricity Bill',
      target: '+91 79044 19283',
      location: 'Pune, MH',
      severity: 'HIGH',
      status: 'Reported'
    }
  ];

  const filteredFeed = filterSeverity === 'ALL' 
    ? telemetryFeed 
    : telemetryFeed.filter(f => f.severity === filterSeverity);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fadeIn">
      
      {/* Top Header & Quick Action bar */}
      <div className="glass-panel p-6 rounded-3xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#FF2E93]">
              MISSION COMMAND
            </span>
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
          </div>
          <h1 className="text-3xl font-display font-black text-white mt-1">
            Cyber Threat Command Center
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
            Real-time multi-agent surveillance, live telemetry feeds, and threat scoring across India.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => {
              sound.playClick();
              onStartReport();
            }}
            className="px-5 py-2.5 bg-gradient-to-r from-[#FF2E93] to-[#8B5CF6] text-white font-bold text-xs rounded-xl flex items-center gap-2 shadow-lg shadow-[#FF2E93]/20 hover:brightness-110 transition"
          >
            <Terminal className="w-4 h-4" />
            <span>New Threat Scan</span>
          </button>

          <button
            onClick={() => {
              sound.playClick();
              onOpenExtension();
            }}
            className="px-4 py-2.5 bg-white/10 hover:bg-white/15 text-white font-semibold text-xs rounded-xl border border-white/10 flex items-center gap-2 transition"
          >
            <span>Live URL Checker</span>
          </button>
        </div>
      </div>

      {/* 4 Live Stat Cards (Mouse-Responsive 3D Floating Cards) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat, i) => (
          <FloatingSecurityCard
            key={i}
            className={`glass-card p-5 rounded-3xl border ${stat.accent} shadow-xl ${stat.glow} flex flex-col justify-between`}
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-mono text-slate-400 font-semibold">{stat.title}</span>
              <div className="p-2 rounded-xl bg-white/5 border border-white/5">
                {stat.icon}
              </div>
            </div>
            <div>
              <div className="text-3xl font-display font-black text-white tracking-tight">
                {stat.value}
              </div>
              <div className="flex items-center gap-2 mt-2 text-xs font-mono">
                <span className={stat.isPositive ? 'text-emerald-400 font-bold' : 'text-purple-400 font-bold'}>
                  {stat.change}
                </span>
                <span className="text-slate-500">{stat.timeframe}</span>
              </div>
            </div>
          </FloatingSecurityCard>
        ))}
      </div>

      {/* Signature Orbital Multi-Agent Defense Status */}
      <OrbitalDefenseStatus
        onRunWizard={() => onStartReport()}
        isLightMode={isLightMode}
      />

      {/* Multi-Agent Matrix & Attack Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Multi-Agent Operational Matrix */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-3xl border border-white/10">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <Cpu className="w-5 h-5 text-[#FF2E93]" />
              <h3 className="text-base font-bold text-white">Autonomous Agent Matrix</h3>
            </div>
            <span className="text-xs font-mono text-emerald-400 font-bold flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              ALL 5 AGENTS OPERATIONAL
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead>
                <tr className="border-b border-white/10 text-slate-400">
                  <th className="pb-3 font-semibold">AGENT MODULE</th>
                  <th className="pb-3 font-semibold">STATUS</th>
                  <th className="pb-3 font-semibold">LATENCY</th>
                  <th className="pb-3 font-semibold">ACCURACY</th>
                  <th className="pb-3 font-semibold text-right">PIPELINE LOAD</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-slate-300">
                {agentTelemetry.map((agent, i) => (
                  <tr key={i} className="hover:bg-white/5 transition-colors">
                    <td className="py-3 font-bold text-white flex items-center gap-2">
                      <span className="text-slate-500 text-[10px]">0{i}</span>
                      <span>{agent.name}</span>
                    </td>
                    <td className="py-3">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                        {agent.status}
                      </span>
                    </td>
                    <td className="py-3 text-slate-400">{agent.latency}</td>
                    <td className="py-3 text-purple-300 font-bold">{agent.accuracy}</td>
                    <td className="py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        <span className="text-slate-400">{agent.load}</span>
                        <div className="w-16 h-1.5 rounded-full bg-white/10 overflow-hidden">
                          <div 
                            className="h-full bg-gradient-to-r from-[#FF2E93] to-[#8B5CF6]" 
                            style={{ width: agent.load }}
                          />
                        </div>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Attack Vectors & Category Distribution */}
        <div className="glass-panel p-6 rounded-3xl border border-white/10 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-white">Top Attack Vectors</h3>
              <span className="text-xs font-mono text-slate-400">National Trend</span>
            </div>

            <div className="space-y-3">
              {ATTACK_CHANNELS_DATA.map((ch, i) => (
                <div key={i} className="space-y-1">
                  <div className="flex justify-between text-xs font-mono">
                    <span className="text-slate-300">{ch.channel}</span>
                    <span className="text-[#FF2E93] font-bold">{ch.percentage}%</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-[#FF2E93] to-[#00F0FF] rounded-full"
                      style={{ width: `${ch.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-6 border-t border-white/10 mt-6">
            <button
              onClick={() => onNavigateTab('analytics')}
              className="w-full py-2.5 bg-white/5 hover:bg-white/10 text-white font-mono text-xs font-bold rounded-xl border border-white/10 flex items-center justify-center gap-2 transition"
            >
              <span>Explore State Heatmap & Analytics</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

      </div>

      {/* Real-Time Telemetry Feed */}
      <div className="glass-panel p-6 rounded-3xl border border-white/10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-white/10 gap-3">
          <div className="flex items-center gap-2.5">
            <Radar className="w-5 h-5 text-[#00F0FF]" />
            <div>
              <h3 className="text-base font-bold text-white">Real-Time Threat Telemetry Stream</h3>
              <p className="text-xs text-slate-400">30-second synchronization cycle with Indian citizen network</p>
            </div>
          </div>

          {/* Severity Filters */}
          <div className="flex items-center gap-1.5 self-start sm:self-auto">
            {['ALL', 'CRITICAL', 'HIGH', 'MEDIUM'].map((sev) => (
              <button
                key={sev}
                onClick={() => {
                  sound.playClick();
                  setFilterSeverity(sev);
                }}
                className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold transition ${
                  filterSeverity === sev
                    ? 'bg-[#FF2E93] text-white shadow-md shadow-[#FF2E93]/20'
                    : 'bg-white/5 text-slate-400 hover:text-white'
                }`}
              >
                {sev}
              </button>
            ))}
          </div>
        </div>

        {/* Telemetry Stream List */}
        <div className="divide-y divide-white/5 mt-2">
          {filteredFeed.map((item) => (
            <div key={item.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-white/5 px-2 rounded-xl transition">
              <div className="flex items-center gap-3">
                <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold shrink-0 ${
                  item.severity === 'CRITICAL' 
                    ? 'bg-red-500/20 text-red-400 border border-red-500/30' 
                    : item.severity === 'HIGH'
                    ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                    : 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                }`}>
                  {item.severity}
                </span>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-white font-mono">{item.target}</span>
                    <span className="text-[11px] text-slate-400">({item.type})</span>
                  </div>
                  <div className="flex items-center gap-2 text-[10px] font-mono text-slate-500 mt-0.5">
                    <span>{item.location}</span>
                    <span>•</span>
                    <span className="text-slate-400">{item.time}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 self-end sm:self-auto font-mono text-xs">
                <span className="text-emerald-400 font-semibold">{item.status}</span>
                <button
                  onClick={() => onStartReport(item.target)}
                  className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-[#FF2E93] text-white text-[11px] font-bold transition"
                >
                  Scan
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
