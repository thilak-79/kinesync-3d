import { MOCK_SESSIONS } from '../mocks/sessions';
import type { Session, SessionSummary } from '../types/session';
import type { SessionService } from './sessionService';

function toSummary(session: Session): SessionSummary {
  const {
    id,
    label,
    exercise,
    athlete_code,
    recorded_at,
    duration_s,
    completed_reps,
    quality_status,
    source,
    calibration_id,
  } = session;
  return {
    id,
    label,
    exercise,
    athlete_code,
    recorded_at,
    duration_s,
    completed_reps,
    quality_status,
    source,
    calibration_id,
  };
}

export const mockSessionService: SessionService = {
  async listSessions(): Promise<SessionSummary[]> {
    return MOCK_SESSIONS.map(toSummary);
  },

  async getSession(sessionId: string): Promise<Session | null> {
    return MOCK_SESSIONS.find((s) => s.id === sessionId) ?? null;
  },
};
