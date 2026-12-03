import React, { useState, useEffect, Suspense, lazy } from 'react';
import { Navbar, NavTab } from './components/layout/Navbar';
import { ThreatTicker } from './components/common/ThreatTicker';
import { CursorParticles } from './components/common/CursorParticles';
import { ExtensionSimulatorModal } from './components/modals/ExtensionSimulatorModal';

const CyberBackground = lazy(() =>
  import('./components/three/CyberBackground').then((m) => ({ default: m.CyberBackground }))
);

import { LandingView } from './components/views/LandingView';
import { DashboardView } from './components/views/DashboardView';
import { ReportScamView } from './components/views/ReportScamView';
import { AssistantView } from './components/views/AssistantView';
import { AnalyticsView } from './components/views/AnalyticsView';
import { CommunityView } from './components/views/CommunityView';
import { ThreatRadarView } from './components/views/ThreatRadarView';
import { ReportsCenterView } from './components/views/ReportsCenterView';
import { SettingsView } from './components/views/SettingsView';

import { ScamAnalysis, ScamCategory } from './types';
import { sound } from './utils/audio';
import { applyMode, applyTheme, ColorMode, getStoredMode, getStoredTheme, getSystemMode } from './utils/theme';

export const App: React.FC = () => {
  const [currentTab, setCurrentTab] = useState<NavTab>('landing');
  const [isExtensionOpen, setIsExtensionOpen] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [colorMode, setColorMode] = useState<ColorMode>(() => getStoredMode());

  useEffect(() => {
    applyTheme(getStoredTheme(), false);
    const initialMode = getStoredMode();
    setColorMode(initialMode);
    applyMode(initialMode, false);

    if (window.matchMedia) {
      const mq = window.matchMedia('(prefers-color-scheme: light)');
      const onChange = (e: MediaQueryListEvent) => {
        const hasManual = Boolean(localStorage.getItem('rakshanet_mode'));
        if (!hasManual) {
          const next: ColorMode = e.matches ? 'light' : 'dark';
          setColorMode(next);
          applyMode(next, false);
        }
      };
      mq.addEventListener('change', onChange);
      return () => mq.removeEventListener('change', onChange);
    }
  }, []);

  const handleToggleColorMode = () => {
    const next: ColorMode = colorMode === 'dark' ? 'light' : 'dark';
    setColorMode(next);
    applyMode(next, true);
  };

  // Cross-view state for reporting
  const [reportInitialText, setReportInitialText] = useState<string>('');
  const [reportInitialCategory, setReportInitialCategory] = useState<ScamCategory | undefined>(undefined);
  const [savedUserReports, setSavedUserReports] = useState<ScamAnalysis[]>([]);

  useEffect(() => {
    // Scroll to top on tab change
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentTab]);

  const handleToggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    sound.enabled = next;
  };

  const handleStartReport = (text?: string, category?: ScamCategory) => {
    sound.playClick();
    setReportInitialText(text || '');
    setReportInitialCategory(category);
    setCurrentTab('report');
  };

  const handleSaveReport = (analysis: ScamAnalysis) => {
    setSavedUserReports(prev => [analysis, ...prev]);
  };

  return (
    <div className="app-shell relative min-h-screen bg-transparent text-[#E2E8F0] selection:bg-[#FF2E93] selection:text-white flex flex-col font-sans overflow-x-clip">
      
      {/* Shared Persistent Three.js 3D Shield & Elliptical Orbit Scene */}
      <Suspense fallback={null}>
        <CyberBackground currentRoute={currentTab} colorMode={colorMode} />
      </Suspense>

      {/* 2D Cursor Particle Trail */}
      <CursorParticles />

      {/* Pinned Frosted Header: Live Threat Ticker + Navigation Bar */}
      <div className="no-print sticky top-0 z-50 glass-nav">
        <ThreatTicker />
        <Navbar
          currentTab={currentTab}
          onSelectTab={setCurrentTab}
          onOpenExtension={() => setIsExtensionOpen(true)}
          soundEnabled={soundEnabled}
          onToggleSound={handleToggleSound}
          colorMode={colorMode}
          onToggleColorMode={handleToggleColorMode}
        />
      </div>

      {/* Main Route View Content */}
      <main className="flex-1 relative z-10">
        {currentTab === 'landing' && (
          <LandingView
            onStartReport={handleStartReport}
            onOpenDashboard={() => setCurrentTab('dashboard')}
            onOpenExtension={() => setIsExtensionOpen(true)}
            isLightMode={colorMode === 'light'}
          />
        )}

        {currentTab === 'dashboard' && (
          <DashboardView
            onStartReport={() => handleStartReport()}
            onOpenExtension={() => setIsExtensionOpen(true)}
            onNavigateTab={(tab) => setCurrentTab(tab)}
            isLightMode={colorMode === 'light'}
          />
        )}

        {currentTab === 'report' && (
          <ReportScamView
            initialText={reportInitialText}
            initialCategory={reportInitialCategory}
            onSaveReport={handleSaveReport}
          />
        )}

        {currentTab === 'assistant' && (
          <AssistantView />
        )}

        {currentTab === 'analytics' && (
          <AnalyticsView isLightMode={colorMode === 'light'} />
        )}

        {currentTab === 'community' && (
          <CommunityView onScanTarget={(target) => handleStartReport(target)} />
        )}

        {currentTab === 'threats' && (
          <ThreatRadarView onScanTarget={(target) => handleStartReport(target)} />
        )}

        {currentTab === 'reports' && (
          <ReportsCenterView
            userReports={savedUserReports}
            onOpenReportWizard={() => handleStartReport()}
          />
        )}

        {currentTab === 'settings' && (
          <SettingsView
            soundEnabled={soundEnabled}
            onToggleSound={handleToggleSound}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="no-print relative z-10 border-t border-white/10 glass-nav py-8 text-xs font-mono text-slate-400">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="font-display font-black text-white text-sm">
              Raksha<span className="text-[#FF2E93]">Net</span> Shield
            </span>
            <span>•</span>
            <span>National Cyber Defense Edition</span>
            <span>•</span>
            <span className="text-emerald-400">Autonomous 5-Agent Architecture</span>
          </div>

          <div className="flex items-center gap-4">
            <a href="tel:1930" className="text-red-400 font-bold hover:underline">
              Helpline 1930
            </a>
            <a href="https://cybercrime.gov.in" target="_blank" rel="noreferrer" className="hover:text-slate-300">
              cybercrime.gov.in
            </a>
            <button onClick={() => setCurrentTab('settings')} className="hover:text-slate-300">
              Preferences
            </button>
          </div>
        </div>
      </footer>

      {/* Chrome Manifest V3 Extension Simulator Modal */}
      <ExtensionSimulatorModal
        isOpen={isExtensionOpen}
        onClose={() => setIsExtensionOpen(false)}
        onNavigateToFullScan={(url) => {
          setIsExtensionOpen(false);
          handleStartReport(url);
        }}
      />

    </div>
  );
};

export default App;
