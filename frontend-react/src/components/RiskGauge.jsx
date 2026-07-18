const RISK_COLORS = {
  Low:      { text: 'text-risk-low',      fill: 'bg-risk-low' },
  Moderate: { text: 'text-risk-moderate', fill: 'bg-risk-moderate' },
  High:     { text: 'text-risk-high',     fill: 'bg-risk-high' },
}

export default function RiskGauge({ risk, avgProb }) {
  const colors = RISK_COLORS[risk] || RISK_COLORS.Low

  return (
    <div className="border-2 border-brand-light rounded-xl p-4 text-center">
      <div className="text-xs uppercase tracking-widest text-gray-500 mb-1">Overall Risk Level</div>
      <div className={`text-4xl font-extrabold my-1 ${colors.text}`}>{risk}</div>

      <div className="h-2.5 bg-slate-200 rounded-full overflow-hidden my-2">
        <div
          className={`h-full rounded-full transition-all duration-700 ${colors.fill}`}
          style={{ width: `${Math.min(avgProb, 100)}%` }}
        />
      </div>

      <div className="text-xs text-gray-500">Average CVD probability: {avgProb}%</div>
    </div>
  )
}
