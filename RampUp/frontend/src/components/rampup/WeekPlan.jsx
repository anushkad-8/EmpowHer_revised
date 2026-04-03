export default function WeekPlan({ weeks }) {
  return (
    <div className="mb-8">
      <h3 className="text-lg font-medium text-gray-800 mb-4">
        Your ramp-up journey
      </h3>
      <p className="text-sm text-gray-600 mb-4">
        A gradual, week-by-week approach to easing back in. Adjust the pace as needed.
      </p>

      <div className="space-y-4">
        {weeks.map((week) => (
          <div
            key={week.week}
            className="bg-white rounded-lg p-5 border border-gray-200 hover:border-primary-200 transition-colors"
          >
            <div className="flex items-start justify-between mb-2">
              <h4 className="text-base font-medium text-gray-800">
                Week {week.week}: {week.title}
              </h4>
              <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                {week.workload}
              </span>
            </div>
            <p className="text-sm text-gray-600 mb-2 leading-relaxed">
              {week.description}
            </p>
            {week.focus && (
              <div className="text-xs text-gray-500 mt-2 italic">
                Focus: {week.focus}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
