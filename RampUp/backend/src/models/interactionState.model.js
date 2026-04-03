// Interaction State Model - Tracks user behavior for adaptive intelligence
// This enables the system to learn and adapt, not just present

import { Schema, model } from "mongoose";

const InteractionStateSchema = new Schema(
  {
    userId: {
      type: String,
      required: true,
      unique: true,
      index: true
    },
    
    // Interaction tracking
    interactions: {
      skippedSteps: [String], // Array of screen/step IDs that were skipped
      pausedWeeks: [Number], // Week numbers that were paused
      revisitedSections: [String], // Sections user returned to
      preferredPaceChanges: [
        {
          from: String,
          to: String,
          changedAt: Date,
          reason: String
        }
      ],
      emotionalCheckIns: [
        {
          feeling: String,
          timestamp: Date,
          context: String
        }
      ],
      taskInteractions: [
        {
          taskId: String,
          action: String, // "skipped", "completed", "paused", "revisited"
          timestamp: Date
        }
      ],
      reflectionAnswers: [
        {
          question: String,
          answer: String,
          timestamp: Date
        }
      ]
    },
    
    // Adaptive state
    adaptiveState: {
      currentPace: String, // "Very gradual", "Gradual", "Moderate"
      paceAdjustments: [
        {
          week: Number,
          originalWorkload: String,
          adjustedWorkload: String,
          reason: String,
          adjustedAt: Date
        }
      ],
      confidenceSignals: [
        {
          signal: String, // "task_completed", "section_revisited", "feeling_improved"
          timestamp: Date,
          impact: String // How this affects future suggestions
        }
      ],
      lastAdaptation: Date
    },
    
    // AI reasoning metadata
    aiReasoning: [
      {
        context: String, // What triggered the reasoning
        explanation: String, // Human-readable explanation
        timestamp: Date,
        affectedElements: [String] // What parts of the plan were affected
      }
    ],
    
    lastUpdated: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true
  }
);

// Index for efficient queries
InteractionStateSchema.index({ userId: 1 });

export const InteractionState = model("InteractionState", InteractionStateSchema);
