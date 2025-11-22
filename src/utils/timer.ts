import type { SessionSegment } from '~/types'

export const formatDuration = (totalSeconds: number) => {
  const safeSeconds = Math.max(0, Math.floor(totalSeconds))
  const minutes = Math.floor(safeSeconds / 60)
  const seconds = safeSeconds % 60
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}

export const getSegmentProgress = (durationSeconds: number, remainingSeconds: number) => {
  const safeDuration = Math.max(1, Math.floor(durationSeconds))
  const clippedRemaining = Math.min(safeDuration, Math.max(0, Math.floor(remainingSeconds)))
  const elapsed = safeDuration - clippedRemaining
  const percent = Math.min(100, Math.max(0, (elapsed / safeDuration) * 100))
  return { elapsed, percent }
}

export const getNextSegmentId = (segments: SessionSegment[]) => segments.find((segment) => segment.status !== 'done')?.id

export const aggregateSeconds = (segments: SessionSegment[]) => segments.reduce((sum, segment) => sum + Math.max(0, segment.durationSeconds), 0)

export const secondsToHuman = (seconds: number) => {
  if (seconds <= 0) {
    return '0m'
  }
  const minutes = Math.floor(seconds / 60)
  const hrs = Math.floor(minutes / 60)
  if (hrs > 0) {
    const remainingMinutes = minutes % 60
    return remainingMinutes ? `${hrs}h ${remainingMinutes}m` : `${hrs}h`
  }
  return `${minutes}m`
}
