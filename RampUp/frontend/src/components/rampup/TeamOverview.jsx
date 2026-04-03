export default function TeamOverview({ teamData }) {
  if (!teamData.hasChanges) {
    return (
      <div className="bg-white rounded-lg p-6 border border-gray-200 mb-6">
        <h3 className="text-lg font-medium text-gray-800 mb-2">
          Team Overview
        </h3>
        <p className="text-sm text-gray-600">
          Your team structure has remained the same. Everyone is looking forward to having you back when you're ready.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg p-6 border border-gray-200 mb-6">
      <h3 className="text-lg font-medium text-gray-800 mb-3">
        Team Overview
      </h3>
      <p className="text-sm text-gray-600 mb-4">
        Here's what changed while you were away. This is just to help you get oriented — no pressure to catch up immediately.
      </p>

      {teamData.changes && teamData.changes.length > 0 && (
        <div className="mb-6">
          <h4 className="text-sm font-medium text-gray-700 mb-3">Recent Changes</h4>
          <div className="space-y-3">
            {teamData.changes.map((change, index) => (
              <div
                key={index}
                className="bg-gray-50 rounded-lg p-4 border-l-4 border-primary-300"
              >
                <div className="text-sm font-medium text-gray-800 mb-1">
                  {change.type}
                </div>
                <div className="text-sm text-gray-600 mb-2">
                  {change.description}
                </div>
                <div className="text-xs text-gray-500 italic">
                  {change.impact}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {teamData.currentTeamMembers && teamData.currentTeamMembers.length > 0 && (
        <div>
          <h4 className="text-sm font-medium text-gray-700 mb-3">Current Team</h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {teamData.currentTeamMembers.map((member, index) => (
              <div
                key={index}
                className="bg-primary-50 rounded-lg p-3 border border-primary-100"
              >
                <div className="text-sm font-medium text-gray-800">
                  {member.name}
                </div>
                <div className="text-xs text-gray-600">
                  {member.role}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
