
import type {
  SimulationSnapshot,
  ZoneConfig,
  ZoneLightStatus,
} from '../../backend/types';

interface RoadVisualizationProps {
  snapshot: SimulationSnapshot;
}

interface ZoneTileProps {
  zone: ZoneConfig;
  lightStatus: ZoneLightStatus | undefined;
  compact?: boolean;
}

function ZoneTile({
  zone,
  lightStatus,
  compact = false,
}: ZoneTileProps) {
  const lightLevel = lightStatus?.level ?? 'off';

  const lightStyles = {
    off: 'border-slate-500 bg-slate-700 text-slate-100',
    dim: 'border-amber-400 bg-amber-300 text-slate-900',
    normal: 'border-amber-300 bg-amber-400 text-slate-900',
    bright: 'border-yellow-200 bg-yellow-100 text-slate-900',
  };

  const vehiclesPresent = lightStatus?.occupied ?? false;
  const isAdvanceIlluminated =
    lightStatus?.isAdvanceIlluminated ?? false;

  return (
    <div
      className={`relative flex flex-col items-center justify-center rounded-lg border-2 text-center transition-all duration-300 ${
        lightStyles[lightLevel]
      } ${
        compact
          ? 'min-h-24 min-w-24 p-2'
					: 'min-h-32 min-w-32 p-3'
      }`}
    >
      <span className="text-xs font-bold">{zone.id}</span>

      {!compact && (
        <span className="mt-1 text-[10px] opacity-75">
          {zone.label}
        </span>
      )}

      <span className="mt-2 text-[10px] font-semibold uppercase">
        {lightLevel}
      </span>

      {vehiclesPresent && (
        <span className="mt-1 rounded-full bg-blue-600 px-2 py-1 text-[10px] font-bold text-white">
          🚗 Vehicle
        </span>
      )}

      {isAdvanceIlluminated && (
        <span className="absolute -right-2 -top-2 rounded-full bg-emerald-500 px-2 py-1 text-[9px] font-bold text-white">
          ADVANCE
        </span>
      )}
    </div>
  );
}

