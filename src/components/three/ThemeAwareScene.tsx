import { useEffect, useState } from 'react';
import { ColorMode, CyberTheme, getStoredTheme, getSystemMode } from '../../utils/theme';

export interface ScenePalette {
  mode: ColorMode;
  theme: CyberTheme;
  bgColor: string;
  fogColor: string;
  shieldMetal: string;
  shieldMetalSecondary: string;
  shieldRoughness: number;
  shieldMetalness: number;
  cyan: string;
  blue: string;
  magenta: string;
  violet: string;
  coreGlow: string;
  orbitOpacity: number;
  particleOpacity: number;
  ambientIntensity: number;
  keyLightIntensity: number;
  rimLightIntensity: number;
}

export function buildScenePalette(mode: ColorMode, theme: CyberTheme): ScenePalette {
  const accentPrimary =
    theme === 'cyber-cyan'
      ? '#00F0FF'
      : theme === 'matrix-green'
      ? '#10B981'
      : theme === 'electric-purple'
      ? '#A855F7'
      : '#FF2E93';

  const accentSecondary =
    theme === 'cyber-cyan'
      ? '#3B82F6'
      : theme === 'matrix-green'
      ? '#06B6D4'
      : theme === 'electric-purple'
      ? '#EC4899'
      : '#8B5CF6';

  if (mode === 'light') {
    return {
      mode,
      theme,
      bgColor: '#eef3fb',
      fogColor: '#eef3fb',
      shieldMetal: '#dbe4f0',
      shieldMetalSecondary: '#94a3b8',
      shieldRoughness: 0.22,
      shieldMetalness: 0.82,
      cyan: '#0284c7',
      blue: '#2563eb',
      magenta: theme === 'neon-pink' ? '#db2777' : accentPrimary,
      violet: accentSecondary,
      coreGlow: '#0ea5e9',
      orbitOpacity: 0.72,
      particleOpacity: 0.75,
      ambientIntensity: 1.15,
      keyLightIntensity: 2.2,
      rimLightIntensity: 2.4
    };
  }

  return {
    mode,
    theme,
    bgColor: '#03040A',
    fogColor: '#03040A',
    shieldMetal: '#0b1020',
    shieldMetalSecondary: '#070b17',
    shieldRoughness: 0.16,
    shieldMetalness: 0.92,
    cyan: '#00F0FF',
    blue: '#38BDF8',
    magenta: '#FF2E93',
    violet: '#C026D3',
    coreGlow: '#FF2E93',
    orbitOpacity: 0.92,
    particleOpacity: 0.92,
    ambientIntensity: 0.42,
    keyLightIntensity: 2.1,
    rimLightIntensity: 3.8
  };
}

export function useSceneEnvironment(externalMode?: ColorMode) {
  const [palette, setPalette] = useState<ScenePalette>(() =>
    buildScenePalette(externalMode || getSystemMode(), getStoredTheme())
  );
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const sync = () => {
      const attrMode = document.documentElement.getAttribute('data-mode');
      const attrTheme = document.documentElement.getAttribute('data-theme');
      const mode: ColorMode =
        externalMode || (attrMode === 'light' || attrMode === 'dark' ? attrMode : getSystemMode());
      const theme: CyberTheme =
        attrTheme === 'neon-pink' ||
        attrTheme === 'cyber-cyan' ||
        attrTheme === 'matrix-green' ||
        attrTheme === 'electric-purple'
          ? attrTheme
          : getStoredTheme();
      setPalette(buildScenePalette(mode, theme));
    };

    sync();

    const observer = new MutationObserver(sync);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-mode', 'data-theme']
    });

    const checkViewport = () => setIsMobile(window.innerWidth < 768);
    checkViewport();
    window.addEventListener('resize', checkViewport, { passive: true });

    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (mq) {
      setReducedMotion(mq.matches);
      const onMotion = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
      mq.addEventListener('change', onMotion);
      return () => {
        observer.disconnect();
        window.removeEventListener('resize', checkViewport);
        mq.removeEventListener('change', onMotion);
      };
    }

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', checkViewport);
    };
  }, [externalMode]);

  return { palette, reducedMotion, isMobile };
}
