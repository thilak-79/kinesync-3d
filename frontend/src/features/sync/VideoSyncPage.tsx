import { useState } from 'react';
import { Button } from '../../components/ui/Button';
import { Panel } from '../../components/ui/Panel';
import { mapCameraAToB } from '../video-player/utils/timeMapping';

export function VideoSyncPage() {
  const [offsetSec, setOffsetSec] = useState(0.4);
  const [scale, setScale] = useState(1.0);
  const [verified, setVerified] = useState(false);

  const sampleA = 1.25;
  const mappedB = mapCameraAToB(sampleA, scale, offsetSec);

  return (
    <Panel
      title="Video Synchronization Verification"
      subtitle="Affine mapping: B_native = scale × A_native + offset_s. Human verification is required."
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs text-[var(--ks-text-secondary)]">
            Offset (seconds)
          </label>
          <input
            type="number"
            step="0.01"
            value={offsetSec}
            onChange={(e) => {
              setOffsetSec(Number(e.target.value));
              setVerified(false);
            }}
            className="mt-1 w-full rounded-[var(--ks-radius-md)] border border-[var(--ks-border-subtle)] bg-[var(--ks-bg-canvas)] px-3 py-2 text-sm tabular-nums"
          />
        </div>
        <div>
          <label className="block text-xs text-[var(--ks-text-secondary)]">
            Scale Factor
          </label>
          <input
            type="number"
            step="0.001"
            value={scale}
            onChange={(e) => {
              setScale(Number(e.target.value));
              setVerified(false);
            }}
            className="mt-1 w-full rounded-[var(--ks-radius-md)] border border-[var(--ks-border-subtle)] bg-[var(--ks-bg-canvas)] px-3 py-2 text-sm tabular-nums"
          />
        </div>
      </div>

      <div className="mt-4 rounded-[var(--ks-radius-md)] border border-[var(--ks-border-subtle)] bg-[var(--ks-bg-canvas)] p-3 text-xs tabular-nums text-[var(--ks-text-secondary)]">
        Example alignment: Camera A <strong className="text-[var(--ks-text-primary)]">{sampleA.toFixed(2)} s</strong> → Camera B{' '}
        <strong className="text-[var(--ks-accent-primary)]">{mappedB.toFixed(2)} s</strong>
      </div>

      <label className="mt-4 flex items-center gap-2 text-xs text-[var(--ks-text-primary)] cursor-pointer">
        <input
          type="checkbox"
          checked={verified}
          onChange={(e) => setVerified(e.target.checked)}
        />
        I have visually verified the synchronization clap cue in both recordings.
      </label>

      <div className="mt-4 flex gap-2">
        <Button disabled={!verified} onClick={() => {}}>
          Save Verified Sync
        </Button>
        <Button
          variant="secondary"
          onClick={() => {
            setOffsetSec(0.4);
            setScale(1.0);
            setVerified(false);
          }}
        >
          Reset
        </Button>
      </div>
    </Panel>
  );
}
