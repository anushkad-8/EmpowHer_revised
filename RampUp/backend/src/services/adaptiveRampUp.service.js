/**
 * Adaptive ramp-up generation from preparedness choice.
 * re-orient → 4–6 weeks; gradual → 2–3 weeks; ready → 1 week.
 * Each week: technical focus, sub-tasks, learning resources, expected comfort outcome.
 */

import { RampUpPlan } from "../models/rampUpPlan.model.js";

const WEEK_TEMPLATES = {
  "re-orient": [
    { title: "Re-orientation", workload: "Light", focus: "Context and systems", technicalFocusAreas: ["APIs", "Architecture overview", "Current repo structure"], subTasks: ["Review architecture docs", "Skim recent ADRs", "Set up local env"], learningResources: ["Internal architecture doc", "ADR index"], expectedComfortOutcome: "You should feel familiar with how the system is structured and where to find context." },
    { title: "Passive contribution", workload: "Light", focus: "Codebase and tooling", technicalFocusAreas: ["Codebase layout", "Tooling", "CI/CD"], subTasks: ["Read key modules", "Run tests locally", "Join team sync as observer"], learningResources: ["Onboarding runbook", "Tooling guide"], expectedComfortOutcome: "You should feel familiar with the codebase layout and daily tooling." },
    { title: "Low-risk contributions", workload: "Light to Moderate", focus: "First changes", technicalFocusAreas: ["Testing", "Small fixes", "Docs"], subTasks: ["Add or update a test", "Fix a small bug", "Update a doc"], learningResources: ["Testing guide", "PR guidelines"], expectedComfortOutcome: "You should feel comfortable making small, low-risk changes." },
    { title: "Steady ramp", workload: "Moderate", focus: "Feature work", technicalFocusAreas: ["Feature flow", "APIs", "Design"], subTasks: ["Pick a small feature", "Implement with review", "Deploy to staging"], learningResources: ["Feature specs", "API contracts"], expectedComfortOutcome: "You should feel familiar with end-to-end feature flow and deployment." },
    { title: "Integration", workload: "Moderate", focus: "Ownership", technicalFocusAreas: ["Ownership areas", "Collaboration"], subTasks: ["Take ownership of a bounded area", "Pair with a teammate", "Participate in planning"], learningResources: ["Ownership map", "Team norms"], expectedComfortOutcome: "You should feel comfortable owning a bounded area and collaborating fully." },
    { title: "Rhythm", workload: "Moderate", focus: "Sustainable pace", technicalFocusAreas: ["Ongoing work", "Process"], subTasks: ["Join regular sprint cadence", "Contribute to retros", "Optional mentoring"], learningResources: ["Sprint guide"], expectedComfortOutcome: "You should feel familiar with the team rhythm and your role in it." },
  ],
  "gradual": [
    { title: "Context and tooling", workload: "Light", focus: "Systems and repos", technicalFocusAreas: ["APIs", "Architecture", "Tooling"], subTasks: ["Review architecture and ADRs", "Set up env", "Run tests"], learningResources: ["Architecture doc", "Onboarding runbook"], expectedComfortOutcome: "You should feel familiar with structure, tooling, and where to find context." },
    { title: "First contributions", workload: "Light to Moderate", focus: "Low-risk work", technicalFocusAreas: ["Testing", "Small fixes"], subTasks: ["Add/update tests", "Small bugfix or doc update"], learningResources: ["Testing guide", "PR guidelines"], expectedComfortOutcome: "You should feel comfortable making small, low-risk changes." },
    { title: "Feature work", workload: "Moderate", focus: "End-to-end", technicalFocusAreas: ["Feature flow", "APIs"], subTasks: ["Implement a small feature", "Deploy to staging", "Participate in planning"], learningResources: ["Feature specs", "API contracts"], expectedComfortOutcome: "You should feel familiar with feature flow and team cadence." },
  ],
  "ready": [
    { title: "Light ramp", workload: "Light", focus: "Context and first touchpoints", technicalFocusAreas: ["Architecture", "APIs", "Tooling"], subTasks: ["Review architecture and key modules", "Set up env", "Run tests", "Shadow a pairing session"], learningResources: ["Architecture doc", "Onboarding runbook"], expectedComfortOutcome: "You should feel familiar with the system and ready to contribute at your usual pace." },
  ],
};

