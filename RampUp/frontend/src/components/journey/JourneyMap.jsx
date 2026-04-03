import { PHASES, PHASE_LABELS, PHASE_DESCRIPTIONS, PHASE_ORDER } from "../../constants/phases";

export default function JourneyMap({ currentPhase, onPhaseClick }) {
  const getPhaseIndex = (phase) => PHASE_ORDER.indexOf(phase);
  const currentIndex = getPhaseIndex(currentPhase);

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6 mb-8">
      <h3 className="text-lg font-semibold text-gray-900 mb-6">
        Your Journey
      </h3>
      
      <div className="relative">
        {/* Progress line */}
        <div className="absolute left-0 top-8 bottom-8 w-0.5 bg-gray-200" />
        <div
          className="absolute left-0 top-8 w-0.5 bg-primary-600 transition-all duration-500"
          style={{
            height: `${(currentIndex / (PHASE_ORDER.length - 1)) * 100}%`
          }}
        />

        {/* Phase nodes */}
        <div className="relative space-y-8">
          {PHASE_ORDER.map((phase, index) => {
            const isActive = phase === currentPhase;
            const isCompleted = index < currentIndex;
            const isUpcoming = index > currentIndex;

            return (
              <div
                key={phase}
                className="flex items-start gap-4 cursor-pointer group"
                onClick={() => onPhaseClick && onPhaseClick(phase)}
              >
                {/* Phase indicator */}
                <div className="relative z-10 flex-shrink-0">
                  <div
                    className={`w-4 h-4 rounded-full border-2 transition-all ${
                      isActive
                        ? "bg-primary-600 border-primary-600 scale-125"
                        : isCompleted
                        ? "bg-primary-600 border-primary-600"
                        : "bg-white border-gray-300 group-hover:border-primary-400"
                    }`}
                  />
                  {isActive && (
                    <div className="absolute inset-0 w-4 h-4 rounded-full bg-primary-200 animate-ping opacity-75" />
                  )}
                </div>

                {/* Phase content */}
                <div className="flex-1 pt-0.5">
                  <div
                    className={`font-medium mb-1 transition-colors ${
                      isActive
                        ? "text-primary-700"
                        : isCompleted
                        ? "text-gray-700"
                        : "text-gray-500 group-hover:text-gray-700"
                    }`}
                  >
                    {PHASE_LABELS[phase]}
                  </div>
                  <div className="text-sm text-gray-600">
                    {PHASE_DESCRIPTIONS[phase]}
                  </div>
                  {isActive && (
                    <div className="mt-2 text-xs text-primary-600 font-medium">
                      You are here
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
