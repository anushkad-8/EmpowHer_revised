import {
  trackInteraction as trackInteractionService,
  getAdaptiveExplanations as getAdaptiveExplanationsService,
  calculateReadinessEvolution as calculateReadinessEvolutionService
} from "../services/adaptive.service.js";

// Track user interaction
export const trackInteraction = async (req, res) => {
  try {
    const { userId } = req.params;
    const { interactionType, data } = req.body;
    
    if (!interactionType) {
      return res.status(400).json({ error: "interactionType is required" });
    }
    
    const state = await trackInteractionService(userId, interactionType, data);
    res.json(state);
  } catch (error) {
    console.error("Error tracking interaction:", error);
    res.status(500).json({ error: "Failed to track interaction" });
  }
};

// Get adaptive explanations
export const getAdaptiveExplanations = async (req, res) => {
  try {
    const { userId } = req.params;
    const explanations = await getAdaptiveExplanationsService(userId);
    res.json(explanations);
  } catch (error) {
    console.error("Error getting explanations:", error);
    res.status(500).json({ error: "Failed to get explanations" });
  }
};

// Get readiness evolution
export const calculateReadinessEvolution = async (req, res) => {
  try {
    const { userId } = req.params;
    const readiness = await calculateReadinessEvolutionService(userId);
    res.json(readiness);
  } catch (error) {
    console.error("Error calculating readiness:", error);
    res.status(500).json({ error: "Failed to calculate readiness" });
  }
};
