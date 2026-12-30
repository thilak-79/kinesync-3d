import { Activity, AlertTriangle, Upload, X } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { Panel } from '../../components/ui/Panel';
import { apiClient } from '../../services/apiClient';
import { getDataMode } from '../../services/sessionServiceFactory';
import { useAnalysisSetup } from './analysisSetupStore';

const MAX_FILE_BYTES = 250 * 1024 * 1024;

export function NewAnalysisPage() {
  const navigate = useNavigate();
  const setup = useAnalysisSetup();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const handleSelect = (camera: 'A' | 'B', file: File | undefined) => {
    if (!file) return;
    setErrorMsg(null);
    if (file.size > MAX_FILE_BYTES) {
      setErrorMsg(`Camera ${camera} exceeds the 250 MiB backend limit.`);
      return;
    }
    setup.selectVideo(camera, file);
  };

  const isDuplicate =
    setup.videoA &&
    setup.videoB &&
    setup.videoA.file.name === setup.videoB.file.name &&
    setup.videoA.file.size === setup.videoB.file.size;

  const handleSubmit = async () => {
    if (!setup.videoA || !setup.videoB || !setup.consent) return;
    setErrorMsg(null);

    if (getDataMode() === 'synthetic') {
      navigate('/calibration');
      return;
    }

    setSubmitting(true);
    try {
      let sid = setup.sessionId;
      if (!sid) {
        setStatusMsg('Creating session...');
        const created = await apiClient.createSession({
          label: setup.label,
          athlete_code: setup.athleteCode,
          exercise: 'squat',
        });
        sid = created.id;
        setup.setSessionId(sid);
      }
      if (!setup.uploadedA) {
        setStatusMsg('Uploading Camera A...');
        await apiClient.uploadVideo(sid, 'A', setup.videoA.file);
        setup.setUploadedA(true);
      }
      if (!setup.uploadedB) {
        setStatusMsg('Uploading Camera B...');
        await apiClient.uploadVideo(sid, 'B', setup.videoB.file);
        setup.setUploadedB(true);
      }
      setStatusMsg('Both videos uploaded.');
      navigate('/calibration');
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <Panel
        title="New Dual-Smartphone Squat Analysis"
        subtitle="Select Camera A and Camera B recordings, confirm consent, or explore the official synthetic demo."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs text-[var(--ks-text-secondary)]">Session Label</label>
            <input
              value={setup.label}
              onChange={(e) => setup.setLabel(e.target.value)}
              className="mt-1 w-full rounded-[var(--ks-radius-md)] border border-[var(--ks-border-subtle)] bg-[var(--ks-bg-canvas)] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs text-[var(--ks-text-secondary)]">Anonymous Athlete Code</label>
            <input
              value={setup.athleteCode}
              onChange={(e) => setup.setAthleteCode(e.target.value)}
              className="mt-1 w-full rounded-[var(--ks-radius-md)] border border-[var(--ks-border-subtle)] bg-[var(--ks-bg-canvas)] px-3 py-2 text-sm"
            />
          </div>
        </div>

        {errorMsg && <p className="mt-3 text-xs text-[var(--ks-status-error)]">{errorMsg}</p>}
        {statusMsg && !errorMsg && (
          <p className="mt-3 text-xs text-[var(--ks-accent-primary)]">{statusMsg}</p>
        )}
        {isDuplicate && (
          <p className="mt-3 flex items-center gap-1.5 text-xs text-[var(--ks-status-warning)]">
            <AlertTriangle className="h-4 w-4" />
            Camera A and Camera B appear to be the exact same file.
          </p>
        )}

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {(['A', 'B'] as const).map((cam) => {
            const slot = cam === 'A' ? setup.videoA : setup.videoB;
            const uploaded = cam === 'A' ? setup.uploadedA : setup.uploadedB;
            return (
              <div
                key={cam}
                className="rounded-[var(--ks-radius-md)] border border-dashed border-[var(--ks-border-subtle)] bg-[var(--ks-bg-canvas)] p-4"
              >
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-sm font-semibold">
                    Camera {cam} {uploaded && '· Uploaded'}
                  </span>
                  {slot && (
                    <button
                      type="button"
                      aria-label={`Remove Camera ${cam}`}
                      onClick={() => setup.clearVideo(cam)}
                      className="text-xs text-[var(--ks-text-secondary)] hover:text-[var(--ks-status-error)] cursor-pointer"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>
                {slot ? (
                  <div className="space-y-2">
                    <video src={slot.url} controls className="w-full rounded max-h-48" />
                    <p className="text-xs tabular-nums text-[var(--ks-text-secondary)]">
                      {slot.file.name} · {(slot.file.size / (1024 * 1024)).toFixed(1)} MiB
                    </p>
                  </div>
                ) : (
                  <label className="flex cursor-pointer flex-col items-center justify-center py-8 text-center">
                    <Upload className="mb-2 h-6 w-6 text-[var(--ks-accent-primary)]" />
                    <span className="text-xs text-[var(--ks-text-secondary)]">
                      Click to select Camera {cam} MP4/MOV (max 250 MiB)
                    </span>
                    <input
                      type="file"
                      accept="video/mp4,video/quicktime"
                      className="hidden"
                      onChange={(e) => handleSelect(cam, e.target.files?.[0])}
                    />
                  </label>
                )}
              </div>
            );
          })}
        </div>

        <label className="mt-4 flex items-center gap-2 text-xs text-[var(--ks-text-secondary)] cursor-pointer">
          <input
            type="checkbox"
            checked={setup.consent}
            onChange={(e) => setup.setConsent(e.target.checked)}
          />
          I confirm participant consent has been obtained for local biomechanics processing.
        </label>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <Button
              disabled={!setup.videoA || !setup.videoB || !setup.consent || submitting}
              onClick={handleSubmit}
            >
              {submitting ? 'Uploading...' : 'Continue to Calibration'}
            </Button>
            <Button variant="ghost" onClick={setup.resetSetup}>
              Reset Setup
            </Button>
          </div>
          <Button variant="secondary" onClick={() => navigate('/studio/KS-SYN-001')}>
            <Activity className="h-4 w-4" />
            <span>Open Official Synthetic Demo</span>
          </Button>
        </div>
      </Panel>
    </div>
  );
}
