import { beforeEach, describe, expect, it, vi } from 'vitest';
import { validateCalibrationJson } from '../../features/calibration/calibrationValidation';
import { validateReconstructionJson } from '../../features/sync/utils/reconstructionValidation';
import { apiClient } from '../../services/apiClient';
import { getSessionService } from '../../services/sessionServiceFactory';

const CAMERA_A = {
  K: [
    [1000, 0, 960],
    [0, 1000, 540],
    [0, 0, 1],
  ],
  D: [0.01, -0.02, 0, 0],
  R: [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  ],
  t: [-0.5, 0, 0],
  width: 1920,
  height: 1080,
  reprojection_rms_px: 0.85,
};

const CAMERA_B = {
  ...CAMERA_A,
  t: [0.5, 0, 0],
  reprojection_rms_px: 0.92,
};

describe('Workflow integration & schema validation (mocked HTTP)', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('sends exercise: "squat" in createSession request body', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 201,
      headers: new Headers({ 'content-length': '15' }),
      json: async () => ({ id: 'SES-100' }),
    });
    vi.stubGlobal('fetch', fetchMock);

    const res = await apiClient.createSession({
      label: 'Test Squat',
      athlete_code: 'ATH-01',
      exercise: 'squat',
    });

    expect(res.id).toBe('SES-100');
    const [, init] = fetchMock.mock.calls[0];
    expect(JSON.parse(init.body)).toEqual({
      label: 'Test Squat',
      athlete_code: 'ATH-01',
      exercise: 'squat',
    });
  });

  it('rejects 1x1 matrices, coincident centres, missing RMS, 6-coeff D, and missing camera B', () => {
    expect(
      validateCalibrationJson({
        label: 'Test',
        axes_description: 'y-up',
        cameras: {
          A: { K: [[1]], D: [0, 0, 0, 0], R: [[1]], t: [0], width: 1920, height: 1080, reprojection_rms_px: 0.5 },
          B: CAMERA_B,
        },
      }).valid,
    ).toBe(false);

    expect(
      validateCalibrationJson({
        label: 'Coincident',
        axes_description: 'y-up',
        cameras: { A: CAMERA_A, B: CAMERA_A },
      }).valid,
    ).toBe(false);

    expect(
      validateCalibrationJson({
        label: 'Missing RMS',
        axes_description: 'y-up',
        cameras: {
          A: { ...CAMERA_A, reprojection_rms_px: undefined },
          B: CAMERA_B,
        },
      }).valid,
    ).toBe(false);

    expect(
      validateCalibrationJson({
        label: 'Six D coeffs',
        axes_description: 'y-up',
        cameras: {
          A: { ...CAMERA_A, D: [0, 0, 0, 0, 0, 0] },
          B: CAMERA_B,
        },
      }).valid,
    ).toBe(false);

    expect(
      validateCalibrationJson({
        label: 'Test',
        axes_description: 'y-up',
        cameras: { A: CAMERA_A },
      }).valid,
    ).toBe(false);

    expect(
      validateCalibrationJson({
        label: 'Dual Phone Lab',
        axes_description: 'Right-handed Y-up',
        cameras: { A: CAMERA_A, B: CAMERA_B },
      }).valid,
    ).toBe(true);
  });

  it('rejects malformed reconstruction JSON, missing source, bad calibration_id, and missing per_joint', () => {
    const opts = { requireCalibrated: true, expectedCalibrationId: 'CAL-1' };
    expect(validateReconstructionJson({ frames: [{}, {}, {}] }, opts).valid).toBe(false);

    const validFrames = [
      {
        timestamp: 0.0,
        joints: { left_hip: [0, 1, 0] },
        quality: { status: 'reliable', per_joint: { left_hip: 'reliable' } },
      },
      {
        timestamp: 0.03,
        joints: { left_hip: [0, 0.98, 0] },
        quality: { status: 'reliable', per_joint: { left_hip: 'reliable' } },
      },
      {
        timestamp: 0.06,
        joints: { left_hip: null },
        quality: { status: 'review', per_joint: { left_hip: 'unavailable' } },
      },
    ];

    expect(
      validateReconstructionJson(
        { schema_version: '1.0', units: 'm', convention: 'right_handed_y_up', calibration_id: 'CAL-1', frames: validFrames },
        opts,
      ).valid,
    ).toBe(false);

    expect(
      validateReconstructionJson(
        { schema_version: '1.0', source: 'calibrated_dual_view', units: 'm', convention: 'right_handed_y_up', calibration_id: 'WRONG', frames: validFrames },
        opts,
      ).valid,
    ).toBe(false);

    expect(
      validateReconstructionJson(
        {
          schema_version: '1.0',
          source: 'calibrated_dual_view',
          units: 'm',
          convention: 'right_handed_y_up',
          calibration_id: 'CAL-1',
          frames: [
            { timestamp: 0.0, joints: { left_hip: [0, 1, 0] }, quality: { status: 'reliable' } },
            validFrames[1],
            validFrames[2],
          ],
        },
        opts,
      ).valid,
    ).toBe(false);

    expect(
      validateReconstructionJson(
        {
          schema_version: '1.0',
          source: 'calibrated_dual_view',
          units: 'm',
          convention: 'right_handed_y_up',
          calibration_id: 'CAL-1',
          frames: validFrames,
        },
        opts,
      ).valid,
    ).toBe(true);
  });

  it('sends requests to the configured backend URL and defaults missing quality to unavailable', async () => {
    localStorage.setItem('ks_data_mode', 'backend');
    localStorage.setItem('ks_api_url', 'http://127.0.0.1:9000/api');

    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      headers: new Headers({ 'content-length': '2' }),
      json: async () => [{ id: 'LIVE-01', label: 'Live Squat' }],
    });
    vi.stubGlobal('fetch', fetchMock);

    const list = await getSessionService().listSessions();
    expect(fetchMock).toHaveBeenCalledWith(
      'http://127.0.0.1:9000/api/sessions',
      expect.any(Object),
    );
    expect(list[0].quality_status).toBe('unavailable');
  });

  it('throws an error instead of falling back to synthetic data when backend is offline', async () => {
    localStorage.setItem('ks_data_mode', 'backend');
    vi.stubGlobal(
      'fetch',
      vi.fn().mockRejectedValue(new Error('Network unavailable')),
    );

    await expect(getSessionService().listSessions()).rejects.toThrow(
      'Network unavailable',
    );
  });

  it('handles HTTP 204 No Content without parsing empty JSON', async () => {
    localStorage.setItem('ks_data_mode', 'backend');
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        status: 204,
        headers: new Headers(),
      }),
    );

    await expect(apiClient.deleteSession('LIVE-01')).resolves.toBeUndefined();
  });
});
