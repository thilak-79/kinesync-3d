import type { MovementFrame } from '../../types/biomechanics';
import { formatAngleDeg, formatPhaseLabel } from '../../utils/formatAngle';
import { formatTimeSec } from '../../utils/formatTime';
import { QualityIndicator } from '../../components/ui/QualityIndicator';

interface MeasurementsPanelProps {
  frame: MovementFrame;
}

export function MeasurementsPanel({ frame }: MeasurementsPanelProps) {
  const rows = [
    { label: 'Timestamp', value: formatTimeSec(frame.timestamp) },
    {
      label: 'Repetition',
      value: frame.repetition_id !== null ? `Rep ${frame.repetition_id}` : 'Pre-rep',
    },
    { label: 'Movement Phase', value: formatPhaseLabel(frame.phase) },
    {
      label: 'Left Knee Flexion',
      value: formatAngleDeg(frame.angles.left_knee_flexion),
    },
    {
      label: 'Right Knee Flexion',
      value: formatAngleDeg(frame.angles.right_knee_flexion),
    },
  ];

  return (
    <div className="space-y-4">
      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-1">
        {rows.map((row) => (
          <div
            key={row.label}
            className="rounded-[var(--ks-radius-md)] border border-[var(--ks-border-subtle)] bg-[var(--ks-bg-canvas)] px-3 py-2"
          >
            <dt className="text-xs text-[var(--ks-text-secondary)]">{row.label}</dt>
            <dd className="mt-0.5 text-sm font-semibold tabular-nums text-[var(--ks-text-primary)]">
              {row.value}
            </dd>
          </div>
        ))}
      </dl>

      <div className="rounded-[var(--ks-radius-md)] border border-[var(--ks-border-subtle)] bg-[var(--ks-bg-canvas)] p-3">
        <div className="flex items-center justify-between">
          <span className="text-xs text-[var(--ks-text-secondary)]">
            Frame Quality
          </span>
          <QualityIndicator status={frame.quality.status} />
        </div>
        {frame.quality.reprojection_error_px !== null && (
          <p className="mt-2 text-xs tabular-nums text-[var(--ks-text-secondary)]">
            Reprojection error: {frame.quality.reprojection_error_px.toFixed(1)} px
          </p>
        )}
        {frame.quality.reasons.length > 0 && (
          <p className="mt-1.5 text-xs text-[var(--ks-status-warning)]">
            {frame.quality.reasons.join(' · ')}
          </p>
        )}
      </div>
    </div>
  );
}
