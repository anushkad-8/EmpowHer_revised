// Readiness & Expectation Alignment Service
// Returns data in EXACT shape matching frontend structure

// In-memory storage for demo (replace with MongoDB in production)
let readinessDataStore = {};

export const getReadinessDataService = async (userId) => {
  // Return data if exists, otherwise return null
  return readinessDataStore[userId] || null;
};

export const createReadinessDataService = async (userId, data) => {
  const now = new Date();
  
  const readinessData = {
    userId,
    readinessState: data.readinessState || {
      current: "Exploring options",
      description: "You're considering your return timeline and what feels right for you."
    },
    plannedTimeline: data.plannedTimeline || {
      returnDate: null,
      preferredPace: "Gradual",
      notes: ""
    },
    expectationSuggestions: data.expectationSuggestions || [],
    reflectionQuestions: data.reflectionQuestions || [],
    createdAt: now,
    updatedAt: now
  };
  
  readinessDataStore[userId] = readinessData;
  return readinessData;
};

export const updateReadinessDataService = async (userId, updates) => {
  const existingData = readinessDataStore[userId];
  
  if (!existingData) {
    return null;
  }
  
  const updatedData = {
    ...existingData,
    ...updates,
    userId,
    updatedAt: new Date()
  };
  
  readinessDataStore[userId] = updatedData;
  return updatedData;
};
