import type { Session, SessionSummary } from '../types/session';
import { apiClient, getApiBaseUrl } from './apiClient';
import { adaptContractResultsToSession } from './contractAdapter';
import type { SessionService } from './sessionService';

export const fastApiSessionService: SessionService = {
  async listSessions(): Promise<SessionSummary[]> {
    const rawList = await apiClient.listSessions();
    return rawList.map((item) => ({
      id: String(item.id ?? ''),
      label: String(item.label ?? 'Untitled Session'),
      exercise: 'Bodyweight Squat',
      athlete_code: String(item.athlete_code ?? 'anonymous'),
      recorded_at: String(item.created_at ?? item.recorded_at ?? ''),
      duration_s: Number(item.duration_s ?? 0),
      completed_reps: Number(item.completed_reps ?? 0),
      quality_status:
        item.quality_status === 'reliable' ||
        item.quality_status === 'review' ||
        item.quality_status === 'unavailable'
          ? item.quality_status
          : 'unavailable',
      source:
        item.source === 'calibrated_dual_view' ? 'calibrated_dual_view' : 'synthetic',
      calibration_id: item.calibration_id ? String(item.calibration_id) : null,
    }));
  },

  async getSession(sessionId: string): Promise<Session | null> {
    const raw = await apiClient.getResults(sessionId);
    const session = adaptContractResultsToSession(
      raw as Parameters<typeof adaptContractResultsToSession>[0],
      {
        id: sessionId,
        label: String(raw.label ?? `Session ${sessionId}`),
        athlete_code: String(raw.athlete_code ?? 'anonymous'),
        recorded_at: String(raw.created_at ?? ''),
        notes: 'Loaded from local FastAPI backend.',
      },
    );
    if (session.source !== 'synthetic') {
      const base = getApiBaseUrl();
      session.video_a_url = `${base}/sessions/${sessionId}/videos/A`;
      session.video_b_url = `${base}/sessions/${sessionId}/videos/B`;
    }
    return session;
  },
};
