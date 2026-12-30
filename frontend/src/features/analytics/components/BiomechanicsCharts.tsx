import { useMemo, useState } from 'react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { MovementFrame } from '../../../types/biomechanics';

interface BiomechanicsChartsProps {
  frames: MovementFrame[];
  currentTimeSec: number;
  onSelectTime: (timeSec: number) => void;
}

type ChartMode = 'knee' | 'trunk' | 'comparison';

export function BiomechanicsCharts({
  frames,
  currentTimeSec,
  onSelectTime,
}: BiomechanicsChartsProps) {
  const [mode, setMode] = useState<ChartMode>('knee');

  const data = useMemo(
    () =>
      frames.map((f) => ({
        t: Number(f.timestamp.toFixed(2)),
        leftKnee: f.angles.left_knee_flexion,
        rightKnee: f.angles.right_knee_flexion,
        leftTrunk: f.angles.left_trunk_thigh_angle,
        rightTrunk: f.angles.right_trunk_thigh_angle,
        rawLeftKnee: f.raw_angles?.left_knee_flexion ?? null,
        baselineLeftKnee: f.baseline_angles?.left_knee_flexion ?? null,
      })),
    [frames],
  );

  const cursorT = Number(currentTimeSec.toFixed(2));

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              ['knee', 'Knee Flexion (L/R)'],
              ['trunk', 'Trunk-Thigh (L/R)'],
              ['comparison', 'Filtered vs Raw vs 2D'],
            ] as Array<[ChartMode, string]>
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setMode(key)}
              className={`rounded-[var(--ks-radius-sm)] px-3 py-1 text-xs font-medium border cursor-pointer ${
                mode === key
                  ? 'border-[var(--ks-accent-primary)] bg-[var(--ks-accent-primary)]/15 text-[var(--ks-accent-primary)]'
                  : 'border-[var(--ks-border-subtle)] bg-[var(--ks-bg-canvas)] text-[var(--ks-text-secondary)] hover:text-[var(--ks-text-primary)]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <span className="text-xs text-[var(--ks-text-secondary)]">
          Click chart to seek · Gaps indicate unavailable data
        </span>
      </div>

      <div className="h-64 w-full rounded-[var(--ks-radius-md)] border border-[var(--ks-border-subtle)] bg-[var(--ks-bg-canvas)] p-2">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={data}
            onClick={(state) => {
              if (state && state.activeLabel !== undefined) {
                const t = Number(state.activeLabel);
                if (!Number.isNaN(t)) onSelectTime(t);
              }
            }}
          >
            <CartesianGrid stroke="#28384A" strokeDasharray="3 3" />
            <XAxis
              dataKey="t"
              stroke="#A6B6C9"
              tick={{ fontSize: 11 }}
              unit="s"
            />
            <YAxis
              stroke="#A6B6C9"
              tick={{ fontSize: 11 }}
              unit="°"
              domain={mode === 'trunk' ? [40, 190] : [0, 130]}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#131E2C',
                borderColor: '#28384A',
                color: '#F1F5F9',
                fontSize: '12px',
              }}
            />
            <Legend wrapperStyle={{ fontSize: '12px' }} />
            <ReferenceLine x={cursorT} stroke="#F1F5F9" strokeWidth={1.5} />

            {mode === 'knee' && (
              <>
                <Line
                  type="monotone"
                  dataKey="leftKnee"
                  name="Left Knee (°)"
                  stroke="#50E3C2"
                  strokeWidth={2}
                  dot={false}
                  connectNulls={false}
                />
                <Line
                  type="monotone"
                  dataKey="rightKnee"
                  name="Right Knee (°)"
                  stroke="#7FB7FF"
                  strokeWidth={2}
                  strokeDasharray="5 3"
                  dot={false}
                  connectNulls={false}
                />
              </>
            )}

            {mode === 'trunk' && (
              <>
                <Line
                  type="monotone"
                  dataKey="leftTrunk"
                  name="Left Trunk-Thigh (°)"
                  stroke="#50E3C2"
                  strokeWidth={2}
                  dot={false}
                  connectNulls={false}
                />
                <Line
                  type="monotone"
                  dataKey="rightTrunk"
                  name="Right Trunk-Thigh (°)"
                  stroke="#7FB7FF"
                  strokeWidth={2}
                  strokeDasharray="5 3"
                  dot={false}
                  connectNulls={false}
                />
              </>
            )}

            {mode === 'comparison' && (
              <>
                <Line
                  type="monotone"
                  dataKey="leftKnee"
                  name="3D Filtered Left (°)"
                  stroke="#50E3C2"
                  strokeWidth={2}
                  dot={false}
                  connectNulls={false}
                />
                <Line
                  type="monotone"
                  dataKey="rawLeftKnee"
                  name="3D Raw Left (°)"
                  stroke="#F4BF65"
                  strokeWidth={1.5}
                  strokeDasharray="3 3"
                  dot={false}
                  connectNulls={false}
                />
                <Line
                  type="monotone"
                  dataKey="baselineLeftKnee"
                  name="2D Baseline Left (°)"
                  stroke="#7FB7FF"
                  strokeWidth={1.5}
                  dot={false}
                  connectNulls={false}
                />
              </>
            )}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
