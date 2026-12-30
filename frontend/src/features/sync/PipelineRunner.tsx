import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { Panel } from '../../components/ui/Panel';
import { apiClient } from '../../services/apiClient';
import { validateReconstructionJson } from './utils/reconstructionValidation';

interface PipelineRunnerProps {
  sessionId: string;
  calibrationId?: string | null;
}

export function PipelineRunner({ sessionId, calibrationId = null }: PipelineRunnerProps) {
  const navigate = useNavigate();
  const [backendStatus, setBackendStatus] = useState<string>('loading');
  const [stageMsg, setStageMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [pollTrigger, setPollTrigger] = useState(0);

  useEffect(() => {
    let active = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const ctrl = new AbortController();

    const poll = async () => {
      try {
        const s = await apiClient.getSessionStatus(sessionId, ctrl.signal);
        if (!active) return;
        setBackendStatus(s.status);
        setStageMsg(s.stage ?? null);
        setErrorMsg(s.status === 'failed' ? s.stage ?? 'Backend processing failed.' : null);
        if (s.status === 'processing') {
          timer = setTimeout(poll, 1500);
        }
      } catch (err: unknown) {
        if (!active || ctrl.signal.aborted) return;
        setErrorMsg(err instanceof Error ? err.message : 'Status check failed.');
      }
    };

    poll();
    return () => {
      active = false;
      ctrl.abort();
      if (timer) clearTimeout(timer);
    };
  }, [sessionId, pollTrigger]);

  const handleRunPose = async () => {
    if (pending) return;
    setPending(true);
    setErrorMsg(null);
    try {
      await apiClient.triggerPose(sessionId);
      setBackendStatus('processing');
      setPollTrigger((n) => n + 1);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Pose extraction failed.');
    } finally {
      setPending(false);
    }
  };

  const handleImportReconstruction = async (file: File | undefined) => {
    if (!file || pending) return;
    setPending(true);
    setErrorMsg(null);
    try {
      const parsed = JSON.parse(await file.text());
      const check = validateReconstructionJson(parsed, {
        requireCalibrated: true,
        expectedCalibrationId: calibrationId,
      });
      if (!check.valid) {
        setErrorMsg(check.error ?? 'Invalid ReconstructionInput JSON.');
        return;
      }
      await apiClient.submitReconstruction(sessionId, parsed);
      setBackendStatus('reconstruction_ready');
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Reconstruction import failed.');
    } finally {
      setPending(false);
    }
  };

  const handleAnalyze = async () => {
    if (pending) return;
    setPending(true);
    setErrorMsg(null);
    try {
      await apiClient.triggerAnalysis(sessionId);
      setBackendStatus('processing');
      setPollTrigger((n) => n + 1);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Analysis failed.');
    } finally {
      setPending(false);
    }
  };

  return (
    <Panel
      title="Backend Processing Pipeline"
      subtitle={`Session ${sessionId} · Status: ${backendStatus}`}
    >
      {stageMsg && <p className="mb-3 text-xs text-[var(--ks-text-secondary)]">{stageMsg}</p>}
      {errorMsg && (
        <div className="mb-3 flex items-center gap-3">
          <p className="text-xs text-[var(--ks-status-error)]">{errorMsg}</p>
          <Button
            variant="secondary"
            className="px-2.5 py-1 text-xs"
            onClick={() => setPollTrigger((n) => n + 1)}
          >
            Retry Status
          </Button>
        </div>
      )}

      {backendStatus === 'pose_ready' && (
        <div className="mb-4 rounded-[var(--ks-radius-md)] border border-[var(--ks-status-warning)]/40 bg-[var(--ks-status-warning)]/10 p-3 text-xs text-[var(--ks-status-warning)]">
          <strong>Awaiting reconstruction:</strong> Pose extraction is complete. Member 3&apos;s CV module must supply a validated <code>ReconstructionInput</code> JSON file before analysis can run.
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        {(backendStatus === 'created' || backendStatus === 'failed') && (
          <Button disabled={pending} onClick={handleRunPose}>
            {pending ? 'Submitting...' : 'Run Pose Extraction'}
          </Button>
        )}

        {backendStatus === 'pose_ready' && (
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-[var(--ks-radius-md)] border border-[var(--ks-border-subtle)] bg-[var(--ks-bg-canvas)] px-3 py-2 text-xs hover:bg-[var(--ks-bg-panel-hover)]">
            <span>Import Reconstruction JSON</span>
            <input
              type="file"
              accept="application/json"
              disabled={pending}
              className="hidden"
              onChange={(e) => handleImportReconstruction(e.target.files?.[0])}
            />
          </label>
        )}

        {backendStatus === 'reconstruction_ready' && (
          <Button disabled={pending} onClick={handleAnalyze}>
            {pending ? 'Submitting...' : 'Run Biomechanics Analysis'}
          </Button>
        )}

        {backendStatus === 'completed' && (
          <Button onClick={() => navigate(`/studio/${sessionId}`)}>
            Open Results in Motion Studio
          </Button>
        )}
      </div>
    </Panel>
  );
}
