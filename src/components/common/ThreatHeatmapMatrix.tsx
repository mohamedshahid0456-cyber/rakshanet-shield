import React, { useMemo, useState } from 'react';
import { Flame, Info } from 'lucide-react';
import {
  STATE_HEATMAP_DATA,
  CATEGORY_BREAKDOWN_DATA,
  MOCK_COMMUNITY_REPORTS
} from '../../services/mockData';
import { sound } from '../../utils/audio';

type HeatSeverity = 'LOW' | 'MODERATE' | 'HIGH' | 'CRITICAL';

interface HeatmapCell {
  state: string;
  category: string;
  estimatedCases: number;
  stateTotalReports: number;
  capitalLoss: string;
  trend: string;
  isHotCategory: boolean;
  severity: HeatSeverity;
}

const HEATMAP_CATEGORIES = [
  { key: 'Phishing & KYC', matchTerms: ['kyc', 'phishing', 'banking'], nationalShare: 0.32 },
  { key: 'APK Malware', matchTerms: ['apk', 'malware'], nationalShare: 0.16 },
  { key: 'Job Scam', matchTerms: ['job', 'task'], nationalShare: 0.24 },
  { key: 'QR Scam', matchTerms: ['qr', 'olx'], nationalShare: 0.09 },
  { key: 'Electricity Bill', matchTerms: ['electricity'], nationalShare: 0.08 },
  { key: 'Investment & Crypto', matchTerms: ['investment', 'crypto', 'lottery'], nationalShare: 0.11 }
];

const TIME_SCALE: Record<string, { label: string; factor: number }> = {
  '24h': { label: 'Last 24 Hours', factor: 0.04 },
  '7d': { label: 'Last 7 Days', factor: 0.25 },
  '30d': { label: 'Last 30 Days', factor: 1.0 },
  '1y': { label: 'Annual Projection', factor: 12.0 }
};

function computeCellSeverity(estimated: number, isHot: boolean, stateReports: number): HeatSeverity {
  if (isHot && stateReports >= 2500) return 'CRITICAL';
  if (isHot || estimated >= 650) return 'HIGH';
  if (estimated >= 260) return 'MODERATE';
  return 'LOW';
}

interface ThreatHeatmapMatrixProps {
  timeRange: string;
  isLightMode?: boolean;
}

