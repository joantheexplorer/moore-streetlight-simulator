import type { RefObject } from 'react';

interface LandingRoadSceneProps {
  isNight: boolean;
  isLaunching: boolean;
  carX: number;
  onLaunch: () => void;
  sectionRef: RefObject<HTMLElement | null>;
}

const LAMP_POSITIONS = [8, 22, 36, 50, 64, 78, 92];
const ZONE_STEP = 14;

function LandingRoadScene({
  isNight,
  isLaunching,
  carX,
  onLaunch,
  sectionRef,
}: LandingRoadSceneProps) {
  return (
    <section
      ref={sectionRef}
      onClick={onLaunch}
      role="button"
      tabIndex={0}
      aria-label="Launch Simulation road preview"
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          onLaunch();
        }
      }}
      className={`relative z-10 w-full select-none ${
        isLaunching ? 'cursor-default' : 'cursor-pointer'
      }`}
    >
      <div className="relative h-56 w-full overflow-hidden sm:h-64">
        {/* Horizon ground */}
        <div
          className="absolute inset-x-0 bottom-0 h-32 transition-colors duration-500"
          style={{ backgroundColor: 'var(--landing-horizon)' }}
        />

        {/* Streetlights across the road */}
        {LAMP_POSITIONS.map((pos, index) => {
          const zoneDistance = Math.abs(pos - carX) / ZONE_STEP;
          const isWithinWave =
            isNight &&
            (isLaunching
              ? zoneDistance <= 2.35
              : index <= 2 && zoneDistance <= 2.1);

          const lampLevel = !isNight
            ? 'off'
            : isWithinWave
              ? 'full'
              : 'dim';

          return (
            <div
              key={pos}
              className="pointer-events-none absolute bottom-20 -translate-x-1/2"
              style={{ left: `${pos}%` }}
            >
              {/* Light Cone */}
              {lampLevel !== 'off' && (
                <div
                  className="absolute top-4 left-1/2 -translate-x-1/2 transition-all duration-200"
                  style={{
                    width: lampLevel === 'full' ? '175px' : '115px',
                    height: '132px',
                    clipPath: 'polygon(42% 0%, 58% 0%, 100% 100%, 0% 100%)',
                    background:
                      lampLevel === 'full'
                        ? 'linear-gradient(to bottom, rgba(255, 224, 120, 0.54), rgba(248, 208, 72, 0.22) 55%, rgba(248, 208, 72, 0))'
                        : 'linear-gradient(to bottom, rgba(248, 208, 72, 0.18), rgba(229, 185, 40, 0.06) 55%, rgba(229, 185, 40, 0))',
                  }}
                />
              )}

              {/* Ground light pool */}
              {lampLevel !== 'off' && (
                <div
                  className="absolute top-[118px] left-1/2 -translate-x-1/2 rounded-full blur-md transition-all duration-200"
                  style={{
                    width: lampLevel === 'full' ? '155px' : '90px',
                    height: lampLevel === 'full' ? '26px' : '16px',
                    background:
                      lampLevel === 'full'
                        ? 'rgba(248, 208, 72, 0.44)'
                        : 'rgba(229, 185, 40, 0.14)',
                  }}
                />
              )}

              {/* Pole & Lamp Head */}
              <div className="relative flex flex-col items-center">
                <div
                  className="h-2.5 w-7 rounded-t-full border transition-colors duration-200"
                  style={{
                    backgroundColor: 'var(--landing-lamp-head)',
                    borderColor: 'var(--landing-pole)',
                  }}
                />
                {/* Bulb */}
                <div
                  className="h-2 w-4 rounded-b-full transition-all duration-200"
                  style={{
                    backgroundColor:
                      lampLevel === 'off'
                        ? 'var(--color-text-muted)'
                        : lampLevel === 'full'
                          ? 'var(--color-primary-hover)'
                          : 'var(--color-primary-active)',
                    boxShadow:
                      lampLevel === 'off'
                        ? 'none'
                        : lampLevel === 'full'
                          ? '0 0 22px 6px rgba(248, 208, 72, 0.9)'
                          : '0 0 10px 2px rgba(229, 185, 40, 0.5)',
                  }}
                />
                {/* Pole mast */}
                <div
                  className="h-28 w-1.5 rounded-b-sm sm:h-32"
                  style={{ backgroundColor: 'var(--landing-pole)' }}
                />
              </div>
            </div>
          );
        })}

        {/* Road Surface */}
        <div
          className="absolute inset-x-0 bottom-0 h-24 border-t-4 transition-colors duration-500"
          style={{
            backgroundColor: 'var(--landing-road)',
            borderColor: 'var(--landing-road-border)',
          }}
        >
          {/* Top curb stripe */}
          <div
            className="absolute inset-x-0 top-1.5 h-0.5 opacity-30"
            style={{ backgroundColor: 'var(--color-text-secondary)' }}
          />
          {/* Center dashed gold road markings */}
          <div
            className="absolute inset-x-0 top-1/2 -translate-y-1/2 border-t-2 border-dashed"
            style={{ borderColor: 'var(--landing-road-stripe)' }}
          />
          {/* Bottom curb stripe */}
          <div
            className="absolute inset-x-0 bottom-1.5 h-0.5 opacity-30"
            style={{ backgroundColor: 'var(--color-text-secondary)' }}
          />
        </div>

        {/* Stylized Gold / Obsidian Car */}
        <div
          className="pointer-events-none absolute bottom-9 -translate-x-1/2 will-change-transform"
          style={{ left: `${carX}%` }}
        >
          {/* Headlight beam in Night mode */}
          {isNight && (
            <div
              className="absolute top-3.5 left-[74px] h-9 w-28"
              style={{
                clipPath: 'polygon(0% 35%, 100% 0%, 100% 100%, 0% 65%)',
                background:
                  'linear-gradient(to right, rgba(255, 245, 201, 0.56), rgba(255, 245, 201, 0))',
              }}
            />
          )}

          <svg
            width="86"
            height="38"
            viewBox="0 0 86 38"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="drop-shadow-[0_6px_8px_rgba(0,0,0,0.45)]"
            aria-hidden="true"
          >
            {/* Car cabin */}
            <path
              d="M18 17L27 6H52L63 17H18Z"
              style={{ fill: 'var(--landing-car-cabin)' }}
            />
            {/* Windows */}
            <path
              d="M28.5 8.5H40V16H21.5L28.5 8.5Z"
              style={{ fill: 'var(--landing-car-window)' }}
            />
            <path
              d="M42.5 8.5H50.5L59 16H42.5V8.5Z"
              style={{ fill: 'var(--landing-car-window)' }}
            />
            {/* Car body */}
            <rect
              x="5"
              y="15"
              width="74"
              height="14"
              rx="6"
              style={{ fill: 'var(--landing-car-body)' }}
            />
            {/* Subtle gold trim accent */}
            <rect
              x="16"
              y="21"
              width="48"
              height="1.6"
              rx="0.8"
              style={{ fill: 'var(--color-primary)' }}
              opacity="0.7"
            />
            {/* Headlight */}
            <rect
              x="74"
              y="18"
              width="5"
              height="5"
              rx="1.5"
              style={{ fill: 'var(--color-primary-hover)' }}
            />
            {/* Taillight */}
            <rect
              x="5"
              y="18"
              width="4"
              height="5"
              rx="1.5"
              style={{ fill: 'var(--color-danger)' }}
            />
            {/* Wheels */}
            <circle
              cx="22"
              cy="29"
              r="6.5"
              style={{
                fill: 'var(--landing-car-wheel)',
                stroke: 'var(--landing-car-rim)',
              }}
              strokeWidth="2"
            />
            <circle
              cx="62"
              cy="29"
              r="6.5"
              style={{
                fill: 'var(--landing-car-wheel)',
                stroke: 'var(--landing-car-rim)',
              }}
              strokeWidth="2"
            />
            <circle
              cx="22"
              cy="29"
              r="2"
              style={{ fill: 'var(--landing-car-rim)' }}
            />
            <circle
              cx="62"
              cy="29"
              r="2"
              style={{ fill: 'var(--landing-car-rim)' }}
            />
          </svg>
        </div>
      </div>
    </section>
  );
}

export default LandingRoadScene;
