import React from 'react';
import { OrbitalRing } from './OrbitalRing';
import { AdaptiveQualityState, OrbitalParticles } from './OrbitalParticles';
import { ScenePalette } from './ThemeAwareScene';

interface OrbitalSystemProps {
  palette: ScenePalette;
  isMobile?: boolean;
  reducedMotion?: boolean;
  qualityRef?: React.MutableRefObject<AdaptiveQualityState>;
}

export const OrbitalSystem: React.FC<OrbitalSystemProps> = ({
  palette,
  isMobile = false,
  reducedMotion = false,
  qualityRef
}) => {
  const isLight = palette.mode === 'light';

  return (
    <group>
      {/* Orbit 1: Outer Glowing Pink/Magenta Elliptical Sweep Surrounding Shield */}
      <OrbitalRing
        rx={3.48}
        ry={1.92}
        inclination={[0.42, 0.22, -0.34]}
        speed={0.34}
        color={palette.magenta}
        pulseColor={palette.cyan}
        tubeRadius={0.015}
        nodeCount={3}
        opacity={palette.orbitOpacity * 0.72}
        isLight={isLight}
        reducedMotion={reducedMotion}
      />

      {/* Orbit 2: Electric Cyan-Blue Counter-Rotating Ring */}
      <OrbitalRing
        rx={3.12}
        ry={1.72}
        inclination={[-0.64, -0.32, 0.42]}
        speed={-0.44}
        color={palette.cyan}
        pulseColor={palette.magenta}
        tubeRadius={0.013}
        nodeCount={2}
        opacity={palette.orbitOpacity * 0.72}
        isLight={isLight}
        reducedMotion={reducedMotion}
      />

      {/* Orbit 3: Cross-Intersecting Violet/Magenta Ring */}
      <OrbitalRing
        rx={2.8}
        ry={1.55}
        inclination={[1.04, 0.36, 0.22]}
        speed={0.54}
        color={palette.violet}
        pulseColor={palette.magenta}
        tubeRadius={0.012}
        nodeCount={2}
        opacity={palette.orbitOpacity * 0.66}
        isLight={isLight}
        reducedMotion={reducedMotion}
      />

      {/* Orbit 4: Tilted Electric Blue Outer Accent Orbit */}
      <OrbitalRing
        rx={2.52}
        ry={1.42}
        inclination={[-0.92, 0.48, -0.38]}
        speed={-0.62}
        color={palette.blue}
        pulseColor={palette.cyan}
        tubeRadius={0.011}
        nodeCount={2}
        opacity={palette.orbitOpacity * 0.62}
        isLight={isLight}
        reducedMotion={reducedMotion}
      />

      {/* Atmospheric Spatial Particles Surrounding Shield & Orbits */}
      <OrbitalParticles
        palette={palette}
        count={isMobile ? 70 : 120}
        reducedMotion={reducedMotion}
        qualityRef={qualityRef}
      />
    </group>
  );
};
