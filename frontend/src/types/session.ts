import type { MovementFrame, Repetition } from './biomechanics';
import type { QualityStatus } from './quality';

export type SessionSource = 'synthetic' | 'calibrated_dual_view';

export interface SessionSummary {
  id: string;
  label: string;
  exercise: 'Bodyweight Squat';
  athlete_code: string;
  recorded_at: string;
  duration_s: number;
  completed_reps: number;
  quality_status: QualityStatus;
  source: SessionSource;
  calibration_id: string | null;
}

export interface SessionAnalyticsSummary {
  completed_reps?: number;
  incomplete_reps?: number;
  valid_frame_ratio?: number;
  left_knee_rom_deg?: number | null;
  right_knee_rom_deg?: number | null;
}

export interface Session extends SessionSummary {
  notes: string;
  frames: MovementFrame[];
  repetitions: Repetition[];
  summary?: SessionAnalyticsSummary;
  insights?: string[];
  limitations?: string[];
  video_a_url?: string;
  video_b_url?: string;
}
