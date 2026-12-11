import { useEffect } from 'react';

const FRAME_COUNT = 8;
const FRAME_INTERVAL_MS = 320;
const STATIC_FAVICON_HREF = '/streetlight-gold.svg';

function buildFaviconFrame(step: number): string {
  // Smooth cosine wave from 0 (dim) to 1 (bright) across the 8 frames.
  const wave = (1 - Math.cos((step / FRAME_COUNT) * Math.PI * 2)) / 2;

  const coneOpacity = (0.42 + wave * 0.56).toFixed(2);
  const coneMidOpacity = (0.22 + wave * 0.36).toFixed(2);
  const rayOpacity = (0.6 + wave * 0.4).toFixed(2);
  const rayShiftY = (wave * 1.5).toFixed(2);
  const bulbFill = wave > 0.45 ? '#ffffff' : '#ffe478';
  const bulbOpacity = (0.85 + wave * 0.15).toFixed(2);

  const svg = [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">',
    '<defs>',
    '<linearGradient id="c" x1="39" y1="24" x2="39" y2="55" gradientUnits="userSpaceOnUse">',
    `<stop offset="0%" stop-color="#fff08a" stop-opacity="${coneOpacity}"/>`,
    `<stop offset="55%" stop-color="#f8c828" stop-opacity="${coneMidOpacity}"/>`,
    '<stop offset="100%" stop-color="#e5a810" stop-opacity="0"/>',
    '</linearGradient>',
    '</defs>',
    '<polygon points="31,24 47,24 56,54 22,54" fill="url(#c)"/>',
    '<g fill="none" stroke="#f8d048" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round">',
    '<path d="M10 55 H24"/>',
    '<path d="M17 55 V18 Q17 12 23 12 H39"/>',
    '</g>',
    '<path d="M28 22 C28 15.5 33 13 39 13 C45 13 50 15.5 50 22 Z" fill="#f8d048"/>',
    `<ellipse cx="39" cy="23.5" rx="6.2" ry="2.6" fill="${bulbFill}" opacity="${bulbOpacity}"/>`,
    `<g fill="none" stroke="#ffe078" stroke-width="3.2" stroke-linecap="round" opacity="${rayOpacity}" transform="translate(0 ${rayShiftY})">`,
    '<path d="M32.5 30 L27.5 41"/>',
    '<path d="M39 31 L39 43"/>',
    '<path d="M45.5 30 L50.5 41"/>',
    '</g>',
    '</svg>',
  ].join('');

  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

const FAVICON_FRAMES = Array.from({ length: FRAME_COUNT }, (_, index) =>
  buildFaviconFrame(index),
);

export function useAnimatedFavicon(): void {
  useEffect(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined') {
      return;
    }

    const link = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    if (!link) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    if (prefersReducedMotion) {
      link.href = STATIC_FAVICON_HREF;
      return;
    }

    let frameIndex = 0;
    let timerId: number | null = null;

    const start = () => {
      if (timerId !== null || document.hidden) return;
      link.href = FAVICON_FRAMES[frameIndex];
      timerId = window.setInterval(() => {
        frameIndex = (frameIndex + 1) % FAVICON_FRAMES.length;
        link.href = FAVICON_FRAMES[frameIndex];
      }, FRAME_INTERVAL_MS);
    };

    const stop = () => {
      if (timerId !== null) {
        window.clearInterval(timerId);
        timerId = null;
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        stop();
      } else {
        start();
      }
    };

    start();
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      stop();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      link.href = STATIC_FAVICON_HREF;
    };
  }, []);
}
