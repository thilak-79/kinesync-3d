/**
 * Affine synchronization mapping: B_native = scale * A_native + offset_s.
 * Never applied twice when frame-level camera_a_time_s / camera_b_time_s exist.
 */
export function mapCameraAToB(
  cameraATimeSec: number,
  scale: number,
  offsetSec: number,
): number {
  return Number((scale * cameraATimeSec + offsetSec).toFixed(4));
}

export function computeOverlappingIntervalA(options: {
  durationASec: number;
  durationBSec: number;
  scale: number;
  offsetSec: number;
}): { startASec: number; endASec: number } | null {
  const { durationASec, durationBSec, scale, offsetSec } = options;
  if (scale <= 0 || durationASec <= 0 || durationBSec <= 0) return null;

  const startFromB = (0 - offsetSec) / scale;
  const endFromB = (durationBSec - offsetSec) / scale;

  const startASec = Math.max(0, startFromB);
  const endASec = Math.min(durationASec, endFromB);

  if (endASec <= startASec) return null;
  return {
    startASec: Number(startASec.toFixed(4)),
    endASec: Number(endASec.toFixed(4)),
  };
}
