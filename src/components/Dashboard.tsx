import { useState } from 'react'
import { completePomodoroSession } from '~/services/treeService'
import { useUserDocument } from '~/hooks/useUserDocument'
import type { TimerMode } from './PomodoroTimer'
import { PomodoroTimer } from './PomodoroTimer'
import { Tree } from './Tree'

interface DashboardProps {
  userId: string
  displayName: string
  photoURL?: string
}

export const Dashboard = ({ userId, displayName, photoURL }: DashboardProps) => {
  const userDoc = useUserDocument(userId)
  const [isSubmittingFocus, setIsSubmittingFocus] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  const handleFocusComplete = async (seconds: number, mode: TimerMode) => {
    // Only persist work sessions, not breaks
    if (mode !== 'work' || seconds <= 0) {
      return
    }

    setIsSubmittingFocus(true)
    setError(null)

    try {
      await completePomodoroSession(userId, seconds, displayName, photoURL)
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Failed to save focus session')
      setError(error)
      console.error('Error saving focus session:', error)
    } finally {
      setIsSubmittingFocus(false)
    }
  }

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div>
          <h1>Focus & Grow</h1>
          <p className="helper">Build a better you, one focus session at a time</p>
        </div>
      </header>

      {error && (
        <div className="error-banner" role="alert">
          <p>⚠️ {error.message}</p>
        </div>
      )}

      <main className="dashboard-grid">
        <div className="primary-column">
          <div className="timer-wrapper">
            <PomodoroTimer onComplete={handleFocusComplete} />
            {isSubmittingFocus && (
              <div className="saving-indicator">
                Saving your progress...
              </div>
            )}
          </div>
        </div>
        <div className="side-column">
          <Tree tree={userDoc?.tree} loading={!userDoc} />
        </div>
      </main>
    </div>
  )
}
