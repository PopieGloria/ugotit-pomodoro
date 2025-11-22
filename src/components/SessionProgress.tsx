import { motion } from 'framer-motion'
import type { SessionSummary } from '~/types'
import { secondsToHuman } from '~/utils/timer'

type SessionProgressProps = {
  session: SessionSummary
}

const getInitials = (name: string) => {
  return name
    .split(' ')
    .map((token) => token.charAt(0))
    .join('')
    .slice(0, 2)
    .toUpperCase()
}

export const SessionProgress = ({ session }: SessionProgressProps) => {
  const participants = Object.values(session.participantsProgress ?? {})

  return (
    <section className="card progress-card">
      <div className="card-header">
        <div>
          <p className="eyebrow">Participants</p>
          <h3>Progress pulse</h3>
        </div>
        <span className="pill subtle">{participants.length} members</span>
      </div>

      <div className="progress-grid">
        {participants.map((participant) => (
          <motion.article
            key={participant.userId}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 220, damping: 24 }}
            className="progress-row"
          >
            <div className="avatar" aria-hidden="true">
              {participant.photoURL ? <img src={participant.photoURL} alt="" /> : getInitials(participant.displayName)}
            </div>
            <div className="progress-body">
              <div className="title-line">
                <strong>{participant.displayName}</strong>
                <span>{participant.completedSegments} segments</span>
              </div>
              <div className="minutes">{secondsToHuman(participant.totalSeconds)}</div>
              <div className="contribution-chips">
                {(participant.contributions ?? []).map((contribution) => (
                  <span key={contribution.id} className="chip">
                    {contribution.segmentId} +{Math.round(contribution.deltaSeconds / 60)}m
                  </span>
                ))}
              </div>
            </div>
          </motion.article>
        ))}
      </div>
    </section>
  )
}
