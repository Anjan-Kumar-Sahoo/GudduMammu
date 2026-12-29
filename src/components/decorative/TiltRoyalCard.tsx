import React, { useState } from 'react';
import { useWedding } from '../../store/WeddingContext';

interface TiltRoyalCardProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Adds tactile, refined CSS 3D perspective tilt + moving soft golden specular
 * sheen to royal stationery cards without capturing touch scrolling.
 */
export const TiltRoyalCard: React.FC<TiltRoyalCardProps> = ({
  children,
  className = '',
}) => {
  const { reducedMotion } = useWedding();
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50 });

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - y) * 5.5,
      ry: (x - 0.5) * 6.5,
      gx: x * 100,
      gy: y * 100,
    });
  };

  const handleLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50 });
  };

  return (
    <div
      style={{ perspective: '1200px' }}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className={className}
    >
      <div
        className="relative transition-transform duration-300 ease-out will-change-transform"
        style={{
          transform: reducedMotion
            ? undefined
            : `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          transformStyle: 'preserve-3d',
        }}
      >
        {children}
        {!reducedMotion && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-[28px] transition-opacity duration-300"
            style={{
              background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(232, 201, 130, 0.14), transparent 55%)`,
            }}
          />
        )}
      </div>
    </div>
  );
};
