import { useState } from "react";

export default function ContinuityNotes({ notes: initialNotes }) {
  const [notes, setNotes] = useState(initialNotes.notes);
  const [status, setStatus] = useState(initialNotes.status);

  return (
    <div className="bg-white rounded-lg p-6 border border-gray-200">
      <h3 className="text-lg font-medium text-gray-800 mb-2">
        Continuity Notes
      </h3>
      <p className="text-sm text-gray-600 mb-4">
        Add any notes that might help your team maintain continuity. This is optional and can be updated anytime.
      </p>
      
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Status (optional)
        </label>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-sm"
        >
          <option value="In progress">In progress</option>
          <option value="Considering">Considering</option>
          <option value="Completed">Completed</option>
          <option value="Not applicable">Not applicable</option>
        </select>
      </div>
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Notes (optional)
        </label>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Add any notes that might help your team..."
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-sm min-h-[100px] resize-y"
        />
      </div>
      
      <p className="text-xs text-gray-500 mt-3 italic">
        These notes are for continuity, not tracking. You can update or remove them anytime.
      </p>
    </div>
  );
}
