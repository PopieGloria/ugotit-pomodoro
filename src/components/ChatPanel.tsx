import clsx from 'clsx'
import { formatDistanceToNowStrict } from 'date-fns'
import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import type { ChatMessage } from '~/types'

const reactions = ['👍', '✨', '🔥', '💧']

type ChatPanelProps = {
  messages: ChatMessage[]
  onSend: (message: string) => Promise<void> | void
  onReact: (messageId: string, emoji: string) => Promise<void> | void
  cooldownRemaining: number
  error: string | null
  maxLength: number
}

const formatTimestamp = (timestamp: string) => {
  try {
    return formatDistanceToNowStrict(new Date(timestamp), { addSuffix: true })
  } catch {
    return 'just now'
  }
}

export const ChatPanel = ({ messages, onSend, onReact, cooldownRemaining, error, maxLength }: ChatPanelProps) => {
  const [draft, setDraft] = useState('')

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!draft.trim()) {
      return
    }
    await onSend(draft)
    setDraft('')
  }

  return (
    <section className="card chat-card">
      <div className="card-header">
        <div>
          <p className="eyebrow">Session chat</p>
          <h3>Exchange & reactions</h3>
        </div>
        <span className="pill subtle">{messages.length} messages</span>
      </div>

      <div className="chat-log">
        <AnimatePresence initial={false}>
          {messages.map((message) => (
            <motion.article
              key={message.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className="chat-message"
            >
              <div className="chat-meta">
                <strong>{message.displayName}</strong>
                <span>{formatTimestamp(message.createdAt)}</span>
              </div>
              <p>{message.text}</p>
              <div className="reactions">
                {reactions.map((emoji) => {
                  const count = message.reactions?.[emoji]?.length ?? 0
                  const isActive = count > 0
                  return (
                    <motion.button
                      key={emoji}
                      type="button"
                      whileTap={{ scale: 0.9 }}
                      className={clsx('reaction-button', isActive && 'active')}
                      onClick={() => void onReact(message.id, emoji)}
                    >
                      {emoji}
                      {count > 0 && <span className="count">{count}</span>}
                    </motion.button>
                  )
                })}
              </div>
            </motion.article>
          ))}
        </AnimatePresence>
      </div>

      <form className="chat-composer" onSubmit={handleSubmit}>
        <textarea
          placeholder="Cheer on the squad or drop a quick update"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          maxLength={maxLength}
        />
        <div className="chat-actions">
          <small>
            {maxLength - draft.length} chars left
            {error ? ` • ${error}` : ''}
          </small>
          <button type="submit" disabled={!draft.trim() || cooldownRemaining > 0}>
            {cooldownRemaining > 0 ? `Wait ${Math.ceil(cooldownRemaining / 1000)}s` : 'Send'}
          </button>
        </div>
      </form>
    </section>
  )
}
