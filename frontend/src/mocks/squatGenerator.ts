import type { MovementFrame, SquatPhase } from '../types/biomechanics';
import type { QualityStatus } from '../types/quality';

/**
 * Generates deterministic synthetic squat frames for frontend preview.
 * Uses right-handed y-up coordinates in metres and knee flexion in degrees.
 */
function buildFramePose(flexionDeg: number, occludedLeftKnee: boolean) {
  const rad = (flexionDeg * Math.PI) / 180;
  const hipDrop = 0.36 * Math.sin(rad * 0.85);
  const kneeForward = 0.14 * Math.sin(rad);
  const hipBack = -0.16 * Math.sin(rad);
  const shoulderForward = 0.10 * Math.sin(rad);

  const ankleY = 0.06;
  const kneeY = 0.50 - hipDrop * 0.25;
  const hipY = 0.95 - hipDrop;
  const shoulderY = 1.43 - hipDrop * 1.05;

  return {
    left_ankle: [-0.16, ankleY, 0.0] as [number, number, number],
    left_knee: occludedLeftKnee
      ? null
      : ([-0.16, kneeY, kneeForward] as [number, number, number]),
    left_hip: [-0.16, hipY, hipBack] as [number, number, number],
    left_shoulder: [-0.16, shoulderY, shoulderForward] as [number, number, number],
    right_ankle: [0.16, ankleY, 0.0] as [number, number, number],
    right_knee: [0.16, kneeY, kneeForward] as [number, number, number],
    right_hip: [0.16, hipY, hipBack] as [number, number, number],
    right_shoulder: [0.16, shoulderY, shoulderForward] as [number, number, number],
  };
}

export function generateSquatFrames(options: {
  repCount: number;
  fps: number;
  includeOcclusionGap?: boolean;
}): MovementFrame[] {
  const { repCount, fps, includeOcclusionGap = false } = options;
  const frames: MovementFrame[] = [];
  const dt = 1 / fps;
  let t = 0;

  // Initial standing frames with valid 0.0 degree measurement
  for (let i = 0; i < Math.round(fps * 0.5); i += 1) {
    frames.push({
      timestamp: Number(t.toFixed(4)),
      camera_a_time_s: Number(t.toFixed(4)),
      camera_b_time_s: Number((t + 0.4).toFixed(4)),
      joints: buildFramePose(0, false),
      angles: {
        left_knee_flexion: 0.0,
        right_knee_flexion: 0.0,
        left_trunk_thigh_angle: 180.0,
        right_trunk_thigh_angle: 180.0,
        knee_difference: 0.0,
      },
      quality: {
        status: 'reliable',
        reprojection_error_px: 1.4,
        per_joint: {
          left_knee: 'reliable',
          right_knee: 'reliable',
          left_hip: 'reliable',
          right_hip: 'reliable',
        },
        reasons: [],
      },
      phase: 'standing',
      repetition_id: null,
    });
    t += dt;
  }

  for (let rep = 1; rep <= repCount; rep += 1) {
    const repFrames = Math.round(fps * 2.2);
    for (let i = 0; i < repFrames; i += 1) {
      const u = i / (repFrames - 1);
      const wave = 0.5 - 0.5 * Math.cos(u * 2 * Math.PI);
      const peakDeg = 96 + (rep % 2 === 0 ? 4 : 0);
      const leftDeg = Number((wave * peakDeg).toFixed(1));
      const rightDeg = Number((wave * (peakDeg - 1.8)).toFixed(1));

      let phase: SquatPhase = 'standing';
      if (u < 0.08) phase = 'standing';
      else if (u < 0.42) phase = 'descending';
      else if (u <= 0.58) phase = 'bottom';
      else if (u < 0.92) phase = 'ascending';
      else phase = 'return_to_standing';

      const isGap = includeOcclusionGap && rep === 2 && u >= 0.44 && u <= 0.54;
      const status: QualityStatus = isGap ? 'review' : 'reliable';

      frames.push({
        timestamp: Number(t.toFixed(4)),
        camera_a_time_s: Number(t.toFixed(4)),
        camera_b_time_s: Number((t + 0.4).toFixed(4)),
        joints: buildFramePose(leftDeg, isGap),
        angles: {
          left_knee_flexion: isGap ? null : leftDeg,
          right_knee_flexion: rightDeg,
          left_trunk_thigh_angle: isGap ? null : Number((180 - leftDeg * 0.72).toFixed(1)),
          right_trunk_thigh_angle: Number((180 - rightDeg * 0.72).toFixed(1)),
          knee_difference: isGap ? null : Number(Math.abs(leftDeg - rightDeg).toFixed(1)),
        },
        quality: {
          status,
          reprojection_error_px: isGap ? 3.8 : 1.5,
          per_joint: {
            left_knee: isGap ? 'unavailable' : 'reliable',
            right_knee: 'reliable',
            left_hip: 'reliable',
            right_hip: 'reliable',
          },
          reasons: isGap ? ['Left knee occluded at bottom of rep 2'] : [],
        },
        phase,
        repetition_id: rep,
      });
      t += dt;
    }
  }

  return frames;
}
