export default function ConfidenceMilestones({ milestones }) {
  return (
    <div className="mb-8">
      <h3 className="text-lg font-medium text-gray-800 mb-2">
        Moments that often build confidence
      </h3>
      <p className="text-sm text-gray-600 mb-4">
        These are affirming milestones you might notice along the way. No pressure to reach them by any deadline.
      </p>

      <div className="bg-white rounded-lg p-5 border border-gray-200">
        <ul className="space-y-3">
          {milestones.map((m, idx) => (
            <li key={idx} className="flex items-start gap-3">
              <span className="text-primary-500 mt-1">✓</span>
              <div className="flex-1">
                <div className="text-sm text-gray-700">
                  {typeof m === 'string' ? m : m.milestone}
                </div>
                {typeof m === 'object' && m.description && (
                  <div className="text-xs text-gray-500 mt-1">
                    {m.description}
                  </div>
                )}
                {typeof m === 'object' && m.timeframe && (
                  <div className="text-xs text-gray-400 mt-1 italic">
                    {m.timeframe}
                  </div>
                )}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
