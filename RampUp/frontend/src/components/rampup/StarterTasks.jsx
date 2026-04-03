export default function StarterTasks({ tasks }) {
  return (
    <div className="mb-8">
      <h3 className="text-lg font-medium text-gray-800 mb-2">
        Gentle ways to get started
      </h3>
      <p className="text-sm text-gray-600 mb-4">
        Low-risk activities to help you ease back in. Choose what feels comfortable.
      </p>

      <div className="bg-white rounded-lg p-5 border border-gray-200">
        <ul className="space-y-3">
          {tasks.map((task, idx) => (
            <li key={idx} className="flex items-start gap-3">
              <span className="text-primary-500 mt-1">•</span>
              <div className="flex-1">
                <div className="text-sm text-gray-700">
                  {typeof task === 'string' ? task : task.task}
                </div>
                {typeof task === 'object' && task.risk && (
                  <div className="text-xs text-gray-500 mt-1">
                    Risk: {task.risk} • {task.support}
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
