// Phase management API service
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:3001/api";

// Get current phase for user
export const getCurrentPhase = async (userId) => {
  try {
    const response = await fetch(`${API_BASE_URL}/phase/${userId}`);
    if (!response.ok) throw new Error("Failed to get phase");
    return await response.json();
  } catch (error) {
    console.error("API Error:", error);
    throw error;
  }
};

// Update phase
export const updatePhase = async (userId, newPhase, metadata = {}) => {
  try {
    const response = await fetch(`${API_BASE_URL}/phase/${userId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phase: newPhase, metadata })
    });
    if (!response.ok) throw new Error("Failed to update phase");
    return await response.json();
  } catch (error) {
    console.error("API Error:", error);
    throw error;
  }
};

// Subscribe to phase updates (polling implementation - can be upgraded to WebSocket)
export const subscribeToPhaseUpdates = (userId, callback) => {
  let isActive = true;
  let pollInterval = null;

  const poll = async () => {
    if (!isActive) return;

    try {
      const phaseData = await getCurrentPhase(userId);
      if (phaseData && isActive) {
        callback(phaseData);
      }
    } catch (error) {
      console.error("Polling error:", error);
    }
  };

  // Poll every 5 seconds
  pollInterval = setInterval(poll, 5000);
  poll(); // Initial poll

  // Return unsubscribe function
  return () => {
    isActive = false;
    if (pollInterval) clearInterval(pollInterval);
  };
};
