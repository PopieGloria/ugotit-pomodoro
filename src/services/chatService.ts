import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
} from 'firebase/firestore'
import { firestore } from '~/lib/firebase'
import { mockMessages } from '~/data/mockSession'
import type { ChatMessage, UserProfile } from '~/types'

const MESSAGE_LIMIT = 200

const hydrateMessage = (docSnapshot: any): ChatMessage => {
  const data = docSnapshot.data()
  return {
    id: docSnapshot.id,
    userId: data.userId,
    displayName: data.displayName,
    text: data.text,
    photoURL: data.photoURL ?? undefined,
    createdAt: data.createdAt?.toDate?.().toISOString() ?? new Date().toISOString(),
    reactions: data.reactions ?? {},
  }
}

const trimOverflowMessages = async (sessionId: string) => {
  if (!firestore) {
    return
  }
  const messagesRef = collection(firestore, 'sessions', sessionId, 'messages')
  const snapshot = await getDocs(query(messagesRef, orderBy('createdAt', 'desc')))
  const overflow = snapshot.docs.slice(MESSAGE_LIMIT)
  await Promise.all(overflow.map((docSnapshot) => deleteDoc(docSnapshot.ref)))
}

export const subscribeToChat = (sessionId: string, callback: (messages: ChatMessage[]) => void) => {
  if (!firestore) {
    callback(mockMessages)
    return () => undefined
  }

  const messagesRef = collection(firestore, 'sessions', sessionId, 'messages')
  const q = query(messagesRef, orderBy('createdAt', 'asc'), limit(MESSAGE_LIMIT))

  return onSnapshot(q, (snapshot) => {
    const entries = snapshot.docs.map(hydrateMessage)
    callback(entries)
  })
}

export const sendChatMessage = async (sessionId: string, user: UserProfile, text: string) => {
  if (!firestore) {
    return
  }

  const messagesRef = collection(firestore, 'sessions', sessionId, 'messages')
  await addDoc(messagesRef, {
    userId: user.id,
    displayName: user.displayName,
    photoURL: user.photoURL ?? null,
    text,
    createdAt: serverTimestamp(),
    reactions: {},
  })
  await trimOverflowMessages(sessionId)
}

export const toggleReaction = async (sessionId: string, messageId: string, emoji: string, userId: string) => {
  if (!firestore) {
    return
  }

  const messageRef = doc(firestore, 'sessions', sessionId, 'messages', messageId)
  await runTransaction(firestore, async (transaction) => {
    const snapshot = await transaction.get(messageRef)
    if (!snapshot.exists()) {
      return
    }

    const data = snapshot.data() as ChatMessage
    const reactions = { ...(data.reactions ?? {}) }
    const existing = new Set(reactions[emoji] ?? [])

    if (existing.has(userId)) {
      existing.delete(userId)
    } else {
      existing.add(userId)
    }

    reactions[emoji] = Array.from(existing)
    transaction.set(messageRef, { reactions }, { merge: true })
  })
}
