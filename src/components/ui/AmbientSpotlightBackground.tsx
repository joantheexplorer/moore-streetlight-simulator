import { useEffect, useRef } from 'react';

function AmbientSpotlightBackground() {
  const layerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const node = layerRef.current;
    if (!node || typeof window === 'undefined') return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    if (prefersReducedMotion) {
      node.style.setProperty('--spotlight-x', '50%');
      node.style.setProperty('--spotlight-y', '24%');
      return;
    }

    let targetX = window.innerWidth * 0.5;
    let targetY = window.innerHeight * 0.26;
    let currentX = targetX;
    let currentY = targetY;
    let rafId: number | null = null;

    const applyPosition = () => {
      node.style.setProperty('--spotlight-x', `${currentX.toFixed(1)}px`);
      node.style.setProperty('--spotlight-y', `${currentY.toFixed(1)}px`);
    };

    applyPosition();

    const animate = () => {
      const dx = targetX - currentX;
      const dy = targetY - currentY;

      if (Math.abs(dx) < 0.35 && Math.abs(dy) < 0.35) {
        currentX = targetX;
        currentY = targetY;
        applyPosition();
        rafId = null;
        return;
      }

      currentX += dx * 0.14;
      currentY += dy * 0.14;
      applyPosition();
      rafId = window.requestAnimationFrame(animate);
    };

    const handlePointerMove = (event: PointerEvent) => {
      targetX = event.clientX;
      targetY = event.clientY;
      if (rafId === null) {
        rafId = window.requestAnimationFrame(animate);
      }
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, []);

  return (
    <div
      ref={layerRef}
      aria-hidden="true"
      className="ambient-spotlight-layer pointer-events-none fixed inset-0 z-0"
    />
  );
}

export default AmbientSpotlightBackground;
