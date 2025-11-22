import clsx from 'clsx'
import { motion, AnimatePresence } from 'framer-motion'
import { useCallback, useEffect, useRef, useState } from 'react'
import { formatDuration } from '~/utils/timer'

export type TimerMode = 'work' | 'break'

export interface PomodoroTimerState {
  isRunning: boolean
  mode: TimerMode
  remainingSeconds: number
  totalSeconds: number
}

interface PomodoroTimerProps {
  onComplete: (seconds: number, mode: TimerMode) => void | Promise<void>
  presets?: {
    work: number
    break: number
  }
  autoStartBreak?: boolean
}

const DEFAULT_PRESETS = {
  work: 25 * 60, // 25 minutes
  break: 5 * 60, // 5 minutes
}

const prefersReducedMotion = () => {
  if (typeof window === 'undefined') return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export const PomodoroTimer = ({
  onComplete,
  presets = DEFAULT_PRESETS,
  autoStartBreak = true,
}: PomodoroTimerProps) => {
  const [isRunning, setIsRunning] = useState(false)
  const [mode, setMode] = useState<TimerMode>('work')
  const [remainingSeconds, setRemainingSeconds] = useState(presets.work)
  const [totalSeconds] = useState(presets.work)
  const isCompletingRef = useRef(false)

  const progress = (totalSeconds - remainingSeconds) / totalSeconds

  const resetTimer = useCallback((newMode: TimerMode = 'work') => {
    setMode(newMode)
    const duration = newMode === 'work' ? presets.work : presets.break
    setRemainingSeconds(duration)
    setIsRunning(false)
    isCompletingRef.current = false
  }, [presets])

  const handleComplete = useCallback(async () => {
    if (isCompletingRef.current) return
    isCompletingRef.current = true

    try {
      await onComplete(totalSeconds - remainingSeconds, mode)
    } catch (error) {
      console.error('Error completing timer:', error)
    } finally {
      const nextMode: TimerMode = mode === 'work' ? 'break' : 'work'
      const nextDuration = nextMode === 'work' ? presets.work : presets.break
      setMode(nextMode)
      setRemainingSeconds(nextDuration)
      setIsRunning(autoStartBreak)
    }
  }, [mode, remainingSeconds, totalSeconds, presets, autoStartBreak, onComplete])

  useEffect(() => {
    if (typeof window === 'undefined' || !isRunning) {
      return
    }

    const intervalId = window.setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          void handleComplete()
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => window.clearInterval(intervalId)
  }, [isRunning, handleComplete])

  const toggleTimer = () => {
    setIsRunning(!isRunning)
  }

  const skip = () => {
    setRemainingSeconds(0)
  }

  const reset = () => {
    resetTimer('work')
  }

  const switchMode = (newMode: TimerMode) => {
    resetTimer(newMode)
  }

  const modeLabel = mode === 'work' ? 'Focus time' : 'Break time'
  const statusLabel = `${Math.round(progress * 100)}% complete`
  const usesReducedMotion = prefersReducedMotion()

  return (
    <div className="pomodoro-timer">
      <div className="timer-header">
        <div>
          <p className="eyebrow">Pomodoro focus</p>
          <h2>{modeLabel}</h2>
          <p className="helper">
            {isRunning ? 'Timer running' : 'Timer paused'}
          </p>
        </div>
        <AnimatePresence mode="wait">
          <motion.div
            key={remainingSeconds}
            initial={usesReducedMotion ? undefined : { scale: 0.9, opacity: 0.5 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={usesReducedMotion ? undefined : { scale: 0.9, opacity: 0.5 }}
            transition={usesReducedMotion ? {} : { duration: 0.25 }}
            className="timer-display"
          >
            {formatDuration(remainingSeconds)}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="progress-track">
        <motion.div
          className="progress-value"
          animate={{ width: `${progress * 100}%` }}
          transition={usesReducedMotion ? {} : { duration: 0.3 }}
        />
      </div>

      <div className="timer-meta">
        <span>{statusLabel}</span>
        <span className={clsx('pill', isRunning && 'live')}>
          {isRunning ? 'Running' : 'Paused'}
        </span>
      </div>

      <div className="timer-actions">
        <button
          type="button"
          onClick={toggleTimer}
          aria-label={isRunning ? 'Pause timer' : 'Start timer'}
        >
          {isRunning ? 'Pause' : 'Start focus'}
        </button>
        <button
          type="button"
          onClick={skip}
          className="ghost"
          aria-label="Skip to end of session"
        >
          Skip
        </button>
        <button
          type="button"
          onClick={reset}
          className="ghost"
          aria-label="Reset timer"
        >
          Reset
        </button>
      </div>

      <div className="timer-modes">
        <button
          type="button"
          className={clsx('mode-button', mode === 'work' && 'active')}
          onClick={() => switchMode('work')}
          aria-label="Switch to work timer"
          aria-pressed={mode === 'work'}
        >
          Work
        </button>
        <button
          type="button"
          className={clsx('mode-button', mode === 'break' && 'active')}
          onClick={() => switchMode('break')}
          aria-label="Switch to break timer"
          aria-pressed={mode === 'break'}
        >
          Break
        </button>
      </div>
    </div>
  )
}
