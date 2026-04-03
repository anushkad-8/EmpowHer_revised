export default function ProjectBriefing({ briefingData }) {
  return (
    <div className="bg-white rounded-lg p-6 border border-gray-200 mb-6">
      <h3 className="text-lg font-medium text-gray-800 mb-2">
        Ongoing Project Briefing
      </h3>
      <p className="text-sm text-gray-600 mb-4">
        {briefingData.note}
      </p>

      <div className="space-y-4">
        {briefingData.activeProjects.map((project, index) => (
          <div
            key={index}
            className="bg-gray-50 rounded-lg p-4 border border-gray-200"
          >
            <div className="flex items-start justify-between mb-2">
              <h4 className="text-base font-medium text-gray-800">
                {project.name}
              </h4>
              <span className="text-xs text-gray-500 bg-gray-200 px-2 py-1 rounded">
                {project.priority} priority
              </span>
            </div>
            
            <div className="text-sm text-gray-600 mb-2">
              <span className="font-medium">Status:</span> {project.status}
            </div>
            
            <div className="text-sm text-gray-600 mb-2">
              <span className="font-medium">Your role:</span> {project.yourRole}
            </div>
            
            {project.keyUpdates && (
              <div className="text-sm text-gray-700 bg-white rounded p-3 mt-2 border-l-3 border-primary-300">
                <span className="font-medium">Updates:</span> {project.keyUpdates}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
