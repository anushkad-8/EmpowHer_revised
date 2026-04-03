import {
  generateRampDownPlanService,
  generateRampUpPlanService,
  generateTeamSummaryService,
  generateExpectationSuggestionsService,
  adaptPlanService
} from "../services/ai.service.js";

export const aiStatus = (_req, res) => {
  const aiAvailable = !!(process.env.OPENAI_API_KEY || process.env.GEMINI_API_KEY);
  res.json({ aiAvailable });
};

// Generate ramp-down plan
export const generateRampDownPlan = async (req, res) => {
  try {
    const { userId, context } = req.body;
    const plan = await generateRampDownPlanService(userId, context);
    res.json(plan);
  } catch (error) {
    console.error("Error generating ramp-down plan:", error);
    res.status(500).json({ error: "Failed to generate plan" });
  }
};

// Generate ramp-up plan
export const generateRampUpPlan = async (req, res) => {
  try {
    const { userId, context } = req.body;
    const plan = await generateRampUpPlanService(userId, context);
    res.json(plan);
  } catch (error) {
    console.error("Error generating ramp-up plan:", error);
    res.status(500).json({ error: "Failed to generate plan" });
  }
};

// Generate team summary
export const generateTeamSummary = async (req, res) => {
  try {
    const { userId, leaveDuration } = req.body;
    const summary = await generateTeamSummaryService(userId, leaveDuration);
    res.json(summary);
  } catch (error) {
    console.error("Error generating team summary:", error);
    res.status(500).json({ error: "Failed to generate summary" });
  }
};

// Generate expectation suggestions
export const generateExpectationSuggestions = async (req, res) => {
  try {
    const { userId, readinessSignals } = req.body;
    const suggestions = await generateExpectationSuggestionsService(userId, readinessSignals);
    res.json(suggestions);
  } catch (error) {
    console.error("Error generating suggestions:", error);
    res.status(500).json({ error: "Failed to generate suggestions" });
  }
};

// Adapt existing plan
export const adaptPlan = async (req, res) => {
  try {
    const { userId, currentPlan, userSignals } = req.body;
    const adaptedPlan = await adaptPlanService(userId, currentPlan, userSignals);
    res.json(adaptedPlan);
  } catch (error) {
    console.error("Error adapting plan:", error);
    res.status(500).json({ error: "Failed to adapt plan" });
  }
};
