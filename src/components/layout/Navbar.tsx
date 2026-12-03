import React, { useState, useRef, useEffect } from 'react';
import { 
  Shield, 
  Terminal, 
  BarChart3, 
  MessageSquare, 
  Users, 
  Radar, 
  FileText, 
  Volume2, 
  VolumeX, 
  Puzzle, 
  PhoneCall, 
  Settings,
  Sparkles,
  Activity,
  Menu,
  X,
  Sun,
  Moon
} from 'lucide-react';
import { sound } from '../../utils/audio';
import { ColorMode } from '../../utils/theme';

export type NavTab = 
  | 'landing' 
  | 'dashboard' 
  | 'report' 
  | 'assistant' 
  | 'analytics' 
  | 'community' 
  | 'threats' 
  | 'reports' 
  | 'settings';

interface NavbarProps {
  currentTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  onOpenExtension: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  colorMode: ColorMode;
  onToggleColorMode: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  onSelectTab,
  onOpenExtension,
  soundEnabled,
  onToggleSound,
  colorMode,
  onToggleColorMode
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const activeTabRef = useRef<HTMLButtonElement>(null);

  // Auto-scroll active tab into view when tab changes
  useEffect(() => {
    if (activeTabRef.current) {
      activeTabRef.current.scrollIntoView({
        behavior: 'smooth',
        inline: 'center',
        block: 'nearest'
      });
    }
  }, [currentTab]);

  const handleNav = (tab: NavTab) => {
    sound.playClick();
    onSelectTab(tab);
    setMobileMenuOpen(false);
  };

  const navItems: { id: NavTab; label: string; icon: React.ReactNode; badge?: string }[] = [
    { id: 'landing', label: 'Overview', icon: <Sparkles className="w-3.5 h-3.5 shrink-0" /> },
    { id: 'dashboard', label: 'Command Center', icon: <BarChart3 className="w-3.5 h-3.5 shrink-0" /> },
    { id: 'report', label: 'Report Scam', icon: <Terminal className="w-3.5 h-3.5 shrink-0" />, badge: '5 Agents' },
    { id: 'assistant', label: 'AI Cyber Cop', icon: <MessageSquare className="w-3.5 h-3.5 shrink-0" /> },
    { id: 'analytics', label: 'Threat Heatmap', icon: <Activity className="w-3.5 h-3.5 shrink-0" /> },
    { id: 'community', label: 'Community', icon: <Users className="w-3.5 h-3.5 shrink-0" /> },
    { id: 'threats', label: 'Threat Radar', icon: <Radar className="w-3.5 h-3.5 shrink-0" /> },
    { id: 'reports', label: 'FIR Bundles', icon: <FileText className="w-3.5 h-3.5 shrink-0" /> },
    { id: 'settings', label: 'Settings', icon: <Settings className="w-3.5 h-3.5 shrink-0" /> }
  ];

