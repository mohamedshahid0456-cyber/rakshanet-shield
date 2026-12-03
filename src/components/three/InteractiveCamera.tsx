import React, { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

export type RouteKey =
  | 'landing'
  | 'dashboard'
  | 'report'
  | 'assistant'
  | 'analytics'
  | 'community'
  | 'threats'
  | 'reports'
  | 'settings';

interface InteractiveCameraProps {
  currentRoute: RouteKey;
  isMobile?: boolean;
  reducedMotion?: boolean;
}

const ROUTE_CAMERA_TARGETS: Record<
  RouteKey,
  { pos: [number, number, number]; lookAt: [number, number, number] }
> = {
  // Align 3D orbital center to the uploaded shield position on desktop hero right showcase
  landing: { pos: [-1.45, 0.08, 6.4], lookAt: [-1.25, 0.0, 0] },
  dashboard: { pos: [0.25, 0.15, 7.8], lookAt: [0, 0, 0] },
  report: { pos: [-0.25, 0.15, 7.9], lookAt: [0, 0, 0] },
  assistant: { pos: [0.2, 0.1, 8.0], lookAt: [0, 0, 0] },
  analytics: { pos: [-0.3, 0.2, 7.8], lookAt: [0, 0, 0] },
  community: { pos: [0.15, 0.12, 8.1], lookAt: [0, 0, 0] },
  threats: { pos: [-0.2, 0.18, 7.8], lookAt: [0, 0, 0] },
  reports: { pos: [0.2, 0.12, 8.0], lookAt: [0, 0, 0] },
  settings: { pos: [0, 0.12, 7.9], lookAt: [0, 0, 0] }
};

export const InteractiveCamera: React.FC<InteractiveCameraProps> = ({
  currentRoute,
  isMobile = false,
  reducedMotion = false
}) => {
  const { camera } = useThree();
  const scrollRatioRef = useRef(0);
  const mouseRef = useRef({ x: 0, y: 0 });
  const lookTargetRef = useRef(new THREE.Vector3());

  useEffect(() => {
    const onScroll = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      scrollRatioRef.current = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    };
    const onMouseMove = (e: MouseEvent) => {
      mouseRef.current.x = (e.clientX / window.innerWidth - 0.5) * 2;
      mouseRef.current.y = -(e.clientY / window.innerHeight - 0.5) * 2;
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('mousemove', onMouseMove);
    };
  }, []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const scroll = scrollRatioRef.current;

    const base = ROUTE_CAMERA_TARGETS[currentRoute] || ROUTE_CAMERA_TARGETS.landing;

    // On mobile landing, center the shield cleanly in viewport
    let targetX = isMobile && currentRoute === 'landing' ? 0 : base.pos[0];
    let targetY = isMobile && currentRoute === 'landing' ? 0.35 : base.pos[1];
    let targetZ = isMobile && currentRoute === 'landing' ? 7.6 : base.pos[2];

    let lookX = isMobile && currentRoute === 'landing' ? 0 : base.lookAt[0];
    let lookY = base.lookAt[1];

    // Scroll-driven cinematic transition on landing page: glide shield to ambient center as user scrolls past hero
    if (currentRoute === 'landing') {
      const heroBlend = Math.min(1, scroll * 3.2);
      targetX = THREE.MathUtils.lerp(targetX, 0.25, heroBlend);
      targetY = THREE.MathUtils.lerp(targetY, 0.35 + scroll * 0.4, heroBlend);
      targetZ = THREE.MathUtils.lerp(targetZ, 8.9, heroBlend);
      lookX = THREE.MathUtils.lerp(lookX, 0, heroBlend);
    } else {
      targetY += scroll * 0.45;
      targetZ += scroll * 0.8;
    }

    if (!reducedMotion) {
      // Smooth mouse parallax + gentle orbital breathing
      targetX += mouseRef.current.x * 0.48 + Math.sin(t * 0.22) * 0.16;
      targetY += mouseRef.current.y * 0.32 + Math.cos(t * 0.18) * 0.1;
    }

    camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetX, 0.055);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetY, 0.055);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetZ, 0.055);

    lookTargetRef.current.x = THREE.MathUtils.lerp(lookTargetRef.current.x, lookX, 0.06);
    lookTargetRef.current.y = THREE.MathUtils.lerp(lookTargetRef.current.y, lookY, 0.06);
    lookTargetRef.current.z = 0;

    camera.lookAt(lookTargetRef.current);
  });

  return null;
};
