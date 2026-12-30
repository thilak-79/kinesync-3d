import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { Panel } from '../../components/ui/Panel';
import { apiClient } from '../../services/apiClient';
import { getDataMode } from '../../services/sessionServiceFactory';
import { useAnalysisSetup } from '../new-analysis/analysisSetupStore';
import { validateCalibrationJson } from './calibrationValidation';

interface CalibrationItem {
  calibration_id: string;
  world_convention?: string;
  reprojection_rms_px?: number | null;
  image_width?: number;
  image_height?: number;
}

const SYNTHETIC_PROFILE: CalibrationItem = {
  calibration_id: 'CAL-SYN-DUAL-01',
  world_convention: 'right_handed_y_up (metres)',
  reprojection_rms_px: 1.42,
  image_width: 1920,
  image_height: 1080,
};

export function CalibrationPage() {
  const navigate = useNavigate();
  const { sessionId, setCalibrationId, setSyncConfirmed } = useAnalysisSetup();
  const isBackend = getDataMode() === 'backend';

  const [profiles, setProfiles] = useState<CalibrationItem[]>(
    isBackend ? [] : [SYNTHETIC_PROFILE],
  );
  const [selectedId, setSelectedId] = useState<string>(
    isBackend ? '' : SYNTHETIC_PROFILE.calibration_id,
  );
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isBackend) return;
    const ctrl = new AbortController();
    apiClient
      .listCalibrations(ctrl.signal)
      .then((list) => {
        const mapped = list.map((item) => ({
          calibration_id: String(item.calibration_id ?? ''),
          world_convention: item.world_convention ? String(item.world_convention) : undefined,
          reprojection_rms_px:
            typeof item.reprojection_rms_px === 'number' ? item.reprojection_rms_px : null,
        }));
        setProfiles(mapped);
        if (mapped.length > 0) setSelectedId(mapped[0].calibration_id);
      })
      .catch((err: unknown) => {
        setErrorMsg(err instanceof Error ? err.message : 'Failed to load calibrations.');
      });
    return () => ctrl.abort();
  }, [isBackend]);

  const selected = profiles.find((p) => p.calibration_id === selectedId) ?? null;

  const handleAttach = async () => {
    setErrorMsg(null);
    setStatusMsg(null);
    if (isBackend) {
      if (!sessionId || !selectedId) {
        setErrorMsg('A valid session and server-confirmed calibration ID are required.');
        return;
      }
      try {
        await apiClient.attachCalibration(sessionId, selectedId);
        setCalibrationId(selectedId);
        setSyncConfirmed(false);
        setStatusMsg(`Attached ${selectedId} to session ${sessionId}.`);
      } catch (err: unknown) {
        setErrorMsg(err instanceof Error ? err.message : 'Failed to attach calibration.');
        return;
      }
    }
    navigate('/sync');
  };

  return (
    <Panel
      title="Camera Calibration Profile"
      subtitle="Member 3 supplies ChArUco calibration JSON. Importing a profile does not certify physical accuracy."
    >
      {profiles.length > 0 && (
        <div className="mb-4">
          <label className="block text-xs text-[var(--ks-text-secondary)]">
            Available Calibration Profiles
          </label>
          <select
            value={selectedId}
            onChange={(e) => setSelectedId(e.target.value)}
            className="mt-1 w-full max-w-md rounded-[var(--ks-radius-md)] border border-[var(--ks-border-subtle)] bg-[var(--ks-bg-canvas)] px-3 py-2 text-sm"
          >
            {profiles.map((p) => (
              <option key={p.calibration_id} value={p.calibration_id}>
                {p.calibration_id}
              </option>
            ))}
          </select>
        </div>
      )}

      {selected && (
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-[var(--ks-radius-md)] border border-[var(--ks-border-subtle)] bg-[var(--ks-bg-canvas)] p-3">
            <div className="text-xs text-[var(--ks-text-secondary)]">Calibration ID</div>
            <div className="mt-1 text-sm font-semibold">{selected.calibration_id}</div>
          </div>
          <div className="rounded-[var(--ks-radius-md)] border border-[var(--ks-border-subtle)] bg-[var(--ks-bg-canvas)] p-3">
            <div className="text-xs text-[var(--ks-text-secondary)]">Reprojection RMS</div>
            <div className="mt-1 text-sm font-semibold tabular-nums text-[var(--ks-accent-primary)]">
              {selected.reprojection_rms_px !== null && selected.reprojection_rms_px !== undefined
                ? `${selected.reprojection_rms_px.toFixed(2)} px`
                : 'Unavailable'}
            </div>
          </div>
        </div>
      )}

      {errorMsg && <p className="mt-3 text-xs text-[var(--ks-status-error)]">{errorMsg}</p>}
      {statusMsg && <p className="mt-3 text-xs text-[var(--ks-accent-primary)]">{statusMsg}</p>}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-[var(--ks-radius-md)] border border-[var(--ks-border-subtle)] bg-[var(--ks-bg-canvas)] px-3 py-2 text-xs hover:bg-[var(--ks-bg-panel-hover)]">
          <span>Import & Register Calibration JSON</span>
          <input
            type="file"
            accept="application/json"
            className="hidden"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              setErrorMsg(null);
              try {
                const parsed = JSON.parse(await file.text());
                const check = validateCalibrationJson(parsed);
                if (!check.valid || !check.data) {
                  setErrorMsg(check.error ?? 'Invalid calibration JSON.');
                  return;
                }
                if (isBackend) {
                  const res = await apiClient.registerCalibration(check.data);
                  const newItem: CalibrationItem = {
                    calibration_id: res.calibration_id,
                    world_convention: check.data.axes_description,
                    reprojection_rms_px: check.data.reprojection_rms_px ?? null,
                  };
                  setProfiles((prev) => [newItem, ...prev]);
                  setSelectedId(res.calibration_id);
                  setStatusMsg(`Registered calibration ${res.calibration_id}.`);
                }
              } catch (err: unknown) {
                setErrorMsg(err instanceof Error ? err.message : 'Could not register calibration.');
              }
            }}
          />
        </label>

        <Button onClick={handleAttach} disabled={isBackend && (!sessionId || !selectedId)}>
          Continue to Video Sync
        </Button>
      </div>
    </Panel>
  );
}
