import RiskGauge from './RiskGauge'
import ModelCard from './ModelCard'

export default function ResultsPanel({ riskResult }) {
  return (
    <aside className="w-[380px] shrink-0 bg-white border border-brand-light rounded-xl shadow-sm p-5 overflow-y-auto flex flex-col gap-4 scrollbar-thin">

      {!riskResult ? (
        <div className="flex flex-col items-center justify-center flex-1 text-center text-gray-400 gap-3 py-10">
          <span className="text-5xl">📊</span>
          <p className="text-sm leading-relaxed">
            Your cardiovascular risk assessment results will appear here once the conversation is complete.
          </p>
        </div>
      ) : (
        <>
          <h2 className="text-base font-bold text-brand border-b-2 border-brand-light pb-2">
            Risk Assessment Results
          </h2>

          <RiskGauge
            risk={riskResult.overall_risk}
            avgProb={riskResult.avg_cvd_prob}
          />

          <div className="flex flex-col gap-2.5">
            {Object.entries(riskResult.model_details || {}).map(([key, detail]) => (
              <ModelCard key={key} modelKey={key} detail={detail} />
            ))}
          </div>

          <div className="bg-orange-50 border border-orange-200 rounded-lg p-3 text-xs text-orange-800 leading-relaxed">
            <strong>Disclaimer:</strong> This is a screening aid only, not a clinical diagnosis.
            Please consult a qualified healthcare professional for medical advice.
          </div>
        </>
      )}

    </aside>
  )
}
