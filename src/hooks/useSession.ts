import { useEffect, useMemo, useState } from 'react'
import { mockSession } from '~/data/mockSession'
import { subscribeToSession } from '~/services/sessionService'
import type { ParticipantContribution, ParticipantProgress, SessionSegment, SessionSummary } from '~/types'

const toIsoString = (value: unknown) => {
  if (!value) {
    return new Date().toISOString()
  }
  if (typeof value === 'string') {
    return value
  }
  if (value instanceof Date) {
    return value.toISOString()
  }
  if (typeof value === 'object' && value && 'toDate' in value && typeof (value as any).toDate === 'function') {
    return (value as { toDate: () => Date }).toDate().toISOString()
  }
  return new Date().toISOString()
}

const normalizeParticipant = (progress: ParticipantProgress): ParticipantProgress => ({
  ...progress,
  totalSeconds: progress.totalSeconds ?? 0,
  completedSegments: progress.completedSegments ?? 0,
  contributions: (progress.contributions ?? []).map((contribution: ParticipantContribution) => ({
    ...contribution,
    at: toIsoString(contribution.at),
  })),
})

const normalizeSession = (session: SessionSummary): SessionSummary => ({
  ...session,
  participantsProgress: Object.fromEntries(
    Object.entries(session.participantsProgress ?? {}).map(([userId, progress]) => [userId, normalizeParticipant(progress as ParticipantProgress)]),
  ),
})

const findActiveSegment = (segments: SessionSegment[]): SessionSegment | undefined => {
  return segments.find((segment) => segment.status === 'active') ?? segments.find((segment) => segment.status !== 'done')
}

export const useSession = (sessionId: string) => {
  const [session, setSession] = useState<SessionSummary>(mockSession)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsubscribe = subscribeToSession(sessionId, (incoming) => {
      setSession(normalizeSession(incoming))
      setLoading(false)
    })

    return () => {
      unsubscribe?.()
    }
  }, [sessionId])

  const activeSegment = useMemo(() => findActiveSegment(session.segments), [session.segments])

  return { session, activeSegment, loading }
}
