import { addSeconds, subMinutes } from 'date-fns'
import type { ChatMessage, ParticipantProgress, PresenceStatus, SessionSummary } from '~/types'

const now = new Date()

const mockParticipants: Record<string, ParticipantProgress> = {
  ana: {
    userId: 'ana',
    displayName: 'Ana Sousa',
    photoURL: 'https://avatars.githubusercontent.com/u/000?v=4',
    totalSeconds: 1800,
    completedSegments: 1,
    contributions: [
      { id: 'a1', segmentId: 'warmup', deltaSeconds: 600, at: subMinutes(now, 25).toISOString() },
      { id: 'a2', segmentId: 'deep-work', deltaSeconds: 1200, at: subMinutes(now, 5).toISOString() },
    ],
  },
  beck: {
    userId: 'beck',
    displayName: 'Beck Tran',
    photoURL: 'https://avatars.githubusercontent.com/u/1?v=4',
    totalSeconds: 2100,
    completedSegments: 1,
    contributions: [
      { id: 'b1', segmentId: 'warmup', deltaSeconds: 900, at: subMinutes(now, 28).toISOString() },
      { id: 'b2', segmentId: 'deep-work', deltaSeconds: 1200, at: subMinutes(now, 2).toISOString() },
    ],
  },
}

export const mockSession: SessionSummary = {
  id: 'demo-session',
  title: 'Treehouse Presence Lab',
  focusArea: 'IA Writer Sprint',
  goalSeconds: 5400,
  status: 'live',
  segments: [
    { id: 'warmup', title: 'Warm-up & Review', durationSeconds: 900, status: 'done' },
    { id: 'deep-work', title: 'Deep Work Sprint', durationSeconds: 2700, status: 'active' },
    { id: 'retro', title: 'Cool-down Retro', durationSeconds: 1800, status: 'pending' },
  ],
  participantsProgress: mockParticipants,
  updatedAt: now.toISOString(),
}

export const mockPresence: PresenceStatus[] = [
  {
    userId: 'ana',
    displayName: 'Ana Sousa',
    photoURL: 'https://avatars.githubusercontent.com/u/000?v=4',
    lastSeen: addSeconds(now, -15).toISOString(),
    online: true,
    sessionId: mockSession.id,
  },
  {
    userId: 'beck',
    displayName: 'Beck Tran',
    photoURL: 'https://avatars.githubusercontent.com/u/1?v=4',
    lastSeen: addSeconds(now, -35).toISOString(),
    online: true,
    sessionId: mockSession.id,
  },
  {
    userId: 'chloe',
    displayName: 'Chloé Ruiz',
    photoURL: 'https://avatars.githubusercontent.com/u/2?v=4',
    lastSeen: addSeconds(now, -180).toISOString(),
    online: false,
    sessionId: mockSession.id,
  },
]

export const mockMessages: ChatMessage[] = [
  {
    id: 'm1',
    userId: 'ana',
    displayName: 'Ana Sousa',
    text: 'Green tea brewed ☕️ ready for the sprint!',
    createdAt: subMinutes(now, 15).toISOString(),
    reactions: { '👍': ['beck'] },
  },
  {
    id: 'm2',
    userId: 'beck',
    displayName: 'Beck Tran',
    text: 'Dropping mockups when the timer ends — stay tuned.',
    createdAt: subMinutes(now, 4).toISOString(),
    reactions: { '✨': ['ana'] },
  },
]

export const createSessionSeed = (sessionId: string): SessionSummary => ({
  ...mockSession,
  id: sessionId,
})
