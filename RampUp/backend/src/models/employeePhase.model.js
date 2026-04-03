// MongoDB Schema for Employee Phase Management
// This is the source of truth for phase state

import { Schema, model } from "mongoose";

const EmployeePhaseSchema = new Schema(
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
      enum: ["PRE_LEAVE", "ON_LEAVE", "RETURN", "RAMP_UP", "STABILIZED"],
      default: "RETURN"
    },
    phaseHistory: [
      {
        phase: String,
        transitionedAt: Date,
        metadata: Schema.Types.Mixed
      }
    ],
    currentScreen: {
      type: Number,
      default: 0
    },
    metadata: {
      leaveStartDate: Date,
      leaveEndDate: Date,
      returnDate: Date,
      preferredPace: String,
      feeling: String
    },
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
EmployeePhaseSchema.index({ userId: 1, phase: 1 });

export const EmployeePhase = model("EmployeePhase", EmployeePhaseSchema);
