import type { Session } from '../types/session';
import { adaptContractResultsToSession } from '../services/contractAdapter';
import { generateSquatFrames } from './squatGenerator';
import syntheticResultsRaw from './synthetic_results.json';

const officialSyntheticSession = adaptContractResultsToSession(
  syntheticResultsRaw as unknown as Parameters<
    typeof adaptContractResultsToSession
  >[0],
  {
    id: 'KS-SYN-001',
    label: 'Official Synthetic Squat Fixture (337 frames)',
    athlete_code: 'SYN-01',
    recorded_at: '2026-12-28 09:30',
    notes:
      'Official team synthetic_results.json fixture: 337 frames, 3 completed repetitions. Not human movement evidence.',
  },
);

const partialFrames = generateSquatFrames({
  repCount: 2,
  fps: 25,
  includeOcclusionGap: true,
});

const occlusionDemoSession: Session = {
  id: 'KS-SYN-002',
  label: 'Bodyweight Squat — Occlusion Check',
  exercise: 'Bodyweight Squat',
  athlete_code: 'ATH-02',
  recorded_at: '2026-12-29 14:15',
  duration_s: partialFrames[partialFrames.length - 1]?.timestamp ?? 4.9,
  completed_reps: 2,
  quality_status: 'review',
  source: 'synthetic',
  calibration_id: 'CAL-SYN-DUAL-01',
  notes:
    'Synthetic demo (25 FPS) demonstrating missing left-knee measurements during rep 2.',
  frames: partialFrames,
  repetitions: [
    {
      rep_id: 1,
      status: 'completed',
      start_s: 0.5,
      bottom_s: 1.6,
      end_s: 2.7,
      duration_s: 2.2,
      left_peak_deg: 96.0,
      right_peak_deg: 94.2,
    },
    {
      rep_id: 2,
      status: 'completed',
      start_s: 2.7,
      bottom_s: 3.8,
      end_s: 4.9,
      duration_s: 2.2,
      left_peak_deg: null,
      right_peak_deg: 98.2,
    },
  ],
};

export const MOCK_SESSIONS: Session[] = [
  officialSyntheticSession,
  occlusionDemoSession,
];
