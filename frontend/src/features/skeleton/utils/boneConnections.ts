export interface BoneConnection {
  from: string;
  to: string;
  side: 'left' | 'right' | 'center';
}

export const BONE_CONNECTIONS: BoneConnection[] = [
  { from: 'left_shoulder', to: 'right_shoulder', side: 'center' },
  { from: 'left_hip', to: 'right_hip', side: 'center' },
  { from: 'left_shoulder', to: 'left_hip', side: 'left' },
  { from: 'right_shoulder', to: 'right_hip', side: 'right' },
  { from: 'left_hip', to: 'left_knee', side: 'left' },
  { from: 'left_knee', to: 'left_ankle', side: 'left' },
  { from: 'right_hip', to: 'right_knee', side: 'right' },
  { from: 'right_knee', to: 'right_ankle', side: 'right' },
];

export const JOINT_LABELS: Record<string, string> = {
  left_shoulder: 'L Shoulder',
  right_shoulder: 'R Shoulder',
  left_hip: 'L Hip',
  right_hip: 'R Hip',
  left_knee: 'L Knee',
  right_knee: 'R Knee',
  left_ankle: 'L Ankle',
  right_ankle: 'R Ankle',
};
