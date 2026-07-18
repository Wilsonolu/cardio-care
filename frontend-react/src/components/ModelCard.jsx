const MODEL_NAMES = {
  logistic_regression: 'Logistic Regression',
  random_forest:       'Random Forest',
  svm:                 'Support Vector Machine (SVM)',
}

export default function ModelCard({ modelKey, detail }) {
  const isHigh = detail.prediction === 'High'
  return (
    <div className="border border-brand-light rounded-lg px-4 py-3">
      <div className="text-xs font-semibold uppercase tracking-wide text-gray-400 mb-1">
        {MODEL_NAMES[modelKey] || modelKey}
      </div>
      <div className={`text-base font-bold ${isHigh ? 'text-risk-high' : 'text-risk-low'}`}>
        {detail.prediction} Risk
      </div>
      <div className="text-xs text-gray-400 mt-0.5">
        CVD probability: {detail.probability_cvd}%
      </div>
    </div>
  )
}
