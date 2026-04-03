// Phase constants - source of truth for employee journey state
export const PHASES = {
  PRE_LEAVE: "PRE_LEAVE",
  ON_LEAVE: "ON_LEAVE",
  RETURN: "RETURN",
  RAMP_UP: "RAMP_UP",
  STABILIZED: "STABILIZED"
};

export const PHASE_LABELS = {
  [PHASES.PRE_LEAVE]: "Pre-Leave Planning",
  [PHASES.ON_LEAVE]: "On Leave",
  [PHASES.RETURN]: "Returning",
  [PHASES.RAMP_UP]: "Ramping Up",
  [PHASES.STABILIZED]: "Stabilized"
};

export const PHASE_DESCRIPTIONS = {
  [PHASES.PRE_LEAVE]: "Preparing for your leave with a smooth transition plan",
  [PHASES.ON_LEAVE]: "You're on leave - we'll be here when you return",
  [PHASES.RETURN]: "Welcome back! Let's ease you in gently",
  [PHASES.RAMP_UP]: "Gradually building back your work rhythm",
  [PHASES.STABILIZED]: "You've found your rhythm - we're here if you need us"
};

export const PHASE_ORDER = [
  PHASES.PRE_LEAVE,
  PHASES.ON_LEAVE,
  PHASES.RETURN,
  PHASES.RAMP_UP,
  PHASES.STABILIZED
];

// Screen/Step definitions for each phase
export const PHASE_SCREENS = {
  [PHASES.PRE_LEAVE]: [
    "welcome",
    "leave-duration",
    "handover-timeline",
    "knowledge-transfer",
    "documentation",
    "continuity-notes"
  ],
  [PHASES.ON_LEAVE]: [
    "leave-status",
    "on-leave-updates"
  ],
  [PHASES.RETURN]: [
    "welcome-back",
    "feeling-check",
    "team-overview",
    "while-you-were-away",
    "project-briefing",
    "preparedness-decision",
    "readiness-alignment"
  ],
  [PHASES.RAMP_UP]: [
    "ramp-up-plan",
    "starter-tasks",
    "skill-refresh",
    "milestones"
  ],
  [PHASES.STABILIZED]: [
    "stabilized-view"
  ]
};
