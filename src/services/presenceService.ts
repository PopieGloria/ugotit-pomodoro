import {
  collection,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  where,
} from 'firebase/firestore'
import { onDisconnect, ref, serverTimestamp as rtdbServerTimestamp, set as setRealtime } from 'firebase/database'
import { firestore, realtimeDb } from '~/lib/firebase'
import { mockPresence } from '~/data/mockSession'
import type { PresenceStatus, UserProfile } from '~/types'

const HEARTBEAT_INTERVAL = 30_000
const TTL_PADDING_MS = 75_000

export const startPresenceHeartbeat = (sessionId: string, user: UserProfile) => {
  if (typeof window === 'undefined' || !firestore) {
    return () => undefined
  }

  const presenceRef = doc(firestore, 'presence', user.id)
  const statusRef = realtimeDb ? ref(realtimeDb, `presence/${user.id}`) : null

  if (statusRef) {
    onDisconnect(statusRef).set({ online: false, lastSeen: rtdbServerTimestamp(), sessionId: null }).catch(() => undefined)
  }

  const publishPresence = async (online: boolean) => {
    try {
      await setDoc(
        presenceRef,
        {
          userId: user.id,
          displayName: user.displayName,
          photoURL: user.photoURL ?? null,
          online,
          sessionId,
          lastSeen: serverTimestamp(),
          expiresAt: Timestamp.fromMillis(Date.now() + TTL_PADDING_MS),
        },
        { merge: true },
      )
    } catch (error) {
      console.warn('Unable to publish presence', error)
    }

    if (statusRef) {
      setRealtime(statusRef, {
        online,
        sessionId,
        lastSeen: rtdbServerTimestamp(),
      }).catch(() => undefined)
    }
  }

  publishPresence(true)

  const timer = window.setInterval(() => publishPresence(true), HEARTBEAT_INTERVAL)
  const unloadHandler = () => publishPresence(false)
  window.addEventListener('beforeunload', unloadHandler)

  return () => {
    window.clearInterval(timer)
    window.removeEventListener('beforeunload', unloadHandler)
    publishPresence(false)
  }
}

export const subscribeToPresence = (sessionId: string, callback: (presence: PresenceStatus[]) => void) => {
  if (!firestore) {
    callback(mockPresence)
    return () => undefined
  }

  const q = query(collection(firestore, 'presence'), where('sessionId', '==', sessionId))
  return onSnapshot(q, (snapshot) => {
    const entries: PresenceStatus[] = snapshot.docs.map((docSnapshot) => {
      const data = docSnapshot.data()
      return {
        userId: data.userId ?? docSnapshot.id,
        displayName: data.displayName ?? 'Guest',
        photoURL: data.photoURL ?? undefined,
        lastSeen: data.lastSeen ? data.lastSeen.toDate().toISOString() : undefined,
        online: Boolean(data.online),
        sessionId: data.sessionId ?? sessionId,
      }
    })
    callback(entries)
  })
}
