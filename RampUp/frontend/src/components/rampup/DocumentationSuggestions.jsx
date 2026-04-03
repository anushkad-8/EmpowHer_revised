export default function DocumentationSuggestions({ suggestions }) {
  return (
    <div className="bg-white rounded-lg p-6 border border-gray-200">
      <h3 className="text-lg font-medium text-gray-800 mb-2">
        Suggested Documentation Tasks
      </h3>
      <p className="text-sm text-gray-600 mb-4">
        These might help your team maintain continuity. Consider them if they feel useful.
      </p>
      
      <ul className="space-y-2">
        {suggestions.map((suggestion, index) => (
          <li key={index} className="flex items-start gap-2 text-sm text-gray-700">
            <span className="text-primary-500 mt-1">•</span>
            <span>{suggestion}</span>
          </li>
        ))}
      </ul>
      
      <p className="text-xs text-gray-500 mt-4 italic">
        No pressure to complete these. They're just ideas.
      </p>
    </div>
  );
}
