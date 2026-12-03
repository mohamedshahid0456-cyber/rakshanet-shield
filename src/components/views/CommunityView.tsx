import React, { useState } from 'react';
import { 
  Users, 
  ThumbsUp, 
  ThumbsDown, 
  Search, 
  Filter, 
  ShieldCheck, 
  AlertTriangle, 
  Plus, 
  ExternalLink,
  MessageCircle,
  Clock,
  Sparkles
} from 'lucide-react';
import { MOCK_COMMUNITY_REPORTS } from '../../services/mockData';
import { CommunityReport, ScamCategory } from '../../types';
import { sound } from '../../utils/audio';
import { FloatingSecurityCard } from '../common/FloatingSecurityCard';

interface CommunityViewProps {
  onScanTarget: (target: string) => void;
}

export const CommunityView: React.FC<CommunityViewProps> = ({ onScanTarget }) => {
  const [reports, setReports] = useState<CommunityReport[]>(MOCK_COMMUNITY_REPORTS);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);

  // New alert form state
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newCategory, setNewCategory] = useState<ScamCategory>('Phishing');
  const [newLocation, setNewLocation] = useState('Delhi NCR');
  const [newIndicator, setNewIndicator] = useState('');

  const handleVote = (id: string, type: 'up' | 'down') => {
    sound.playClick();
    setReports(prev => prev.map(r => {
      if (r.id === id) {
        if (r.userVoted === type) {
          return {
            ...r,
            userVoted: undefined,
            upvotes: type === 'up' ? r.upvotes - 1 : r.upvotes,
            downvotes: type === 'down' ? r.downvotes - 1 : r.downvotes
          };
        } else {
          return {
            ...r,
            userVoted: type,
            upvotes: type === 'up' ? r.upvotes + 1 : (r.userVoted === 'up' ? r.upvotes - 1 : r.upvotes),
            downvotes: type === 'down' ? r.downvotes + 1 : (r.userVoted === 'down' ? r.downvotes - 1 : r.downvotes)
          };
        }
      }
      return r;
    }));
  };

  const handleCreateAlert = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newDesc.trim()) return;

    sound.playSuccess();
    const newAlert: CommunityReport = {
      id: `CR-${Math.floor(1000 + Math.random() * 9000)}`,
      title: newTitle,
      scamType: newCategory,
      severity: 'HIGH',
      description: newDesc,
      upvotes: 1,
      downvotes: 0,
      userVoted: 'up',
      timestamp: 'Just now',
      location: newLocation,
      verified: true,
      indicatorsCount: newIndicator ? 1 : 0,
      reporter: 'You (Citizen Defense)',
      indicators: newIndicator ? [newIndicator] : [],
      targetAsset: 'Community Broadcast'
    };

    setReports([newAlert, ...reports]);
    setNewTitle('');
    setNewDesc('');
    setNewIndicator('');
    setIsSubmitModalOpen(false);
  };

  const filteredReports = reports.filter(r => {
    const matchesSearch = 
      r.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.indicators.some(ind => ind.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesCat = selectedCategory === 'ALL' || r.scamType === selectedCategory;

    return matchesSearch && matchesCat;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fadeIn">
      
      {/* Header */}
      <div className="glass-panel p-6 rounded-3xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-purple-400">
              SECTION 06 • CITIZEN SURVEILLANCE
            </span>
            <span className="w-2 h-2 rounded-full bg-purple-400 animate-pulse"></span>
          </div>
          <h1 className="text-3xl font-display font-black text-white mt-1">
            Community Defense Feed
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
            Crowdsourced scam intelligence, real-time community verification, and active phishing alerts across India.
          </p>
        </div>

        <button
          onClick={() => {
            sound.playClick();
            setIsSubmitModalOpen(true);
          }}
          className="btn-3d rn-btn-pink px-5 py-2.5 font-bold text-xs rounded-xl flex items-center gap-2 transition self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Post Community Alert</span>
        </button>
      </div>

      {/* Search and Filters Bar */}
      <div className="glass-panel p-4 rounded-2xl border border-white/10 flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-96">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by keyword, city, or phone/UPI..."
            className="w-full pl-10 pr-4 py-2 text-xs font-mono bg-[#090C16] border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-[#FF2E93]"
          />
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto font-mono text-xs">
          {['ALL', 'Phishing', 'APK Malware', 'QR Scam', 'Job Scam', 'Electricity Bill Scam'].map((cat) => (
            <button
              key={cat}
              onClick={() => {
                sound.playClick();
                setSelectedCategory(cat);
              }}
              className={`px-3 py-1.5 rounded-xl font-bold whitespace-nowrap transition ${
                selectedCategory === cat
                  ? 'rn-nav-tab-active'
                  : 'rn-nav-tab-idle'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Reports Feed (3D Floating Defense Cards) */}
      <div className="space-y-4">
        {filteredReports.map((report) => (
          <FloatingSecurityCard
            key={report.id}
            tiltStrength={3}
            className="glass-card p-6 rounded-3xl border border-white/10 hover:border-white/20 transition space-y-4"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                  report.severity === 'CRITICAL' 
                    ? 'bg-red-500/20 text-red-400 border border-red-500/30' 
                    : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                }`}>
                  {report.scamType}
                </span>

                {report.verified && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                    <ShieldCheck className="w-3 h-3" />
                    Verified by RakshaNet AI
                  </span>
                )}

                <span className="text-xs font-mono text-slate-400">
                  {report.location} • {report.timestamp}
                </span>
              </div>

              <span className="text-xs font-mono text-slate-400">
                Reporter: {report.reporter}
              </span>
            </div>

            <div>
              <h3 className="text-base font-bold text-white mb-1">
                {report.title}
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                {report.description}
              </p>
            </div>

            {/* Attached Threat Indicators */}
            {report.indicators.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="text-[11px] font-mono text-slate-400 font-semibold">
                  Flagged Indicators:
                </span>
                {report.indicators.map((ind, i) => (
                  <button
                    key={i}
                    onClick={() => onScanTarget(ind)}
                    className="rn-community-pink-box px-3 py-1.5 rounded-lg text-xs font-mono font-bold flex items-center gap-1.5 transition shadow-sm"
                  >
                    <span>{ind}</span>
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                  </button>
                ))}
              </div>
            )}

            {/* Upvote & Community Consensus Controls */}
            <div className="flex items-center justify-between pt-3 border-t border-white/5 text-xs font-mono">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleVote(report.id, 'up')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border transition ${
                    report.userVoted === 'up'
                      ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40 font-bold'
                      : 'bg-white/5 text-slate-400 hover:text-white border-white/5'
                  }`}
                >
                  <ThumbsUp className="w-3.5 h-3.5" />
                  <span>I Encountered This ({report.upvotes})</span>
                </button>

                <button
                  onClick={() => handleVote(report.id, 'down')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border transition ${
                    report.userVoted === 'down'
                      ? 'bg-red-500/20 text-red-400 border-red-500/40 font-bold'
                      : 'bg-white/5 text-slate-400 hover:text-white border-white/5'
                  }`}
                >
                  <ThumbsDown className="w-3.5 h-3.5" />
                  <span>False Alarm</span>
                </button>
              </div>

              <span className="text-slate-500">
                Threat ID: {report.id}
              </span>
            </div>

          </FloatingSecurityCard>
        ))}
      </div>

      {/* Post Alert Modal */}
      {isSubmitModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
          <div className="bg-[#0E111C] border border-white/15 rounded-3xl p-6 sm:p-8 max-w-lg w-full space-y-4">
            <h3 className="text-xl font-display font-black text-white">
              Broadcast Community Threat Alert
            </h3>
            <p className="text-xs text-slate-400">
              Warn other citizens in your city about a new scam number, APK file, or phishing SMS.
            </p>

            <form onSubmit={handleCreateAlert} className="space-y-4">
              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">Headline *</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. New fake electricity cut SMS from +91 98..."
                  className="w-full px-3 py-2 rounded-xl bg-[#080A12] border border-white/10 text-white text-xs font-mono focus:outline-none focus:border-[#FF2E93]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-mono text-slate-400 mb-1">Category</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as ScamCategory)}
                    className="w-full px-3 py-2 rounded-xl bg-[#080A12] border border-white/10 text-white text-xs font-mono focus:outline-none focus:border-[#FF2E93]"
                  >
                    <option value="Phishing">Phishing</option>
                    <option value="APK Malware">APK Malware</option>
                    <option value="QR Scam">QR Scam</option>
                    <option value="Job Scam">Job Scam</option>
                    <option value="Electricity Bill Scam">Electricity Bill</option>
                    <option value="Banking Fraud">Banking Fraud</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-mono text-slate-400 mb-1">City / Region</label>
                  <input
                    type="text"
                    value={newLocation}
                    onChange={(e) => setNewLocation(e.target.value)}
                    placeholder="e.g. Mumbai, MH"
                    className="w-full px-3 py-2 rounded-xl bg-[#080A12] border border-white/10 text-white text-xs font-mono focus:outline-none focus:border-[#FF2E93]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">Flagged Phone / UPI / URL</label>
                <input
                  type="text"
                  value={newIndicator}
                  onChange={(e) => setNewIndicator(e.target.value)}
                  placeholder="e.g. sbi-fake.xyz or 9821477291"
                  className="w-full px-3 py-2 rounded-xl bg-[#080A12] border border-white/10 text-white text-xs font-mono focus:outline-none focus:border-[#FF2E93]"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">Description *</label>
                <textarea
                  rows={3}
                  required
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="Describe how the scam operates, what they requested..."
                  className="w-full px-3 py-2 rounded-xl bg-[#080A12] border border-white/10 text-white text-xs font-mono focus:outline-none focus:border-[#FF2E93]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsSubmitModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-mono"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-3d rn-btn-pink px-5 py-2 rounded-xl text-xs font-bold font-mono"
                >
                  Publish Alert
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
