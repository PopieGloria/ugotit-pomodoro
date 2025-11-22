import { useEffect, useState } from 'react'
import { mockPresence } from '~/data/mockSession'
import { startPresenceHeartbeat, subscribeToPresence } from '~/services/presenceService'
import type { PresenceStatus, UserProfile } from '~/types'

export const usePresence = (sessionId: string, user: UserProfile) => {
  const [presence, setPresence] = useState<PresenceStatus[]>(mockPresence)

  useEffect(() => {
    if (!sessionId || !user?.id) {
      return
    }

    const stopHeartbeat = startPresenceHeartbeat(sessionId, user)
    const unsubscribe = subscribeToPresence(sessionId, setPresence)

    return () => {
      stopHeartbeat()
      unsubscribe?.()
    }
  }, [sessionId, user.id])

  return presence
}
