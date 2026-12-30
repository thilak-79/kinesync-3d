/**
 * Validates imported calibration JSON against contracts/calibration.schema.json.
 * Requires label, axes_description, and cameras.A / cameras.B with
 * 3x3 K, 3x3 R, 3-element t, 4..14-element D, positive integer width/height,
 * and nonnegative reprojection_rms_px.
 */
export interface CameraGeometry {
  K: number[][];
  D: number[];
  R: number[][];
  t: number[];
  width: number;
  height: number;
  reprojection_rms_px?: number | null;
}

export interface CalibrationPayload {
  calibration_id?: string;
  label: string;
  axes_description: string;
  units?: string;
  convention?: string;
  reprojection_rms_px?: number | null;
  cameras: {
    A: CameraGeometry;
    B: CameraGeometry;
  };
}

function isFiniteMatrix3x3(m: unknown): m is number[][] {
  return (
    Array.isArray(m) &&
    m.length === 3 &&
    m.every(
      (row) =>
        Array.isArray(row) &&
        row.length === 3 &&
        row.every((v) => typeof v === 'number' && Number.isFinite(v)),
    )
  );
}

const VALID_D_LENGTHS = new Set([4, 5, 8, 12, 14]);

function computeCameraCenter(R: number[][], t: number[]): [number, number, number] {
  return [
    -(R[0][0] * t[0] + R[1][0] * t[1] + R[2][0] * t[2]),
    -(R[0][1] * t[0] + R[1][1] * t[1] + R[2][1] * t[2]),
    -(R[0][2] * t[0] + R[1][2] * t[1] + R[2][2] * t[2]),
  ];
}

function validateCamera(name: 'A' | 'B', cam: unknown): string | null {
  if (!cam || typeof cam !== 'object') {
    return `Camera ${name}: geometry object is missing.`;
  }
  const c = cam as Record<string, unknown>;
  if (!isFiniteMatrix3x3(c.K)) {
    return `Camera ${name}: intrinsic matrix K must contain 3 rows and 3 finite columns.`;
  }
  if (!isFiniteMatrix3x3(c.R)) {
    return `Camera ${name}: rotation matrix R must contain 3 rows and 3 finite columns.`;
  }
  if (
    !Array.isArray(c.t) ||
    c.t.length !== 3 ||
    !c.t.every((v) => typeof v === 'number' && Number.isFinite(v))
  ) {
    return `Camera ${name}: translation vector t must contain exactly 3 finite numbers.`;
  }
  if (
    !Array.isArray(c.D) ||
    !VALID_D_LENGTHS.has(c.D.length) ||
    !c.D.every((v) => typeof v === 'number' && Number.isFinite(v))
  ) {
    return `Camera ${name}: distortion vector D must contain 4, 5, 8, 12, or 14 finite numbers.`;
  }
  if (
    typeof c.width !== 'number' ||
    !Number.isInteger(c.width) ||
    c.width <= 0 ||
    typeof c.height !== 'number' ||
    !Number.isInteger(c.height) ||
    c.height <= 0
  ) {
    return `Camera ${name}: width and height must be positive integers.`;
  }
  if (
    typeof c.reprojection_rms_px !== 'number' ||
    !Number.isFinite(c.reprojection_rms_px) ||
    c.reprojection_rms_px < 0
  ) {
    return `Camera ${name}: reprojection_rms_px is required and must be a nonnegative finite number.`;
  }
  return null;
}

export function validateCalibrationJson(raw: unknown): {
  valid: boolean;
  error?: string;
  data?: CalibrationPayload;
} {
  if (!raw || typeof raw !== 'object') {
    return { valid: false, error: 'Calibration JSON must be an object.' };
  }
  const obj = raw as Record<string, unknown>;
  if (typeof obj.label !== 'string' || obj.label.trim().length === 0) {
    return { valid: false, error: 'Missing required top-level field: label.' };
  }
  if (
    typeof obj.axes_description !== 'string' ||
    obj.axes_description.trim().length === 0
  ) {
    return {
      valid: false,
      error: 'Missing required top-level field: axes_description.',
    };
  }
  const cameras = obj.cameras as Record<string, unknown> | undefined;
  if (!cameras) {
    return { valid: false, error: 'Missing required cameras object.' };
  }
  const errA = validateCamera('A', cameras.A);
  if (errA) return { valid: false, error: errA };
  const errB = validateCamera('B', cameras.B);
  if (errB) return { valid: false, error: errB };

  const camA = cameras.A as CameraGeometry;
  const camB = cameras.B as CameraGeometry;
  const cA = computeCameraCenter(camA.R, camA.t);
  const cB = computeCameraCenter(camB.R, camB.t);
  const dist = Math.hypot(cA[0] - cB[0], cA[1] - cB[1], cA[2] - cB[2]);
  if (dist < 1e-4) {
    return {
      valid: false,
      error: 'Camera A and Camera B centres must not coincide.',
    };
  }

  return { valid: true, data: obj as unknown as CalibrationPayload };
}
