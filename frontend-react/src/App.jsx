import { useState, useCallback } from 'react'
import Header from './components/Header'
import ChatPanel from './components/ChatPanel'
import ResultsPanel from './components/ResultsPanel'

export default function App() {
  const [sessionId, setSessionId]         = useState(null)
  const [messages, setMessages]           = useState([])
  const [isWaiting, setIsWaiting]         = useState(false)
  const [riskResult, setRiskResult]       = useState(null)
  const [assessmentDone, setAssessmentDone] = useState(false)
  const [language, setLanguage]           = useState('auto')

  const addMessage = useCallback((role, text) => {
    setMessages(prev => [...prev, { role, text, id: Date.now() + Math.random() }])
  }, [])

  const startSession = useCallback(async (lang = language) => {
    setMessages([])
    setRiskResult(null)
    setAssessmentDone(false)
    setSessionId(null)
    setIsWaiting(true)

    try {
      const res  = await fetch('/api/chat', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ message: '__START__', language: lang }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.detail || `HTTP ${res.status}`)
      setSessionId(data.session_id)
      addMessage('assistant', data.reply)
    } catch (err) {
      addMessage('assistant',
        `Welcome to CardioCare Nigeria! I am here to help assess your cardiovascular risk.\n\n` +
        `Note: The AI service is currently unavailable (${err.message}). ` +
        `Please add credits at console.anthropic.com to enable the full conversational assessment.`
      )
    } finally {
      setIsWaiting(false)
    }
  }, [language, addMessage])

  const sendMessage = useCallback(async (text) => {
    if (!text.trim() || isWaiting || assessmentDone) return

    addMessage('user', text)
    setIsWaiting(true)

    try {
      const res = await fetch('/api/chat', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ message: text, language, session_id: sessionId }),
      })

      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err.detail || `HTTP ${res.status}`)
      }

      const data = await res.json()
      setSessionId(data.session_id)
      addMessage('assistant', data.reply)

      if (data.risk_result) setRiskResult(data.risk_result)
      if (data.assessment_complete) setAssessmentDone(true)
    } catch (err) {
      addMessage('assistant', `Error: ${err.message}. Please check your connection and try again.`)
    } finally {
      setIsWaiting(false)
    }
  }, [isWaiting, assessmentDone, language, sessionId, addMessage])

  const handleReset = useCallback(async () => {
    if (sessionId) {
      await fetch(`/api/reset?session_id=${sessionId}`, { method: 'POST' }).catch(() => {})
    }
    startSession()
  }, [sessionId, startSession])

  const handleLanguageChange = useCallback((lang) => {
    setLanguage(lang)
  }, [])

  return (
    <div className="flex flex-col h-full bg-green-50">
      <Header
        language={language}
        onLanguageChange={handleLanguageChange}
        onReset={handleReset}
      />
      <main className="flex flex-1 gap-4 p-4 max-w-[1200px] mx-auto w-full overflow-hidden">
        <ChatPanel
          messages={messages}
          isWaiting={isWaiting}
          assessmentDone={assessmentDone}
          onSend={sendMessage}
          onStart={startSession}
          started={messages.length > 0}
        />
        <ResultsPanel riskResult={riskResult} />
      </main>
    </div>
  )
}
