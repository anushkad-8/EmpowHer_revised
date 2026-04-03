import { RampUpPlan } from "../models/rampUpPlan.model.js";

// Get complete ramp-up plan (MongoDB)
export const getRampUpPlanService = async (userId) => {
  const plan = await RampUpPlan.findOne({ userId }).lean();
  return plan; // can be null → controller handles 404
};

// Create new ramp-up plan
export const createRampUpPlanService = async (planData) => {
  const existing = await RampUpPlan.findOne({ userId: planData.userId });

  if (existing) {
    return existing.toObject ? existing.toObject() : existing;
  }

  const plan = await RampUpPlan.create({
    ...planData,
    createdAt: new Date(),
    updatedAt: new Date()
  });

  return plan.toObject();
};

// Update existing ramp-up plan
export const updateRampUpPlanService = async (userId, updates) => {
  const plan = await RampUpPlan.findOneAndUpdate(
    { userId },
    {
      $set: {
        ...updates,
        updatedAt: new Date()
      }
    },
    { new: true }
  ).lean();

  return plan; // null if not found
};