function RoadVisualization({ snapshot }: RoadVisualizationProps) {
  const getLightStatus = (zoneId: string) =>
    snapshot.zoneLights.find((light) => light.zoneId === zoneId);

  const renderZone = (zone: ZoneConfig, compact = false) => (
    <ZoneTile
      key={zone.id}
      zone={zone}
      lightStatus={getLightStatus(zone.id)}
      compact={compact}
    />
  );

  const roadType = snapshot.roadConfig.type;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-sm font-semibold text-slate-700">
            {roadType === 'single-lane' && 'Single-Lane Road'}
            {roadType === 'double-lane' && 'Double-Lane Road'}
            {roadType === 'intersection' && 'Four-Way Intersection'}
          </p>
          <p className="text-xs text-slate-500">
            {snapshot.zones.length} monitored zones ·{' '}
            {snapshot.vehicles.length} active vehicles
          </p>
        </div>

        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium capitalize text-slate-600">
          {roadType.replace('-', ' ')}
        </span>
      </div>

      {/* SINGLE-LANE ROAD */}
      {roadType === 'single-lane' && (
        <div className="overflow-x-auto rounded-xl bg-slate-800 p-6">
          <div className="flex min-w-max items-center gap-3">
            {snapshot.zones.map((zone, index) => (
              <div key={zone.id} className="flex items-center gap-3">
                {renderZone(zone)}

                {index < snapshot.zones.length - 1 && (
                  <span className="text-xl text-slate-400">→</span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* DOUBLE-LANE ROAD */}
      {roadType === 'double-lane' && (
        <div className="overflow-x-auto space-y-3 rounded-xl bg-slate-800 p-5">
          {(['A', 'B'] as const).map((lane) => {
            const laneZones = snapshot.zones.filter(
              (zone) => zone.lane === lane
            );

            return (
              <div key={lane}>
                <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-300">
                  Lane {lane}{' '}
                  <span className="font-normal normal-case">
                    {lane === 'A'
                      ? '→ Direction'
                      : '← Opposite Direction'}
                  </span>
                </p>

                <div className="flex min-w-max items-center gap-3 rounded-lg bg-slate-700/50 p-3">
                  {laneZones.map((zone, index) => (
                    <div
                      key={zone.id}
                      className="flex items-center gap-3"
                    >
                      {renderZone(zone, true)}

                      {index < laneZones.length - 1 && (
                        <span className="text-lg text-slate-400">
                          {lane === 'A' ? '→' : '←'}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* INTERSECTION */}
      {roadType === 'intersection' && (
        <div className="overflow-x-auto rounded-xl bg-slate-800 p-6 sm:p-8">
          <div className="mx-auto grid min-w-[600px] max-w-4xl grid-cols-6 grid-rows-6 gap-3">

            {/* NORTH ARM */}
            <div className="col-start-3 row-start-1 flex items-center justify-center rounded-lg bg-slate-700 p-1">
              {renderZone(snapshot.zones.find((z) => z.id === 'N_IN')!, true)}
            </div>

            <div className="col-start-4 row-start-1 flex items-center justify-center rounded-lg bg-slate-700 p-1">
              {renderZone(snapshot.zones.find((z) => z.id === 'N_OUT')!, true)}
            </div>

            {/* WEST ARM */}
            <div className="col-start-1 row-start-3 flex items-center justify-center rounded-lg bg-slate-700 p-1">
              {renderZone(snapshot.zones.find((z) => z.id === 'W_OUT')!, true)}
            </div>

            <div className="col-start-1 row-start-4 flex items-center justify-center rounded-lg bg-slate-700 p-1">
              {renderZone(snapshot.zones.find((z) => z.id === 'W_IN')!, true)}
            </div>

            {/* CENTER JUNCTION */}
            <div className="col-start-3 row-start-3 col-end-5 row-end-5 flex min-h-20 min-w-20 items-center justify-center rounded-lg border-2 border-dashed border-slate-400 bg-slate-600 p-2 text-center">
              {renderZone(snapshot.zones.find((z) => z.id === 'CENTER')!, true)}
            </div>

            {/* EAST ARM */}
            <div className="col-start-6 row-start-3 flex items-center justify-center rounded-lg bg-slate-700 p-1">
              {renderZone(snapshot.zones.find((z) => z.id === 'E_IN')!, true)}
            </div>

            <div className="col-start-6 row-start-4 flex items-center justify-center rounded-lg bg-slate-700 p-1">
              {renderZone(snapshot.zones.find((z) => z.id === 'E_OUT')!, true)}
            </div>

            {/* SOUTH ARM */}
            <div className="col-start-3 row-start-6 flex items-center justify-center rounded-lg bg-slate-700 p-1">
              {renderZone(snapshot.zones.find((z) => z.id === 'S_OUT')!, true)}
            </div>

            <div className="col-start-4 row-start-6 flex items-center justify-center rounded-lg bg-slate-700 p-1">
              {renderZone(snapshot.zones.find((z) => z.id === 'S_IN')!, true)}
            </div>

            {/* ROAD DIRECTION MARKINGS */}
            <div className="col-start-3 row-start-2 flex items-center justify-center text-lg text-slate-300">
              ↓
            </div>

            <div className="col-start-4 row-start-2 flex items-center justify-center text-lg text-slate-300">
              ↑
            </div>

            <div className="col-start-2 row-start-3 flex items-center justify-center text-lg text-slate-300">
              ←
            </div>

            <div className="col-start-2 row-start-4 flex items-center justify-center text-lg text-slate-300">
              →
            </div>

            <div className="col-start-5 row-start-3 flex items-center justify-center text-lg text-slate-300">
              ←
            </div>

            <div className="col-start-5 row-start-4 flex items-center justify-center text-lg text-slate-300">
              →
            </div>

            <div className="col-start-3 row-start-5 flex items-center justify-center text-lg text-slate-300">
              ↓
            </div>

            <div className="col-start-4 row-start-5 flex items-center justify-center text-lg text-slate-300">
              ↑
            </div>

          </div>
        </div>
      )}

      {/* LEGEND */}
      <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-500">
        <span className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-sm bg-slate-700" />
          Lights Off
        </span>
        <span className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-sm bg-amber-300" />
          Dim
        </span>
        <span className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-sm bg-amber-400" />
          Normal
        </span>
        <span className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-sm bg-yellow-100" />
          Bright
        </span>
        <span className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-sm bg-blue-600" />
          Vehicle Detected
        </span>
      </div>
    </div>
  );
}

export default RoadVisualization;