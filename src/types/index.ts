export type PresenceStatus = {
  userId: string
  displayName: string
  photoURL?: string
  lastSeen?: string
  online: boolean
  sessionId?: string
}

export type SessionSegment = {
  id: string
  title: string
  durationSeconds: number
  status: 'pending' | 'active' | 'done'
  description?: string
}

export type ParticipantContribution = {
  id: string
  segmentId: string
  deltaSeconds: number
  at: string
}

export type ParticipantProgress = {
  userId: string
  displayName: string
  photoURL?: string
  totalSeconds: number
  completedSegments: number
  contributions: ParticipantContribution[]
}

export type SessionSummary = {
  id: string
  title: string
  focusArea: string
  goalSeconds: number
  status: 'live' | 'complete' | 'upcoming'
  segments: SessionSegment[]
  participantsProgress: Record<string, ParticipantProgress>
  updatedAt?: string
}

export type ChatMessage = {
  id: string
  userId: string
  displayName: string
  text: string
  createdAt: string
  photoURL?: string
  reactions?: Record<string, string[]>
}

export type TreeData = {
  wateredSeconds: number
  lastWateredAt?: string
  level: number
  experience: number
}

export type UserProfile = {
  id: string
  displayName: string
  photoURL?: string
}

export type UserDocument = UserProfile & {
  tree?: TreeData
  lastContributionAt?: string
}
