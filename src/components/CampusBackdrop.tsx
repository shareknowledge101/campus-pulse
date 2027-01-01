import { useEffect, useRef } from 'react';
import type { ThemeMode } from './ThemeSquashToggle';

interface CampusBackdropProps {
  theme: ThemeMode;
}

export function CampusBackdrop({ theme }: CampusBackdropProps) {
  const layerRef = useRef<HTMLDivElement | null>(null);
  const isDark = theme === 'dark';

  useEffect(() => {
    const el = layerRef.current;
    if (!el) return;

    const coarsePointer = window.matchMedia('(pointer: coarse)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (coarsePointer || reducedMotion) return;

    let rafId = 0;
    let targetX = 0;
    let targetY = 0;

    const onMove = (e: PointerEvent) => {
      const nx = e.clientX / window.innerWidth - 0.5;
      const ny = e.clientY / window.innerHeight - 0.5;
      targetX = nx * 18;
      targetY = ny * 14;

      if (!rafId) {
        rafId = window.requestAnimationFrame(() => {
          el.style.transform = `translate3d(${targetX.toFixed(1)}px, ${targetY.toFixed(1)}px, 0)`;
          rafId = 0;
        });
      }
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-0 overflow-hidden transition-colors duration-500 ${
        isDark
          ? 'bg-[radial-gradient(120%_90%_at_50%_0%,#0D1424_0%,#070B14_55%,#060A13_100%)]'
          : 'bg-[radial-gradient(120%_90%_at_50%_0%,#FFFFFF_0%,#F1F5F9_58%,#E2E8F0_100%)]'
      }`}
    >
      {/* Parallax wrapper */}
      <div ref={layerRef} className="absolute -inset-8 transition-transform duration-300 ease-out">
        {/* Volumetric bloom 1: Electric Cyan + Neon Emerald */}
        <div
          className={`animate-mesh-a absolute -top-24 -left-20 h-[34rem] w-[34rem] rounded-full blur-[120px] ${
            isDark
              ? 'bg-[radial-gradient(circle,rgba(34,211,238,0.22)_0%,rgba(52,211,153,0.12)_55%,transparent_75%)]'
              : 'bg-[radial-gradient(circle,rgba(34,211,238,0.22)_0%,rgba(52,211,153,0.14)_55%,transparent_75%)]'
          }`}
        />

        {/* Volumetric bloom 2: Warm Gold + Soft Magenta */}
        <div
          className={`animate-mesh-b absolute top-1/4 -right-24 h-[36rem] w-[36rem] rounded-full blur-[130px] ${
            isDark
              ? 'bg-[radial-gradient(circle,rgba(232,121,249,0.16)_0%,rgba(251,191,36,0.11)_55%,transparent_75%)]'
              : 'bg-[radial-gradient(circle,rgba(251,191,36,0.24)_0%,rgba(232,121,249,0.12)_55%,transparent_75%)]'
          }`}
        />

        {/* Low-noise base bloom for study-vs-break depth */}
        <div
          className={`animate-mesh-a absolute -bottom-32 left-1/3 h-[28rem] w-[42rem] rounded-full blur-[140px] ${
            isDark
              ? 'bg-[radial-gradient(circle,rgba(34,211,238,0.12)_0%,rgba(6,10,19,0)_75%)]'
              : 'bg-[radial-gradient(circle,rgba(14,165,233,0.14)_0%,rgba(248,250,252,0)_75%)]'
          }`}
        />
      </div>

      {/* Isometric engineering blueprint grid (~4% opacity) */}
      <svg
        className="animate-blueprint-breath absolute inset-0 h-full w-full"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern
            id="campus-iso-grid"
            width="96"
            height="56"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M48 0 L96 28 L48 56 L0 28 Z"
              fill="none"
              stroke={isDark ? '#22D3EE' : '#0F172A'}
              strokeWidth="0.9"
            />
            <path
              d="M0 28 L96 28"
              fill="none"
              stroke={isDark ? '#34D399' : '#0284C7'}
              strokeWidth="0.6"
              strokeDasharray="3 5"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#campus-iso-grid)" />
      </svg>

      {/* Subtle vignette for contrast over video/chat */}
      <div
        className={`absolute inset-0 ${
          isDark
            ? 'bg-[radial-gradient(circle_at_center,transparent_45%,rgba(6,10,19,0.72)_100%)]'
            : 'bg-[radial-gradient(circle_at_center,transparent_50%,rgba(241,245,249,0.78)_100%)]'
        }`}
      />
    </div>
  );
}
