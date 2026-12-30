import type { Session, SessionSummary } from '../types/session';

/**
 * Abstract session service interface.
 * Replace mockSessionService with a FastAPI implementation in Step 2+.
 */
export interface SessionService {
  listSessions(): Promise<SessionSummary[]>;
  getSession(sessionId: string): Promise<Session | null>;
}
