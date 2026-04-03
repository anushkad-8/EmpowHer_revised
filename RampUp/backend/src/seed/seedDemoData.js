import mongoose from "mongoose";
import dotenv from "dotenv";
import { EmployeePhase } from "../models/employeePhase.model.js";
import { RampUpPlan } from "../models/rampUpPlan.model.js";
import { ProjectUpdate } from "../models/projectUpdate.model.js";

dotenv.config();

const MONGO_URI = process.env.MONGO_URI;

async function seed() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("✅ MongoDB connected for seeding");

    // Clear existing demo data
    await EmployeePhase.deleteMany({ userId: { $in: ["demo-user", "anushka"] } });
    await RampUpPlan.deleteMany({ userId: { $in: ["demo-user", "anushka"] } });
    await ProjectUpdate.deleteMany({ userId: "anushka" });

    // -----------------------------
    // Employee Phase (source of truth)
    // -----------------------------
    await EmployeePhase.create({
      userId: "demo-user",
      phase: "RETURN",
      phaseHistory: [
        {
          phase: "PRE_LEAVE",
          transitionedAt: new Date("2023-09-01"),
          metadata: { reason: "Maternity leave" }
        },
        {
          phase: "ON_LEAVE",
          transitionedAt: new Date("2023-10-01")
        },
        {
          phase: "RETURN",
          transitionedAt: new Date()
        }
      ],
      currentScreen: 0,
      metadata: {
        leaveStartDate: new Date("2023-10-01"),
        leaveEndDate: new Date("2024-01-31"),
        returnDate: new Date(),
        preferredPace: "Gradual",
        feeling: "Cautiously optimistic"
      }
    });

    // -----------------------------
    // Ramp-Up Plan (matches frontend exactly)
    // -----------------------------
    await RampUpPlan.create({
      userId: "demo-user",
      phase: "RAMP_UP",
      feeling: "A little nervous but motivated",

      preLeavePlan: {
        handoverTimeline: [
          {
            phase: "Initial handover",
            description: "Walkthrough of ongoing features and ownership transfer",
            timeframe: "2 weeks before leave",
            optional: false
          },
          {
            phase: "Shadow period",
            description: "Peer shadows decision-making for continuity",
            timeframe: "Last week before leave",
            optional: true
          }
        ],
        knowledgeTransfer: [
          {
            item: "API ownership notes",
            completed: true,
            optional: false
          },
          {
            item: "Deployment checklist",
            completed: false,
            optional: true
          }
        ],
        documentationSuggestions: [
          "Project architecture overview",
          "Common production issues & fixes",
          "Key stakeholder contacts"
        ],
        continuityNotes: {
          status: "Smooth transition",
          notes: "Team is comfortable handling day-to-day tasks."
        }
      },

      postReturnPlan: {
        teamOverview: {
  hasChanges: true,
  changes: [
    {
      type: "New team member",
      description: "A new frontend engineer joined during your leave",
      impact: "You may collaborate closely on UI tasks"
    }
  ],
  currentTeamMembers: [
    { name: "Amit Sharma", role: "Backend Engineer" },
    { name: "Neha Kulkarni", role: "Frontend Engineer" }
  ]
}
,

        projectBriefing: {
          activeProjects: [
            {
              name: "Ramp-Up Platform Revamp",
              status: "In Progress",
              yourRole: "Frontend & UX contributor",
              keyUpdates: "Design system updated, accessibility improvements added",
              priority: "High"
            }
          ],
          note: "No immediate deadlines in your first two weeks back."
        },

        weeks: [
          {
            week: 1,
            title: "Ease Back In",
            description: "Observe, reconnect, and regain context",
            workload: "Light",
            focus: "Orientation & confidence building"
          },
          {
            week: 2,
            title: "Gentle Contribution",
            description: "Pick one small, low-risk task",
            workload: "Moderate",
            focus: "Hands-on familiarity"
          }
        ],

        starterTasks: [
          {
            task: "Review updated design guidelines",
            risk: "Low",
            support: "Pair with frontend teammate"
          },
          {
            task: "Fix a minor UI bug",
            risk: "Low",
            support: "Code review support available"
          }
        ],

        skillRefresh: [
          {
            skill: "React Hooks",
            optional: true,
            resources: "Internal React refresher doc",
            urgency: "Low"
          },
          {
            skill: "Accessibility best practices",
            optional: true,
            resources: "Company accessibility handbook",
            urgency: "Medium"
          }
        ],

        confidenceMilestones: [
          {
            milestone: "First PR merged",
            description: "Your first contribution after returning",
            timeframe: "Within 2 weeks"
          },
          {
            milestone: "Comfortable sprint participation",
            description: "Actively contributing in sprint planning",
            timeframe: "Within 1 month"
          }
        ]
      },

      readinessData: {
        preparednessChoice: "gradual",
        readinessState: {
          current: "Re-adjusting",
          description: "You are reconnecting with systems and people at your own pace."
        },
        plannedTimeline: {
          returnDate: new Date().toISOString(),
          preferredPace: "Gradual",
          notes: "Avoid tight deadlines in first month"
        },
        expectationSuggestions: [
          {
            area: "Meetings",
            suggestion: "Optional attendance for first two weeks",
            optional: true
          },
          {
            area: "Deliverables",
            suggestion: "Focus on learning and context before ownership",
            optional: false
          }
        ],
        reflectionQuestions: [
          "What support would help you feel more confident this week?",
          "Is the current workload feeling manageable?"
        ]
      },

      journeyProgress: {
        completedScreens: ["RETURN:preparedness-decision"],
        revisions: [],
      },

      aiGenerated: false
    });

    // -----------------------------
    // Anushka (demo employee) – phase + plan
    // -----------------------------
    await EmployeePhase.create({
      userId: "anushka",
      phase: "RETURN",
      phaseHistory: [
        { phase: "PRE_LEAVE", transitionedAt: new Date("2024-06-01"), metadata: {} },
        { phase: "ON_LEAVE", transitionedAt: new Date("2024-07-01") },
        { phase: "RETURN", transitionedAt: new Date() },
      ],
      currentScreen: 0,
      metadata: { preferredPace: "Gradual", feeling: null },
    });

    const demoPlan = await RampUpPlan.findOne({ userId: "demo-user" }).lean();
    if (demoPlan) {
      const { _id, userId: _u, createdAt, updatedAt, ...rest } = demoPlan;
      await RampUpPlan.create({ ...rest, userId: "anushka" });
    }

    // -----------------------------
    // Project updates (while Anushka was on leave)
    // -----------------------------
    const base = new Date();
    await ProjectUpdate.create([
      {
        userId: "anushka",
        author: "Jordan",
        authorRole: "team_member",
        timestamp: new Date(base - 14 * 24 * 60 * 60 * 1000),
        text: "We migrated to the new design system. UI components now use the shared library. No rush—we can walk you through when you're back.",
        whyItMatters: "Affects how we build UI. Worth a quick walkthrough before you pick up frontend work.",
        tags: ["design", "frontend"],
      },
      {
        userId: "anushka",
        author: "Alex",
        authorRole: "team_member",
        timestamp: new Date(base - 10 * 24 * 60 * 60 * 1000),
        text: "Sarah joined the team. She's been helping with the frontend. We decided to keep the old project structure for now.",
        whyItMatters: "Good to know who to pair with on UI tasks.",
        tags: ["team", "frontend"],
      },
      {
        userId: "anushka",
        author: "Morgan",
        authorRole: "team_member",
        timestamp: new Date(base - 5 * 24 * 60 * 60 * 1000),
        text: "New deployment workflow: we now use the CI pipeline for staging. Same repos, just updated process.",
        whyItMatters: "You'll use this when deploying. Docs are in the runbook.",
        tags: ["infra", "processes"],
      },
    ]);

    console.log("✅ Demo data seeded successfully");
    process.exit(0);

  } catch (err) {
    console.error("❌ Error seeding data:", err);
    process.exit(1);
  }
}

seed();
