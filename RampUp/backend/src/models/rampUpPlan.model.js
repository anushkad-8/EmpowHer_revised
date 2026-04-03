// MongoDB Schema for Ramp-Up Plans
// Matches frontend data structure EXACTLY

import { Schema, model } from "mongoose";

const RampUpPlanSchema = new Schema(
  {
    userId: {
      type: String,
      required: true,
      unique: true,
      index: true
    },
    phase: {
      type: String,
      required: true,
      enum: ["PRE_LEAVE", "ON_LEAVE", "RETURN", "RAMP_UP", "STABILIZED"]
    },
    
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
  changes: [Schema.Types.Mixed],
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
          focus: String,
          technicalFocusAreas: [String],
          subTasks: [String],
          learningResources: [String],
          expectedComfortOutcome: String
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
      preparednessChoice: String, // "re-orient" | "gradual" | "ready"
      readinessState: {
        current: String,
        description: String
      },
      plannedTimeline: {
        returnDate: String,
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
    feeling: String,

    // AI Generation metadata
    aiGenerated: {
      type: Boolean,
      default: false
    },
    aiGenerationContext: Schema.Types.Mixed,
    lastAIGeneration: Date,
    
    // AI Reasoning - explanations for adaptations
    aiReasoning: [
      {
        context: String,
        explanation: String,
        timestamp: Date,
        affectedElements: [String]
      }
    ],
    journeyProgress: {
      completedScreens: [String], // e.g. "RETURN:preparedness-decision"
      revisions: [{ screen: String, revisedAt: Date }]
    }
  },
  {
    timestamps: true
  }
);

// Index for efficient queries
RampUpPlanSchema.index({ userId: 1, phase: 1 });

export const RampUpPlan = model("RampUpPlan", RampUpPlanSchema);
