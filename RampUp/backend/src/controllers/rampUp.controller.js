import {
  getRampUpPlanService,
  createRampUpPlanService,
  updateRampUpPlanService
} from "../services/rampUp.service.js";
import { getRampDownPlanService } from "../services/rampDown.service.js";
import { getReadinessDataService } from "../services/readiness.service.js";
import { applyPreparednessAndGeneratePlan } from "../services/adaptiveRampUp.service.js";

// Get complete ramp-up plan
export const getRampUpPlan = async (req, res) => {
  try {
    const { userId } = req.params;
    const plan = await getRampUpPlanService(userId);
    
    if (!plan) {
      return res.status(404).json({ error: "Plan not found" });
    }
    
    // Return EXACT shape from frontend - no modifications
    res.json(plan);
  } catch (error) {
    console.error("Error getting ramp-up plan:", error);
    res.status(500).json({ error: "Failed to get ramp-up plan" });
  }
};

// Create new ramp-up plan
export const createRampUpPlan = async (req, res) => {
  try {
    const planData = req.body;
    
    // Validate that we have the required structure
    if (!planData.userId) {
      return res.status(400).json({ error: "userId is required" });
    }
    
    const plan = await createRampUpPlanService(planData);
    
    // Return EXACT shape - no modifications
    res.status(201).json(plan);
  } catch (error) {
    console.error("Error creating ramp-up plan:", error);
    res.status(500).json({ error: "Failed to create ramp-up plan" });
  }
};

// Update existing ramp-up plan
export const updateRampUpPlan = async (req, res) => {
  try {
    const { userId } = req.params;
    const updates = req.body;
    
    const plan = await updateRampUpPlanService(userId, updates);
    
    if (!plan) {
      return res.status(404).json({ error: "Plan not found" });
    }
    
    // Return EXACT shape - no modifications
    res.json(plan);
  } catch (error) {
    console.error("Error updating ramp-up plan:", error);
    res.status(500).json({ error: "Failed to update ramp-up plan" });
  }
};

// Get pre-leave ramp-down plan
export const getRampDownPlan = async (req, res) => {
  try {
    const { userId } = req.params;
    const plan = await getRampDownPlanService(userId);
    
    if (!plan) {
      return res.status(404).json({ error: "Plan not found" });
    }
    
    // Return EXACT shape - no modifications
    res.json(plan);
  } catch (error) {
    console.error("Error getting ramp-down plan:", error);
    res.status(500).json({ error: "Failed to get ramp-down plan" });
  }
};

// Get readiness and expectation alignment data
export const getReadinessData = async (req, res) => {
  try {
    const { userId } = req.params;
    const data = await getReadinessDataService(userId);
    if (!data) return res.status(404).json({ error: "Readiness data not found" });
    res.json(data);
  } catch (error) {
    console.error("Error getting readiness data:", error);
    res.status(500).json({ error: "Failed to get readiness data" });
  }
};

// Set preparedness choice and generate adaptive ramp-up
export const setPreparedness = async (req, res) => {
  try {
    const { userId } = req.params;
    const { preparednessChoice } = req.body;
    if (!preparednessChoice || !["re-orient", "gradual", "ready"].includes(preparednessChoice)) {
      return res.status(400).json({ error: "preparednessChoice must be one of: re-orient, gradual, ready" });
    }
    const plan = await applyPreparednessAndGeneratePlan(userId, preparednessChoice);
    if (!plan) return res.status(404).json({ error: "Plan not found" });
    res.json(plan);
  } catch (error) {
    console.error("Error setting preparedness:", error);
    res.status(500).json({ error: "Failed to set preparedness" });
  }
};
