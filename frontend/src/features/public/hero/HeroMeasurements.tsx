import type { MovementFrame } from '../../../types/biomechanics';
import { formatAngleDeg, formatPhaseLabel } from '../../../utils/formatAngle';

interface HeroMeasurementsProps {
  frame: MovementFrame;
}

export function HeroMeasurements({ frame }: HeroMeasurementsProps) {
  return (
    <div className="grid grid-cols-3 gap-2 rounded-[var(--ks-radius-md)] border border-[var(--ks-border-subtle)] bg-[var(--ks-bg-canvas)] px-3 py-2.5 text-center">
      <div>
        <div className="text-[11px] text-[var(--ks-text-secondary)]">Left knee</div>
        <div className="mt-0.5 text-sm font-semibold tabular-nums text-[var(--ks-accent-primary)]">
          {formatAngleDeg(frame.angles.left_knee_flexion)}
        </div>
      </div>
      <div>
        <div className="text-[11px] text-[var(--ks-text-secondary)]">Right knee</div>
        <div className="mt-0.5 text-sm font-semibold tabular-nums text-[var(--ks-accent-comparison)]">
          {formatAngleDeg(frame.angles.right_knee_flexion)}
        </div>
      </div>
      <div>
        <div className="text-[11px] text-[var(--ks-text-secondary)]">
          {frame.repetition_id !== null ? `Rep ${frame.repetition_id}` : 'Phase'}
        </div>
        <div className="mt-0.5 text-xs font-medium text-[var(--ks-text-primary)]">
          {formatPhaseLabel(frame.phase)}
        </div>
      </div>
    </div>
  );
}