export async function buildAdaptiveWeeks(preparednessChoice) {
  const key = preparednessChoice === "re-orient" ? "re-orient" : preparednessChoice === "gradual" ? "gradual" : "ready";
  const templates = WEEK_TEMPLATES[key] || WEEK_TEMPLATES.ready;
  return templates.map((t, i) => ({
    week: i + 1,
    title: t.title,
    description: t.focus,
    workload: t.workload,
    focus: t.focus,
    technicalFocusAreas: t.technicalFocusAreas || [],
    subTasks: t.subTasks || [],
    learningResources: t.learningResources || [],
    expectedComfortOutcome: t.expectedComfortOutcome || "",
  }));
}

export async function applyPreparednessAndGeneratePlan(userId, preparednessChoice) {
  const weeks = await buildAdaptiveWeeks(preparednessChoice);
  const starterTasks = [
    { task: "Review architecture and key modules", risk: "Very low", support: "Docs and runbooks" },
    { task: "Set up local environment and run tests", risk: "Very low", support: "Onboarding runbook" },
    { task: "Shadow a teammate or join a walkthrough", risk: "Very low", support: "Team sync" },
  ];
  const skillRefresh = [
    { skill: "APIs and architecture", optional: true, resources: "Internal docs", urgency: "None" },
    { skill: "Tooling and CI/CD", optional: true, resources: "Tooling guide", urgency: "None" },
  ];
  const confidenceMilestones = weeks.slice(0, 3).map((w, i) => ({
    milestone: w.title,
    description: w.expectedComfortOutcome || "",
    timeframe: `Week ${i + 1}`,
  }));

  const postReturnPlan = {
    teamOverview: { hasChanges: true, changes: [], currentTeamMembers: [] },
    projectBriefing: { activeProjects: [], note: "Updates will appear here as your team shares them." },
    weeks,
    starterTasks,
    skillRefresh,
    confidenceMilestones,
  };

  const explanation = {
    context: "preparedness",
    explanation: `Based on your choice ("${preparednessChoice}"), we've created a ${weeks.length}-week ramp-up with technical focus areas, sub-tasks, and learning resources. You can revisit or adjust this anytime.`,
    timestamp: new Date(),
    affectedElements: ["weeks", "starterTasks", "skillRefresh", "confidenceMilestones"],
  };

  let base = await RampUpPlan.findOne({ userId }).lean();
  if (!base) {
    base = await RampUpPlan.create({
      userId,
      phase: "RETURN",
      readinessData: {},
      journeyProgress: { completedScreens: [], revisions: [] },
      aiReasoning: [],
    });
    base = base.toObject ? base.toObject() : base;
  }
  const existing = base?.postReturnPlan || {};
  const merged = {
    teamOverview: existing.teamOverview || postReturnPlan.teamOverview,
    projectBriefing: existing.projectBriefing || postReturnPlan.projectBriefing,
    weeks: postReturnPlan.weeks,
    starterTasks: postReturnPlan.starterTasks,
    skillRefresh: postReturnPlan.skillRefresh,
    confidenceMilestones: postReturnPlan.confidenceMilestones,
  };

  const completedScreens = base?.journeyProgress?.completedScreens || [];
  const revisions = base?.journeyProgress?.revisions || [];
  const screenId = "RETURN:preparedness-decision";
  if (!completedScreens.includes(screenId)) completedScreens.push(screenId);
  revisions.push({ screen: screenId, revisedAt: new Date() });

  const plan = await RampUpPlan.findOneAndUpdate(
    { userId },
    {
      $set: {
        "readinessData.preparednessChoice": preparednessChoice,
        postReturnPlan: merged,
        "journeyProgress.completedScreens": completedScreens,
        "journeyProgress.revisions": revisions,
        aiGenerated: true,
        lastAIGeneration: new Date(),
        updatedAt: new Date(),
      },
      $push: { aiReasoning: explanation },
    },
    { new: true }
  ).lean();

  return plan;
}
