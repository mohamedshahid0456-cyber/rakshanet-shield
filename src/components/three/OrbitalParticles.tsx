import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { ScenePalette } from './ThemeAwareScene';

export interface AdaptiveQualityState {
  tier: 'high' | 'balanced' | 'performance';
  particleScale: number;
  streakStepModulo: number;
}

interface OrbitalParticlesProps {
  palette: ScenePalette;
  count?: number;
  reducedMotion?: boolean;
  qualityRef?: React.MutableRefObject<AdaptiveQualityState>;
}

const PARTICLE_VERTEX_SHADER = `
  attribute vec3 aColor;
  attribute float aSpeed;
  attribute float aPhase;
  attribute float aSize;
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uReducedMotion;
  varying vec3 vColor;

  void main() {
    vColor = aColor;
    vec3 pos = position;
    if (uReducedMotion < 0.5) {
      pos.y += sin(uTime * aSpeed + aPhase) * 0.14;
    }
    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    gl_PointSize = clamp(aSize * uPixelRatio * (260.0 / max(1.0, -mvPosition.z)), 2.0, 26.0);
  }
`;

const PARTICLE_FRAGMENT_SHADER = `
  uniform float uOpacity;
  varying vec3 vColor;

  void main() {
    float dist = length(gl_PointCoord - vec2(0.5));
    if (dist > 0.5) discard;
    float radial = smoothstep(0.5, 0.0, dist);
    float alpha = radial * radial * uOpacity;
    gl_FragColor = vec4(vColor, alpha);
  }
`;

