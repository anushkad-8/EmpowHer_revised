/** Preparedness decision point – source of truth for adaptive ramp-up */

export const PREPAREDNESS_OPTIONS = [
  {
    value: "re-orient",
    label: "I need time to re-orient",
    rampWeeks: { min: 4, max: 6 },
    description: "A 4–6 week ramp-up with more time for context, systems, and low-risk contributions."
  },
  {
    value: "gradual",
    label: "I can start gradually",
    rampWeeks: { min: 2, max: 3 },
    description: "A 2–3 week ramp-up with a steady increase in contribution."
  },
  {
    value: "ready",
    label: "I feel mostly ready",
    rampWeeks: { min: 1, max: 1 },
    description: "A 1 week light ramp-up before resuming your usual rhythm."
  }
];

export const PROJECT_UPDATE_TAGS = ["backend", "frontend", "infra", "design"];
