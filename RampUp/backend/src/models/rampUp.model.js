// Data models matching frontend structure exactly
// These are the source of truth - backend must return same shape

export const RampUpPlanSchema = {
  // Pre-Leave Ramp-Down Plan
  preLeavePlan: {
    handoverTimeline: [
      {
        phase: String,
        description: String,
        timeframe: String,
        optional: Boolean
      }
    ],
    knowledgeTransfer: [
      {
        item: String,
        completed: Boolean,
        optional: Boolean
      }
    ],
    documentationSuggestions: [String],
    continuityNotes: {
      status: String,
      notes: String
    }
  },

  // Post-Return Ramp-Up Plan
  postReturnPlan: {
    teamOverview: {
      hasChanges: Boolean,
      changes: [
        {
          type: String,
          description: String,
          impact: String
        }
      ],
      currentTeamMembers: [
        {
          name: String,
          role: String
        }
      ]
    },
    projectBriefing: {
      activeProjects: [
        {
          name: String,
          status: String,
          yourRole: String,
          keyUpdates: String,
          priority: String
        }
      ],
      note: String
    },
    weeks: [
      {
        week: Number,
        title: String,
        description: String,
        workload: String,
        focus: String
      }
    ],
    starterTasks: [
      {
        task: String,
        risk: String,
        support: String
      }
    ],
    skillRefresh: [
      {
        skill: String,
        optional: Boolean,
        resources: String,
        urgency: String
      }
    ],
    confidenceMilestones: [
      {
        milestone: String,
        description: String,
        timeframe: String
      }
    ]
  },

  // Readiness & Expectation Alignment
  readinessData: {
    readinessState: {
      current: String,
      description: String
    },
    plannedTimeline: {
      returnDate: String, // ISO date string or null
      preferredPace: String,
      notes: String
    },
    expectationSuggestions: [
      {
        area: String,
        suggestion: String,
        optional: Boolean
      }
    ],
    reflectionQuestions: [String]
  },

  // User feeling/readiness check
  feeling: String, // From ReadinessCheck component

  // Metadata
  userId: String,
  createdAt: Date,
  updatedAt: Date
};
