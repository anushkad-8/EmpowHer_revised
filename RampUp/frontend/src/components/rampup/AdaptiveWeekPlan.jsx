import { useState, useEffect } from "react";
import { trackInteraction } from "../../services/interactionApi";
import AIReasoning from "../journey/AIReasoning";

export default function AdaptiveWeekPlan({ weeks, userId, explanations }) {
  const [pausedWeeks, setPausedWeeks] = useState([]);

  const handlePauseWeek = async (weekNumber) => {
    if (pausedWeeks.includes(weekNumber)) {
      setPausedWeeks(pausedWeeks.filter(w => w !== weekNumber));
    } else {
      setPausedWeeks([...pausedWeeks, weekNumber]);
      // Track interaction
      await trackInteraction(userId, "pause_week", { week: weekNumber });
    }
  };

  return (
    <div className="mb-8">
      <h3 className="text-lg font-medium text-gray-800 mb-4">
        Your ramp-up journey
      </h3>
      <p className="text-sm text-gray-600 mb-4">
        A gradual, week-by-week approach to easing back in. Adjust the pace as needed.
      </p>

      {/* AI Reasoning */}
      {explanations && explanations.length > 0 && (
        <AIReasoning explanations={explanations} className="mb-6" />
      )}

      <div className="space-y-4">
        {weeks.map((week) => {
          const isPaused = pausedWeeks.includes(week.week);
          
          return (
            <div
              key={week.week}
              className={`bg-white rounded-lg p-5 border transition-all ${
                isPaused
                  ? "border-orange-200 bg-orange-50"
                  : "border-gray-200 hover:border-primary-200"
              }`}
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex-1">
                  <h4 className="text-base font-medium text-gray-800">
                    Week {week.week}: {week.title}
                  </h4>
                  {isPaused && (
                    <span className="inline-block mt-1 text-xs text-orange-700 bg-orange-100 px-2 py-1 rounded">
                      Paused
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                    {week.workload}
                  </span>
                  <button
                    onClick={() => handlePauseWeek(week.week)}
                    className="text-xs text-gray-600 hover:text-gray-800 px-2 py-1 rounded hover:bg-gray-100 transition-colors"
                    title={isPaused ? "Resume this week" : "Pause this week"}
                  >
                    {isPaused ? "Resume" : "Pause"}
                  </button>
                </div>
              </div>
              <p className="text-sm text-gray-600 mb-2 leading-relaxed">
                {week.description}
              </p>
              {week.focus && (
                <div className="text-xs text-gray-500 mt-2 italic">
                  Focus: {week.focus}
                </div>
              )}
              {week.technicalFocusAreas && week.technicalFocusAreas.length > 0 && (
                <div className="mt-3">
                  <div className="text-xs font-medium text-gray-700 mb-1">Technical focus</div>
                  <ul className="text-xs text-gray-600 space-y-1">
                    {week.technicalFocusAreas.map((a, i) => (
                      <li key={i}>· {a}</li>
                    ))}
                  </ul>
                </div>
              )}
              {week.subTasks && week.subTasks.length > 0 && (
                <div className="mt-3">
                  <div className="text-xs font-medium text-gray-700 mb-1">Sub-tasks</div>
                  <ul className="text-xs text-gray-600 space-y-1">
                    {week.subTasks.map((s, i) => (
                      <li key={i}>· {s}</li>
                    ))}
                  </ul>
                </div>
              )}
              {week.learningResources && week.learningResources.length > 0 && (
                <div className="mt-3">
                  <div className="text-xs font-medium text-gray-700 mb-1">Learning resources</div>
                  <ul className="text-xs text-gray-600 space-y-1">
                    {week.learningResources.map((r, i) => (
                      <li key={i}>· {r}</li>
                    ))}
                  </ul>
                </div>
              )}
              {week.expectedComfortOutcome && (
                <p className="text-xs text-gray-600 mt-3 italic border-l-2 border-gray-200 pl-3">
                  {week.expectedComfortOutcome}
                </p>
              )}
              {isPaused && (
                <p className="text-xs text-orange-700 mt-2 italic">
                  We've adjusted upcoming weeks to be more gradual based on this pause.
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
