import { useState } from 'react';
import { Panel } from '../../components/ui/Panel';

interface CalibrationProfile {
  calibration_id: string;
  world_convention: string;
  reprojection_rms_px: number;
  image_width: number;
  image_height: number;
  charuco_squares: string;
}

const SAMPLE_PROFILES: CalibrationProfile[] = [
  {
    calibration_id: 'CAL-SYN-DUAL-01',
    world_convention: 'right_handed_y_up (metres)',
    reprojection_rms_px: 1.42,
    image_width: 1920,
    image_height: 1080,
    charuco_squares: '7x5 · 40mm square / 28mm marker',
  },
];

export function CalibrationPage() {
  const [selected, setSelected] = useState<CalibrationProfile>(SAMPLE_PROFILES[0]);
  const [showMatrix, setShowMatrix] = useState(false);

  return (
    <div className="space-y-6">
      <Panel
        title="Camera Calibration Profile"
        subtitle="Member 3 supplies ChArUco calibration JSON. Importing a profile does not certify physical accuracy."
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-[var(--ks-radius-md)] border border-[var(--ks-border-subtle)] bg-[var(--ks-bg-canvas)] p-3">
            <div className="text-xs text-[var(--ks-text-secondary)]">Calibration ID</div>
            <div className="mt-1 text-sm font-semibold">{selected.calibration_id}</div>
          </div>
          <div className="rounded-[var(--ks-radius-md)] border border-[var(--ks-border-subtle)] bg-[var(--ks-bg-canvas)] p-3">
            <div className="text-xs text-[var(--ks-text-secondary)]">Reprojection RMS</div>
            <div className="mt-1 text-sm font-semibold tabular-nums text-[var(--ks-accent-primary)]">
              {selected.reprojection_rms_px.toFixed(2)} px
            </div>
          </div>
          <div className="rounded-[var(--ks-radius-md)] border border-[var(--ks-border-subtle)] bg-[var(--ks-bg-canvas)] p-3">
            <div className="text-xs text-[var(--ks-text-secondary)]">Resolution & Convention</div>
            <div className="mt-1 text-sm font-semibold tabular-nums">
              {selected.image_width}×{selected.image_height} · {selected.world_convention}
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-[var(--ks-radius-md)] border border-[var(--ks-border-subtle)] bg-[var(--ks-bg-canvas)] px-3 py-2 text-xs hover:bg-[var(--ks-bg-panel-hover)]">
            <span>Import Calibration JSON</span>
            <input
              type="file"
              accept="application/json"
              className="hidden"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                const text = await file.text();
                const parsed = JSON.parse(text) as Partial<CalibrationProfile>;
                setSelected({
                  calibration_id: parsed.calibration_id ?? file.name,
                  world_convention: parsed.world_convention ?? 'right_handed_y_up',
                  reprojection_rms_px: parsed.reprojection_rms_px ?? 0,
                  image_width: parsed.image_width ?? 1920,
                  image_height: parsed.image_height ?? 1080,
                  charuco_squares: parsed.charuco_squares ?? 'Imported profile',
                });
              }}
            />
          </label>
          <button
            type="button"
            onClick={() => setShowMatrix((v) => !v)}
            className="text-xs text-[var(--ks-accent-comparison)] hover:underline cursor-pointer"
          >
            {showMatrix ? 'Hide technical details' : 'Show technical details'}
          </button>
        </div>

        {showMatrix && (
          <pre className="mt-3 overflow-x-auto rounded-[var(--ks-radius-md)] border border-[var(--ks-border-subtle)] bg-[var(--ks-bg-canvas)] p-3 text-xs text-[var(--ks-text-secondary)]">
            {JSON.stringify(selected, null, 2)}
          </pre>
        )}
      </Panel>
    </div>
  );
}
