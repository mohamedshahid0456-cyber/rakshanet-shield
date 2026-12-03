import React, { useState } from 'react';
import { 
  BarChart3, 
  MapPin, 
  TrendingUp, 
  ShieldAlert, 
  Smartphone, 
  MessageSquare, 
  Send, 
  Globe, 
  Calendar,
  Filter,
  ArrowUpRight
} from 'lucide-react';
import { STATE_HEATMAP_DATA, ATTACK_CHANNELS_DATA, CATEGORY_BREAKDOWN_DATA } from '../../services/mockData';
import { sound } from '../../utils/audio';
import { FloatingSecurityCard } from '../common/FloatingSecurityCard';
import { ThreatHeatmapMatrix } from '../common/ThreatHeatmapMatrix';

interface AnalyticsViewProps {
  isLightMode?: boolean;
}

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({ isLightMode = false }) => {
  const [timeRange, setTimeRange] = useState('30d');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fadeIn">
      
      {/* Header */}
      <div className="glass-panel p-6 rounded-3xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#00F0FF]">
              SECTION 06 • NATIONAL CYBERCRIME TELEMETRY
            </span>
            <span className="w-2 h-2 rounded-full bg-[#00F0FF] animate-pulse"></span>
          </div>
          <h1 className="text-3xl font-display font-black text-white mt-1">
            India Threat Heatmap & Analytics
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
            Geographic distribution, attack vector velocity, and financial loss metrics across Indian states.
          </p>
        </div>

        {/* Time Filter */}
        <div className="flex items-center gap-1 bg-[#121626] p-1.5 rounded-xl border border-white/10 self-start sm:self-auto font-mono text-xs">
          {['24h', '7d', '30d', '1y'].map((tr) => (
            <button
              key={tr}
              onClick={() => {
                sound.playClick();
                setTimeRange(tr);
              }}
              className={`px-3 py-1 rounded-lg font-bold transition ${
                timeRange === tr 
                  ? 'bg-[#FF2E93] text-white shadow-md' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {tr}
            </button>
          ))}
        </div>
      </div>

      {/* Top 3 Metric Summary Banner */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <FloatingSecurityCard className="glass-card p-6 rounded-3xl border border-white/10">
          <span className="text-xs font-mono text-slate-400 block mb-1">HIGHEST TARGETED STATE</span>
          <div className="text-2xl font-black text-white flex items-center justify-between">
            <span>Maharashtra</span>
            <span className="text-xs font-mono px-2 py-0.5 rounded bg-red-500/20 text-red-400 font-bold">
              3,840 Reports
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-2">
            Dominated by fake traffic e-challan APKs and Mumbai stock investment rings.
          </p>
        </FloatingSecurityCard>

        <FloatingSecurityCard className="glass-card p-6 rounded-3xl border border-white/10">
          <span className="text-xs font-mono text-slate-400 block mb-1">MOST COSTLY SCAM VECTOR</span>
          <div className="text-2xl font-black text-white flex items-center justify-between">
            <span>Investment Traps</span>
            <span className="text-xs font-mono px-2 py-0.5 rounded bg-amber-500/20 text-amber-400 font-bold">
              ₹3.8 Lakh Avg Loss
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-2">
            Sophisticated WhatsApp VIP groups offering unlisted pre-IPO and crypto yields.
          </p>
        </FloatingSecurityCard>

        <FloatingSecurityCard className="glass-card p-6 rounded-3xl border border-white/10">
          <span className="text-xs font-mono text-slate-400 block mb-1">PEAK FRAUD ACTIVITY HOURS</span>
          <div className="text-2xl font-black text-white flex items-center justify-between">
            <span>6:00 PM – 9:30 PM</span>
            <span className="text-xs font-mono px-2 py-0.5 rounded bg-purple-500/20 text-purple-400 font-bold">
              +44% Spike
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-2">
            Electricity cut threats and courier parcel panic timed when offices close.
          </p>
        </FloatingSecurityCard>
      </div>

      {/* Structured State x Threat Category Heatmap Matrix (Real Data + Coherent 4-Tier Severity) */}
      <ThreatHeatmapMatrix timeRange={timeRange} isLightMode={isLightMode} />

      {/* State Geographic Threat Ledger */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-white/10">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2.5">
            <MapPin className="w-5 h-5 text-[#FF2E93]" />
            <h3 className="text-lg font-bold text-white">State-Wise Threat Distribution & Loss Figures</h3>
          </div>
          <span className="text-xs font-mono text-slate-400">
            Real-Time State Cyber Cells Sync
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-white/10 text-slate-400">
                <th className="pb-3 font-semibold">STATE / TERRITORY</th>
                <th className="pb-3 font-semibold">INCIDENT VOLUME</th>
                <th className="pb-3 font-semibold">EST. CAPITAL AT RISK</th>
                <th className="pb-3 font-semibold">HOT THREAT CATEGORY</th>
                <th className="pb-3 font-semibold text-right">30-DAY VELOCITY</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-slate-300">
              {STATE_HEATMAP_DATA.map((st, i) => (
                <tr key={i} className="hover:bg-white/5 transition">
                  <td className="py-3.5 font-bold text-white flex items-center gap-2">
                    <span className="text-slate-500 text-[10px]">0{i + 1}</span>
                    <span>{st.state}</span>
                  </td>
                  <td className="py-3.5 text-slate-200">
                    <div className="flex items-center gap-2">
                      <span>{st.reports.toLocaleString()}</span>
                      <div className="w-20 h-1.5 rounded-full bg-white/10 overflow-hidden">
                        <div 
                          className="h-full bg-[#FF2E93]" 
                          style={{ width: `${(st.reports / 4000) * 100}%` }}
                        />
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 text-emerald-400 font-bold">{st.capitalLoss}</td>
                  <td className="py-3.5">
                    <span className="px-2 py-0.5 rounded bg-white/5 text-purple-300 border border-white/10">
                      {st.hotCategory}
                    </span>
                  </td>
                  <td className="py-3.5 text-right font-bold text-rose-400">
                    {st.trend}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Category Breakdown & Delivery Channels */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Category Breakdown */}
        <div className="glass-panel p-6 rounded-3xl border border-white/10">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-white">Threat Category Distribution</h3>
            <span className="text-xs font-mono text-slate-400">Share of Total</span>
          </div>

          <div className="space-y-3.5">
            {CATEGORY_BREAKDOWN_DATA.map((cat, i) => (
              <div key={i} className="space-y-1">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-slate-300">{cat.name}</span>
                  <span className="font-bold text-white">{cat.value}% ({cat.count.toLocaleString()} cases)</span>
                </div>
                <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                  <div 
                    className="h-full rounded-full transition-all duration-700" 
                    style={{ width: `${cat.value}%`, backgroundColor: cat.color }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Attack Vector Channels */}
        <div className="glass-panel p-6 rounded-3xl border border-white/10">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-white">Delivery Medium Breakdown</h3>
            <span className="text-xs font-mono text-slate-400">Attack Origin</span>
          </div>

          <div className="space-y-4">
            {ATTACK_CHANNELS_DATA.map((ch, i) => (
              <div key={i} className="p-3 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-[#FF2E93]/20 text-[#FF2E93]">
                    {ch.channel.includes('WhatsApp') && <MessageSquare className="w-4 h-4" />}
                    {ch.channel.includes('SMS') && <Smartphone className="w-4 h-4" />}
                    {ch.channel.includes('Telegram') && <Send className="w-4 h-4" />}
                    {ch.channel.includes('Voice') && <TrendingUp className="w-4 h-4" />}
                    {ch.channel.includes('Ads') && <Globe className="w-4 h-4" />}
                  </div>
                  <div>
                    <span className="text-xs font-bold text-white block">{ch.channel}</span>
                    <span className="text-[10px] font-mono text-slate-400">{ch.count.toLocaleString()} recorded reports</span>
                  </div>
                </div>
                <span className="text-base font-bold font-mono text-white">
                  {ch.percentage}%
                </span>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
};
