import { useCallback, useEffect, useRef, useState } from 'react'
import { mockMessages } from '~/data/mockSession'
import { sendChatMessage, subscribeToChat, toggleReaction } from '~/services/chatService'
import type { ChatMessage, UserProfile } from '~/types'

const COOLDOWN_MS = 2500
const MAX_LENGTH = 300

export const useChat = (sessionId: string, user: UserProfile) => {
  const [messages, setMessages] = useState<ChatMessage[]>(mockMessages)
  const [error, setError] = useState<string | null>(null)
  const [cooldownRemaining, setCooldownRemaining] = useState(0)
  const lastSentRef = useRef(0)

  useEffect(() => {
    const unsubscribe = subscribeToChat(sessionId, setMessages)
    return () => unsubscribe?.()
  }, [sessionId])

  useEffect(() => {
    if (typeof window === 'undefined') {
      return
    }
    const id = window.setInterval(() => {
      setCooldownRemaining(Math.max(0, COOLDOWN_MS - (Date.now() - lastSentRef.current)))
    }, 300)
    return () => window.clearInterval(id)
  }, [])

  const send = useCallback(
    async (text: string) => {
      const trimmed = text.trim()
      if (!trimmed) {
        return
      }
      const now = Date.now()
      const delta = now - lastSentRef.current
      if (delta < COOLDOWN_MS) {
        setError(`Hold for ${Math.ceil((COOLDOWN_MS - delta) / 1000)}s to avoid spam`)
        return
      }
      if (trimmed.length > MAX_LENGTH) {
        setError('Keep chat messages under 300 characters')
        return
      }
      setError(null)
      lastSentRef.current = now
      await sendChatMessage(sessionId, user, trimmed)
    },
    [sessionId, user],
  )

  const react = useCallback(
    async (messageId: string, emoji: string) => {
      await toggleReaction(sessionId, messageId, emoji, user.id)
    },
    [sessionId, user.id],
  )

  return { messages, send, react, error, cooldownRemaining, maxLength: MAX_LENGTH }
}
