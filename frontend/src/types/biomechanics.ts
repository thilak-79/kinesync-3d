import type { MeasurementQuality } from './quality';

/**
 * 3D joint coordinate [x, y, z] in metres (right-handed, y up),
 * or null when the joint is unavailable/occluded.
 */
export type JointPosition = [number, number, number] | null;

export type SquatPhase =
  | 'standing'
  | 'descending'
  | 'bottom'
  | 'ascending'
  | 'return_to_standing';

export interface JointMap {
  left_shoulder: JointPosition;
  left_hip: JointPosition;
  left_knee: JointPosition;
  left_ankle: JointPosition;
  right_shoulder: JointPosition;
  right_hip: JointPosition;
  right_knee: JointPosition;
  right_ankle: JointPosition;
  [key: string]: JointPosition;
}

export interface JointAngles {
  left_knee_flexion: number | null;
  right_knee_flexion: number | null;
  left_trunk_thigh_angle: number | null;
  right_trunk_thigh_angle: number | null;
  knee_difference: number | null;
}

export interface FrameMeasurements {
  left_thigh_length_m?: number | null;
  left_shank_length_m?: number | null;
  right_thigh_length_m?: number | null;
  right_shank_length_m?: number | null;
  hip_height_m?: number | null;
  hip_displacement_m?: number | null;
}

export interface MovementFrame {
  timestamp: number;
  camera_a_time_s: number | null;
  camera_b_time_s: number | null;
  joints: JointMap;
  raw_joints?: JointMap;
  angles: JointAngles;
  raw_angles?: JointAngles;
  baseline_angles?: JointAngles;
  measurements?: FrameMeasurements;
  quality: MeasurementQuality;
  phase: SquatPhase;
  repetition_id: number | null;
}

export interface Repetition {
  rep_id: number;
  status: 'completed' | 'incomplete';
  start_s: number;
  bottom_s: number | null;
  end_s: number;
  duration_s: number;
  descent_s?: number | null;
  ascent_s?: number | null;
  left_peak_deg: number | null;
  right_peak_deg: number | null;
  bilateral_diff_deg?: number | null;
  coverage?: number | null;
}
