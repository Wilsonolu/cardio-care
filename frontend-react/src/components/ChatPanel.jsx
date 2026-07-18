import { useEffect, useRef, useState, useCallback } from 'react'
import ChatBubble from './ChatBubble'
import TypingIndicator from './TypingIndicator'

export default function ChatPanel({ messages, isWaiting, assessmentDone, onSend, onStart, started }) {
  const [input, setInput]   = useState('')
  const bottomRef           = useRef(null)
  const textareaRef         = useRef(null)
  const startedRef          = useRef(false)

  // Auto-scroll to latest message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isWaiting])

  // Start session on mount — ref guard prevents StrictMode double-fire
  useEffect(() => {
    if (!started && !startedRef.current) {
      startedRef.current = true
      onStart()
    }
  }, [])

  function handleSubmit(e) {
    e.preventDefault()
    if (!input.trim() || isWaiting || assessmentDone) return
    onSend(input.trim())
    setInput('')
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
    }
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit(e)
    }
  }

  function handleInput(e) {
    e.target.style.height = 'auto'
    e.target.style.height = Math.min(e.target.scrollHeight, 120) + 'px'
    setInput(e.target.value)
  }

  return (
    <section className="flex flex-col flex-1 bg-white border border-brand-light rounded-xl shadow-sm overflow-hidden">

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-3 scrollbar-thin">
        {messages.map(msg => (
          <ChatBubble key={msg.id} role={msg.role} text={msg.text} />
        ))}
        <TypingIndicator visible={isWaiting} />
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <form
        onSubmit={handleSubmit}
        className="flex items-end gap-2 px-4 py-3 border-t border-brand-light bg-white"
      >
        <textarea
          ref={textareaRef}
          value={input}
          onChange={handleInput}
          onKeyDown={handleKeyDown}
          disabled={isWaiting || assessmentDone}
          placeholder={
            assessmentDone
              ? 'Assessment complete. Start a new session to reassess.'
              : 'Type your message here… (Hausa, Yoruba, Igbo, Pidgin, English)'
          }
          rows={2}
          className="flex-1 resize-none border border-slate-300 rounded-xl px-3 py-2 text-sm font-[inherit] outline-none focus:border-brand transition-colors max-h-[120px] overflow-y-auto disabled:opacity-60 disabled:cursor-not-allowed"
        />
        <button
          type="submit"
          disabled={isWaiting || assessmentDone || !input.trim()}
          className="bg-brand hover:bg-brand-dark text-white rounded-xl w-11 h-11 flex items-center justify-center shrink-0 transition-colors active:scale-95 disabled:bg-slate-400 disabled:cursor-not-allowed"
          aria-label="Send"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5">
            <line x1="22" y1="2" x2="11" y2="13" />
            <polygon points="22 2 15 22 11 13 2 9 22 2" />
          </svg>
        </button>
      </form>

    </section>
  )
}
