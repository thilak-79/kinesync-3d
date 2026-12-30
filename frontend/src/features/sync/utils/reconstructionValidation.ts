/**
 * Validates ReconstructionInput JSON against contracts/reconstruction.schema.json.
 */
export function validateReconstructionJson(
  raw: unknown,
  options?: {
    requireCalibrated?: boolean;
    expectedCalibrationId?: string | null;
  },
): {
  valid: boolean;
  error?: string;
} {
  if (!raw || typeof raw !== 'object') {
    return { valid: false, error: 'Reconstruction JSON must be an object.' };
  }
  const obj = raw as Record<string, unknown>;
  if (typeof obj.schema_version !== 'string') {
    return { valid: false, error: 'Missing required field: schema_version.' };
  }
  if (obj.source !== 'calibrated_dual_view' && obj.source !== 'synthetic') {
    return {
      valid: false,
      error: 'Missing or unsupported source: expected "calibrated_dual_view" or "synthetic".',
    };
  }
  if (options?.requireCalibrated) {
    if (obj.source !== 'calibrated_dual_view') {
      return {
        valid: false,
        error: 'Real-camera mode requires source "calibrated_dual_view".',
      };
    }
    if (typeof obj.calibration_id !== 'string' || obj.calibration_id.trim().length === 0) {
      return {
        valid: false,
        error: 'Missing required calibration_id for calibrated_dual_view input.',
      };
    }
    if (
      options.expectedCalibrationId &&
      obj.calibration_id !== options.expectedCalibrationId
    ) {
      return {
        valid: false,
        error: `calibration_id must match attached session calibration (${options.expectedCalibrationId}).`,
      };
    }
  }
  if (obj.units !== 'm') {
    return { valid: false, error: 'Unsupported units: expected "m" (metres).' };
  }
  if (obj.convention !== 'right_handed_y_up') {
    return {
      valid: false,
      error: 'Unsupported convention: expected "right_handed_y_up".',
    };
  }
  if (!Array.isArray(obj.frames) || obj.frames.length < 3) {
    return {
      valid: false,
      error: 'ReconstructionInput must contain at least 3 frames.',
    };
  }

  let prevTime = -Infinity;
  for (let i = 0; i < obj.frames.length; i += 1) {
    const f = obj.frames[i] as Record<string, unknown> | null;
    if (!f || typeof f !== 'object') {
      return { valid: false, error: `Frame ${i}: must be an object.` };
    }
    if (
      typeof f.timestamp !== 'number' ||
      !Number.isFinite(f.timestamp) ||
      f.timestamp < 0 ||
      f.timestamp <= prevTime
    ) {
      return {
        valid: false,
        error: `Frame ${i}: timestamp must be a strictly increasing nonnegative number.`,
      };
    }
    prevTime = f.timestamp;

    if (!f.joints || typeof f.joints !== 'object') {
      return { valid: false, error: `Frame ${i}: missing joints object.` };
    }
    for (const [jName, pos] of Object.entries(f.joints as Record<string, unknown>)) {
      if (pos === null) continue;
      if (
        !Array.isArray(pos) ||
        pos.length !== 3 ||
        !pos.every((v) => typeof v === 'number' && Number.isFinite(v))
      ) {
        return {
          valid: false,
          error: `Frame ${i}, joint "${jName}": must be [x, y, z] finite numbers or null.`,
        };
      }
    }

    const q = f.quality as Record<string, unknown> | undefined;
    if (
      !q ||
      (q.status !== 'reliable' && q.status !== 'review' && q.status !== 'unavailable')
    ) {
      return {
        valid: false,
        error: `Frame ${i}: quality.status must be reliable, review, or unavailable.`,
      };
    }

    if (options?.requireCalibrated) {
      const perJoint = q.per_joint as Record<string, unknown> | undefined;
      for (const [jName, pos] of Object.entries(f.joints as Record<string, unknown>)) {
        if (pos === null) continue;
        const jStatus = perJoint?.[jName];
        if (jStatus !== 'reliable' && jStatus !== 'review' && jStatus !== 'unavailable') {
          return {
            valid: false,
            error: `Frame ${i}, joint "${jName}": missing quality.per_joint status for non-null joint.`,
          };
        }
      }
    }
  }

  return { valid: true };
}