export const OrbitalParticles: React.FC<OrbitalParticlesProps> = ({
  palette,
  count = 130,
  reducedMotion = false,
  qualityRef
}) => {
  const { gl } = useThree();
  const pointsRef = useRef<THREE.Points>(null);
  const pointsGeoRef = useRef<THREE.BufferGeometry>(null);
  const streaksRef = useRef<THREE.InstancedMesh>(null);
  const frameCounterRef = useRef(0);
  const streakCount = Math.max(12, Math.floor(count * 0.16));

  const { positions, colors, speeds, phases, sizes } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const spd = new Float32Array(count);
    const ph = new Float32Array(count);
    const sz = new Float32Array(count);

    const paletteColors = [
      new THREE.Color(palette.magenta),
      new THREE.Color(palette.cyan),
      new THREE.Color(palette.blue),
      new THREE.Color('#ffffff')
    ];

    for (let i = 0; i < count; i++) {
      // Spawn particles around the orbital envelope while keeping the central shield clear
      const radius = 2.4 + Math.random() * 4.2;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);

      let px = radius * Math.sin(phi) * Math.cos(theta);
      const py = radius * Math.cos(phi) * 0.72 + 0.1;
      const pz = radius * Math.sin(phi) * Math.sin(theta);

      if (Math.abs(px) < 1.35 && Math.abs(py) < 1.45 && pz > -1.0) {
        px += px >= 0 ? 1.45 : -1.45;
      }

      pos[i * 3] = px;
      pos[i * 3 + 1] = py;
      pos[i * 3 + 2] = pz;

      const c = paletteColors[i % paletteColors.length];
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
      spd[i] = 0.55 + Math.random() * 0.95;
      ph[i] = Math.random() * Math.PI * 2;
      sz[i] = palette.mode === 'light' ? 0.13 : 0.16;
    }

    return { positions: pos, colors: col, speeds: spd, phases: ph, sizes: sz };
  }, [count, palette.cyan, palette.blue, palette.magenta, palette.mode]);

  const shaderMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: 1 },
        uOpacity: { value: palette.particleOpacity },
        uReducedMotion: { value: reducedMotion ? 1.0 : 0.0 }
      },
      vertexShader: PARTICLE_VERTEX_SHADER,
      fragmentShader: PARTICLE_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      blending: palette.mode === 'dark' ? THREE.AdditiveBlending : THREE.NormalBlending
    });
  }, [palette.mode, palette.particleOpacity, reducedMotion]);

  useEffect(() => {
    return () => {
      shaderMaterial.dispose();
    };
  }, [shaderMaterial]);

  // Precompute trig coefficients once for zero-allocation instanced orbital streaks
  const streakMeta = useMemo(() => {
    return Array.from({ length: streakCount }, (_, i) => {
      const tiltX = (i % 3 === 0 ? 0.5 : -0.6) + ((i * 0.11) % 0.4);
      const tiltZ = i % 2 === 0 ? 0.35 : -0.45;
      return {
        rx: 2.4 + (i % 4) * 0.52,
        ry: 1.25 + (i % 4) * 0.34,
        cosTiltX: Math.cos(tiltX),
        sinTiltX: Math.sin(tiltX) * 0.6,
        cosTiltZ: Math.cos(tiltZ),
        sinTiltZ: Math.sin(tiltZ),
        speed: (i % 2 === 0 ? 1 : -1) * (0.45 + (i % 5) * 0.14),
        phase: (i / streakCount) * Math.PI * 2,
        color: i % 2 === 0 ? palette.magenta : palette.cyan
      };
    });
  }, [streakCount, palette.magenta, palette.cyan]);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const colorHelper = useMemo(() => new THREE.Color(), []);

  useEffect(() => {
    if (streaksRef.current) {
      for (let i = 0; i < streakCount; i++) {
        colorHelper.set(streakMeta[i].color);
        streaksRef.current.setColorAt(i, colorHelper);
      }
      if (streaksRef.current.instanceColor) {
        streaksRef.current.instanceColor.needsUpdate = true;
      }
    }
  }, [streakCount, streakMeta, colorHelper]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const scaleFactor = qualityRef ? qualityRef.current.particleScale : 1;
    const modulo = qualityRef ? qualityRef.current.streakStepModulo : 1;

    shaderMaterial.uniforms.uTime.value = t;
    shaderMaterial.uniforms.uPixelRatio.value = gl.getPixelRatio();
    shaderMaterial.uniforms.uReducedMotion.value = reducedMotion ? 1.0 : 0.0;

    if (pointsGeoRef.current) {
      const activePts = Math.max(24, Math.floor(count * scaleFactor));
      pointsGeoRef.current.setDrawRange(0, activePts);
    }

    if (reducedMotion) return;

    if (pointsRef.current) {
      pointsRef.current.rotation.y = t * 0.04;
      pointsRef.current.rotation.x = Math.sin(t * 0.14) * 0.07;
    }

    frameCounterRef.current += 1;
    if (streaksRef.current && frameCounterRef.current % modulo === 0) {
      const activeStreaks = Math.max(6, Math.floor(streakCount * scaleFactor));
      streaksRef.current.count = activeStreaks;

      for (let i = 0; i < activeStreaks; i++) {
        const m = streakMeta[i];
        const angle = t * m.speed + m.phase;
        const cosA = Math.cos(angle);
        const sinA = Math.sin(angle);
        const lx = cosA * m.rx;
        const lz = sinA * m.ry;

        dummy.position.set(
          lx * m.cosTiltZ,
          lx * m.sinTiltZ + lz * m.sinTiltX,
          lz * m.cosTiltX
        );
        dummy.rotation.set(0, -angle, 0);
        dummy.scale.set(0.025, 0.025, 0.18);
        dummy.updateMatrix();
        streaksRef.current.setMatrixAt(i, dummy.matrix);
      }
      streaksRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group>
      <points ref={pointsRef} material={shaderMaterial}>
        <bufferGeometry ref={pointsGeoRef}>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
          <bufferAttribute attach="attributes-aColor" args={[colors, 3]} />
          <bufferAttribute attach="attributes-aSpeed" args={[speeds, 1]} />
          <bufferAttribute attach="attributes-aPhase" args={[phases, 1]} />
          <bufferAttribute attach="attributes-aSize" args={[sizes, 1]} />
        </bufferGeometry>
      </points>

      {/* Instanced Flying Light-Trail Micro-Streaks */}
      <instancedMesh ref={streaksRef} args={[undefined, undefined, streakCount]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshBasicMaterial
          transparent
          opacity={palette.mode === 'dark' ? 0.8 : 0.65}
          blending={palette.mode === 'dark' ? THREE.AdditiveBlending : THREE.NormalBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </instancedMesh>
    </group>
  );
};
