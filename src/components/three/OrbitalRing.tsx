import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export interface OrbitalRingProps {
  rx: number;
  ry: number;
  inclination: [number, number, number];
  speed: number;
  color: string;
  pulseColor: string;
  tubeRadius?: number;
  nodeCount?: number;
  opacity?: number;
  isLight?: boolean;
  reducedMotion?: boolean;
}

// Shared lightweight unit sphere geometry reused across all orbital satellite & halo nodes
const SHARED_SPHERE_GEO = new THREE.SphereGeometry(1, 14, 14);

export const OrbitalRing: React.FC<OrbitalRingProps> = ({
  rx,
  ry,
  inclination,
  speed,
  color,
  pulseColor,
  tubeRadius = 0.015,
  nodeCount = 2,
  opacity = 0.85,
  isLight = false,
  reducedMotion = false
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const nodeRefs = useRef<(THREE.Mesh | null)[]>([]);
  const haloRefs = useRef<(THREE.Mesh | null)[]>([]);
  const pulseRef = useRef<THREE.Mesh>(null);
  const trailRefs = useRef<(THREE.Mesh | null)[]>([]);

  const tubeGeometry = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    const segments = 68;
    for (let i = 0; i <= segments; i++) {
      const a = (i / segments) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * rx, 0, Math.sin(a) * ry));
    }
    const curve = new THREE.CatmullRomCurve3(pts, true);
    return new THREE.TubeGeometry(curve, 68, tubeRadius, 8, true);
  }, [rx, ry, tubeRadius]);

  const pulseArcGeometry = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    const arcLen = Math.PI * 0.28;
    const segments = 16;
    for (let i = 0; i <= segments; i++) {
      const a = (i / segments) * arcLen;
      pts.push(new THREE.Vector3(Math.cos(a) * rx, 0, Math.sin(a) * ry));
    }
    const curve = new THREE.CatmullRomCurve3(pts, false);
    return new THREE.TubeGeometry(curve, 16, tubeRadius * 1.9, 6, false);
  }, [rx, ry, tubeRadius]);

  // Boost luminous neon color for unlit shader-free rendering (preserves pink/cyan glow without PBR cost)
  const ringDisplayColor = useMemo(() => {
    const base = new THREE.Color(color);
    if (!isLight) {
      base.lerp(new THREE.Color('#ffffff'), 0.12);
    }
    return base;
  }, [color, isLight]);

  useEffect(() => {
    return () => {
      tubeGeometry.dispose();
      pulseArcGeometry.dispose();
    };
  }, [tubeGeometry, pulseArcGeometry]);

  const nodePhases = useMemo(
    () => Array.from({ length: nodeCount }, (_, idx) => (idx / nodeCount) * Math.PI * 2),
    [nodeCount]
  );

  const trailLag = Math.sign(speed) * 0.22;

  useFrame(({ clock }) => {
    if (reducedMotion) return;
    const t = clock.getElapsedTime();

    if (groupRef.current) {
      groupRef.current.rotation.x = inclination[0] + Math.sin(t * 0.35 + rx) * 0.05;
      groupRef.current.rotation.y = inclination[1] + Math.cos(t * 0.28 + ry) * 0.06;
      groupRef.current.rotation.z = inclination[2];
    }

    for (let i = 0; i < nodePhases.length; i++) {
      const angle = t * speed + nodePhases[i];
      const cosA = Math.cos(angle);
      const sinA = Math.sin(angle);
      const px = cosA * rx;
      const pz = sinA * ry;
      const s = 0.076 * (1 + Math.sin(t * 4 + i) * 0.14);

      const mesh = nodeRefs.current[i];
      if (mesh) {
        mesh.position.set(px, 0, pz);
        mesh.scale.setScalar(s);
      }

      const halo = haloRefs.current[i];
      if (halo) {
        halo.position.set(px, 0, pz);
        halo.scale.setScalar(s * 1.85);
      }

      const trail = trailRefs.current[i];
      if (trail) {
        const trailAngle = angle - trailLag;
        trail.position.set(Math.cos(trailAngle) * rx, 0, Math.sin(trailAngle) * ry);
      }
    }

    if (pulseRef.current) {
      pulseRef.current.rotation.y = -t * speed * 1.35;
    }
  });

  const blendMode = isLight ? THREE.NormalBlending : THREE.AdditiveBlending;

  return (
    <group ref={groupRef} rotation={inclination}>
      {/* Main 3D Elliptical Tube Ring (shader-lightweight emissive neon tone) */}
      <mesh geometry={tubeGeometry}>
        <meshBasicMaterial
          color={ringDisplayColor}
          transparent
          opacity={opacity}
          blending={blendMode}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>

      {/* Travelling Light Pulse Wave */}
      <mesh ref={pulseRef} geometry={pulseArcGeometry}>
        <meshBasicMaterial
          color={pulseColor}
          transparent
          opacity={isLight ? 0.78 : 0.92}
          blending={blendMode}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>

      {/* Illuminated Satellite Nodes + Halo + Energy Trail Orbs using shared unit geometry */}
      {nodePhases.map((phase, idx) => {
        const initX = Math.cos(phase) * rx;
        const initZ = Math.sin(phase) * ry;
        const nodeColor = idx % 2 === 0 ? color : pulseColor;
        const trailColor = idx % 2 === 0 ? pulseColor : color;

        return (
          <React.Fragment key={idx}>
            <mesh
              ref={(el) => {
                haloRefs.current[idx] = el;
              }}
              geometry={SHARED_SPHERE_GEO}
              position={[initX, 0, initZ]}
              scale={0.14}
            >
              <meshBasicMaterial
                color={nodeColor}
                transparent
                opacity={isLight ? 0.28 : 0.36}
                blending={blendMode}
                depthWrite={false}
                toneMapped={false}
              />
            </mesh>

            <mesh
              ref={(el) => {
                nodeRefs.current[idx] = el;
              }}
              geometry={SHARED_SPHERE_GEO}
              position={[initX, 0, initZ]}
              scale={0.076}
            >
              <meshBasicMaterial color="#ffffff" toneMapped={false} />
            </mesh>

            <mesh
              ref={(el) => {
                trailRefs.current[idx] = el;
              }}
              geometry={SHARED_SPHERE_GEO}
              position={[initX, 0, initZ]}
              scale={0.04}
            >
              <meshBasicMaterial
                color={trailColor}
                transparent
                opacity={0.78}
                blending={blendMode}
                depthWrite={false}
                toneMapped={false}
              />
            </mesh>
          </React.Fragment>
        );
      })}
    </group>
  );
};
