import clsx from 'clsx'
import { motion } from 'framer-motion'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { completeSegment, recordProgress } from '~/services/sessionService'
import type { SessionSegment, UserProfile } from '~/types'
import { formatDuration, getSegmentProgress } from '~/utils/timer'

const BUFFER_SECONDS = 15

type SessionTimerProps = {
  sessionId: string
  activeSegment?: SessionSegment
  segments: SessionSegment[]
  user: UserProfile
}

export const SessionTimer = ({ sessionId, activeSegment, segments, user }: SessionTimerProps) => {
  const [isRunning, setIsRunning] = useState(false)
  const [remainingSeconds, setRemainingSeconds] = useState(activeSegment?.durationSeconds ?? 0)
  const bufferRef = useRef(0)
  const hasCompletedRef = useRef(false)

  useEffect(() => {
    setRemainingSeconds(activeSegment?.durationSeconds ?? 0)
    bufferRef.current = 0
    hasCompletedRef.current = false
    setIsRunning(false)
  }, [activeSegment?.id])

  const flushBuffer = useCallback(async () => {
    if (!activeSegment || bufferRef.current <= 0) {
      bufferRef.current = 0
      return
    }
    const delta = bufferRef.current
    bufferRef.current = 0
    await recordProgress(sessionId, user, activeSegment.id, delta)
  }, [activeSegment?.id, sessionId, user])

  const finishSegment = useCallback(async () => {
    if (!activeSegment || hasCompletedRef.current) {
      return
    }
    hasCompletedRef.current = true
    setIsRunning(false)
    await flushBuffer()
    await completeSegment(sessionId, activeSegment.id, user, activeSegment.durationSeconds)
  }, [activeSegment, flushBuffer, sessionId, user])

  useEffect(() => {
    if (typeof window === 'undefined' || !isRunning || !activeSegment) {
      return
    }

    const id = window.setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 0) {
          void finishSegment()
          return 0
        }

        const next = Math.max(0, prev - 1)
        bufferRef.current += 1

        if (bufferRef.current >= BUFFER_SECONDS || next === 0) {
          void flushBuffer()
        }

        if (next === 0) {
          void finishSegment()
        }

        return next
      })
    }, 1000)

    return () => window.clearInterval(id)
  }, [isRunning, activeSegment?.id, flushBuffer, finishSegment])

  useEffect(() => {
    return () => {
      void flushBuffer()
    }
  }, [flushBuffer])

  const progress = useMemo(() => {
    if (!activeSegment) {
      return { elapsed: 0, percent: 0 }
    }
    return getSegmentProgress(activeSegment.durationSeconds, remainingSeconds)
  }, [activeSegment, remainingSeconds])

  const toggleTimer = () => {
    if (!activeSegment) {
      return
    }
    setIsRunning((prev) => !prev)
  }

  const currentStatusLabel = activeSegment ? `${progress.percent.toFixed(0)}% complete` : 'All segments complete'
  const segmentAccent = activeSegment ? `${Math.ceil(activeSegment.durationSeconds / 60)} min sprint` : 'Enjoy the win'

  return (
    <section className="card timer-card">
      <div className="card-header">
        <div>
          <p className="eyebrow">Current segment</p>
          <h2>{activeSegment ? activeSegment.title : 'Session complete'}</h2>
          <p className="helper">{segmentAccent}</p>
        </div>
        <motion.div
          key={remainingSeconds}
          initial={{ scale: 0.9, opacity: 0.5 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.25 }}
          className="timer-display"
        >
          {formatDuration(remainingSeconds)}
        </motion.div>
      </div>

      <div className="progress-track">
        <div className="progress-value" style={{ width: `${progress.percent}%` }} />
      </div>
      <div className="timer-meta">
        <span>{currentStatusLabel}</span>
        {isRunning ? <span className="pill live">Live</span> : <span className="pill">Paused</span>}
      </div>

      <div className="timer-actions">
        <button type="button" onClick={toggleTimer} disabled={!activeSegment}>
          {isRunning ? 'Pause' : 'Start focus'}
        </button>
        <button type="button" className="ghost" onClick={() => void finishSegment()} disabled={!activeSegment}>
          Complete segment
        </button>
      </div>

      <ul className="segment-list">
        {segments.map((segment) => (
          <li key={segment.id} className={clsx('segment-row', segment.status)}>
            <div>
              <p>{segment.title}</p>
              <small>{formatDuration(segment.durationSeconds)}</small>
            </div>
            <span className="pill subtle">{segment.status}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}
