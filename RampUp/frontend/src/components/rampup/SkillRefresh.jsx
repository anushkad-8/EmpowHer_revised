export default function SkillRefresh({ skills }) {
  return (
    <div className="mb-8">
      <h3 className="text-lg font-medium text-gray-800 mb-2">
        Optional skill refresh
      </h3>
      <p className="text-sm text-gray-600 mb-4">
        These are suggestions only — take them up if and when you feel ready. There's no urgency.
      </p>

      <div className="bg-white rounded-lg p-5 border border-gray-200">
        <ul className="space-y-3">
          {skills.map((s, idx) => (
            <li key={idx} className="flex items-start gap-3">
              <span className="text-primary-500 mt-1">•</span>
              <div className="flex-1">
                <div className="text-sm text-gray-700">
                  {s.skill}
                </div>
                {s.resources && (
                  <div className="text-xs text-gray-500 mt-1">
                    {s.resources}
                  </div>
                )}
                {s.urgency && (
                  <div className="text-xs text-gray-400 mt-1 italic">
                    Urgency: {s.urgency}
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
