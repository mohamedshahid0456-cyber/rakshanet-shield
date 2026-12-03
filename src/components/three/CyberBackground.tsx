import React, { Component, ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { ColorMode } from '../../utils/theme';
import { useSceneEnvironment } from './ThemeAwareScene';
import { ShieldLighting } from './ShieldLighting';
import { OrbitalSystem } from './OrbitalSystem';
import { AdaptiveQualityState } from './OrbitalParticles';
import { InteractiveCamera, RouteKey } from './InteractiveCamera';

interface CyberBackgroundProps {
  currentRoute: RouteKey;
  colorMode: ColorMode;
}

class WebGLErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallback: ReactNode; children: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

function detectWebGLSupport(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    );
  } catch {
    return false;
  }
}

interface AdaptiveGovernorProps {
  isMobile: boolean;
  isLight: boolean;
  reducedMotion: boolean;
  qualityRef: React.MutableRefObject<AdaptiveQualityState>;
}

/**
 * Hysteresis-protected desktop performance governor:
 * - Preserves mobile untouched (`dpr` <= 1.5, full mobile particles)
 * - Caps desktop starting DPR around 1.35 to protect integrated laptop GPUs
 * - Progressively adapts DPR & particle workload only if sustained frame drops occur
 */
const AdaptivePerformanceGovernor: React.FC<AdaptiveGovernorProps> = ({
  isMobile,
  isLight,
  reducedMotion,
  qualityRef
}) => {
  const { gl, setDpr } = useThree();
  const sampleStartRef = useRef<number>(0);
  const frameCountRef = useRef<number>(0);
  const warmupUntilRef = useRef<number>(0);
  const slowStreakRef = useRef<number>(0);
  const fastStreakRef = useRef<number>(0);

  useEffect(() => {
    gl.toneMappingExposure = isLight ? 1.05 : 1.18;
  }, [gl, isLight]);

  useEffect(() => {
    const nativeDpr = window.devicePixelRatio || 1;
    const initialDpr = isMobile ? Math.min(nativeDpr, 1.5) : Math.min(nativeDpr, 1.35);
    setDpr(initialDpr);
    qualityRef.current = { tier: 'high', particleScale: 1, streakStepModulo: 1 };
    const now = performance.now();
    warmupUntilRef.current = now + 1500;
    sampleStartRef.current = 0;
    frameCountRef.current = 0;
    slowStreakRef.current = 0;
    fastStreakRef.current = 0;
  }, [setDpr, isMobile, qualityRef]);

  useEffect(() => {
    const onVisibilityChange = () => {
      if (!document.hidden) {
        warmupUntilRef.current = performance.now() + 900;
        sampleStartRef.current = 0;
        frameCountRef.current = 0;
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => document.removeEventListener('visibilitychange', onVisibilityChange);
  }, []);

  useFrame(() => {
    if (reducedMotion || isMobile || document.hidden) return;

    const now = performance.now();
    if (now < warmupUntilRef.current) return;

    if (sampleStartRef.current === 0) {
      sampleStartRef.current = now;
      frameCountRef.current = 0;
      return;
    }

    frameCountRef.current += 1;
    const elapsed = now - sampleStartRef.current;
    if (elapsed < 900) return;

    const avgFrameMs = elapsed / Math.max(1, frameCountRef.current);
    const nativeDpr = window.devicePixelRatio || 1;
    const currentTier = qualityRef.current.tier;

    if (avgFrameMs > 22.5) {
      slowStreakRef.current += 1;
      fastStreakRef.current = 0;

      if (slowStreakRef.current >= 2) {
        if (currentTier === 'high') {
          qualityRef.current = { tier: 'balanced', particleScale: 0.85, streakStepModulo: 1 };
          setDpr(Math.min(nativeDpr, 1.15));
        } else if (currentTier === 'balanced' && avgFrameMs > 26.5) {
          qualityRef.current = { tier: 'performance', particleScale: 0.65, streakStepModulo: 2 };
          setDpr(1);
        }
        slowStreakRef.current = 0;
      }
    } else if (avgFrameMs < 15.5) {
      fastStreakRef.current += 1;
      slowStreakRef.current = 0;

      // Strong hysteresis: require 3 consecutive smooth ~60FPS windows before upgrading
      if (fastStreakRef.current >= 3) {
        if (currentTier === 'performance') {
          qualityRef.current = { tier: 'balanced', particleScale: 0.85, streakStepModulo: 1 };
          setDpr(Math.min(nativeDpr, 1.15));
        } else if (currentTier === 'balanced') {
          qualityRef.current = { tier: 'high', particleScale: 1, streakStepModulo: 1 };
          setDpr(Math.min(nativeDpr, 1.35));
        }
        fastStreakRef.current = 0;
      }
    } else {
      slowStreakRef.current = 0;
      fastStreakRef.current = 0;
    }

    // Read-only diagnostic telemetry snapshot for verification
    (window as Window & { __rakshanetPerf?: Record<string, unknown> }).__rakshanetPerf = {
      tier: qualityRef.current.tier,
      dpr: Number(gl.getPixelRatio().toFixed(2)),
      drawCalls: gl.info.render.calls,
      triangles: gl.info.render.triangles,
      avgFrameMs: Number(avgFrameMs.toFixed(2))
    };

    sampleStartRef.current = now;
    frameCountRef.current = 0;
  });

  return null;
};

export const CyberBackground: React.FC<CyberBackgroundProps> = ({ currentRoute, colorMode }) => {
  const { palette, reducedMotion, isMobile } = useSceneEnvironment(colorMode);
  const [webglReady, setWebglReady] = useState(true);
  const imageLayerRef = useRef<HTMLDivElement>(null);
  const qualityRef = useRef<AdaptiveQualityState>({
    tier: 'high',
    particleScale: 1,
    streakStepModulo: 1
  });

  useEffect(() => {
    setWebglReady(detectWebGLSupport());
  }, []);

  // Demand-driven pointer & scroll alignment for the uploaded shield artwork layer (stops when settled)
  useEffect(() => {
    const layer = imageLayerRef.current;
    if (!layer) return;

    let mouseX = 0;
    let mouseY = 0;
    let currentX = 0;
    let currentY = 0;
    let rafId = 0;
    let loopRunning = false;

    const getBaseShiftX = () => {
      if (window.innerWidth < 1024 || currentRoute !== 'landing') return 0;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const scrollRatio = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      const heroBlend = Math.min(1, scrollRatio * 3.2);
      return (1 - heroBlend) * Math.min(260, window.innerWidth * 0.175);
    };

    const tick = () => {
      const baseX = getBaseShiftX();
      const targetX = baseX + (reducedMotion ? 0 : mouseX * -12);
      const targetY = reducedMotion ? 0 : mouseY * -9;
      const dx = targetX - currentX;
      const dy = targetY - currentY;

      if (Math.abs(dx) < 0.08 && Math.abs(dy) < 0.08) {
        currentX = targetX;
        currentY = targetY;
        layer.style.transform = `translate3d(${currentX.toFixed(2)}px, ${currentY.toFixed(2)}px, 0)`;
        loopRunning = false;
        return;
      }

      currentX += dx * 0.12;
      currentY += dy * 0.12;
      layer.style.transform = `translate3d(${currentX.toFixed(2)}px, ${currentY.toFixed(2)}px, 0)`;
      rafId = requestAnimationFrame(tick);
    };

    const kick = () => {
      if (!loopRunning && !document.hidden) {
        loopRunning = true;
        rafId = requestAnimationFrame(tick);
      }
    };

    // Snap immediately on mount / route switch
    currentX = getBaseShiftX();
    currentY = 0;
    layer.style.transform = `translate3d(${currentX.toFixed(2)}px, 0px, 0)`;

    const onScrollOrResize = () => {
      if (reducedMotion) {
        currentX = getBaseShiftX();
        layer.style.transform = `translate3d(${currentX.toFixed(2)}px, 0px, 0)`;
      } else {
        kick();
      }
    };

    const onMouseMove = (e: MouseEvent) => {
      if (reducedMotion || isMobile) return;
      mouseX = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      mouseY = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
      kick();
    };

    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });
    window.addEventListener('mousemove', onMouseMove, { passive: true });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
      window.removeEventListener('mousemove', onMouseMove);
    };
  }, [currentRoute, reducedMotion, isMobile]);

  const isLight = palette.mode === 'light';
  const canvasDpr = useMemo<[number, number]>(
    () => (isMobile ? [1, 1.5] : [1, 1.35]),
    [isMobile]
  );
  const glConfig = useMemo(
    () => ({
      antialias: !isMobile,
      alpha: true,
      powerPreference: 'high-performance' as const,
      stencil: false,
      depth: true,
      toneMapping: THREE.ACESFilmicToneMapping
    }),
    [isMobile]
  );

  const shieldBackdropLayer = (
    <div
      className="absolute inset-0 flex items-center justify-center overflow-hidden pointer-events-none"
      aria-hidden="true"
    >
      <div
        ref={imageLayerRef}
        className="relative flex items-center justify-center w-full h-full will-change-transform"
      >
        {isLight && (
          <div
            className="absolute w-[min(92vw,960px)] aspect-[3/2] rounded-full pointer-events-none"
            style={{
              background:
                'radial-gradient(circle at 50% 48%, rgba(255,46,147,0.16) 0%, rgba(2,132,199,0.11) 46%, transparent 74%)'
            }}
          />
        )}
        <img
          src="/images/rakshanet-orbit-shield.webp"
          alt="RakshaNet 3D Orbital Shield"
          decoding="async"
          draggable={false}
          className="select-none object-contain transition-opacity duration-500"
          style={{
            width: isMobile ? 'min(104vw, 640px)' : 'min(88vw, 1140px)',
            maxHeight: isMobile ? '74vh' : '90vh',
            opacity: isLight ? 0.88 : 0.96,
            filter: isLight
              ? 'contrast(1.06) saturate(1.1)'
              : 'contrast(1.06) saturate(1.08)',
            WebkitMaskImage:
              'radial-gradient(ellipse 48% 48% at 50% 49%, #000 34%, rgba(0,0,0,0.72) 66%, transparent 99%)',
            maskImage:
              'radial-gradient(ellipse 48% 48% at 50% 49%, #000 34%, rgba(0,0,0,0.72) 66%, transparent 99%)'
          }}
        />
      </div>

      {/* Left-edge text contrast feather only on desktop hero so the shield remains unobstructed */}
      {currentRoute === 'landing' && (
        <div
          className="hidden lg:block absolute inset-0 pointer-events-none"
          style={{
            background: isLight
              ? 'linear-gradient(90deg, rgba(238,243,251,0.58) 0%, rgba(238,243,251,0.16) 34%, transparent 56%)'
              : 'linear-gradient(90deg, rgba(3,4,10,0.62) 0%, rgba(3,4,10,0.18) 36%, transparent 58%)'
          }}
        />
      )}
    </div>
  );

  const fallbackNode = (
    <div
      className="fixed inset-0 z-0 pointer-events-none transition-colors duration-500"
      style={{ backgroundColor: isLight ? '#EEF3FB' : '#020206' }}
      aria-hidden="true"
    >
      {shieldBackdropLayer}
    </div>
  );

  if (!webglReady) {
    return fallbackNode;
  }

  return (
    <WebGLErrorBoundary fallback={fallbackNode}>
      <div
        className="fixed inset-0 z-0 pointer-events-none transition-colors duration-500"
        style={{ backgroundColor: isLight ? '#EEF3FB' : '#020206' }}
        aria-hidden="true"
      >
        {shieldBackdropLayer}

        {/* Transparent WebGL Layer Rendering 3D Orbits, Luminous Spheres & Flying Particles Around the Shield */}
        <Canvas
          className="relative z-10 pointer-events-none"
          dpr={canvasDpr}
          camera={{ position: [-1.45, 0.08, 6.4], fov: 44, near: 0.1, far: 60 }}
          gl={glConfig}
          style={{ background: 'transparent' }}
        >
          <AdaptivePerformanceGovernor
            isMobile={isMobile}
            isLight={isLight}
            reducedMotion={reducedMotion}
            qualityRef={qualityRef}
          />
          <ShieldLighting palette={palette} />
          <InteractiveCamera
            currentRoute={currentRoute}
            isMobile={isMobile}
            reducedMotion={reducedMotion}
          />

          <group scale={currentRoute === 'landing' ? (isMobile ? 0.88 : 1) : 0.86}>
            <OrbitalSystem
              palette={palette}
              isMobile={isMobile}
              reducedMotion={reducedMotion}
              qualityRef={qualityRef}
            />
          </group>
        </Canvas>
      </div>
    </WebGLErrorBoundary>
  );
};
