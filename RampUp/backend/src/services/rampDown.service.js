// Ramp-Down Plan Service
// Returns data in EXACT shape matching frontend structure

// In-memory storage for demo (replace with MongoDB in production)
let rampDownPlans = {};

export const getRampDownPlanService = async (userId) => {
  // Return plan if exists, otherwise return null
  return rampDownPlans[userId] || null;
};

export const createRampDownPlanService = async (userId, planData) => {
  const now = new Date();
  
  const plan = {
    userId,
    handoverTimeline: planData.handoverTimeline || [],
    knowledgeTransfer: planData.knowledgeTransfer || [],
    documentationSuggestions: planData.documentationSuggestions || [],
    continuityNotes: planData.continuityNotes || {
      status: "In progress",
      notes: ""
    },
    createdAt: now,
    updatedAt: now
  };
  
  rampDownPlans[userId] = plan;
  return plan;
};

export const updateRampDownPlanService = async (userId, updates) => {
  const existingPlan = rampDownPlans[userId];
  
  if (!existingPlan) {
    return null;
  }
  
  const updatedPlan = {
    ...existingPlan,
    ...updates,
    userId,
    updatedAt: new Date()
  };
  
  rampDownPlans[userId] = updatedPlan;
  return updatedPlan;
};
