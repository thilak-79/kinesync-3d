import type { MovementFrame } from '../../types/biomechanics';

interface AnglePreviewChartProps {
  frames: MovementFrame[];
  currentTimeSec: number;
  onSelectTime?: (timeSec: number) => void;
  height?: number;
}

/**
 * Builds SVG polyline segments, breaking the path whenever a value is null
 * so missing data is never connected by a misleading continuous line.
 */
function buildSegmentedPaths(
  frames: MovementFrame[],
  getValue: (f: MovementFrame) => number | null,
  maxTime: number,
  width: number,
  height: number,
): string[] {
  const padX = 36;
  const padY = 16;
  const plotW = width - padX * 2;
  const plotH = height - padY * 2;

  const paths: string[] = [];
  let current: string[] = [];

  for (const f of frames) {
    const val = getValue(f);
    if (val === null) {
      if (current.length > 0) {
        paths.push(current.join(' '));
        current = [];
      }
      continue;
    }
    const x = padX + (maxTime > 0 ? (f.timestamp / maxTime) * plotW : 0);
    const y = padY + plotH - (Math.min(Math.max(val, 0), 130) / 130) * plotH;
    current.push(`${x.toFixed(1)},${y.toFixed(1)}`);
  }

  if (current.length > 0) {
    paths.push(current.join(' '));
  }
  return paths;
}

export function AnglePreviewChart({
  frames,
  currentTimeSec,
  onSelectTime,
  height = 180,
}: AnglePreviewChartProps) {
  const width = 560;
  const padX = 36;
  const padY = 16;
  const plotW = width - padX * 2;
  const maxTime = frames.length > 0 ? frames[frames.length - 1].timestamp : 1;

  const leftPaths = buildSegmentedPaths(
    frames,
    (f) => f.angles.left_knee_flexion,
    maxTime,
    width,
    height,
  );
  const rightPaths = buildSegmentedPaths(
    frames,
    (f) => f.angles.right_knee_flexion,
    maxTime,
    width,
    height,
  );

  const cursorX =
    padX + (maxTime > 0 ? (currentTimeSec / maxTime) * plotW : 0);

  return (
    <div>
      <div className="mb-2 flex flex-wrap items-center gap-4 text-xs text-[var(--ks-text-secondary)]">
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block h-0.5 w-4 bg-[var(--ks-accent-primary)]" />
          Left knee flexion (solid)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block h-0.5 w-4 border-t-2 border-dashed border-[var(--ks-accent-comparison)]" />
          Right knee flexion (dashed)
        </span>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full rounded-[var(--ks-radius-md)] border border-[var(--ks-border-subtle)] bg-[var(--ks-bg-canvas)]"
        role="img"
        aria-label="Knee flexion angle chart over time"
        onClick={(e) => {
          if (!onSelectTime) return;
          const rect = e.currentTarget.getBoundingClientRect();
          const relX = ((e.clientX - rect.left) / rect.width) * width;
          const ratio = Math.min(Math.max((relX - padX) / plotW, 0), 1);
          onSelectTime(Number((ratio * maxTime).toFixed(3)));
        }}
      >
        {[0, 45, 90, 120].map((deg) => {
          const y =
            padY + (height - padY * 2) * (1 - deg / 130);
          return (
            <g key={deg}>
              <line
                x1={padX}
                y1={y}
                x2={width - padX}
                y2={y}
                stroke="var(--ks-border-subtle)"
                strokeWidth="1"
                strokeDasharray="3 3"
              />
              <text
                x={padX - 6}
                y={y + 3}
                textAnchor="end"
                fontSize="10"
                fill="var(--ks-text-secondary)"
              >
                {deg}°
              </text>
            </g>
          );
        })}

        {leftPaths.map((pts, i) => (
          <polyline
            key={`l-${i}`}
            fill="none"
            stroke="var(--ks-accent-primary)"
            strokeWidth="2.2"
            points={pts}
          />
        ))}

        {rightPaths.map((pts, i) => (
          <polyline
            key={`r-${i}`}
            fill="none"
            stroke="var(--ks-accent-comparison)"
            strokeWidth="2"
            strokeDasharray="5 3"
            points={pts}
          />
        ))}

        <line
          x1={cursorX}
          y1={padY}
          x2={cursorX}
          y2={height - padY}
          stroke="var(--ks-text-primary)"
          strokeWidth="1.5"
        />
      </svg>
    </div>
  );
}
