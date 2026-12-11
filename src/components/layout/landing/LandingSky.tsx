import { useEffect, useRef, type RefObject } from 'react';
import { FiMoon, FiSun } from 'react-icons/fi';

interface LandingSkyProps {
  isNight: boolean;
  containerRef: RefObject<HTMLDivElement | null>;
  roadSectionRef: RefObject<HTMLElement | null>;
}

const STARS = [
  { left: '6%', top: '12%', size: 2.2, delay: '0s' },
  { left: '14%', top: '26%', size: 1.6, delay: '0.8s' },
  { left: '22%', top: '9%', size: 2.6, delay: '1.4s' },
  { left: '31%', top: '20%', size: 1.6, delay: '0.4s' },
  { left: '42%', top: '11%', size: 2.2, delay: '1.9s' },
  { left: '53%', top: '17%', size: 1.8, delay: '0.6s' },
  { left: '64%', top: '8%', size: 2.6, delay: '1.2s' },
  { left: '72%', top: '24%', size: 2, delay: '0.3s' },
  { left: '81%', top: '13%', size: 1.6, delay: '1.7s' },
  { left: '91%', top: '19%', size: 2.2, delay: '0.9s' },
  { left: '18%', top: '38%', size: 1.6, delay: '1.5s' },
  { left: '77%', top: '35%', size: 1.8, delay: '0.5s' },
  { left: '47%', top: '31%', size: 1.5, delay: '1.1s' },
  { left: '87%', top: '34%', size: 1.5, delay: '2.1s' },
];

function LandingSky({
  isNight,
  containerRef,
  roadSectionRef,
}: LandingSkyProps) {
  const glowRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    const glow = glowRef.current;
    const ring = ringRef.current;
    if (!container || !glow || !ring || typeof window === 'undefined') return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    if (prefersReducedMotion) {
      glow.style.opacity = '0.45';
      ring.style.opacity = '0';
      return;
    }

    let targetX = container.clientWidth * 0.5;
    let targetY = container.clientHeight * 0.28;
    let currentX = targetX;
    let currentY = targetY;
    let rafId: number | null = null;

    const setCursorVars = () => {
      const px = `${currentX.toFixed(1)}px`;
      const py = `${currentY.toFixed(1)}px`;
      glow.style.setProperty('--sky-cursor-x', px);
      glow.style.setProperty('--sky-cursor-y', py);
      ring.style.setProperty('--sky-cursor-x', px);
      ring.style.setProperty('--sky-cursor-y', py);
    };

    const tick = () => {
      const dx = targetX - currentX;
      const dy = targetY - currentY;

      if (Math.abs(dx) < 0.3 && Math.abs(dy) < 0.3) {
        currentX = targetX;
        currentY = targetY;
        setCursorVars();
        rafId = null;
        return;
      }

      currentX += dx * 0.16;
      currentY += dy * 0.16;
      setCursorVars();
      rafId = window.requestAnimationFrame(tick);
    };

    const handlePointerMove = (event: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const roadRect = roadSectionRef.current?.getBoundingClientRect();
      const isOverSky = roadRect ? event.clientY < roadRect.top + 36 : true;

      if (!isOverSky) {
        glow.style.opacity = '0';
        ring.style.opacity = '0';
        return;
      }

      targetX = event.clientX - rect.left;
      targetY = event.clientY - rect.top;
      glow.style.opacity = '1';
      ring.style.opacity = '0.75';

      if (rafId === null) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const handlePointerLeave = () => {
      glow.style.opacity = '0';
      ring.style.opacity = '0';
    };

    container.addEventListener('pointermove', handlePointerMove, {
      passive: true,
    });
    container.addEventListener('pointerleave', handlePointerLeave);

    return () => {
      container.removeEventListener('pointermove', handlePointerMove);
      container.removeEventListener('pointerleave', handlePointerLeave);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [containerRef, roadSectionRef]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {/* Interactive Sky Cursor Glow & Delicate Halo */}
      <div
        ref={glowRef}
        className="landing-sky-glow absolute inset-0"
        style={{ opacity: 0 }}
      />
      <div
        ref={ringRef}
        className="landing-sky-ring"
        style={{ opacity: 0 }}
      />

      {/* Ambient Celestial Accents */}
      {isNight ? (
        <>
          {STARS.map((star, index) => (
            <span
              key={index}
              className="landing-star absolute rounded-full"
              style={{
                left: star.left,
                top: star.top,
                width: `${star.size}px`,
                height: `${star.size}px`,
                backgroundColor: 'var(--landing-star-color)',
                boxShadow: '0 0 6px var(--shadow-gold)',
                animationDelay: star.delay,
              }}
            />
          ))}

          <div
            className="absolute top-20 right-[12%] flex h-12 w-12 items-center justify-center rounded-full border"
            style={{
              backgroundColor: 'var(--color-surface-elevated)',
              borderColor: 'var(--color-primary-muted)',
              color: 'var(--color-primary)',
              boxShadow: '0 0 28px var(--landing-sky-cursor-core)',
            }}
          >
            <FiMoon size={20} />
          </div>
        </>
      ) : (
        <>
          <div
            className="absolute top-20 right-[12%] flex h-12 w-12 items-center justify-center rounded-full border"
            style={{
              backgroundColor: 'var(--color-primary)',
              borderColor: 'var(--color-primary-active)',
              color: 'var(--color-text-inverse)',
              boxShadow: '0 0 32px var(--shadow-gold)',
            }}
          >
            <FiSun size={22} />
          </div>

          <div
            className="absolute top-24 left-[10%] h-8 w-32 rounded-full blur-[3px]"
            style={{ backgroundColor: 'var(--landing-cloud-color)' }}
          />
          <div
            className="absolute top-32 left-[63%] h-7 w-28 rounded-full blur-[3px]"
            style={{ backgroundColor: 'var(--landing-cloud-color)' }}
          />
        </>
      )}
    </div>
  );
}

export default LandingSky;
