import { useState, useEffect } from "react";
import { trackInteraction } from "../../services/interactionApi";

export default function ReadinessCheck({ feeling: externalFeeling, onFeelingChange, userId }) {
  const [feeling, setFeeling] = useState(externalFeeling || null);

  useEffect(() => {
    if (externalFeeling !== undefined) {
      setFeeling(externalFeeling);
    }
  }, [externalFeeling]);

  const handleFeelingChange = async (newFeeling) => {
    setFeeling(newFeeling);
    if (onFeelingChange) {
      onFeelingChange(newFeeling);
    }
    
    // Track emotional check-in for adaptive intelligence
    if (userId) {
      try {
        await trackInteraction(userId, "emotional_checkin", {
          feeling: newFeeling,
          context: "readiness_check"
        });
      } catch (error) {
        console.error("Error tracking feeling:", error);
      }
    }
  };

  const options = [
    "I'm feeling a bit overwhelmed",
    "I'm okay, but still settling in",
    "I'm feeling mostly ready",
    "I feel confident to resume work"
  ];

  return (
    <div className="mb-8">
      <h3 className="text-lg font-medium text-gray-800 mb-4">
        How are you feeling about returning to work right now?
      </h3>
      <p className="text-sm text-gray-600 mb-4">
        This helps us understand where you're at. There are no right or wrong answers.
      </p>

      <div className="space-y-2">
        {options.map((option, index) => (
          <button
            key={index}
            className={`w-full text-left px-4 py-3 rounded-lg border transition-colors ${
              feeling === option
                ? "bg-primary-100 border-primary-300 text-gray-800"
                : "bg-white border-gray-200 text-gray-700 hover:border-primary-200 hover:bg-primary-50"
            }`}
            onClick={() => handleFeelingChange(option)}
          >
            {option}
          </button>
        ))}
      </div>

      {feeling && (
        <p className="mt-4 text-sm text-gray-600 italic">
          Thanks for sharing. We'll keep this in mind while shaping your ramp-up
          journey.
        </p>
      )}
    </div>
  );
}
