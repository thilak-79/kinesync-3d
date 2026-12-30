import { useEffect, useState } from 'react';
import { Button } from '../../components/ui/Button';
import { Panel } from '../../components/ui/Panel';
import { apiClient } from '../../services/apiClient';
import { getDataMode } from '../../services/sessionServiceFactory';
import { useAnalysisSetup } from '../new-analysis/analysisSetupStore';
import { mapCameraAToB } from '../video-player/utils/timeMapping';
import { PipelineRunner } from './PipelineRunner';

type SyncUiState =
  | 'not_verified'
  | 'verification_required'
  | 'saving'
  | 'local_verified'
  | 'server_confirmed'
  | 'verification_failed';

const SYNC_BADGES: Record<SyncUiState, string> = {
  not_verified: 'Not verified',
  verification_required: 'Verification required',
  saving: 'Saving...',
  local_verified: 'Verified locally (Synthetic Demo)',
  server_confirmed: 'Server confirmed',
  verification_failed: 'Verification failed',
};

export function VideoSyncPage() {
  const {
    sessionId,
    videoA,
    videoB,
    uploadedA,
    uploadedB,
    calibrationId,
    syncConfirmed,
    setSyncConfirmed,
  } = useAnalysisSetup();
  const isBackend = getDataMode() === 'backend';
  const [offsetSec, setOffsetSec] = useState(0.4);
  const [scale, setScale] = useState(1.0);
  const [verified, setVerified] = useState(false);
  const [syncState, setSyncState] = useState<SyncUiState>('not_verified');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isBackend || !sessionId) return;
    const ctrl = new AbortController();
    apiClient
      .getSync(sessionId, ctrl.signal)
      .then((saved) => {
        if (typeof saved.offset_s === 'number') setOffsetSec(saved.offset_s);
        if (typeof saved.scale === 'number') setScale(saved.scale);
        const isConfirmed = Boolean(saved.verified);
        setVerified(isConfirmed);
        setSyncConfirmed(isConfirmed);
        setSyncState(isConfirmed ? 'server_confirmed' : 'not_verified');
      })
      .catch(() => {});
    return () => ctrl.abort();
  }, [isBackend, sessionId, setSyncConfirmed]);

  const sampleA = 1.25;
  const mappedB = mapCameraAToB(sampleA, scale, offsetSec);

  const handleSave = async () => {
    if (!verified) return;
    setErrorMsg(null);

    if (!isBackend) {
      setSyncConfirmed(true);
      setSyncState('local_verified');
      return;
    }

    if (!sessionId || !uploadedA || !uploadedB || !calibrationId) {
      setSyncState('verification_failed');
      setErrorMsg(
        'Backend mode requires an active session, both uploaded videos, and an attached calibration.',
      );
      return;
    }

    setSyncState('saving');
    try {
      await apiClient.saveSync(sessionId, {
        method: 'audio_manual',
        offset_s: offsetSec,
        scale,
        verified: true,
      });
      const readBack = await apiClient.getSync(sessionId);
      if (
        !readBack.verified ||
        Math.abs(readBack.offset_s - offsetSec) > 1e-4 ||
        Math.abs(readBack.scale - scale) > 1e-4
      ) {
        setSyncState('verification_failed');
        setSyncConfirmed(false);
        setVerified(false);
        setErrorMsg('Backend sync readback did not confirm verified=true with matching mapping.');
        return;
      }
      setSyncConfirmed(true);
      setSyncState('server_confirmed');
    } catch (err: unknown) {
      setSyncState('verification_failed');
      setSyncConfirmed(false);
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save sync.');
    }
  };

  const pipelineReady =
    isBackend &&
    Boolean(sessionId) &&
    uploadedA &&
    uploadedB &&
    Boolean(calibrationId) &&
    syncConfirmed;

  return (
    <div className="space-y-6">
      <Panel
        title="Video Synchronization Verification"
        subtitle="Affine mapping: B_native = scale × A_native + offset_s. Human verification is required."
        actions={
          <span className="rounded-full border border-[var(--ks-border-subtle)] bg-[var(--ks-bg-canvas)] px-2.5 py-0.5 text-xs text-[var(--ks-text-secondary)]">
            {SYNC_BADGES[syncState]}
          </span>
        }
      >
        {(videoA || videoB) && (
          <div className="mb-4 grid gap-4 sm:grid-cols-2">
            {videoA && (
              <div className="rounded-[var(--ks-radius-md)] border border-[var(--ks-border-subtle)] bg-[var(--ks-bg-canvas)] p-2">
                <div className="mb-1 text-xs text-[var(--ks-text-secondary)]">Camera A</div>
                <video src={videoA.url} controls className="w-full rounded max-h-40" />
              </div>
            )}
            {videoB && (
              <div className="rounded-[var(--ks-radius-md)] border border-[var(--ks-border-subtle)] bg-[var(--ks-bg-canvas)] p-2">
                <div className="mb-1 text-xs text-[var(--ks-text-secondary)]">Camera B</div>
                <video src={videoB.url} controls className="w-full rounded max-h-40" />
              </div>
            )}
          </div>
        )}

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
                setSyncConfirmed(false);
                setSyncState('verification_required');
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
                setSyncConfirmed(false);
                setSyncState('verification_required');
              }}
              className="mt-1 w-full rounded-[var(--ks-radius-md)] border border-[var(--ks-border-subtle)] bg-[var(--ks-bg-canvas)] px-3 py-2 text-sm tabular-nums"
            />
          </div>
        </div>

        <div className="mt-4 rounded-[var(--ks-radius-md)] border border-[var(--ks-border-subtle)] bg-[var(--ks-bg-canvas)] p-3 text-xs tabular-nums text-[var(--ks-text-secondary)]">
          Alignment preview: Camera A <strong className="text-[var(--ks-text-primary)]">{sampleA.toFixed(2)} s</strong> → Camera B{' '}
          <strong className="text-[var(--ks-accent-primary)]">{mappedB.toFixed(2)} s</strong>
        </div>

        <label className="mt-4 flex items-center gap-2 text-xs text-[var(--ks-text-primary)] cursor-pointer">
          <input
            type="checkbox"
            checked={verified}
            onChange={(e) => {
              setVerified(e.target.checked);
              if (!e.target.checked) {
                setSyncConfirmed(false);
                setSyncState('not_verified');
              }
            }}
          />
          I have visually verified the synchronization clap cue in both recordings.
        </label>

        {errorMsg && <p className="mt-3 text-xs text-[var(--ks-status-error)]">{errorMsg}</p>}

        <div className="mt-4 flex gap-2">
          <Button disabled={!verified || syncState === 'saving'} onClick={handleSave}>
            {syncState === 'saving' ? 'Saving...' : 'Save Verified Sync'}
          </Button>
          <Button
            variant="secondary"
            onClick={() => {
              setOffsetSec(0.4);
              setScale(1.0);
              setVerified(false);
              setSyncConfirmed(false);
              setSyncState('not_verified');
              setErrorMsg(null);
            }}
          >
            Reset
          </Button>
        </div>
      </Panel>

      {pipelineReady && sessionId && (
        <PipelineRunner sessionId={sessionId} calibrationId={calibrationId} />
      )}
    </div>
  );
}
