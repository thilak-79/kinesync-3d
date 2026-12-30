import type { MovementFrame } from '../types/biomechanics';

/**
 * Timestamp-based nearest-frame lookup.
 * Does not assume a fixed 30 FPS rate.
 */
export function findNearestFrame(
  frames: MovementFrame[],
  targetTimeSec: number,
): MovementFrame | null {
  if (frames.length === 0) return null;

  let best = frames[0];
  let bestDiff = Math.abs(frames[0].timestamp - targetTimeSec);

  for (let i = 1; i < frames.length; i += 1) {
    const diff = Math.abs(frames[i].timestamp - targetTimeSec);
    if (diff < bestDiff) {
      best = frames[i];
      bestDiff = diff;
    }
  }

  return best;
}
