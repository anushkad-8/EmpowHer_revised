const AI_API_BASE_URL = import.meta.env.VITE_AI_API_BASE_URL || "http://localhost:3001/api/ai";

export const getAiStatus = async () => {
  try {
    const res = await fetch(`${AI_API_BASE_URL}/status`);
    if (!res.ok) return { aiAvailable: false };
    return await res.json();
  } catch {
    return { aiAvailable: false };
  }
};

// Generate personalized ramp-down plan
export const generateRampDownPlan = async (userId, context) => {
  try {
    const response = await fetch(`${AI_API_BASE_URL}/generate-ramp-down`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, context })
    });
    if (!response.ok) throw new Error("Failed to generate plan");
    return await response.json();
  } catch (error) {
    console.error("AI Service Error:", error);
    throw error;
  }
};

// Generate personalized ramp-up plan
export const generateRampUpPlan = async (userId, context) => {
  try {
    const response = await fetch(`${AI_API_BASE_URL}/generate-ramp-up`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, context })
    });
    if (!response.ok) throw new Error("Failed to generate plan");
    return await response.json();
  } catch (error) {
    console.error("AI Service Error:", error);
    throw error;
  }
};

// Generate team/project summary
export const generateTeamSummary = async (userId, leaveDuration) => {
  try {
    const response = await fetch(`${AI_API_BASE_URL}/generate-team-summary`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, leaveDuration })
    });
    if (!response.ok) throw new Error("Failed to generate summary");
    return await response.json();
  } catch (error) {
    console.error("AI Service Error:", error);
    throw error;
  }
};

// Generate expectation alignment suggestions
export const generateExpectationSuggestions = async (userId, readinessSignals) => {
  try {
    const response = await fetch(`${AI_API_BASE_URL}/generate-expectations`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, readinessSignals })
    });
    if (!response.ok) throw new Error("Failed to generate suggestions");
    return await response.json();
  } catch (error) {
    console.error("AI Service Error:", error);
    throw error;
  }
};

// Adapt plan based on user signals
export const adaptPlan = async (userId, currentPlan, userSignals) => {
  try {
    const response = await fetch(`${AI_API_BASE_URL}/adapt-plan`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, currentPlan, userSignals })
    });
    if (!response.ok) throw new Error("Failed to adapt plan");
    return await response.json();
  } catch (error) {
    console.error("AI Service Error:", error);
    throw error;
  }
};
