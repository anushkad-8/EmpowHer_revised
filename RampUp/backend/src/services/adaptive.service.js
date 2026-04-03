// Adaptive Service - Makes the system respond to user interactions
// This is the "intelligence" layer that makes the system feel alive

import { InteractionState } from "../models/interactionState.model.js";
import { RampUpPlan } from "../models/rampUpPlan.model.js";

// Track user interaction
export const trackInteraction = async (userId, interactionType, data) => {
  let state = await InteractionState.findOne({ userId });
  
  if (!state) {
    state = await InteractionState.create({
      userId,
      interactions: {
        skippedSteps: [],
        pausedWeeks: [],
        revisitedSections: [],
        preferredPaceChanges: [],
        emotionalCheckIns: [],
        taskInteractions: [],
        reflectionAnswers: []
      },
      adaptiveState: {}
    });
  }
  
  const timestamp = new Date();
  
  switch (interactionType) {
    case "skip_step":
      if (!state.interactions.skippedSteps) state.interactions.skippedSteps = [];
      state.interactions.skippedSteps.push(data.stepId);
      break;
      
    case "pause_week":
      if (!state.interactions.pausedWeeks) state.interactions.pausedWeeks = [];
      if (!state.interactions.pausedWeeks.includes(data.week)) {
        state.interactions.pausedWeeks.push(data.week);
      }
      break;
      
    case "revisit_section":
      if (!state.interactions.revisitedSections) state.interactions.revisitedSections = [];
      state.interactions.revisitedSections.push(data.sectionId);
      break;
      
    case "pace_change":
      if (!state.interactions.preferredPaceChanges) {
        state.interactions.preferredPaceChanges = [];
      }
      state.interactions.preferredPaceChanges.push({
        from: data.from,
        to: data.to,
        changedAt: timestamp,
        reason: data.reason || "User preference"
      });
      break;
      
    case "emotional_checkin":
      if (!state.interactions.emotionalCheckIns) {
        state.interactions.emotionalCheckIns = [];
      }
      state.interactions.emotionalCheckIns.push({
        feeling: data.feeling,
        timestamp,
        context: data.context || ""
      });
      break;
      
    case "task_interaction":
      if (!state.interactions.taskInteractions) {
        state.interactions.taskInteractions = [];
      }
      state.interactions.taskInteractions.push({
        taskId: data.taskId,
        action: data.action,
        timestamp
      });
      break;
      
    case "reflection_answer":
      if (!state.interactions.reflectionAnswers) {
        state.interactions.reflectionAnswers = [];
      }
      state.interactions.reflectionAnswers.push({
        question: data.question,
        answer: data.answer,
        timestamp
      });
      break;
  }
  
  state.lastUpdated = timestamp;
  await state.save();
  
  // Trigger adaptive response
  await adaptPlanBasedOnInteractions(userId, state);
  
  return state;
};

// Adapt plan based on user interactions
export const adaptPlanBasedOnInteractions = async (userId, interactionState) => {
  const plan = await RampUpPlan.findOne({ userId });
  if (!plan || !plan.postReturnPlan) return;
  
  const adaptations = [];
  const weeks = plan.postReturnPlan.weeks || [];
  const interactions = interactionState.interactions || {};
  
  // Adapt weeks based on paused weeks
  if (interactions.pausedWeeks && interactions.pausedWeeks.length > 0) {
    const pausedWeeks = interactions.pausedWeeks;
    const adaptedWeeks = weeks.map((week, index) => {
      if (pausedWeeks.includes(week.week)) {
        // If user paused this week, make future weeks lighter
        const futureWeeks = weeks.slice(index + 1);
        futureWeeks.forEach((futureWeek, futureIndex) => {
          if (futureWeek.workload === "Moderate") {
            futureWeek.workload = "Light to Moderate";
            adaptations.push({
              week: futureWeek.week,
              change: "Reduced workload",
              reason: `You paused week ${week.week}, so we've adjusted upcoming weeks to be more gradual`
            });
          }
        });
      }
      return week;
    });
    
    plan.postReturnPlan.weeks = adaptedWeeks;
  }
  
  // Adapt starter tasks based on skipped tasks
  if (interactions.taskInteractions) {
    const skippedTasks = interactions.taskInteractions
      .filter(t => t.action === "skipped")
      .map(t => t.taskId);
    
    if (skippedTasks.length > 0 && plan.postReturnPlan.starterTasks) {
      // Reorder tasks - move skipped ones lower, suggest alternatives
      const remainingTasks = plan.postReturnPlan.starterTasks.filter(
        (task, index) => !skippedTasks.includes(String(index))
      );
      
      adaptations.push({
        element: "starter_tasks",
        change: "Reordered tasks",
        reason: "Based on what you've skipped, we've reshuffled suggestions to better match your comfort level"
      });
      
      plan.postReturnPlan.starterTasks = remainingTasks;
    }
  }
  
  // Adapt based on emotional check-ins
  if (interactions.emotionalCheckIns && interactions.emotionalCheckIns.length > 0) {
    const recentCheckIn = interactions.emotionalCheckIns[interactions.emotionalCheckIns.length - 1];
    const feeling = recentCheckIn.feeling;
    
    if (feeling.includes("overwhelmed") || feeling.includes("bit overwhelmed")) {
      // Soften the plan
      weeks.forEach(week => {
        if (week.workload === "Moderate") {
          week.workload = "Light to Moderate";
        }
      });
      
      adaptations.push({
        element: "workload_pacing",
        change: "Adjusted pacing",
        reason: "Based on how you're feeling, we've made the upcoming weeks more gradual"
      });
    }
  }
  
  // Store AI reasoning
  if (adaptations.length > 0) {
    if (!plan.aiReasoning) plan.aiReasoning = [];
    
    adaptations.forEach(adaptation => {
      plan.aiReasoning.push({
        context: adaptation.element || "plan_adaptation",
        explanation: adaptation.reason,
        timestamp: new Date(),
        affectedElements: [adaptation.element || "weeks"]
      });
    });
    
    plan.postReturnPlan.weeks = weeks;
    await plan.save();
  }
  
  return { adaptations, plan };
};

