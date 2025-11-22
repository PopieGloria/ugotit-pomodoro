import { aggregateSeconds, formatDuration, getNextSegmentId, getSegmentProgress, secondsToHuman } from '~/utils/timer'
import type { SessionSegment } from '~/types'

describe('timer utilities', () => {
  it('formats durations as mm:ss', () => {
    expect(formatDuration(0)).toBe('00:00')
    expect(formatDuration(65)).toBe('01:05')
    expect(formatDuration(600)).toBe('10:00')
  })

  it('clamps progress percentages between 0 and 100', () => {
    expect(getSegmentProgress(300, 150)).toEqual({ elapsed: 150, percent: 50 })
    expect(getSegmentProgress(300, -10)).toEqual({ elapsed: 300, percent: 100 })
    expect(getSegmentProgress(300, 1000)).toEqual({ elapsed: 0, percent: 0 })
  })

  it('finds the next actionable segment', () => {
    const segments: SessionSegment[] = [
      { id: 'warmup', title: 'Warm-up', durationSeconds: 300, status: 'done' },
      { id: 'focus', title: 'Focus', durationSeconds: 1800, status: 'active' },
      { id: 'retro', title: 'Retro', durationSeconds: 600, status: 'pending' },
    ]
    expect(getNextSegmentId(segments)).toBe('focus')
  })

  it('summarizes total session seconds', () => {
    const segments: SessionSegment[] = [
      { id: 'a', title: 'A', durationSeconds: 60, status: 'pending' },
      { id: 'b', title: 'B', durationSeconds: 120, status: 'pending' },
    ]
    expect(aggregateSeconds(segments)).toBe(180)
  })

  it('turns seconds into short text', () => {
    expect(secondsToHuman(0)).toBe('0m')
    expect(secondsToHuman(3600)).toBe('1h')
    expect(secondsToHuman(5400)).toBe('1h 30m')
    expect(secondsToHuman(1200)).toBe('20m')
  })
})
