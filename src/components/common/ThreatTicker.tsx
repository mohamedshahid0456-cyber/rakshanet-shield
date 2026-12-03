import React from 'react';
import { THREAT_TICKER_ITEMS } from '../../services/mockData';
import { ShieldAlert, AlertTriangle, Radio } from 'lucide-react';

export const ThreatTicker: React.FC = () => {
  return (
    <div className="border-b border-white/5 bg-[#0D0F18]/90 backdrop-blur-md overflow-hidden relative z-40 text-xs">
      <div className="max-w-7xl mx-auto flex items-center">
        {/* Fixed Tag */}
        <div className="flex items-center gap-1.5 px-3 py-1.5 bg-[#FF2E93]/15 text-[#FF2E93] border-r border-[#FF2E93]/30 font-mono font-bold whitespace-nowrap z-10">
          <Radio className="w-3.5 h-3.5 text-[#FF2E93] animate-pulse" />
          <span className="tracking-wider uppercase">LIVE RADAR</span>
        </div>

        {/* Continuous Ticker */}
        <div className="overflow-hidden flex-1 relative py-1.5">
          <div className="animate-ticker flex items-center gap-8 pl-4">
            {THREAT_TICKER_ITEMS.concat(THREAT_TICKER_ITEMS).map((item, idx) => (
              <div 
                key={`${item.id}-${idx}`}
                className="flex items-center gap-2 whitespace-nowrap text-slate-300 font-medium cursor-default hover:text-white transition-colors"
              >
                {item.severity === 'CRITICAL' ? (
                  <ShieldAlert className="w-3.5 h-3.5 text-[#FF2E93] shrink-0" />
                ) : (
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                )}
                <span className={`px-1.5 py-0.2 rounded text-[10px] font-mono font-bold ${
                  item.severity === 'CRITICAL' 
                    ? 'bg-red-500/20 text-[#FF2E93] border border-red-500/30' 
                    : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                }`}>
                  {item.type}
                </span>
                <span className="text-slate-200">{item.headline}</span>
                <span className="text-slate-500 text-[11px]">[{item.location} • {item.timeAgo}]</span>
                <span className="text-slate-700 ml-4 font-mono">•</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
