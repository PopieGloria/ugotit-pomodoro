export interface User {
  id: string;
  name: string;
  email: string;
  groups: string[];
  createdAt: number;
}

export interface Group {
  id: string;
  name: string;
  inviteCode: string;
  members: string[];
  currentSessionId: string | null;
  createdAt: number;
  createdBy: string;
}

export type SessionStatus = 'idle' | 'running' | 'paused' | 'completed';
export type TimerMode = 'focus' | 'shortBreak' | 'longBreak';

export interface TimerState {
  mode: TimerMode;
  durationMs: number;
  cycleCount: number;
  startedAt: number | null;
  remainingMs: number | null;
}

export interface ParticipantProgress {
  status: 'active' | 'inactive';
  completedCycles: number;
  lastActiveAt: number;
}

export interface Session {
  id: string;
  groupId: string;
  leaderId: string;
  status: SessionStatus;
  timer: TimerState;
  participantsProgress: Record<string, ParticipantProgress>;
  createdAt: number;
  updatedAt: number;
}

export interface CreateGroupInput {
  name: string;
  userId: string;
  userName: string;
}

export interface JoinGroupInput {
  inviteCode: string;
  userId: string;
  userName: string;
}

export interface CreateSessionInput {
  groupId: string;
  leaderId: string;
  mode: TimerMode;
  durationMs: number;
}

export interface UpdateTimerInput {
  sessionId: string;
  status: SessionStatus;
  startedAt?: number;
  remainingMs?: number;
}
