import React from 'react';
import { ScenePalette } from './ThemeAwareScene';

interface ShieldLightingProps {
  palette: ScenePalette;
}

/**
 * Lightweight single-pass lighting tuned for neon orbital elements over the shield backdrop.
 * Avoids heavy PMREM Environment cubemaps and shadow-map passes that bottleneck laptop iGPUs.
 */
export const ShieldLighting: React.FC<ShieldLightingProps> = ({ palette }) => {
  const isLight = palette.mode === 'light';

  return (
    <>
      <ambientLight intensity={isLight ? 1.05 : 0.75} />
      <directionalLight
        position={[4.5, 5.5, 5]}
        intensity={isLight ? 1.4 : 1.1}
        color={isLight ? '#ffffff' : '#e2e8f0'}
      />
    </>
  );
};
