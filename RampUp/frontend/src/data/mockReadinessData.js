// Employee Readiness & Expectation Alignment Data
// Focus: Descriptive reflection, not numeric assessment

export const readinessData = {
  // Readiness state (DESCRIPTIVE, not numeric)
  readinessState: {
    current: "Exploring options", // Options: "Exploring options", "Planning return", "Ready to begin", "Easing in"
    description: "You're considering your return timeline and what feels right for you."
  },

  // Planned re-entry timeline
  plannedTimeline: {
    returnDate: null, // Optional - user can set or leave blank
    preferredPace: "Gradual", // Options: "Very gradual", "Gradual", "Moderate"
    notes: "You can share your thoughts about your preferred return timeline here. This is completely optional."
  },

  // Suggested expectation adjustments (manager-facing, but shown to employee)
  expectationSuggestions: [
    {
      area: "Workload",
      suggestion: "Start with lighter responsibilities and gradually increase",
      optional: true
    },
    {
      area: "Meetings",
      suggestion: "Consider flexible meeting schedules initially",
      optional: true
    },
    {
      area: "Communication",
      suggestion: "Allow time for catching up on context and updates",
      optional: true
    }
  ],

  // Reflection questions (not assessments)
  reflectionQuestions: [
    "What feels most important to you right now?",
    "What would make your return feel more comfortable?",
    "Are there any concerns you'd like to address?"
  ]
};
