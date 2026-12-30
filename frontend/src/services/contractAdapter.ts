import type { MovementFrame, Repetition, SquatPhase } from '../types/biomechanics';
import type { QualityStatus } from '../types/quality';
import type { Session } from '../types/session';

interface RawContractPayload {
  source?: string;
  calibration_id?: string | null;
  frames?: Array<{
    timestamp: number;
    camera_a_time_s?: number | null;
    camera_b_time_s?: number | null;
    joints: MovementFrame['joints'];
    raw_joints?: MovementFrame['joints'];
    angles: MovementFrame['angles'];
    raw_angles?: MovementFrame['angles'];
    baseline_angles?: MovementFrame['angles'];
    measurements?: MovementFrame['measurements'];
    quality: {
      status: QualityStatus;
      reprojection_error_px?: number | null;
      per_joint?: Record<string, QualityStatus>;
      reasons?: string[];
    };
    phase?: string;
  }>;
  repetitions?: Array<{
    rep_id: number;
    status: 'completed' | 'incomplete';
    start_s?: number;
    start_time_s?: number;
    bottom_s?: number | null;
    bottom_time_s?: number | null;
    end_s?: number;
    end_time_s?: number;
    duration_s: number;
    descent_s?: number | null;
    ascent_s?: number | null;
    left_peak_deg: number | null;
    right_peak_deg: number | null;
    bilateral_diff_deg?: number | null;
    coverage?: number | null;
  }>;
  summary?: Session['summary'];
  insights?: Array<string | { message?: string; text?: string }>;
  limitations?: string[];
}

function findRepetitionId(
  timestamp: number,
  reps: Repetition[],
): number | null {
  for (const r of reps) {
    if (timestamp >= r.start_s && timestamp <= r.end_s) {
      return r.rep_id;
    }
  }
  return null;
}

export function adaptContractResultsToSession(
  raw: RawContractPayload,
  meta: {
    id: string;
    label: string;
    athlete_code: string;
    recorded_at: string;
    notes: string;
  },
): Session {
  const repetitions: Repetition[] = (raw.repetitions ?? []).map((r) => ({
    rep_id: r.rep_id,
    status:
      (r.status as string) === 'complete' || r.status === 'completed'
        ? 'completed'
        : 'incomplete',
    start_s: r.start_s ?? r.start_time_s ?? 0,
    bottom_s: r.bottom_s ?? r.bottom_time_s ?? null,
    end_s: r.end_s ?? r.end_time_s ?? 0,
    duration_s: r.duration_s,
    descent_s: r.descent_s ?? null,
    ascent_s: r.ascent_s ?? null,
    left_peak_deg: r.left_peak_deg,
    right_peak_deg: r.right_peak_deg,
    bilateral_diff_deg: r.bilateral_diff_deg ?? null,
    coverage: r.coverage ?? null,
  }));

  const frames: MovementFrame[] = (raw.frames ?? []).map((f) => ({
    timestamp: f.timestamp,
    camera_a_time_s: f.camera_a_time_s ?? null,
    camera_b_time_s: f.camera_b_time_s ?? null,
    joints: f.joints,
    raw_joints: f.raw_joints,
    angles: f.angles,
    raw_angles: f.raw_angles,
    baseline_angles: f.baseline_angles,
    measurements: f.measurements,
    quality: {
      status: f.quality?.status ?? 'reliable',
      reprojection_error_px: f.quality?.reprojection_error_px ?? null,
      per_joint: f.quality?.per_joint ?? {},
      reasons: f.quality?.reasons ?? [],
    },
    phase: (f.phase ?? 'standing') as SquatPhase,
    repetition_id: findRepetitionId(f.timestamp, repetitions),
  }));

  const duration_s =
    frames.length > 0 ? frames[frames.length - 1].timestamp : 0;
  const completed_reps = repetitions.filter(
    (r) => r.status === 'completed',
  ).length;
  const hasReview = frames.some((f) => f.quality.status === 'review');

  const insights = (raw.insights ?? []).map((item) =>
    typeof item === 'string' ? item : item.message ?? item.text ?? '',
  );

  return {
    id: meta.id,
    label: meta.label,
    exercise: 'Bodyweight Squat',
    athlete_code: meta.athlete_code,
    recorded_at: meta.recorded_at,
    duration_s,
    completed_reps,
    quality_status: hasReview ? 'review' : 'reliable',
    source:
      raw.source === 'calibrated_dual_view'
        ? 'calibrated_dual_view'
        : 'synthetic',
    calibration_id: raw.calibration_id ?? null,
    notes: meta.notes,
    frames,
    repetitions,
    summary: raw.summary,
    insights: insights.filter(Boolean),
    limitations: raw.limitations ?? [],
  };
}
