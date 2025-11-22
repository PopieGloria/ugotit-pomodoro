import { useState, useEffect } from 'react';
import { subscribeToSession } from '../lib/sessions';
import type { Session } from '../types';

interface UseSessionResult {
  session: Session | null;
  loading: boolean;
  error: Error | null;
}

export function useSession(sessionId: string | null): UseSessionResult {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!sessionId) {
      setSession(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    const unsubscribe = subscribeToSession(
      sessionId,
      (updatedSession) => {
        setSession(updatedSession);
        setLoading(false);
      },
      (err) => {
        setError(err);
        setLoading(false);
      }
    );

    return () => {
      unsubscribe();
    };
  }, [sessionId]);

  return { session, loading, error };
}
