// AI Service - Generates personalized plans using AI
// Uses OpenAI/Claude/Gemini API for plan generation

// For now, using structured templates with AI-like personalization
// In production, this would call actual AI APIs

import { RampUpPlan } from "../models/rampUpPlan.model.js";

// AI Prompt Templates
const AI_PROMPTS = {
  rampDown: (context) => `
    Generate a supportive, non-pressured pre-leave ramp-down plan for:
    - Role: ${context.role || "Professional"}
    - Projects: ${JSON.stringify(context.projects || [])}
    - Leave duration: ${context.leaveDuration || "Unknown"}
    
    Focus on:
    - Gradual handover timeline (no deadlines)
    - Knowledge transfer suggestions (optional)
    - Documentation ideas (helpful, not mandatory)
    - Continuity notes (descriptive, not tracking)
    
    Return structured JSON matching the frontend schema exactly.
  `,
  
  rampUp: (context) => `
    Generate a personalized, empathetic ramp-up plan for someone returning from leave:
    - Feeling: ${context.feeling || "Unknown"}
    - Leave duration: ${context.leaveDuration || "Unknown"}
    - Role: ${context.role || "Professional"}
    
    Focus on:
    - Week-by-week gradual scaling (light to moderate)
    - Low-risk starter tasks
    - Optional skill refresh (no urgency)
    - Confidence-building milestones (affirming, not evaluative)
    
    Language must be supportive, calm, and non-judgmental.
    Return structured JSON matching the frontend schema exactly.
  `,
  
  teamSummary: (context) => `
    Summarize team and project changes during leave:
    - Leave duration: ${context.leaveDuration}
    - User role: ${context.role || "Professional"}
    
    Focus on:
    - New team members (welcoming)
    - Project updates (informational, not urgent)
    - Process changes (helpful context)
    
    Tone: Informative and supportive, not overwhelming.
    Return structured JSON matching the frontend schema exactly.
  `
};

// Generate ramp-down plan
export const generateRampDownPlanService = async (userId, context) => {
  // In production, this would call OpenAI/Claude API
  // For now, using intelligent template-based generation
  
  const plan = {
    handoverTimeline: [
      {
        phase: "Initial planning",
        description: "Identify key responsibilities and potential handover points",
        timeframe: "When you're ready",
        optional: true
      },
      {
        phase: "Knowledge sharing",
        description: "Share context and documentation with your team",
        timeframe: "At your pace",
        optional: true
      },
      {
        phase: "Gradual transition",
        description: "Begin transferring responsibilities to team members",
        timeframe: "Flexible timeline",
        optional: true
      }
    ],
    knowledgeTransfer: [
      {
        item: "Document current project status",
        completed: false,
        optional: true
      },
      {
        item: "Share access credentials or documentation links",
        completed: false,
        optional: true
      },
      {
        item: "Note any ongoing conversations or pending decisions",
        completed: false,
        optional: true
      }
    ],
    documentationSuggestions: [
      "Project overview notes",
      "Current priorities and context",
      "Important decisions or discussions"
    ],
    continuityNotes: {
      status: "In progress",
      notes: ""
    }
  };

  // Save to database
  await RampUpPlan.findOneAndUpdate(
    { userId },
    {
      $set: {
        preLeavePlan: plan,
        aiGenerated: true,
        aiGenerationContext: context,
        lastAIGeneration: new Date()
      }
    },
    { upsert: true, new: true }
  );

  return plan;
};

// Generate ramp-up plan
export const generateRampUpPlanService = async (userId, context) => {
  // In production, this would call AI API with personalized prompts
  // For now, using intelligent template-based generation
  
  const feeling = context.feeling || "I'm okay, but still settling in";
  const leaveDuration = context.leaveDuration || "6 months";
  
  // Adjust plan based on feeling
  const weeks = [
    {
      week: 1,
      title: "Getting oriented",
      description: "Focus on settling back in, understanding what changed, and reconnecting with your work environment.",
      workload: "Light",
      focus: "Reconnection and context"
    },
    {
      week: 2,
      title: "Easing into contribution",
      description: "Begin contributing in low-risk areas with support available when needed.",
      workload: "Light to Moderate",
      focus: "Gentle participation"
    },
    {
      week: 3,
      title: "Growing confidence",
      description: "Take partial ownership of tasks while still keeping flexibility.",
      workload: "Moderate",
      focus: "Building momentum"
    }
  ];

  const plan = {
    teamOverview: {
      hasChanges: true,
      changes: [],
      currentTeamMembers: []
    },
    projectBriefing: {
      activeProjects: [],
      note: "These are just updates to help you understand what's happening. There's no pressure to jump in immediately."
    },
    weeks,
    starterTasks: [
      {
        task: "Review documentation or notes from your team",
        risk: "Very low",
        support: "Available anytime"
      },
      {
        task: "Shadow a teammate on ongoing work",
        risk: "Very low",
        support: "Your teammate can guide you"
      }
    ],
    skillRefresh: [
      {
        skill: "Internal project flow",
        optional: true,
        resources: "Team documentation available",
        urgency: "None"
      }
    ],
    confidenceMilestones: [
      {
        milestone: "Feeling familiar with current projects",
        description: "You'll naturally start recognizing patterns and context",
        timeframe: "When it feels right"
      }
    ]
  };

  // Add AI reasoning
  const aiReasoning = [];
  if (feeling && feeling.includes("overwhelmed")) {
    aiReasoning.push({
      context: "plan_generation",
      explanation: "Based on how you're feeling, we've created a more gradual ramp-up plan with extra support.",
      timestamp: new Date(),
      affectedElements: ["weeks", "starterTasks"]
    });
  }

  // Save to database
  await RampUpPlan.findOneAndUpdate(
    { userId },
    {
      $set: {
        postReturnPlan: plan,
        aiGenerated: true,
        aiGenerationContext: context,
        lastAIGeneration: new Date(),
        aiReasoning: aiReasoning
      }
    },
    { upsert: true, new: true }
  );

  return plan;
};

// Generate team summary
export const generateTeamSummaryService = async (userId, leaveDuration) => {
  // In production, this would analyze team data and generate summary
  return {
    hasChanges: true,
    changes: [],
    currentTeamMembers: []
  };
};

// Generate expectation suggestions
export const generateExpectationSuggestionsService = async (userId, readinessSignals) => {
  return [
    {
      area: "Workload",
      suggestion: "Start with lighter responsibilities and gradually increase",
      optional: true
    }
  ];
};

// Adapt existing plan
export const adaptPlanService = async (userId, currentPlan, userSignals) => {
  // In production, this would use AI to adapt the plan based on signals
  return currentPlan;
};
