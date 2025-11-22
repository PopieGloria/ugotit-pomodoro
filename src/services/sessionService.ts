import {
  doc,
  onSnapshot,
  runTransaction,
  setDoc,
  Timestamp,
} from 'firebase/firestore'
import { firestore } from '~/lib/firebase'
import { createSessionSeed, mockSession } from '~/data/mockSession'
import type { SessionSummary, SessionSegment, UserProfile } from '~/types'
import { calculateLevelFromExperience } from './treeService'

const EXPERIENCE_PER_SECOND = 1

const contributionWindow = 6

const makeContributionId = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`

const normalizeSession = (sessionId: string, data?: Partial<SessionSummary>): SessionSummary => {
  const fallback = createSessionSeed(sessionId)
  return {
    ...fallback,
    ...data,
    id: sessionId,
    segments: (data?.segments ?? fallback.segments).map((segment) => ({
      ...segment,
      status: segment.status ?? 'pending',
    })),
    participantsProgress: data?.participantsProgress ?? fallback.participantsProgress,
    updatedAt: data?.updatedAt ?? new Date().toISOString(),
  }
}

export const subscribeToSession = (sessionId: string, callback: (session: SessionSummary) => void) => {
  if (!firestore) {
    callback(normalizeSession(sessionId, mockSession))
    return () => undefined
  }

  const sessionRef = doc(firestore, 'sessions', sessionId)
  return onSnapshot(sessionRef, (snapshot) => {
    if (!snapshot.exists()) {
      setDoc(sessionRef, createSessionSeed(sessionId)).catch((error) => console.error('Unable to seed session document', error))
      callback(createSessionSeed(sessionId))
      return
    }

    callback(normalizeSession(sessionId, snapshot.data() as SessionSummary))
  })
}

export const recordProgress = async (
  sessionId: string,
  user: UserProfile,
  segmentId: string,
  deltaSeconds: number,
) => {
  if (!firestore || deltaSeconds <= 0) {
    return
  }

  const sessionRef = doc(firestore, 'sessions', sessionId)

  await runTransaction(firestore, async (transaction) => {
    const snapshot = await transaction.get(sessionRef)
    const data = (snapshot.data() ?? {}) as SessionSummary

    const participants = data.participantsProgress ?? {}
    const current = participants[user.id] ?? {
      userId: user.id,
      displayName: user.displayName,
      photoURL: user.photoURL ?? null,
      totalSeconds: 0,
      completedSegments: 0,
      contributions: [],
    }

    const contribution = {
      id: makeContributionId(),
      segmentId,
      deltaSeconds,
      at: Timestamp.now().toDate().toISOString(),
    }

    const nextContributions = [...(current.contributions ?? []), contribution].slice(-contributionWindow)

    participants[user.id] = {
      ...current,
      displayName: user.displayName,
      photoURL: user.photoURL ?? undefined,
      totalSeconds: (current.totalSeconds ?? 0) + deltaSeconds,
      contributions: nextContributions,
    }

    transaction.set(
      sessionRef,
      {
        participantsProgress: participants,
        updatedAt: Timestamp.now().toDate().toISOString(),
      },
      { merge: true },
    )
  })
}

const promoteNextSegment = (segments: SessionSegment[], completedId: string) => {
  const nextSegments = segments.map((segment) =>
    segment.id === completedId ? { ...segment, status: 'done' } : segment.status === 'active' ? { ...segment, status: segment.status } : segment,
  )
  const currentActive = nextSegments.find((segment) => segment.status === 'active')
  if (currentActive) {
    return nextSegments
  }
  const nextPending = nextSegments.find((segment) => segment.status === 'pending')
  if (!nextPending) {
    return nextSegments
  }
  return nextSegments.map((segment) => (segment.id === nextPending.id ? { ...segment, status: 'active' } : segment))
}

export const completeSegment = async (
  sessionId: string,
  segmentId: string,
  user: UserProfile,
  segmentDuration: number,
) => {
  if (!firestore) {
    return
  }

  const sessionRef = doc(firestore, 'sessions', sessionId)
  const userRef = doc(firestore, 'users', user.id)

  await runTransaction(firestore, async (transaction) => {
    const snapshot = await transaction.get(sessionRef)
    const data = (snapshot.data() ?? createSessionSeed(sessionId)) as SessionSummary

    const segments = promoteNextSegment(data.segments, segmentId)
    const participants = data.participantsProgress ?? {}
    const current = participants[user.id] ?? {
      userId: user.id,
      displayName: user.displayName,
      totalSeconds: 0,
      completedSegments: 0,
      contributions: [],
    }

    participants[user.id] = {
      ...current,
      displayName: user.displayName,
      photoURL: user.photoURL ?? undefined,
      completedSegments: (current.completedSegments ?? 0) + 1,
    }

    transaction.set(
      sessionRef,
      {
        segments,
        participantsProgress: participants,
        updatedAt: Timestamp.now().toDate().toISOString(),
      },
      { merge: true },
    )

    const userSnapshot = await transaction.get(userRef)
    const userData = userSnapshot.data() ?? {}
    const currentTree = userData.tree ?? { wateredSeconds: 0, level: 0, experience: 0 }
    const newWateredSeconds = currentTree.wateredSeconds + Math.max(segmentDuration, 0)
    const newExperience = (currentTree.experience ?? 0) + Math.max(segmentDuration, 0) * EXPERIENCE_PER_SECOND
    const { level, experience } = calculateLevelFromExperience(newExperience)

    transaction.set(
      userRef,
      {
        tree: {
          wateredSeconds: newWateredSeconds,
          lastWateredAt: Timestamp.now().toDate().toISOString(),
          level,
          experience,
        },
        lastContributionAt: Timestamp.now().toDate().toISOString(),
      },
      { merge: true },
    )
  })
}
