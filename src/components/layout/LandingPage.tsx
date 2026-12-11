import { useEffect, useRef, useState } from 'react';
import { FiArrowRight, FiMoon, FiSun } from 'react-icons/fi';

import type { ThemeMode } from '../../App';
import Button from '../ui/Button';
import LandingSky from './landing/LandingSky';
import LandingRoadScene from './landing/LandingRoadScene';

interface LandingPageProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  onLaunch: () => void;
}

const DRIVE_DURATION_MS = 1850;

function LandingPage({ theme, onToggleTheme, onLaunch }: LandingPageProps) {
  const [isLaunching, setIsLaunching] = useState(false);
  const [carX, setCarX] = useState(6);
  const [curtainProgress, setCurtainProgress] = useState(0);

  const rafRef = useRef<number | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const roadSectionRef = useRef<HTMLElement | null>(null);

  const isNight = theme === 'dark';

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const handleLaunch = () => {
    if (isLaunching) return;
    setIsLaunching(true);

    const startTime = performance.now();

    const tick = (now: number) => {
      const raw = Math.min(1, (now - startTime) / DRIVE_DURATION_MS);

      // Gentle pull-away into a steady, unhurried cruise so the streetlight wave is clearly visible.
      const eased =
        raw < 0.5
          ? 2 * raw * raw
          : 1 - Math.pow(-2 * raw + 2, 2) / 2;
      const clampedEased = Math.min(1, Math.max(0, eased));

      setCarX(6 + clampedEased * 104);

      if (raw >= 0.78) {
        setCurtainProgress(Math.min(1, (raw - 0.78) / 0.22));
      }

      if (raw < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
        onLaunch();
      }
    };

    rafRef.current = requestAnimationFrame(tick);
  };

  return (
    <div
      ref={containerRef}
      className="relative flex min-h-screen flex-col justify-between overflow-hidden transition-colors duration-500"
      style={{
        background:
          'linear-gradient(to bottom, var(--landing-sky-top), var(--landing-sky-mid) 52%, var(--landing-sky-bottom))',
        color: 'var(--color-text)',
      }}
    >
      {/* Sky backdrop, celestial accents, and interactive sky cursor effect */}
      <LandingSky
        isNight={isNight}
        containerRef={containerRef}
        roadSectionRef={roadSectionRef}
      />

      {/* Top Header */}
      <header className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-wrap items-center justify-between gap-3 px-5 py-5 sm:px-10">
        <div
          className="inline-flex items-center gap-2.5 rounded-full border px-4 py-1.5 text-xs font-semibold tracking-wide backdrop-blur-sm transition-colors duration-300"
          style={{
            backgroundColor: 'var(--color-surface-elevated)',
            borderColor: 'var(--color-border-strong)',
            color: 'var(--color-text)',
          }}
        >
          <span
            className="h-2 w-2 rounded-full"
            style={{
              backgroundColor: 'var(--color-primary)',
              boxShadow: '0 0 8px var(--shadow-gold)',
            }}
          />
          <span>Group 6 &ndash; Automata and Language Theory</span>
        </div>

        <Button
          variant="secondary"
          onClick={onToggleTheme}
          disabled={isLaunching}
          aria-label={`Switch to ${isNight ? 'Morning (Light Mode)' : 'Night (Dark Mode)'}`}
          className="inline-flex items-center gap-2.5 rounded-full border px-4 py-2 text-xs font-semibold disabled:opacity-60"
          style={{
            backgroundColor: 'var(--color-surface-elevated)',
            borderColor: 'var(--color-border-strong)',
            color: 'var(--color-text)',
          }}
        >
          <span
            aria-hidden="true"
            className="inline-flex shrink-0"
            style={{ color: 'var(--color-primary-text)' }}
          >
            {isNight ? <FiMoon size={14} /> : <FiSun size={14} />}
          </span>
          <span>{isNight ? 'Night Mode' : 'Morning Mode'}</span>
          <span
            className="rounded-full border px-2 py-0.5 text-[10px] font-medium"
            style={{
              backgroundColor: 'var(--color-primary-subtle)',
              borderColor: 'var(--color-primary-muted)',
              color: 'var(--color-primary-text)',
            }}
          >
            {isNight ? 'Switch to Morning' : 'Switch to Night'}
          </span>
        </Button>
      </header>

      {/* Center Hero */}
      <main className="relative z-10 mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center px-5 py-6 text-center sm:px-8">
        <h1
          className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl"
          style={{ color: 'var(--color-text)' }}
        >
          Let There Be{' '}
          <span style={{ color: 'var(--color-primary-text)' }}>
            Moore Light
          </span>
        </h1>

        <p
          className="mt-4 max-w-2xl text-sm leading-relaxed sm:text-base lg:text-lg"
          style={{ color: 'var(--color-text-secondary)' }}
        >
          Moore Machine-Based Adaptive Streetlight Control with Ambient Light
          Sensing and Vehicle Detection
        </p>

        <div className="mt-8 flex flex-col items-center gap-3">
          <Button
            variant="primary"
            onClick={handleLaunch}
            disabled={isLaunching}
            className="group inline-flex items-center gap-3 rounded-xl border px-7 py-3.5 text-sm font-bold tracking-wide disabled:opacity-75 sm:text-base"
            style={{
              backgroundColor: 'var(--color-primary)',
              borderColor: 'var(--color-primary-active)',
              color: 'var(--color-text-inverse)',
              boxShadow: '0 6px 24px var(--landing-sky-cursor-core)',
            }}
          >
            <span>
              {isLaunching ? 'Launching Simulator…' : 'Launch Simulation'}
            </span>
            <FiArrowRight
              size={16}
              aria-hidden="true"
              className={`transition-transform duration-300 ${
                isLaunching ? 'translate-x-2' : 'group-hover:translate-x-1'
              }`}
            />
          </Button>

          <p
            className="text-xs"
            style={{ color: 'var(--color-text-muted)' }}
          >
            Click the button, the car, or the road below to enter the dashboard
          </p>
        </div>
      </main>

      {/* Interactive Horizontal Road Scene */}
      <LandingRoadScene
        isNight={isNight}
        isLaunching={isLaunching}
        carX={carX}
        onLaunch={handleLaunch}
        sectionRef={roadSectionRef}
      />

      {/* Footer */}
      <footer
        className="relative z-10 border-t px-5 py-4 text-center text-xs font-medium tracking-wide transition-colors duration-300"
        style={{
          backgroundColor: 'var(--landing-footer-bg)',
          borderColor: 'var(--color-border)',
          color: 'var(--color-text-secondary)',
        }}
      >
        Asuncion &bull; Aviles &bull; Castillejo &bull; Rapada
      </footer>

      {/* Smooth Reveal Curtain synced with car exit */}
      {curtainProgress > 0 && (
        <div
          className="pointer-events-none fixed inset-0 z-50"
          style={{
            backgroundColor: 'var(--color-bg)',
            opacity: curtainProgress,
          }}
        />
      )}
    </div>
  );
}

export default LandingPage;