// Get adaptive explanations for UI
export const getAdaptiveExplanations = async (userId) => {
  const plan = await RampUpPlan.findOne({ userId });
  if (!plan || !plan.aiReasoning) return [];
  
  // Return recent explanations (last 5)
  return plan.aiReasoning
    .slice(-5)
    .map(r => ({
      explanation: r.explanation,
      timestamp: r.timestamp,
      context: r.context
    }));
};

// Calculate readiness state evolution
export const calculateReadinessEvolution = async (userId) => {
  const interactionState = await InteractionState.findOne({ userId });
  const plan = await RampUpPlan.findOne({ userId });
  
  if (!interactionState || !plan) {
    return {
      current: "Re-orienting",
      description: "You're reconnecting with your role and team at your own pace.",
      evolution: []
    };
  }

  const interactions = interactionState.interactions || {};
  const readinessStates = ["Re-orienting", "Finding rhythm", "Gaining confidence", "Stabilized"];

  let currentState = plan.readinessData?.readinessState?.current || "Re-orienting";
  if (!readinessStates.includes(currentState)) currentState = "Re-orienting";
  const evolution = [];

  if (interactions.emotionalCheckIns && interactions.emotionalCheckIns.length > 0) {
    const recentFeeling = interactions.emotionalCheckIns[interactions.emotionalCheckIns.length - 1].feeling;
    if (recentFeeling && /confident|ready/i.test(recentFeeling)) {
      if (currentState === "Re-orienting") {
        currentState = "Finding rhythm";
        evolution.push({
          from: "Re-orienting",
          to: "Finding rhythm",
          reason: "Your confidence signals suggest you're finding your rhythm."
        });
      }
    }
  }

  if (interactions.taskInteractions) {
    const completedTasks = interactions.taskInteractions.filter((t) => t.action === "completed").length;
    if (completedTasks > 2 && currentState === "Finding rhythm") {
      currentState = "Gaining confidence";
      evolution.push({
        from: "Finding rhythm",
        to: "Gaining confidence",
        reason: "You've been engaging with starter tasks, which suggests you're gaining confidence."
      });
    }
  }

  if (interactions.revisitedSections && interactions.revisitedSections.length > 3) {
    if (currentState === "Gaining confidence") {
      currentState = "Stabilized";
      evolution.push({
        from: "Gaining confidence",
        to: "Stabilized",
        reason: "You've been revisiting sections, showing you're stabilizing."
      });
    }
  }

  return {
    current: currentState,
    description: getReadinessDescription(currentState),
    evolution
  };
};

function getReadinessDescription(state) {
  const descriptions = {
    "Re-orienting": "You're reconnecting with your role and team at your own pace.",
    "Finding rhythm": "You're finding your rhythm and feeling more comfortable.",
    "Gaining confidence": "You're gaining confidence in your work.",
    "Stabilized": "You've found your rhythm and are feeling stable in your return."
  };
  return descriptions[state] || descriptions["Re-orienting"];
}
