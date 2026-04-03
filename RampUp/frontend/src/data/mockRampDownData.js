// Pre-Leave Ramp-Down Plan Data
// Focus: Smooth transition without pressure or deadlines

export const preLeavePlan = {
  // Gradual responsibility handover timeline
  handoverTimeline: [
    {
      phase: "Initial planning",
      description: "Identify key responsibilities and potential handover points",
      timeframe: "When you're ready",
      optional: true
    },
    {
      phase: "Knowledge sharing",
      description: "Share context and documentation with your team",
      timeframe: "At your pace",
      optional: true
    },
    {
      phase: "Gradual transition",
      description: "Begin transferring responsibilities to team members",
      timeframe: "Flexible timeline",
      optional: true
    }
  ],

  // Knowledge transfer checklist (editable, non-mandatory)
  knowledgeTransfer: [
    {
      item: "Document current project status",
      completed: false,
      optional: true
    },
    {
      item: "Share access credentials or documentation links",
      completed: false,
      optional: true
    },
    {
      item: "Note any ongoing conversations or pending decisions",
      completed: false,
      optional: true
    },
    {
      item: "Outline key contacts for each project area",
      completed: false,
      optional: true
    }
  ],

  // Suggested documentation tasks
  documentationSuggestions: [
    "Project overview notes",
    "Current priorities and context",
    "Important decisions or discussions",
    "Team member contact information"
  ],

  // Continuity visibility (for managers) - descriptive, not tracking
  continuityNotes: {
    status: "In progress", // Descriptive, not "pending" or "incomplete"
    notes: "You can add notes here to help your team maintain continuity. This is optional and can be updated anytime."
  }
};
