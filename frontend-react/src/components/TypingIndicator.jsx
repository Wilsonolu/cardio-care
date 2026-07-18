export default function TypingIndicator({ visible }) {
  if (!visible) return null
  return (
    <div className="flex items-center gap-1 px-5 py-2">
      <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce-1" />
      <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce-2" />
      <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce-3" />
    </div>
  )
}
