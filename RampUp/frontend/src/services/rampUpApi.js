// API service for Ramp-Up Plan backend integration
// Matches backend endpoints exactly

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:3001/api/rampup";

// Helper function for API calls
const apiCall = async (endpoint, options = {}) => {
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
      ...options,
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || "API request failed");
    }

    return await response.json();
  } catch (error) {
    console.error("API Error:", error);
    throw error;
  }
};

// Get complete ramp-up plan for a user
export const getRampUpPlan = async (userId) => {
  try {
    return await apiCall(`/plan/${userId}`);
  } catch (error) {
    if (error?.message?.toLowerCase().includes("plan not found")) {
      return null;
    }
    throw error;
  }
};

// Create a new ramp-up plan
export const createRampUpPlan = async (planData) => {
  return apiCall("/plan", {
    method: "POST",
    body: JSON.stringify(planData),
  });
};

// Update an existing ramp-up plan
export const updateRampUpPlan = async (userId, updates) => {
  return apiCall(`/plan/${userId}`, {
    method: "PUT",
    body: JSON.stringify(updates),
  });
};

// Get pre-leave ramp-down plan
export const getRampDownPlan = async (userId) => {
  return apiCall(`/rampdown/${userId}`);
};

// Get readiness and expectation alignment data
export const getReadinessData = async (userId) => {
  return apiCall(`/readiness/${userId}`);
};

// Set preparedness choice and generate adaptive ramp-up
export const setPreparedness = async (userId, preparednessChoice) => {
  return apiCall(`/preparedness/${userId}`, {
    method: "POST",
    body: JSON.stringify({ preparednessChoice }),
  });
};

// Health check
export const healthCheck = async () => {
  try {
    const response = await fetch(`${API_BASE_URL.replace("/api/rampup", "")}/health`);
    return await response.json();
  } catch (error) {
    console.error("Health check failed:", error);
    return { status: "error", message: "Backend not available" };
  }
};
