import { formatTimeSec } from '../../utils/formatTime';

interface TimelineProps {
  currentTimeSec: number;
  minTime: number;
  maxTime: number;
  onChange: (timeSec: number) => void;
}

export function Timeline({
  currentTimeSec,
  minTime,
  maxTime,
  onChange,
}: TimelineProps) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-xs text-[var(--ks-text-secondary)]">
        <label htmlFor="studio-timeline" className="font-medium text-[var(--ks-text-primary)]">
          Master Timeline
        </label>
        <span className="tabular-nums">
          {formatTimeSec(currentTimeSec)} / {formatTimeSec(maxTime)}
        </span>
      </div>
      <input
        id="studio-timeline"
        type="range"
        min={minTime}
        max={maxTime}
        step={0.01}
        value={currentTimeSec}
        onChange={(e) => onChange(Number(e.target.value))}
        className="ks-slider w-full"
      />
    </div>
  );
}