  return (
    <nav className="glass-nav transition-all">
      
      {/* Top Header Row */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14 sm:h-16">
          
          {/* Logo & Brand */}
          <div className="flex items-center gap-2 sm:gap-3 cursor-pointer select-none min-w-0 shrink" onClick={() => handleNav('landing')}>
            <div className="relative flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-tr from-[#FF2E93] to-[#8B5CF6] p-0.5 shadow-lg shadow-[#FF2E93]/35 shrink-0">
              <div className="w-full h-full bg-[#0E111C] rounded-[10px] flex items-center justify-center">
                <Shield className="w-4 h-4 sm:w-5 sm:h-5 text-[#FF4DA6]" />
              </div>
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="font-display font-black text-base sm:text-xl tracking-tight text-white truncate">
                  Raksha<span className="text-[#FF4DA6]">Net</span>
                </span>
                <span className="hidden sm:inline-block px-1.5 py-0.5 rounded text-[10px] font-mono font-bold rn-community-pink-box">
                  SHIELD
                </span>
              </div>
              <div className="hidden sm:flex items-center gap-1.5 text-[10px] font-mono text-slate-300">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
                <span>5 AGENTS ONLINE</span>
              </div>
            </div>
          </div>

          {/* Right Action Icons & Emergency Call */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            {/* Chrome Extension Simulator Trigger */}
            <button
              onClick={() => {
                sound.playClick();
                onOpenExtension();
              }}
              title="Open Chrome Extension Simulator"
              aria-label="Open Chrome Extension Simulator"
              className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-mono font-medium text-slate-300 bg-white/5 hover:bg-white/10 border border-white/10 transition-colors"
            >
              <Puzzle className="w-3.5 h-3.5 text-[#00F0FF]" />
              <span className="hidden md:inline">Chrome Ext</span>
            </button>

            {/* Light / Dark Mode Toggle */}
            <button
              onClick={() => {
                onToggleColorMode();
                sound.playClick();
              }}
              title={colorMode === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-label={colorMode === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className="p-1.5 sm:p-2 rounded-xl text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 transition-colors"
            >
              {colorMode === 'dark' ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4 text-indigo-500" />
              )}
            </button>

            {/* Sound FX Toggle */}
            <button
              onClick={() => {
                onToggleSound();
                sound.playClick();
              }}
              title={soundEnabled ? 'Disable Cyber Sound FX' : 'Enable Cyber Sound FX'}
              aria-label={soundEnabled ? 'Disable Cyber Sound FX' : 'Enable Cyber Sound FX'}
              className="p-1.5 sm:p-2 rounded-xl text-slate-400 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 transition-colors"
            >
              {soundEnabled ? (
                <Volume2 className="w-4 h-4 text-[#FF2E93]" />
              ) : (
                <VolumeX className="w-4 h-4 text-slate-500" />
              )}
            </button>

            {/* Emergency Helpline Pill */}
            <a
              href="tel:1930"
              title="National Cyber Crime Helpline"
              className="btn-3d flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 text-white text-[11px] sm:text-xs font-bold font-mono tracking-wide hover:brightness-110 transition shadow-lg shadow-red-600/30"
            >
              <PhoneCall className="w-3 h-3 sm:w-3.5 sm:h-3.5 animate-bounce" />
              <span>1930</span>
            </a>

            {/* Mobile Drawer Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-1.5 rounded-xl text-slate-300 hover:text-white bg-white/5 border border-white/10"
              title="Toggle Menu Drawer"
              aria-label="Toggle Menu Drawer"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>

      {/* Horizontal Swipeable Nav Rail (Smooth Touch Sliding for Android, iOS & Desktop) */}
      <div className="relative border-t border-white/5 glass-nav-rail">
        
        {/* Swipeable Pill Container */}
        <div
          ref={scrollContainerRef}
          className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-1.5 flex items-center gap-1.5 sm:gap-2 overflow-x-auto touch-slide-row no-scrollbar select-none"
        >
          {navItems.map((item) => {
            const active = currentTab === item.id;
            return (
              <button
                key={item.id}
                ref={active ? activeTabRef : null}
                onClick={() => handleNav(item.id)}
                className={`nav-pill-3d relative flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-1.5 sm:py-2 rounded-xl text-[11px] sm:text-xs font-mono font-semibold shrink-0 transition-all duration-200 ${
                  active ? 'rn-nav-tab-active' : 'rn-nav-tab-idle'
                }`}
              >
                {item.icon}
                <span className="whitespace-nowrap">{item.label}</span>
                {item.badge && (
                  <span className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded-full ${
                    active ? 'bg-black/35 text-white border border-white/25' : 'rn-nav-badge'
                  }`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Mobile Drawer (Backup Dropdown) */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-white/10 bg-[#0E111C] px-4 pt-3 pb-6 space-y-1 animate-fadeIn">
          <button
            onClick={() => {
              sound.playClick();
              onOpenExtension();
              setMobileMenuOpen(false);
            }}
            className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-mono text-slate-300 hover:bg-white/5 border border-white/10 mb-2"
          >
            <span className="flex items-center gap-3">
              <Puzzle className="w-4 h-4 text-[#00F0FF]" />
              <span>Chrome Extension Simulator</span>
            </span>
          </button>
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => handleNav(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-mono ${
                currentTab === item.id
                  ? 'bg-gradient-to-r from-[#FF2E93] to-[#8B5CF6] text-white font-bold'
                  : 'text-slate-300 hover:bg-white/5'
              }`}
            >
              <div className="flex items-center gap-3">
                {item.icon}
                <span>{item.label}</span>
              </div>
              {item.badge && (
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-black/40 text-white">
                  {item.badge}
                </span>
              )}
            </button>
          ))}
        </div>
      )}
    </nav>
  );
};
