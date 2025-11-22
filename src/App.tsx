import { useMemo, useState } from 'react'
import './App.css'
import { ChatPanel } from './components/ChatPanel'
import { Dashboard } from './components/Dashboard'
import { PresencePanel } from './components/PresencePanel'
import { SessionProgress } from './components/SessionProgress'
import { SessionTimer } from './components/SessionTimer'
import { useChat } from './hooks/useChat'
import { usePresence } from './hooks/usePresence'
import { useSession } from './hooks/useSession'
import type { UserProfile } from './types'
import { secondsToHuman } from './utils/timer'

const SESSION_ID = 'demo-session'

const generateUser = (): UserProfile => {
  const anonymousId = typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : Math.random().toString(36).slice(2, 9)
  if (typeof window === 'undefined') {
    return {
      id: anonymousId,
      displayName: 'Treehouse Guest',
    }
  }

  const cached = window.localStorage.getItem('treehouse:user')
  if (cached) {
    return JSON.parse(cached)
  }

  const nextUser = {
    id: anonymousId,
    displayName: `Guest ${new Date().getMinutes()}`,
  }
  window.localStorage.setItem('treehouse:user', JSON.stringify(nextUser))
  return nextUser
}

function App() {
  const [user] = useState<UserProfile>(() => generateUser())
  const currentView = 'dashboard' // Set to 'session' to view session instead of dashboard
  const { session, activeSegment } = useSession(SESSION_ID)
  const presence = usePresence(SESSION_ID, user)
  const { messages, send, react, error, cooldownRemaining, maxLength } = useChat(SESSION_ID, user)

  const teamSeconds = useMemo(() => {
    return Object.values(session.participantsProgress ?? {}).reduce((sum, record) => sum + (record.totalSeconds ?? 0), 0)
  }, [session.participantsProgress])

  const goalPercent = Math.min(100, (teamSeconds / session.goalSeconds) * 100)

  if (currentView === 'dashboard') {
    return <Dashboard userId={user.id} displayName={user.displayName} photoURL={user.photoURL} />
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <div>
          <p className="eyebrow">Session · {session.focusArea}</p>
          <h1>{session.title}</h1>
          <p className="helper">{session.status === 'live' ? 'Live session' : 'Asynchronous update'}</p>
          <div className="session-stats">
            <div className="stat-card">
              <span>Goal</span>
              <strong>{secondsToHuman(session.goalSeconds)}</strong>
            </div>
            <div className="stat-card">
              <span>Watered today</span>
              <strong>{secondsToHuman(teamSeconds)}</strong>
              <div className="progress-track mini">
                <div className="progress-value" style={{ width: `${goalPercent}%` }} />
              </div>
            </div>
          </div>
        </div>
        <PresencePanel presence={presence} />
      </header>

      <main className="session-grid">
        <div className="primary-column">
          <SessionTimer sessionId={SESSION_ID} activeSegment={activeSegment} segments={session.segments} user={user} />
          <SessionProgress session={session} />
        </div>
        <div className="side-column">
          <ChatPanel
            messages={messages}
            onSend={send}
            onReact={react}
            cooldownRemaining={cooldownRemaining}
            error={error}
            maxLength={maxLength}
          />
        </div>
      </main>
    </div>
  )
}

export default App
