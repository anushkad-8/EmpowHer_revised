import { EmployeePhase } from "../models/employeePhase.model.js";

// Get phase for user
export const getPhaseService = async (userId) => {
  try {
    let phaseData = await EmployeePhase.findOne({ userId });
    
    // Create default if doesn't exist
    if (!phaseData) {
      phaseData = await EmployeePhase.create({
        userId,
        phase: "RETURN",
        currentScreen: 0,
        phaseHistory: [
          {
            phase: "RETURN",
            transitionedAt: new Date()
          }
        ]
      });
    }
    
    return phaseData;
  } catch (error) {
    console.error("Error in getPhaseService:", error);
    throw error;
  }
};

// Update phase
export const updatePhaseService = async (userId, newPhase, metadata = {}) => {
  try {
    let phaseData = await EmployeePhase.findOne({ userId });
    
    if (!phaseData) {
      // Create new if doesn't exist
      phaseData = await EmployeePhase.create({
        userId,
        phase: newPhase,
        currentScreen: 0,
        metadata,
        phaseHistory: [
          {
            phase: newPhase,
            transitionedAt: new Date(),
            metadata
          }
        ]
      });
    } else {
      // Update existing
      const previousPhase = phaseData.phase;
      
      phaseData.phase = newPhase;
      phaseData.currentScreen = 0; // Reset screen on phase change
      phaseData.metadata = { ...phaseData.metadata, ...metadata };
      phaseData.lastUpdated = new Date();
      
      // Add to history if phase changed
      if (previousPhase !== newPhase) {
        phaseData.phaseHistory.push({
          phase: newPhase,
          transitionedAt: new Date(),
          metadata
        });
      }
      
      await phaseData.save();
    }
    
    return phaseData;
  } catch (error) {
    console.error("Error in updatePhaseService:", error);
    throw error;
  }
};

// Get phase history
export const getPhaseHistoryService = async (userId) => {
  try {
    const phaseData = await EmployeePhase.findOne({ userId });
    
    if (!phaseData) {
      return [];
    }
    
    return phaseData.phaseHistory || [];
  } catch (error) {
    console.error("Error in getPhaseHistoryService:", error);
    throw error;
  }
};
