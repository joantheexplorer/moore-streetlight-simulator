import { useState } from 'react';
import type { CSSProperties } from 'react';

import type { RoadConfig, RoadType } from '../../backend/types';
import Button from '../ui/Button';

interface RoadConfigurationSelectorProps {
  currentConfig: RoadConfig;
  setRoadConfig: (config: RoadConfig) => void;
}

function RoadConfigurationSelector({
  currentConfig,
  setRoadConfig,
}: RoadConfigurationSelectorProps) {
  const [selectedType, setSelectedType] = useState<RoadType>(
    currentConfig.type,
  );

  const [zoneCount, setZoneCount] = useState(
    currentConfig.type === 'single-lane'
      ? currentConfig.lightCount
      : currentConfig.type === 'double-lane'
        ? currentConfig.lightsPerLane
        : 5,
  );

  const handleApply = () => {
    let newConfig: RoadConfig;

    switch (selectedType) {
      case 'single-lane':
        newConfig = {
          type: 'single-lane',
          lightCount: zoneCount,
        };
        break;

      case 'double-lane':
        newConfig = {
          type: 'double-lane',
          lightsPerLane: zoneCount,
        };
        break;

      case 'intersection':
        newConfig = {
          type: 'intersection',
        };
        break;
    }

    setRoadConfig(newConfig);
  };

  const hasValidCount =
    Number.isInteger(zoneCount) && zoneCount >= 1 && zoneCount <= 30;

  const isSameConfiguration = (() => {
    if (selectedType !== currentConfig.type) return false;

    if (selectedType === 'single-lane' && currentConfig.type === 'single-lane') {
      return zoneCount === currentConfig.lightCount;
    }

    if (selectedType === 'double-lane' && currentConfig.type === 'double-lane') {
      return zoneCount === currentConfig.lightsPerLane;
    }

    return selectedType === 'intersection';
  })();

  const isApplyDisabled =
    (selectedType !== 'intersection' && !hasValidCount) || isSameConfiguration;

  const handleTypeChange = (type: RoadType) => {
    setSelectedType(type);

    if (type === 'single-lane' && currentConfig.type === 'single-lane') {
      setZoneCount(currentConfig.lightCount);
    } else if (type === 'double-lane' && currentConfig.type === 'double-lane') {
      setZoneCount(currentConfig.lightsPerLane);
    } else {
      setZoneCount(5);
    }
  };

  const fieldStyle: CSSProperties = {
    backgroundColor: 'var(--color-surface-inset)',
    borderColor: 'var(--color-border)',
    color: 'var(--color-text)',
    ['--tw-ring-color' as string]: 'var(--color-focus)',
  };

  const applyButtonStyle: CSSProperties = isApplyDisabled
    ? {
        backgroundColor: 'var(--color-surface-hover)',
        borderColor: 'var(--color-border-subtle)',
        color: 'var(--color-text-muted)',
      }
    : {
        backgroundColor: 'var(--color-primary)',
        borderColor: 'var(--color-primary)',
        color: 'var(--color-text-inverse)',
      };

  return (
    <div
      className="@container flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3 py-2 transition-colors duration-200"
      style={{
        backgroundColor: 'var(--color-surface-elevated)',
        borderColor: 'var(--color-border)',
      }}
    >
      <div className="flex flex-wrap items-center gap-2">
        <label
          htmlFor="road-type"
          className="text-[11px] font-semibold uppercase tracking-wider"
          style={{ color: 'var(--color-text-muted)' }}
        >
          Layout
        </label>

        <select
          id="road-type"
          value={selectedType}
          onChange={(event) => handleTypeChange(event.target.value as RoadType)}
          className="rounded-lg border px-2.5 py-1.5 text-xs font-medium outline-none transition focus:ring-2"
          style={fieldStyle}
        >
          <option value="single-lane">1-Way Single Lane</option>
          <option value="double-lane">2-Way Double Lane</option>
          <option value="intersection">4-Way Intersection</option>
        </select>

        {selectedType !== 'intersection' && (
          <div className="flex items-center gap-1.5">
            <label
              htmlFor="zone-count"
              className="text-xs"
              style={{ color: 'var(--color-text-secondary)' }}
            >
              {selectedType === 'single-lane' ? 'Zones' : 'Per lane'}
            </label>

            <input
              id="zone-count"
              type="number"
              min="1"
              max="30"
              step="1"
              value={zoneCount}
              onChange={(event) => setZoneCount(Number(event.target.value))}
              className="w-15 rounded-lg border px-2 py-1.5 text-xs font-semibold tabular-nums outline-none transition focus:ring-2"
              style={fieldStyle}
            />
          </div>
        )}

        <Button
          variant="primary"
          onClick={handleApply}
          disabled={isApplyDisabled}
          title="Applying a different road layout resets the simulation"
          className="rounded-lg border px-3 py-1.5 text-xs font-semibold"
          style={applyButtonStyle}
        >
          Apply
        </Button>
      </div>

      <p
        className="hidden text-[11px] @[490px]:block"
        style={{ color: 'var(--color-text-muted)' }}
      >
        Resets on apply
      </p>
    </div>
  );
}

export default RoadConfigurationSelector;
