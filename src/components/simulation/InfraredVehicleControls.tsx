import { useState } from 'react';
import { FaCarSide } from 'react-icons/fa';
import { FiArrowRight, FiFastForward, FiPlus, FiTrash2 } from 'react-icons/fi';

import type { SimulationSnapshot } from '../../backend/types';
import Button from '../ui/Button';
import { getVehicleColor } from './road/roadTheme';

interface Props {
  snapshot: SimulationSnapshot;
  spawnVehicle: (zoneId?: string) => void;
  stepVehicle: (vehicleId: string, nextZoneId?: string) => void;
  stepAllVehicles: () => void;
  removeVehicle: (vehicleId: string) => void;
}

const zoneDirectionShort: Record<string, string> = {
  N_OUT: 'N',
  E_OUT: 'E',
  S_OUT: 'S',
  W_OUT: 'W',
};

const zoneDirectionFull: Record<string, string> = {
  N_OUT: 'North',
  E_OUT: 'East',
  S_OUT: 'South',
  W_OUT: 'West',
};

function InfraredVehicleControls({
  snapshot,
  spawnVehicle,
  stepVehicle,
  stepAllVehicles,
  removeVehicle,
}: Props) {
  const [selectedZone, setSelectedZone] = useState('');

  const validSelectedZone = snapshot.zones.some(
    (zone) => zone.id === selectedZone,
  )
    ? selectedZone
    : '';

  const handleSpawnVehicle = () => {
    spawnVehicle(validSelectedZone || undefined);
  };

  const occupiedZones = snapshot.zoneLights
    .filter((zone) => zone.occupied)
    .map((zone) => zone.zoneId);

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2.5">
      {/* COMPACT IR SUMMARY STRIP */}
      <div
        className="flex shrink-0 flex-wrap items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs"
        style={{
          backgroundColor: 'var(--color-surface-elevated)',
          borderColor: 'var(--color-border)',
        }}
      >
        <div className="flex items-center gap-2">
          <span
            className="text-[11px] font-semibold uppercase tracking-wider"
            style={{ color: 'var(--color-text-muted)' }}
          >
            Active
          </span>
          <span
            className="rounded-md border px-1.5 py-0.5 font-bold tabular-nums"
            style={{
              backgroundColor: 'var(--color-info-subtle)',
              borderColor: 'var(--color-info)',
              color: 'var(--color-info)',
            }}
          >
            {snapshot.vehicles.length}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span
            className="text-[11px] font-semibold uppercase tracking-wider"
            style={{ color: 'var(--color-text-muted)' }}
          >
            IR Occupied
          </span>
          {occupiedZones.length > 0 ? (
            <div className="flex flex-wrap gap-1">
              {occupiedZones.map((zoneId) => (
                <span
                  key={zoneId}
                  className="rounded border px-1.5 py-0.5 font-mono text-[10px] font-semibold"
                  style={{
                    backgroundColor: 'var(--color-primary-subtle)',
                    borderColor: 'var(--color-primary-muted)',
                    color: 'var(--color-primary-text)',
                  }}
                >
                  {zoneId}
                </span>
              ))}
            </div>
          ) : (
            <span
              className="text-[11px] font-medium"
              style={{ color: 'var(--color-text-secondary)' }}
            >
              All Clear
            </span>
          )}
        </div>
      </div>

      {/* COMPACT SPAWN & STEP TOOLBAR */}
      <div className="flex shrink-0 flex-wrap items-center gap-1.5">
        <select
          aria-label="Spawn zone"
          value={validSelectedZone}
          onChange={(event) => setSelectedZone(event.target.value)}
          className="min-w-[132px] flex-1 rounded-lg border px-2.5 py-1.5 text-xs outline-none transition focus:ring-2"
          style={{
            backgroundColor: 'var(--color-surface-inset)',
            borderColor: 'var(--color-border)',
            color: 'var(--color-text)',
          }}
        >
          <option value="">Default entry zone</option>

          {snapshot.zones.map((zone) => (
            <option key={zone.id} value={zone.id}>
              {zone.id} — {zone.label}
            </option>
          ))}
        </select>

        <Button
          variant="primary"
          onClick={handleSpawnVehicle}
          className="inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-xs font-semibold"
          style={{
            backgroundColor: 'var(--color-primary)',
            borderColor: 'var(--color-primary)',
            color: 'var(--color-text-inverse)',
          }}
        >
          <FiPlus size={13} aria-hidden="true" />
          <span>Spawn</span>
        </Button>

        <Button
          variant="secondary"
          onClick={stepAllVehicles}
          disabled={snapshot.vehicles.length === 0}
          className="inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold disabled:opacity-40"
          style={{
            backgroundColor: 'var(--color-surface-elevated)',
            borderColor: 'var(--color-border)',
            color: 'var(--color-text)',
          }}
          title="Move all vehicles one step forward"
        >
          <FiFastForward size={12} aria-hidden="true" />
          <span>Step All</span>
        </Button>
      </div>

      {/* COMPACT VEHICLE LIST WITH COLOR-MATCHED CAR ICONS */}
      <div className="flex min-h-0 flex-1 flex-col gap-1.5">
        <div className="flex shrink-0 items-center justify-between">
          <p
            className="text-[11px] font-semibold uppercase tracking-wider"
            style={{ color: 'var(--color-text-muted)' }}
          >
            Vehicles on Road
          </p>
          <span
            className="text-[11px] tabular-nums"
            style={{ color: 'var(--color-text-muted)' }}
          >
            {snapshot.vehicles.length} total
          </span>
        </div>

        {snapshot.vehicles.length === 0 ? (
          <div
            className="flex flex-1 flex-col items-center justify-center rounded-lg border border-dashed px-4 py-5 text-center"
            style={{
              backgroundColor: 'var(--color-surface-elevated)',
              borderColor: 'var(--color-border)',
            }}
          >
            <FaCarSide
              size={20}
              aria-hidden="true"
              className="mb-1.5 opacity-45"
              style={{ color: 'var(--color-text-muted)' }}
            />
            <p
              className="text-xs font-medium"
              style={{ color: 'var(--color-text-secondary)' }}
            >
              No vehicles detected
            </p>
            <p
              className="mt-0.5 text-[11px]"
              style={{ color: 'var(--color-text-muted)' }}
            >
              Spawn a vehicle to trigger an IR sensor.
            </p>
          </div>
        ) : (
          <div className="min-h-0 flex-1 space-y-1.5 overflow-y-auto pr-0.5">
            {snapshot.vehicles.map((vehicle) => {
              const currentZone = snapshot.zones.find(
                (zone) => zone.id === vehicle.zoneId,
              );
              const availableNextZones = currentZone?.nextZones ?? [];
              const requiresRouteChoice = availableNextZones.length > 1;
              const carColor = getVehicleColor(vehicle.id);

              return (
                <div
                  key={vehicle.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border px-2.5 py-2 transition-colors"
                  style={{
                    backgroundColor: 'var(--color-surface-elevated)',
                    borderColor: 'var(--color-border)',
                  }}
                >
                  {/* VEHICLE ICON + IDENTITY */}
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      aria-hidden="true"
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border"
                      style={{
                        backgroundColor: 'var(--color-surface)',
                        borderColor: 'var(--color-border-subtle)',
                        color: carColor,
                      }}
                    >
                      <FaCarSide size={14} />
                    </span>

                    <div className="flex min-w-0 items-center gap-1.5">
                      <span
                        className="text-xs font-bold"
                        style={{ color: 'var(--color-text)' }}
                      >
                        {vehicle.id}
                      </span>
                      <span
                        className="rounded border px-1.5 py-px font-mono text-[10px] font-semibold"
                        style={{
                          backgroundColor: 'var(--color-surface)',
                          borderColor: 'var(--color-border-subtle)',
                          color: 'var(--color-text-secondary)',
                        }}
                      >
                        {vehicle.zoneId}
                      </span>
                    </div>
                  </div>

                  {/* INLINE MOVEMENT + REMOVE ACTIONS */}
                  <div className="flex flex-wrap items-center gap-1">
                    {requiresRouteChoice ? (
                      availableNextZones.map((nextZoneId) => (
                        <Button
                          key={nextZoneId}
                          variant="primary"
                          onClick={() => stepVehicle(vehicle.id, nextZoneId)}
                          title={`Exit ${zoneDirectionFull[nextZoneId] ?? nextZoneId}`}
                          className="rounded-md border px-2 py-1 text-[11px] font-bold"
                          style={{
                            backgroundColor: 'var(--color-primary)',
                            borderColor: 'var(--color-primary)',
                            color: 'var(--color-text-inverse)',
                          }}
                        >
                          {zoneDirectionShort[nextZoneId] ?? nextZoneId}
                        </Button>
                      ))
                    ) : (
                      <Button
                        variant="secondary"
                        onClick={() => stepVehicle(vehicle.id)}
                        className="inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-[11px] font-semibold"
                        style={{
                          backgroundColor: 'var(--color-surface)',
                          borderColor: 'var(--color-border)',
                          color: 'var(--color-text)',
                        }}
                      >
                        <span>Move</span>
                        <FiArrowRight size={11} aria-hidden="true" />
                      </Button>
                    )}

                    <Button
                      variant="danger"
                      onClick={() => removeVehicle(vehicle.id)}
                      aria-label={`Remove vehicle ${vehicle.id}`}
                      title="Remove vehicle"
                      className="inline-flex h-7 w-7 items-center justify-center rounded-md border"
                      style={{
                        borderColor: 'var(--color-border)',
                        color: 'var(--color-danger)',
                        backgroundColor: 'transparent',
                      }}
                    >
                      <FiTrash2 size={12} aria-hidden="true" />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default InfraredVehicleControls;
