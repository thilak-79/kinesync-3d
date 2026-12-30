import { describe, expect, it } from 'vitest';
import { mockSessionService } from '../../services/mockSessionService';
import { findNearestFrame } from '../findNearestFrame';
import { formatAngleDeg } from '../formatAngle';
import {
  computeOverlappingIntervalA,
  mapCameraAToB,
} from '../../features/video-player/utils/timeMapping';

describe('KineSync 3D integration & synchronization', () => {
  it('loads the official synthetic_results.json fixture with 337 frames and 3 reps', async () => {
    const session = await mockSessionService.getSession('KS-SYN-001');
    expect(session).not.toBeNull();
    expect(session?.frames.length).toBe(337);
    expect(session?.completed_reps).toBe(3);

    const frameAt530 = findNearestFrame(session!.frames, 5.3);
    expect(frameAt530?.phase).toBe('bottom');
    expect(frameAt530?.repetition_id).toBe(2);
    expect(frameAt530?.angles.left_knee_flexion).toBeGreaterThan(90);
    expect(frameAt530?.angles.right_knee_flexion).toBeGreaterThan(88);
  });

  it('handles missing (null) measurements separately from 0.0°', async () => {
    const occlusion = await mockSessionService.getSession('KS-SYN-002');
    expect(occlusion).not.toBeNull();
    const gapFrame = occlusion!.frames.find((f) => f.angles.left_knee_flexion === null);
    expect(gapFrame).toBeDefined();
    expect(formatAngleDeg(gapFrame!.angles.left_knee_flexion)).toBe('Unavailable');
    expect(formatAngleDeg(0)).toBe('0.0°');
  });

  it('returns null for an invalid session ID', async () => {
    const missing = await mockSessionService.getSession('INVALID-ID');
    expect(missing).toBeNull();
  });

  it('computes affine camera sync mapping for +0.20s and -0.20s offsets', () => {
    expect(mapCameraAToB(1.25, 1, 0.2)).toBe(1.45);
    const overlapPos = computeOverlappingIntervalA({
      durationASec: 6,
      durationBSec: 5,
      scale: 1,
      offsetSec: 0.2,
    });
    expect(overlapPos).toEqual({ startASec: 0, endASec: 4.8 });

    expect(mapCameraAToB(1.25, 1, -0.2)).toBe(1.05);
    const overlapNeg = computeOverlappingIntervalA({
      durationASec: 6,
      durationBSec: 5,
      scale: 1,
      offsetSec: -0.2,
    });
    expect(overlapNeg).toEqual({ startASec: 0.2, endASec: 5.2 });
  });
});
