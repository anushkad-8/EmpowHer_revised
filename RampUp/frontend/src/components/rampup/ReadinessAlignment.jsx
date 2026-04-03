import { useState } from "react";
import ReadinessEvolution from "./ReadinessEvolution";

export default function ReadinessAlignment({ readinessData, userId }) {
  const data = readinessData || {};
  const state = data.readinessState || {};
  const timeline = data.plannedTimeline || {};
  const [readinessState, setReadinessState] = useState(state.current || "Re-orienting");
  const [returnDate, setReturnDate] = useState(timeline.returnDate || "");
  const [preferredPace, setPreferredPace] = useState(timeline.preferredPace || "Gradual");
  const [notes, setNotes] = useState(timeline.notes || "");

  const readinessOptions = [
    "Re-orienting",
    "Finding rhythm",
    "Gaining confidence",
    "Stabilized"
  ];

  const paceOptions = [
    "Very gradual",
    "Gradual",
    "Moderate"
  ];

  return (
    <div className="mb-12">
      <div className="bg-primary-50 rounded-xl p-6 mb-6">
        <h2 className="text-2xl font-semibold text-gray-800 mb-3">
          Readiness & Expectation Alignment
        </h2>
        <p className="text-gray-700 leading-relaxed mb-2">
          This section helps align expectations between you and your organization without pressure.
          Everything here is descriptive and reflective, not evaluative.
        </p>
        <p className="text-sm text-gray-600">
          There are no scores or assessments. Just a space to reflect and share what feels right for you.
        </p>
      </div>

      <div className="space-y-6">
        {/* Readiness Evolution */}
        <ReadinessEvolution 
          userId={userId} 
          currentReadiness={readinessData?.readinessState}
        />

        {/* Readiness State */}
        <div className="bg-white rounded-lg p-6 border border-gray-200">
          <h3 className="text-lg font-medium text-gray-800 mb-2">
            Your Current Readiness State
          </h3>
          <p className="text-sm text-gray-600 mb-4">
            How would you describe where you are right now? This is just a reflection, not an assessment.
          </p>
          
          <div className="space-y-2">
            {readinessOptions.map((option) => (
              <label
                key={option}
                className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
              >
                <input
                  type="radio"
                  name="readiness"
                  value={option}
                  checked={readinessState === option}
                  onChange={(e) => setReadinessState(e.target.value)}
                  className="w-4 h-4 text-primary-600 border-gray-300 focus:ring-primary-500"
                />
                <span className="text-sm text-gray-700">{option}</span>
              </label>
            ))}
          </div>

          {readinessState && state.description && (
            <p className="mt-4 text-sm text-gray-600 italic">
              {state.description}
            </p>
          )}
        </div>

        {/* Planned Timeline */}
        <div className="bg-white rounded-lg p-6 border border-gray-200">
          <h3 className="text-lg font-medium text-gray-800 mb-2">
            Planned Re-Entry Timeline
          </h3>
          <p className="text-sm text-gray-600 mb-4">
            Share your thoughts about your preferred return timeline. This is completely optional.
          </p>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Preferred Return Date (optional)
              </label>
              <input
                type="date"
                value={returnDate}
                onChange={(e) => setReturnDate(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Preferred Pace
              </label>
              <select
                value={preferredPace}
                onChange={(e) => setPreferredPace(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-sm"
              >
                {paceOptions.map((pace) => (
                  <option key={pace} value={pace}>
                    {pace}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Additional Notes (optional)
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Share any thoughts about your return timeline..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-sm min-h-[100px] resize-y"
              />
            </div>
          </div>
        </div>

        {/* Expectation Suggestions */}
        {data.expectationSuggestions && data.expectationSuggestions.length > 0 && (
          <div className="bg-white rounded-lg p-6 border border-gray-200">
            <h3 className="text-lg font-medium text-gray-800 mb-2">
              Suggested Expectation Adjustments
            </h3>
            <p className="text-sm text-gray-600 mb-4">
              These are suggestions for your manager to consider. They're optional and can be discussed together.
            </p>

            <div className="space-y-3">
              {data.expectationSuggestions.map((suggestion, index) => (
                <div
                  key={index}
                  className="bg-gray-50 rounded-lg p-4 border-l-4 border-primary-300"
                >
                  <div className="text-sm font-medium text-gray-800 mb-1">
                    {suggestion.area}
                  </div>
                  <div className="text-sm text-gray-600">
                    {suggestion.suggestion}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Reflection Questions */}
        {data.reflectionQuestions && data.reflectionQuestions.length > 0 && (
          <div className="bg-white rounded-lg p-6 border border-gray-200">
            <h3 className="text-lg font-medium text-gray-800 mb-2">
              Reflection Questions
            </h3>
            <p className="text-sm text-gray-600 mb-4">
              These are just prompts for reflection. There are no right or wrong answers.
            </p>

            <ul className="space-y-3">
              {data.reflectionQuestions.map((question, index) => (
                <li key={index} className="flex items-start gap-3 text-sm text-gray-700">
                  <span className="text-primary-500 mt-1">•</span>
                  <span>{question}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
