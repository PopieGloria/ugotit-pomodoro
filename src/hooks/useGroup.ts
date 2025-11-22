import { useState, useEffect } from 'react';
import { subscribeToGroup } from '../lib/groups';
import type { Group } from '../types';

interface UseGroupResult {
  group: Group | null;
  loading: boolean;
  error: Error | null;
}

export function useGroup(groupId: string | null): UseGroupResult {
  const [group, setGroup] = useState<Group | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!groupId) {
      setGroup(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    const unsubscribe = subscribeToGroup(
      groupId,
      (updatedGroup) => {
        setGroup(updatedGroup);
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
  }, [groupId]);

  return { group, loading, error };
}
