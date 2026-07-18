function markdownToHtml(text) {
  if (!text) return ''
  return text
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/\n{2,}/g, '</p><p>')
    .replace(/\n/g, '<br>')
    .replace(/^/, '<p>').replace(/$/, '</p>')
}

export default function ChatBubble({ role, text }) {
  if (role === 'user') {
    return (
      <div className="self-end max-w-[80%] animate-fade-up">
        <div className="bg-brand text-white px-4 py-2.5 rounded-2xl rounded-br-sm text-sm leading-relaxed">
          {text}
        </div>
      </div>
    )
  }

  return (
    <div className="self-start max-w-[80%] animate-fade-up">
      <div className="bg-slate-100 text-gray-800 px-4 py-2.5 rounded-2xl rounded-bl-sm text-sm leading-relaxed">
        <div className="text-xs font-semibold text-brand mb-1">CardioCare AI</div>
        <div
          className="[&>p]:mb-1.5 [&>p:last-child]:mb-0"
          dangerouslySetInnerHTML={{ __html: markdownToHtml(text) }}
        />
      </div>
    </div>
  )
}
