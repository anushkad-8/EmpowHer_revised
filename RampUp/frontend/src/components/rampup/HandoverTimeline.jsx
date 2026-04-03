export default function HandoverTimeline({ timeline }) {
  return (
    <div className="bg-white rounded-lg p-6 border border-gray-200">
      <h3 className="text-lg font-medium text-gray-800 mb-4">
        Gradual Responsibility Handover
      </h3>
      <p className="text-sm text-gray-600 mb-4">
        These are suggested phases. Move through them at your own pace, or skip any that don't feel relevant.
      </p>
      
      <div className="space-y-4">
        {timeline.map((phase, index) => (
          <div
            key={index}
            className="border-l-2 border-primary-200 pl-4 py-2"
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h4 className="font-medium text-gray-800 mb-1">
                  {phase.phase}
                </h4>
                <p className="text-sm text-gray-600 mb-2">
                  {phase.description}
                </p>
                <span className="inline-block text-xs text-gray-500 bg-gray-50 px-2 py-1 rounded">
                  {phase.timeframe}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
