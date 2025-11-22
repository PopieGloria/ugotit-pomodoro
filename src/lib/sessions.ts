import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  onSnapshot,
  Unsubscribe,
} from 'firebase/firestore';
import { nanoid } from 'nanoid';
import { db } from './firebase';
import { updateGroupSession } from './groups';
import type {
  Session,
  CreateSessionInput,
  UpdateTimerInput,
  ParticipantProgress,
} from '../types';

const SESSIONS_COLLECTION = 'sessions';

export async function createSession(input: CreateSessionInput): Promise<Session> {
  const sessionId = nanoid();

  const session: Session = {
    id: sessionId,
    groupId: input.groupId,
    leaderId: input.leaderId,
    status: 'idle',
    timer: {
      mode: input.mode,
      durationMs: input.durationMs,
      cycleCount: 0,
      startedAt: null,
      remainingMs: input.durationMs,
    },
    participantsProgress: {},
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };

  await setDoc(doc(db, SESSIONS_COLLECTION, sessionId), session);
  await updateGroupSession(input.groupId, sessionId);

  return session;
}

export async function startSession(sessionId: string): Promise<void> {
  const now = Date.now();
  
  await updateDoc(doc(db, SESSIONS_COLLECTION, sessionId), {
    status: 'running',
    'timer.startedAt': now,
    updatedAt: now,
  });
}

export async function pauseSession(
  sessionId: string,
  remainingMs: number
): Promise<void> {
  const now = Date.now();
  
  await updateDoc(doc(db, SESSIONS_COLLECTION, sessionId), {
    status: 'paused',
    'timer.remainingMs': remainingMs,
    'timer.startedAt': null,
    updatedAt: now,
  });
}

export async function stopSession(sessionId: string): Promise<void> {
  const now = Date.now();
  const sessionDoc = await getDoc(doc(db, SESSIONS_COLLECTION, sessionId));
  
  if (!sessionDoc.exists()) {
    throw new Error('Session not found');
  }

  const session = sessionDoc.data() as Session;

  await updateDoc(doc(db, SESSIONS_COLLECTION, sessionId), {
    status: 'completed',
    'timer.startedAt': null,
    updatedAt: now,
  });

  await updateGroupSession(session.groupId, null);
}

export async function updateTimer(input: UpdateTimerInput): Promise<void> {
  const now = Date.now();
  const updates: Record<string, unknown> = {
    status: input.status,
    updatedAt: now,
  };

  if (input.startedAt !== undefined) {
    updates['timer.startedAt'] = input.startedAt;
  }

  if (input.remainingMs !== undefined) {
    updates['timer.remainingMs'] = input.remainingMs;
  }

  await updateDoc(doc(db, SESSIONS_COLLECTION, input.sessionId), updates);
}

export async function incrementCycle(sessionId: string): Promise<void> {
  const sessionDoc = await getDoc(doc(db, SESSIONS_COLLECTION, sessionId));
  
  if (!sessionDoc.exists()) {
    throw new Error('Session not found');
  }

  const session = sessionDoc.data() as Session;
  const newCycleCount = session.timer.cycleCount + 1;

  await updateDoc(doc(db, SESSIONS_COLLECTION, sessionId), {
    'timer.cycleCount': newCycleCount,
    updatedAt: Date.now(),
  });
}

export async function updateParticipantProgress(
  sessionId: string,
  userId: string,
  progress: Partial<ParticipantProgress>
): Promise<void> {
  const sessionDoc = await getDoc(doc(db, SESSIONS_COLLECTION, sessionId));
  
  if (!sessionDoc.exists()) {
    throw new Error('Session not found');
  }

  const session = sessionDoc.data() as Session;
  const currentProgress = session.participantsProgress[userId] || {
    status: 'active',
    completedCycles: 0,
    lastActiveAt: Date.now(),
  };

  const updatedProgress = {
    ...currentProgress,
    ...progress,
    lastActiveAt: Date.now(),
  };

  await updateDoc(doc(db, SESSIONS_COLLECTION, sessionId), {
    [`participantsProgress.${userId}`]: updatedProgress,
    updatedAt: Date.now(),
  });
}

export async function getSession(sessionId: string): Promise<Session | null> {
  const sessionDoc = await getDoc(doc(db, SESSIONS_COLLECTION, sessionId));
  
  if (!sessionDoc.exists()) {
    return null;
  }

  return sessionDoc.data() as Session;
}

export function subscribeToSession(
  sessionId: string,
  callback: (session: Session | null) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  const sessionRef = doc(db, SESSIONS_COLLECTION, sessionId);

  return onSnapshot(
    sessionRef,
    (snapshot) => {
      if (snapshot.exists()) {
        callback(snapshot.data() as Session);
      } else {
        callback(null);
      }
    },
    (error) => {
      if (onError) {
        onError(error as Error);
      } else {
        console.error('Error subscribing to session:', error);
      }
    }
  );
}
