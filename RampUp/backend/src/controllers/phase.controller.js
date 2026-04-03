import {
  getPhaseService,
  updatePhaseService,
  getPhaseHistoryService
} from "../services/phase.service.js";

// Get current phase
export const getCurrentPhase = async (req, res) => {
  try {
    const { userId } = req.params;
    const phaseData = await getPhaseService(userId);
    
    if (!phaseData) {
      return res.status(404).json({ error: "Phase data not found" });
    }
    
    // Return EXACT shape expected by frontend
    res.json({
      userId: phaseData.userId,
      phase: phaseData.phase,
      currentScreen: phaseData.currentScreen || 0,
      metadata: phaseData.metadata || {}
    });
  } catch (error) {
    console.error("Error getting phase:", error);
    res.status(500).json({ error: "Failed to get phase" });
  }
};

// Update phase
export const updatePhase = async (req, res) => {
  try {
    const { userId } = req.params;
    const { phase, metadata = {} } = req.body;
    
    if (!phase) {
      return res.status(400).json({ error: "Phase is required" });
    }
    
    const updatedPhase = await updatePhaseService(userId, phase, metadata);
    
    // Return EXACT shape expected by frontend
    res.json({
      userId: updatedPhase.userId,
      phase: updatedPhase.phase,
      currentScreen: updatedPhase.currentScreen || 0,
      metadata: updatedPhase.metadata || {}
    });
  } catch (error) {
    console.error("Error updating phase:", error);
    res.status(500).json({ error: "Failed to update phase" });
  }
};

// Get phase history
export const getPhaseHistory = async (req, res) => {
  try {
    const { userId } = req.params;
    const history = await getPhaseHistoryService(userId);
    
    res.json(history);
  } catch (error) {
    console.error("Error getting phase history:", error);
    res.status(500).json({ error: "Failed to get phase history" });
  }
};
