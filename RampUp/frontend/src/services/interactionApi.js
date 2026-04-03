// Interaction API - Tracks user behavior for adaptive intelligence

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:3001/api";

// Track user interaction
export const trackInteraction = async (userId, interactionType, data) => {
  try {
    const response = await fetch(`${API_BASE_URL}/interaction/${userId}/track`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ interactionType, data })
    });
    if (!response.ok) throw new Error("Failed to track interaction");
    return await response.json();
  } catch (error) {
    console.error("Error tracking interaction:", error);
    throw error;
  }
};

// Get adaptive explanations
export const getAdaptiveExplanations = async (userId) => {
  try {
    const response = await fetch(`${API_BASE_URL}/interaction/${userId}/explanations`);
    if (!response.ok) throw new Error("Failed to get explanations");
    return await response.json();
  } catch (error) {
    console.error("Error getting explanations:", error);
    return [];
  }
};

// Get readiness evolution
export const getReadinessEvolution = async (userId) => {
  try {
    const response = await fetch(`${API_BASE_URL}/interaction/${userId}/readiness`);
    if (!response.ok) throw new Error("Failed to get readiness");
    return await response.json();
  } catch (error) {
    console.error("Error getting readiness:", error);
    return null;
  }
};
