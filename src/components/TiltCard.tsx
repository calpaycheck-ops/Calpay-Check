import React, { useCallback, useEffect, useRef, useState } from 'react';

interface TiltCardProps {
  children: React.ReactNode;
  className?: string;
  /** Maximum tilt angle in degrees (kept subtle by default for fintech restraint) */
  maxTilt?: number;
  /** Show subtle pointer tracking light glare overlay */
  glare?: boolean;
  /** Optional inline styles passed through */
  style?: React.CSSProperties;
}

/**
 * Lightweight GPU composited 3D perspective tilt container.
 * Uses transform only (zero layout thrash), automatically disables on touch
 * screens and when the visitor enables prefers reduced motion.
 */
export function TiltCard({
  children,
  className = '',
  maxTilt = 4,
  glare = true,
  style,
}: TiltCardProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const [enabled, setEnabled] = useState(false);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setEnabled(finePointer && !reduced);
  }, []);

  const handleMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (!enabled || !ref.current) return;
      const el = ref.current;
      const rect = el.getBoundingClientRect();
      const px = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
      const py = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
      const rotateY = (px - 0.5) * maxTilt * 2;
      const rotateX = (0.5 - py) * maxTilt * 2;

      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => {
        el.style.transform = `perspective(1100px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateZ(0)`;
        el.style.setProperty('--tilt-x', `${(px * 100).toFixed(1)}%`);
        el.style.setProperty('--tilt-y', `${(py * 100).toFixed(1)}%`);
      });
    },
    [enabled, maxTilt]
  );

  const handleEnter = useCallback(() => {
    if (!enabled) return;
    setHovered(true);
  }, [enabled]);

  const handleLeave = useCallback(() => {
    if (!enabled || !ref.current) return;
    setHovered(false);
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    ref.current.style.transform = 'perspective(1100px) rotateX(0deg) rotateY(0deg) translateZ(0)';
  }, [enabled]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
      style={style}
      className={`tilt-card relative ${className}`}
    >
      {children}
      {glare && enabled && (
        <div
          aria-hidden="true"
          className={`tilt-glare pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300 ${
            hovered ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}
    </div>
  );
}
