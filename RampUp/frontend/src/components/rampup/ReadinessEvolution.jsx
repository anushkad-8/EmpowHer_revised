import { useState, useEffect } from "react";
import { getReadinessEvolution } from "../../services/interactionApi";
import AIReasoning from "../journey/AIReasoning";

const READINESS_STATES = [
  "Re-orienting",
  "Finding rhythm",
  "Gaining confidence",
  "Stabilized"
];

export default function ReadinessEvolution({ userId, currentReadiness }) {
  const [readiness, setReadiness] = useState(currentReadiness);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadReadiness = async () => {
      try {
        const evolution = await getReadinessEvolution(userId);
        if (evolution) {
          setReadiness(evolution);
        }
      } catch (error) {
        console.error("Error loading readiness:", error);
      } finally {
        setLoading(false);
      }
    };

    if (userId) {
      loadReadiness();
    }
  }, [userId]);

  if (loading) {
    return (
      <div className="text-sm text-gray-600">Loading readiness state...</div>
    );
  }

  if (!readiness) return null;

  const currentIndex = READINESS_STATES.indexOf(readiness.current);
  const progress = ((currentIndex + 1) / READINESS_STATES.length) * 100;

  return (
    <div className="bg-white rounded-lg p-6 border border-gray-200 mb-6">
      <h3 className="text-lg font-medium text-gray-800 mb-4">
        Your Readiness Evolution
      </h3>
      <p className="text-sm text-gray-600 mb-4">
        This reflects how you're feeling and engaging, not a performance metric.
      </p>

      {/* Progress visualization */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-700">
            {readiness.current}
          </span>
          <span className="text-xs text-gray-500">
            {currentIndex + 1} of {READINESS_STATES.length}
          </span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className="bg-primary-600 h-2 rounded-full transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className="text-sm text-gray-600 mt-3 leading-relaxed">
          {readiness.description}
        </p>
      </div>

      {/* Evolution history */}
      {readiness.evolution && readiness.evolution.length > 0 && (
        <div className="border-t border-gray-200 pt-4">
          <h4 className="text-sm font-medium text-gray-700 mb-3">
            How this evolved
          </h4>
          <div className="space-y-3">
            {readiness.evolution.map((change, index) => (
              <div
                key={index}
                className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg"
              >
                <div className="flex-shrink-0 w-2 h-2 rounded-full bg-primary-500 mt-1.5" />
                <div className="flex-1">
                  <div className="text-sm text-gray-700 mb-1">
                    <span className="font-medium">{change.from}</span>
                    {" → "}
                    <span className="font-medium">{change.to}</span>
                  </div>
                  <div className="text-xs text-gray-600 italic">
                    {change.reason}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <p className="text-xs text-gray-500 mt-4 italic">
        This evolves naturally based on how you're engaging. There's no right or wrong pace.
      </p>
    </div>
  );
}
