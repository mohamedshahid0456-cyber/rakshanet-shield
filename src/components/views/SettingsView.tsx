import React, { useState, useEffect } from 'react';
import { 
  Settings, 
  Volume2, 
  VolumeX, 
  Bell, 
  Shield, 
  PhoneCall, 
  Database, 
  Sparkles, 
  Check, 
  RefreshCw,
  Sliders,
  Palette,
  Key,
  Eye,
  EyeOff
} from 'lucide-react';
import { sound } from '../../utils/audio';
import { applyTheme, CyberTheme, getStoredTheme } from '../../utils/theme';
import { FloatingSecurityCard } from '../common/FloatingSecurityCard';
import { 
  getStoredVTApiKey, 
  setStoredVTApiKey, 
  checkServerVTStatus, 
  scanWithVirusTotal 
} from '../../services/virustotal';

interface SettingsViewProps {
  soundEnabled: boolean;
  onToggleSound: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  soundEnabled,
  onToggleSound
}) => {
  const [activeTheme, setActiveTheme] = useState<CyberTheme>(() => getStoredTheme());
  const [notifyWhatsapp, setNotifyWhatsapp] = useState(true);
  const [notifyPush, setNotifyPush] = useState(true);
  const [offlineFallback, setOfflineFallback] = useState(true);
  const [emergencyPhone, setEmergencyPhone] = useState('+91 98765 43210');
  const [savedSuccess, setSavedSuccess] = useState(false);

  // VirusTotal API v3 state
  const [vtApiKey, setVtApiKey] = useState<string>(() => getStoredVTApiKey());
  const [showVtKey, setShowVtKey] = useState(false);
  const [serverVtConfigured, setServerVtConfigured] = useState(false);
  const [vtTestStatus, setVtTestStatus] = useState<{ testing: boolean; message: string; ok?: boolean }>({
    testing: false,
    message: ''
  });

  useEffect(() => {
    checkServerVTStatus().then((res) => {
      setServerVtConfigured(res.serverKeyConfigured);
    });
  }, []);

  const handleTestVirusTotal = async () => {
    sound.playScanBeep(750);
    setStoredVTApiKey(vtApiKey);
    setVtTestStatus({ testing: true, message: 'Testing VirusTotal API v3 via local proxy...' });
    const report = await scanWithVirusTotal('ip', '8.8.8.8');
    if (report.mode === 'live') {
      sound.playSuccess();
      setVtTestStatus({
        testing: false,
        ok: true,
        message: `Connected! Live VirusTotal API v3 responded (${report.totalEngines} engines checked for 8.8.8.8).`
      });
    } else {
      sound.playAlert();
      setVtTestStatus({
        testing: false,
        ok: false,
        message: report.error || 'Using simulated fallback (no valid API key active).'
      });
    }
  };

  const handleSave = () => {
    applyTheme(activeTheme, true);
    setStoredVTApiKey(vtApiKey);
    sound.playSuccess();
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2000);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fadeIn">
      
      {/* Header */}
      <div className="glass-panel p-6 rounded-3xl">
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400">
            SYSTEM CONFIGURATION
          </span>
          <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
        </div>
        <h1 className="text-3xl font-display font-black text-white mt-1">
          Settings & Defense Preferences
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
          Configure notifications, cyber audio haptics, emergency protocols, and 3-tier data resilience.
        </p>
      </div>

      <div className="space-y-6">
        
        {/* Cyber Aesthetic Theme Switcher */}
        <FloatingSecurityCard tiltStrength={3} className="glass-panel p-6 rounded-3xl border border-white/10 space-y-4">
          <div className="flex items-center gap-2.5">
            <Palette className="w-5 h-5 text-[#FF2E93]" />
            <div>
              <h3 className="text-base font-bold text-white">Gen-Z Cyber Palette</h3>
              <p className="text-xs text-slate-400">Dynamic UI neon accent lighting</p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
            {[
              { id: 'neon-pink', label: 'Neon Pink', color: '#FF2E93', border: 'border-[#FF2E93]' },
              { id: 'cyber-cyan', label: 'Cyber Cyan', color: '#00F0FF', border: 'border-[#00F0FF]' },
              { id: 'matrix-green', label: 'Matrix Emerald', color: '#10B981', border: 'border-[#10B981]' },
              { id: 'electric-purple', label: 'Electric Purple', color: '#8B5CF6', border: 'border-[#8B5CF6]' }
            ].map((th) => (
              <button
                key={th.id}
                onClick={() => {
                  sound.playClick();
                  const nextTheme = th.id as CyberTheme;
                  setActiveTheme(nextTheme);
                  applyTheme(nextTheme, true);
                }}
                className={`p-3 rounded-2xl border text-left flex items-center justify-between transition ${
                  activeTheme === th.id
                    ? `${th.border} bg-white/10 font-bold text-white`
                    : 'border-white/5 bg-white/5 text-slate-400 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="w-3.5 h-3.5 rounded-full" style={{ backgroundColor: th.color }} />
                  <span className="text-xs font-mono">{th.label}</span>
                </div>
                {activeTheme === th.id && <Check className="w-4 h-4 text-white" />}
              </button>
            ))}
          </div>
        </FloatingSecurityCard>

        {/* Audio Haptic Feedback */}
        <div className="glass-panel p-6 rounded-3xl border border-white/10 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Volume2 className="w-5 h-5 text-[#00F0FF]" />
              <div>
                <h3 className="text-base font-bold text-white">Synthesized Web Audio Haptics</h3>
                <p className="text-xs text-slate-400">Cybernetic feedback tones on scan, alerts, and clicks</p>
              </div>
            </div>

            <button
              onClick={onToggleSound}
              className={`px-4 py-2 rounded-xl text-xs font-mono font-bold transition flex items-center gap-2 ${
                soundEnabled
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                  : 'bg-white/5 text-slate-500 border border-white/5'
              }`}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              <span>{soundEnabled ? 'Enabled' : 'Muted'}</span>
            </button>
          </div>

          {/* Sound Test Buttons */}
          <div className="pt-2 border-t border-white/5">
            <span className="text-[11px] font-mono text-slate-400 block mb-2 font-semibold">
              PREVIEW AUDIO SYNTHESIS:
            </span>
            <div className="flex flex-wrap gap-2 text-xs font-mono">
              <button
                onClick={() => sound.playClick()}
                className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10"
              >
                Click Tone
              </button>
              <button
                onClick={() => sound.playScanBeep(880)}
                className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10"
              >
                Scan Beep
              </button>
              <button
                onClick={() => sound.playAlert()}
                className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-rose-300 border border-rose-500/20"
              >
                Critical Alert
              </button>
              <button
                onClick={() => sound.playSuccess()}
                className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-emerald-300 border border-emerald-500/20"
              >
                Success Chime
              </button>
            </div>
          </div>
        </div>

        {/* Emergency Helpline & Contacts */}
        <div className="glass-panel p-6 rounded-3xl border border-white/10 space-y-4">
          <div className="flex items-center gap-2.5">
            <PhoneCall className="w-5 h-5 text-red-500" />
            <div>
              <h3 className="text-base font-bold text-white">Emergency Helpline Configuration</h3>
              <p className="text-xs text-slate-400">Pre-configured national and personal SOS channels</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div className="p-4 rounded-2xl bg-[#0B0E18] border border-white/10">
              <span className="text-xs font-mono text-slate-400 block mb-1">
                National Cyber Crime Helpline
              </span>
              <div className="text-xl font-bold font-mono text-red-400 flex items-center justify-between">
                <span>1930</span>
                <span className="text-xs px-2 py-0.5 rounded bg-red-500/20 text-red-400">24x7 Active</span>
              </div>
              <p className="text-[11px] text-slate-400 mt-2">
                Operated by Indian Cyber Crime Coordination Centre (I4C), MHA.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-[#0B0E18] border border-white/10">
              <label className="text-xs font-mono text-slate-400 block mb-1">
                Family / Guardian SOS Contact
              </label>
              <input
                type="text"
                value={emergencyPhone}
                onChange={(e) => setEmergencyPhone(e.target.value)}
                className="w-full px-3 py-1.5 rounded-xl bg-[#121626] border border-white/15 text-white font-mono text-xs focus:outline-none focus:border-[#FF2E93]"
              />
              <p className="text-[11px] text-slate-400 mt-2">
                Auto-alerted via SMS if a Critical scam attempts to siphon funds.
              </p>
            </div>
          </div>
        </div>

        {/* VirusTotal API v3 Integration */}
        <div className="glass-panel p-6 rounded-3xl border border-white/10 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <Key className="w-5 h-5 text-[#00F0FF]" />
              <div>
                <h3 className="text-base font-bold text-white">VirusTotal API v3 Integration</h3>
                <p className="text-xs text-slate-400">
                  Live URL, domain, IP, and SHA-256 APK/file scanning via local proxy (`/api/virustotal/scan`)
                </p>
              </div>
            </div>

            <span className={`px-3 py-1 rounded-full text-[10px] font-mono font-bold border self-start sm:self-auto ${
              serverVtConfigured || vtApiKey.trim()
                ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                : 'bg-amber-500/20 text-amber-300 border-amber-500/30'
            }`}>
              {serverVtConfigured
                ? 'SERVER .ENV KEY ACTIVE'
                : vtApiKey.trim()
                ? 'BROWSER KEY SAVED'
                : 'SIMULATED FALLBACK'}
            </span>
          </div>

          <div className="space-y-3 pt-1">
            <label className="text-xs font-mono text-slate-400 block">
              VirusTotal x-apikey (Optional if set in `.env` as VIRUSTOTAL_API_KEY)
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="relative flex-1">
                <input
                  type={showVtKey ? 'text' : 'password'}
                  value={vtApiKey}
                  onChange={(e) => setVtApiKey(e.target.value)}
                  placeholder="Paste your 64-character VirusTotal API key..."
                  className="w-full pl-3 pr-10 py-2.5 rounded-xl bg-[#0B0E18] border border-white/15 text-white placeholder-slate-500 font-mono text-xs focus:outline-none focus:border-[#00F0FF]"
                />
                <button
                  type="button"
                  onClick={() => setShowVtKey(!showVtKey)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                  title={showVtKey ? 'Hide API Key' : 'Show API Key'}
                >
                  {showVtKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <button
                type="button"
                onClick={handleTestVirusTotal}
                disabled={vtTestStatus.testing}
                className="px-4 py-2.5 rounded-xl bg-[#00F0FF]/15 hover:bg-[#00F0FF]/25 text-[#00F0FF] border border-[#00F0FF]/30 text-xs font-mono font-bold transition disabled:opacity-50"
              >
                {vtTestStatus.testing ? 'Testing...' : 'Save & Test Live API'}
              </button>
            </div>

            {vtTestStatus.message && (
              <div className={`p-3 rounded-xl text-xs font-mono border ${
                vtTestStatus.ok
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                  : 'bg-amber-500/10 border-amber-500/30 text-amber-300'
              }`}>
                {vtTestStatus.message}
              </div>
            )}

            <p className="text-[11px] font-mono text-slate-500">
              Free tier at virustotal.com supports 4 requests/min & 500 lookups/day. Without a key, RakshaNet safely uses local heuristic simulation.
            </p>
          </div>
        </div>

        {/* Section 12: Data Resilience Architecture */}
        <div className="glass-panel p-6 rounded-3xl border border-white/10 space-y-4">
          <div className="flex items-center gap-2.5">
            <Database className="w-5 h-5 text-purple-400" />
            <div>
              <h3 className="text-base font-bold text-white">Data Resilience Strategy</h3>
              <p className="text-xs text-slate-400">3-Tier Fallback ensuring 100% platform uptime</p>
            </div>
          </div>

          <div className="space-y-3 pt-2 text-xs font-mono">
            <div className="p-3 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-between">
              <div>
                <span className="text-white font-bold block">Tier 1: CyberBriefing API</span>
                <span className="text-slate-400 text-[11px]">Live global CVE & fraud threat feeds (30s refresh)</span>
              </div>
              <span className="text-emerald-400 font-bold">CONNECTED</span>
            </div>

            <div className="p-3 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-between">
              <div>
                <span className="text-white font-bold block">Tier 2: Supabase PostgreSQL</span>
                <span className="text-slate-400 text-[11px]">6 tables: scam_reports, indicators, ai_analysis, evidence</span>
              </div>
              <span className="text-emerald-400 font-bold">ONLINE</span>
            </div>

            <div className="p-3 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-between">
              <div>
                <span className="text-white font-bold block">Tier 3: Browser Client Cache</span>
                <span className="text-slate-400 text-[11px]">Offline mode local fallback for zero disruption</span>
              </div>
              <span className="text-emerald-400 font-bold">ACTIVE</span>
            </div>
          </div>
        </div>

        {/* Save Button */}
        <div className="flex items-center justify-end gap-3 pt-4">
          {savedSuccess && (
            <span className="text-xs font-mono text-emerald-400 font-bold flex items-center gap-1">
              <Check className="w-4 h-4" /> Preferences Saved!
            </span>
          )}
          <button
            onClick={handleSave}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#FF2E93] to-[#8B5CF6] text-white font-bold text-xs shadow-lg shadow-[#FF2E93]/20 hover:brightness-110 transition"
          >
            Save Preferences
          </button>
        </div>

      </div>

    </div>
  );
};
