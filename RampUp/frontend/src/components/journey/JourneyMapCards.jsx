import { PHASES, PHASE_LABELS, PHASE_DESCRIPTIONS, PHASE_ORDER } from "../../constants/phases";

const CARD_CONFIG = {
  [PHASES.PRE_LEAVE]: {
    title: "Pre-Leave Preparation",
    short: "Preparation",
    icon: null,
    desc: PHASE_DESCRIPTIONS[PHASES.PRE_LEAVE],
  },
  [PHASES.ON_LEAVE]: {
    title: "On Leave",
    short: "On Leave",
    icon: null,
    desc: PHASE_DESCRIPTIONS[PHASES.ON_LEAVE],
  },
  [PHASES.RETURN]: {
    title: "Return & Ramp-Up",
    short: "Return",
    icon: null,
    desc: PHASE_DESCRIPTIONS[PHASES.RETURN],
  },
  [PHASES.RAMP_UP]: {
    title: "Ramp-Up",
    short: "Ramp-Up",
    icon: null,
    desc: PHASE_DESCRIPTIONS[PHASES.RAMP_UP],
  },
  [PHASES.STABILIZED]: {
    title: "Stabilization",
    short: "Stabilized",
    icon: null,
    desc: PHASE_DESCRIPTIONS[PHASES.STABILIZED],
  },
};

export default function JourneyMapCards({ currentPhase, onPhaseClick }) {
  const idx = PHASE_ORDER.indexOf(currentPhase);

  return (
    <div className="grid gap-4 grid-cols-2 lg:grid-cols-4 xl:grid-cols-5">
      {PHASE_ORDER.map((phase, i) => {
        const c = CARD_CONFIG[phase];
        const isActive = phase === currentPhase;
        const isPast = i < idx;
        const isNext = i > idx;

        return (
          <button
            key={phase}
            type="button"
            onClick={() => onPhaseClick?.(phase)}
            className={`
              rounded-2xl border-2 p-5 text-left transition-all duration-300
              ${isActive
                ? "border-indigo-500 bg-indigo-50/60 shadow-md"
                : isPast
                ? "border-gray-200 bg-white hover:border-gray-300 hover:shadow-sm"
                : "border-gray-100 bg-gray-50/80 hover:border-gray-200 hover:bg-gray-50"
              }
            `}
          >
            {c.icon != null && <div className="text-2xl mb-2">{c.icon}</div>}
            <div className={`font-semibold text-sm mb-1 ${isActive ? "text-indigo-800" : "text-gray-800"}`}>
              {c.title}
            </div>
            <div className="text-xs text-gray-500 line-clamp-2">{c.desc}</div>
            {isActive && (
              <div className="mt-2 text-xs font-medium text-indigo-600">You are here</div>
            )}
          </button>
        );
      })}
    </div>
  );
}
