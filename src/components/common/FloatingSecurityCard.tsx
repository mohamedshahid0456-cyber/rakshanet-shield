import React, { useRef, useState } from 'react';

interface FloatingSecurityCardProps {
  children: React.ReactNode;
  className?: string;
  glowColor?: string;
  onClick?: () => void;
  tiltStrength?: number;
}

export const FloatingSecurityCard: React.FC<FloatingSecurityCardProps> = ({
  children,
  className = '',
  glowColor = 'var(--accent-primary)',
  onClick,
  tiltStrength = 5
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, ty: 0 });
  const [sheenPos, setSheenPos] = useState({ x: 50, y: 50, opacity: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const el = cardRef.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    const ry = Number(((px - 0.5) * tiltStrength * 2).toFixed(2));
    const rx = Number(((0.5 - py) * tiltStrength * 2).toFixed(2));

    setTilt({ rx, ry, ty: -4 });
    setSheenPos({ x: px * 100, y: py * 100, opacity: 1 });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0, ty: 0 });
    setSheenPos((prev) => ({ ...prev, opacity: 0 }));
  };

  return (
    <div
      ref={cardRef}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`relative overflow-hidden transition-all duration-300 ease-out isolate ${className}`}
      style={{
        transform: `perspective(1000px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateY(${tilt.ty}px)`
      }}
    >
      {/* Subtle Specular Reflection Without Covering Text */}
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-300 -z-0"
        style={{
          opacity: sheenPos.opacity * 0.14,
          background: `radial-gradient(circle 220px at ${sheenPos.x}% ${sheenPos.y}%, ${glowColor}, transparent 70%)`
        }}
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
};
