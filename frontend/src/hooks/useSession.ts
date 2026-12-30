import { useEffect, useState } from 'react';
import { mockSessionService } from '../services/mockSessionService';
import type { Session, SessionSummary } from '../types/session';

export function useSessionsList() {
  const [sessions, setSessions] = useState<SessionSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    mockSessionService
      .listSessions()
      .then((data) => {
        if (active) {
          setSessions(data);
          setLoading(false);
        }
      })
      .catch(() => {
        if (active) {
          setError('Failed to load session list.');
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  return { sessions, loading, error };
}

export function useSession(sessionId: string | undefined) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!sessionId) {
      setSession(null);
      setLoading(false);
      setError('No session identifier provided.');
      return;
    }

    let active = true;
    setLoading(true);
    setError(null);

    mockSessionService
      .getSession(sessionId)
      .then((data) => {
        if (!active) return;
        if (!data) {
          setError(`Session "${sessionId}" was not found.`);
          setSession(null);
        } else {
          setSession(data);
        }
        setLoading(false);
      })
      .catch(() => {
        if (active) {
          setError('Failed to load session details.');
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [sessionId]);

  return { session, loading, error };
}