export const ThreatHeatmapMatrix: React.FC<ThreatHeatmapMatrixProps> = ({
  timeRange,
  isLightMode = false
}) => {
  const scaleInfo = TIME_SCALE[timeRange] || TIME_SCALE['30d'];

  const matrixRows = useMemo(() => {
    return STATE_HEATMAP_DATA.map((st) => {
      const cells: HeatmapCell[] = HEATMAP_CATEGORIES.map((cat) => {
        const hotLower = st.hotCategory.toLowerCase();
        const isHot = cat.matchTerms.some((term) => hotLower.includes(term));

        // Check verified community reports matching this state & category
        const cityFirst = st.state.split(' ')[0].toLowerCase();
        const hasCommunityMatch = MOCK_COMMUNITY_REPORTS.some(
          (rep) =>
            rep.location.toLowerCase().includes(cityFirst) &&
            cat.matchTerms.some((term) => rep.scamType.toLowerCase().includes(term))
        );

        const baseShare = isHot ? Math.max(cat.nationalShare, 0.36) : cat.nationalShare * 0.72;
        const boost = hasCommunityMatch ? 1.15 : 1.0;
        const baseMonthly = Math.round(st.reports * baseShare * boost);
        const scaledCases = Math.max(1, Math.round(baseMonthly * scaleInfo.factor));
        const severity = computeCellSeverity(baseMonthly, isHot, st.reports);

        return {
          state: st.state,
          category: cat.key,
          estimatedCases: scaledCases,
          stateTotalReports: st.reports,
          capitalLoss: st.capitalLoss,
          trend: st.trend,
          isHotCategory: isHot,
          severity
        };
      });

      return { stateData: st, cells };
    });
  }, [scaleInfo.factor]);

  const [selectedCell, setSelectedCell] = useState<HeatmapCell | null>(
    matrixRows[0]?.cells[1] || null
  );

  const getCellPalette = (sev: HeatSeverity, active: boolean) => {
    if (isLightMode) {
      switch (sev) {
        case 'CRITICAL':
          return {
            bg: '#FEE2E2',
            text: '#991B1B',
            border: active ? '#7F1D1D' : '#EF4444'
          };
        case 'HIGH':
          return {
            bg: '#FFEDD5',
            text: '#9A3412',
            border: active ? '#7C2D12' : '#F97316'
          };
        case 'MODERATE':
          return {
            bg: '#FEF9C3',
            text: '#854D0E',
            border: active ? '#713F12' : '#EAB308'
          };
        default:
          return {
            bg: '#DCFCE7',
            text: '#166534',
            border: active ? '#14532D' : '#22C55E'
          };
      }
    }

    switch (sev) {
      case 'CRITICAL':
        return {
          bg: '#4C0D17',
          text: '#FFE4E6',
          border: active ? '#FDA4AF' : '#EF4444'
        };
      case 'HIGH':
        return {
          bg: '#431908',
          text: '#FFEDD5',
          border: active ? '#FDBA74' : '#F97316'
        };
      case 'MODERATE':
        return {
          bg: '#3B2B06',
          text: '#FEF08A',
          border: active ? '#FDE047' : '#EAB308'
        };
      default:
        return {
          bg: '#083322',
          text: '#A7F3D0',
          border: active ? '#6EE7B7' : '#10B981'
        };
    }
  };

  const legendItems: { level: HeatSeverity; label: string }[] = [
    { level: 'LOW', label: 'Low' },
    { level: 'MODERATE', label: 'Moderate' },
    { level: 'HIGH', label: 'High' },
    { level: 'CRITICAL', label: 'Critical' }
  ];

  return (
    <section
      aria-labelledby="threat-heatmap-matrix-heading"
      className="glass-panel p-5 sm:p-8 rounded-3xl space-y-6"
    >
      {/* Matrix Header + Legend */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-[#FF2E93]">
            <Flame className="w-4 h-4" />
            <span>REGIONAL VECTOR HEATMAP • {scaleInfo.label.toUpperCase()}</span>
          </div>
          <h2
            id="threat-heatmap-matrix-heading"
            className="text-xl sm:text-2xl font-display font-black text-white mt-1"
          >
            State × Threat Category Severity Matrix
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 mt-0.5">
            Derived from verified state telemetry ({STATE_HEATMAP_DATA.length} territories) and national category shares ({CATEGORY_BREAKDOWN_DATA.length} vectors). Tap or hover any cell for exact metrics.
          </p>
        </div>

        {/* Coherent 4-Level Severity Legend */}
        <div
          className="flex flex-wrap items-center gap-2 p-2.5 rounded-2xl border self-start lg:self-auto"
          style={{
            backgroundColor: isLightMode ? '#F8FAFC' : '#0A101E',
            borderColor: isLightMode ? '#CBD5E1' : 'rgba(148, 163, 184, 0.24)'
          }}
        >
          <span className="text-[11px] font-mono font-bold text-slate-300 mr-1">SEVERITY:</span>
          {legendItems.map((item) => {
            const p = getCellPalette(item.level, false);
            return (
              <span
                key={item.level}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold border"
                style={{
                  backgroundColor: p.bg,
                  color: p.text,
                  borderColor: p.border
                }}
              >
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: p.border }}
                />
                {item.label}
              </span>
            );
          })}
        </div>
      </div>

      {/* Uniformly Aligned Responsive Heatmap Grid */}
      <div className="overflow-x-auto pb-2 touch-slide-row block">
        <div className="min-w-[760px] w-full">
          {/* Column Headers */}
          <div className="grid grid-cols-7 gap-2 mb-2 px-1">
            <div className="text-xs font-mono font-bold text-slate-400 flex items-end pb-1">
              STATE / TERRITORY
            </div>
            {HEATMAP_CATEGORIES.map((cat) => (
              <div
                key={cat.key}
                className="text-[11px] font-mono font-bold text-slate-300 text-center pb-1 leading-tight"
              >
                {cat.key}
              </div>
            ))}
          </div>

          {/* State Rows */}
          <div className="space-y-2">
            {matrixRows.map(({ stateData, cells }) => (
              <div key={stateData.state} className="grid grid-cols-7 gap-2 items-stretch">
                {/* State Label Cell */}
                <div
                  className="px-3 py-2.5 rounded-xl border flex flex-col justify-center"
                  style={{
                    backgroundColor: isLightMode ? '#F8FAFC' : '#0A101E',
                    borderColor: isLightMode ? '#CBD5E1' : 'rgba(148, 163, 184, 0.24)'
                  }}
                >
                  <span className="text-xs font-display font-bold text-white leading-tight">
                    {stateData.state}
                  </span>
                  <span className="text-[10px] font-mono text-slate-400 mt-0.5">
                    {stateData.reports.toLocaleString()} total • {stateData.trend}
                  </span>
                </div>

                {/* Aligned Category Cells */}
                {cells.map((cell) => {
                  const isActive =
                    selectedCell?.state === cell.state && selectedCell?.category === cell.category;
                  const p = getCellPalette(cell.severity, isActive);

                  return (
                    <button
                      key={`${cell.state}-${cell.category}`}
                      type="button"
                      onMouseEnter={() => setSelectedCell(cell)}
                      onClick={() => {
                        sound.playClick();
                        setSelectedCell(cell);
                      }}
                      aria-label={`${cell.state} ${cell.category}: ${cell.severity}, ${cell.estimatedCases} cases`}
                      style={{
                        backgroundColor: p.bg,
                        color: p.text,
                        borderColor: p.border,
                        borderWidth: isActive ? '2px' : '1px'
                      }}
                      className="rounded-xl p-2.5 flex flex-col items-center justify-center text-center transition-transform duration-150 hover:scale-[1.03] cursor-pointer min-h-[64px]"
                    >
                      <span className="text-xs sm:text-sm font-mono font-black leading-none">
                        {cell.estimatedCases.toLocaleString()}
                      </span>
                      <span className="text-[10px] font-mono font-bold mt-1 uppercase tracking-wider">
                        {cell.severity}
                      </span>
                      {cell.isHotCategory && (
                        <span className="text-[9px] font-mono opacity-90 mt-0.5">★ Primary</span>
                      )}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Selected Cell / Accessible Tooltip Inspector */}
      {selectedCell && (
        <div
          role="status"
          className="p-4 sm:p-5 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          style={{
            backgroundColor: isLightMode ? '#F8FAFC' : '#0A101E',
            borderColor: getCellPalette(selectedCell.severity, true).border
          }}
        >
          <div className="flex items-start gap-3">
            <Info className="w-5 h-5 text-[#00F0FF] shrink-0 mt-0.5" />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-display font-bold text-white">
                  {selectedCell.state} — {selectedCell.category}
                </span>
                <span
                  className="px-2 py-0.5 rounded text-[10px] font-mono font-bold border"
                  style={{
                    backgroundColor: getCellPalette(selectedCell.severity, false).bg,
                    color: getCellPalette(selectedCell.severity, false).text,
                    borderColor: getCellPalette(selectedCell.severity, false).border
                  }}
                >
                  {selectedCell.severity}
                </span>
              </div>
              <p className="text-xs font-mono text-slate-300 mt-1">
                Estimated Vector Volume ({scaleInfo.label}): <strong>{selectedCell.estimatedCases.toLocaleString()}</strong> incidents
                {' • '}State Total: <strong>{selectedCell.stateTotalReports.toLocaleString()}</strong>
                {' • '}Est. Capital Risk: <strong>{selectedCell.capitalLoss}</strong>
                {' • '}30-Day Trend: <strong>{selectedCell.trend}</strong>
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
