// AI Reasoning Component - Shows why the system made certain suggestions
// Makes AI behavior visible and explainable

export default function AIReasoning({ explanations, className = "" }) {
  if (!explanations || explanations.length === 0) {
    return null;
  }

  return (
    <div className={`bg-blue-50 border-l-4 border-blue-400 rounded-r-lg p-4 ${className}`}>
      <div className="flex items-start gap-3">
        <div className="flex-shrink-0 mt-0.5">
          <svg className="w-5 h-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <div className="flex-1">
          <h4 className="text-sm font-medium text-blue-900 mb-2">
            Based on what you shared...
          </h4>
          <div className="space-y-2">
            {explanations.map((explanation, index) => (
              <p key={index} className="text-sm text-blue-800 leading-relaxed">
                {explanation.explanation}
              </p>
            ))}
          </div>
          <p className="text-xs text-blue-700 mt-3 italic">
            You can change this anytime
          </p>
        </div>
      </div>
    </div>
  );
}
