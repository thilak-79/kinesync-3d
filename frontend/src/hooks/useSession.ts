import { useCallback, useEffect, useState } from 'react';
import { getSessionService } from '../services/sessionServiceFactory';
import type { Session, SessionSummary } from '../types/session';

export function useSessionsList() {
  const [sessions, setSessions] = useState<SessionSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const retry = useCallback(() => {
    setLoading(true);
    setError(null);
    setReloadKey((k) => k + 1);
  }, []);

  useEffect(() => {
    let active = true;
    getSessionService()
      .listSessions()
      .then((data) => {
        if (active) {
          setSessions(data);
          setLoading(false);
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setSessions([]);
          setError(
            err instanceof Error
              ? err.message
              : 'Failed to load sessions from configured data source.',
          );
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [reloadKey]);

  return { sessions, loading, error, retry };
}

export function useSession(sessionId: string | undefined) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(Boolean(sessionId));
  const [error, setError] = useState<string | null>(
    sessionId ? null : 'No session identifier provided.',
  );
  const [reloadKey, setReloadKey] = useState(0);

  const retry = useCallback(() => {
    if (!sessionId) return;
    setLoading(true);
    setError(null);
    setReloadKey((k) => k + 1);
  }, [sessionId]);

  useEffect(() => {
    if (!sessionId) return;

    let active = true;
    getSessionService()
      .getSession(sessionId)
      .then((data) => {
        if (!active) return;
        if (!data) {
          setError(`Session "${sessionId}" was not found.`);
          setSession(null);
        } else {
          setSession(data);
          setError(null);
        }
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (active) {
          setSession(null);
          setError(
            err instanceof Error ? err.message : 'Failed to load session details.',
          );
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [sessionId, reloadKey]);

  return { session, loading, error, retry };
}
