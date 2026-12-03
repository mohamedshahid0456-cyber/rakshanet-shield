export type CyberTheme = 'neon-pink' | 'cyber-cyan' | 'matrix-green' | 'electric-purple';
export type ColorMode = 'dark' | 'light';

const THEME_STORAGE_KEY = 'rakshanet_theme';
const MODE_STORAGE_KEY = 'rakshanet_mode';

export function getStoredTheme(): CyberTheme {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (
      saved === 'neon-pink' ||
      saved === 'cyber-cyan' ||
      saved === 'matrix-green' ||
      saved === 'electric-purple'
    ) {
      return saved;
    }
  } catch {
    // Ignore storage errors
  }
  return 'neon-pink';
}

export function applyTheme(theme: CyberTheme, persist = true): void {
  document.documentElement.setAttribute('data-theme', theme);
  if (persist) {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage errors
    }
  }
}

export function getSystemMode(): ColorMode {
  try {
    if (typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
    }
  } catch {
    // Ignore matchMedia errors
  }
  return 'dark';
}

export function getStoredMode(): ColorMode {
  try {
    const saved = localStorage.getItem(MODE_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') {
      return saved;
    }
  } catch {
    // Ignore storage errors
  }
  return getSystemMode();
}

export function applyMode(mode: ColorMode, persist = true): void {
  document.documentElement.setAttribute('data-mode', mode);
  if (mode === 'dark') {
    document.documentElement.classList.add('dark');
  } else {
    document.documentElement.classList.remove('dark');
  }
  if (persist) {
    try {
      localStorage.setItem(MODE_STORAGE_KEY, mode);
    } catch {
      // Ignore storage errors
    }
  }
}
