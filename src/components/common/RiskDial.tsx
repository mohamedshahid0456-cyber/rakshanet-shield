import React from 'react';
import { Severity } from '../../types';

interface RiskDialProps {
  score: number; // 0 to 100
  severity: Severity;
  size?: number;
  confidence?: number;
}

export const RiskDial: React.FC<RiskDialProps> = ({ 
  score, 
  severity, 
  size = 220,
  confidence
}) => {
  // SVG Arc calculation
  // Radius: 80, Center: 110, 110
  // Arc angle from -140 deg to 140 deg (total 280 deg)
  const radius = 78;
  const circumference = 2 * Math.PI * radius;
  const arcLength = circumference * (280 / 360);
  const strokeDashoffset = arcLength - (arcLength * Math.min(100, Math.max(0, score))) / 100;

  const getSeverityColor = (sev: Severity) => {
    switch (sev) {
      case 'CRITICAL':
        return {
          stroke: '#FF2E93',
          glow: 'rgba(255, 46, 147, 0.5)',
          badge: 'bg-red-500/10 text-[#FF2E93] border-red-500/30'
        };
      case 'HIGH':
        return {
          stroke: '#F59E0B',
          glow: 'rgba(245, 158, 11, 0.5)',
          badge: 'bg-amber-500/10 text-amber-400 border-amber-500/30'
        };
      case 'MEDIUM':
        return {
          stroke: '#3B82F6',
          glow: 'rgba(59, 130, 246, 0.5)',
          badge: 'bg-blue-500/10 text-blue-400 border-blue-500/30'
        };
      case 'LOW':
      default:
        return {
          stroke: '#10B981',
          glow: 'rgba(16, 185, 129, 0.5)',
          badge: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
        };
    }
  };

  const colors = getSeverityColor(severity);

  return (
    <div className="flex flex-col items-center justify-center p-4">
      <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
        <svg
          width={size}
          height={size}
          viewBox="0 0 220 220"
          className="rotate-[-230deg] transform"
        >
          {/* Background Track */}
          <circle
            cx="110"
            cy="110"
            r={radius}
            fill="none"
            stroke="#1A1F30"
            strokeWidth="14"
            strokeDasharray={`${arcLength} ${circumference}`}
            strokeLinecap="round"
          />

          {/* Glowing Animated Value Arc */}
          <circle
            cx="110"
            cy="110"
            r={radius}
            fill="none"
            stroke={colors.stroke}
            strokeWidth="14"
            strokeDasharray={`${arcLength} ${circumference}`}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            style={{
              transition: 'stroke-dashoffset 1.4s cubic-bezier(0.16, 1, 0.3, 1), stroke 0.5s ease',
              filter: `drop-shadow(0 0 8px ${colors.glow})`
            }}
          />
        </svg>

        {/* Center Readout HUD */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-[11px] font-mono uppercase tracking-widest text-slate-400 font-semibold">
            Threat Score
          </span>
          <div className="flex items-baseline justify-center">
            <span 
              className="text-5xl font-black font-display tracking-tight transition-all duration-500"
              style={{ color: colors.stroke, textShadow: `0 0 20px ${colors.glow}` }}
            >
              {score}
            </span>
            <span className="text-sm font-mono text-slate-500 ml-0.5">/100</span>
          </div>
          
          <div className="mt-1">
            <span className={`inline-block px-2.5 py-0.5 text-xs font-mono font-bold rounded-full border ${colors.badge}`}>
              {severity}
            </span>
          </div>

          {confidence !== undefined && (
            <span className="text-[10px] font-mono text-slate-400 mt-1">
              Confidence: {(confidence * 100).toFixed(0)}%
            </span>
          )}
        </div>
      </div>

      <div className="mt-2 text-center">
        <p className="text-xs text-slate-400 font-medium">
          {severity === 'CRITICAL' && 'Immediate Intervention Advised • Do Not Proceed'}
          {severity === 'HIGH' && 'High Probability Fraud Vector • Freeze Details'}
          {severity === 'MEDIUM' && 'Suspicious Attributes Detected • Proceed With Caution'}
          {severity === 'LOW' && 'Low Threat Heuristics • Follow Standard Safety'}
        </p>
      </div>
    </div>
  );
};
