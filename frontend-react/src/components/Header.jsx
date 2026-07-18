export default function Header({ language, onLanguageChange, onReset }) {
  return (
    <header className="bg-brand text-white px-6 h-16 flex items-center shadow-md sticky top-0 z-10 shrink-0">
      <div className="flex items-center justify-between w-full max-w-[1200px] mx-auto">

        {/* Logo */}
        <div className="flex items-center gap-3">
          <span className="text-3xl drop-shadow-[0_0_4px_rgba(255,100,100,0.6)]">&#10084;</span>
          <div>
            <div className="font-bold text-lg tracking-wide">CardioCare Nigeria</div>
            <div className="text-xs opacity-80">AI-Driven Cardiovascular Risk Assessment</div>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-3">
          <select
            value={language}
            onChange={e => onLanguageChange(e.target.value)}
            className="bg-white/15 border border-white/30 text-white rounded-lg px-3 py-1.5 text-sm cursor-pointer outline-none [&>option]:text-gray-800 [&>option]:bg-white"
          >
            <option value="auto">🌐 Auto-detect</option>
            <option value="en">🇳🇬 English</option>
            <option value="pidgin">🗣️ Pidgin</option>
            <option value="ha">Hausa</option>
            <option value="yo">Yoruba</option>
            <option value="ig">Igbo</option>
          </select>

          <button
            onClick={onReset}
            className="bg-white/15 border border-white/30 text-white rounded-lg px-3 py-1.5 text-sm hover:bg-white/30 transition-colors"
          >
            &#8635; New Session
          </button>
        </div>

      </div>
    </header>
  )
}
