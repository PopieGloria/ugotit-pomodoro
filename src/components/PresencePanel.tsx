import clsx from 'clsx'
import { formatDistanceToNowStrict } from 'date-fns'
import { motion } from 'framer-motion'
import type { PresenceStatus } from '~/types'

type PresencePanelProps = {
  presence: PresenceStatus[]
}

const describeLastSeen = (entry: PresenceStatus) => {
  if (entry.online) {
    return 'Active now'
  }
  if (!entry.lastSeen) {
    return 'Seen moments ago'
  }
  try {
    return `Seen ${formatDistanceToNowStrict(new Date(entry.lastSeen), { addSuffix: true })}`
  } catch (error) {
    console.warn('Unable to format presence date', error)
    return 'Seen recently'
  }
}

export const PresencePanel = ({ presence }: PresencePanelProps) => {
  const sortedPresence = [...presence].sort((a, b) => Number(b.online) - Number(a.online))

  return (
    <div className="presence-panel">
      <span className="pill subtle">{sortedPresence.filter((entry) => entry.online).length} online now</span>
      <div className="presence-pills">
        {sortedPresence.map((entry) => (
          <motion.div
            key={entry.userId}
            className={clsx('presence-pill', entry.online ? 'online' : 'offline')}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            layout
          >
            <span className="status-dot" aria-hidden="true" />
            <div>
              <p>{entry.displayName}</p>
              <small>{describeLastSeen(entry)}</small>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
