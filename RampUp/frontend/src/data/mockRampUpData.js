// Post-Return Ramp-Up Plan Data
// Focus: Emotionally safe, structured, confidence-building re-entry

export const postReturnPlan = {
  // Team overview (if changes occurred during leave)
  teamOverview: {
    hasChanges: true,
    changes: [
      {
        type: "New team member",
        description: "Sarah joined the team as a Senior Developer",
        impact: "She can help with onboarding and context"
      },
      {
        type: "Project shift",
        description: "The team started working on a new client project",
        impact: "You'll have time to catch up on this when ready"
      }
    ],
    currentTeamMembers: [
      { name: "Alex", role: "Team Lead" },
      { name: "Sarah", role: "Senior Developer" },
      { name: "Jordan", role: "Developer" },
      { name: "Morgan", role: "Designer" }
    ]
  },

  // Ongoing project briefing
  projectBriefing: {
    activeProjects: [
      {
        name: "Client Portal Redesign",
        status: "In development",
        yourRole: "You can rejoin when you're ready",
        keyUpdates: "The design phase is complete, and development is in progress",
        priority: "Low" // Not urgent, just informational
      },
      {
        name: "Internal Tooling",
        status: "Maintenance",
        yourRole: "Optional involvement",
        keyUpdates: "Minor updates and bug fixes",
        priority: "Low"
      }
    ],
    note: "These are just updates to help you understand what's happening. There's no pressure to jump in immediately."
  },

  // Week-wise workload scaling (gradual, visual)
  weeks: [
    {
      week: 1,
      title: "Getting oriented",
      description:
        "Focus on settling back in, understanding what changed, and reconnecting with your work environment.",
      workload: "Light",
      focus: "Reconnection and context"
    },
    {
      week: 2,
      title: "Easing into contribution",
      description:
        "Begin contributing in low-risk areas with support available when needed.",
      workload: "Light to Moderate",
      focus: "Gentle participation"
    },
    {
      week: 3,
      title: "Growing confidence",
      description:
        "Take partial ownership of tasks while still keeping flexibility.",
      workload: "Moderate",
      focus: "Building momentum"
    },
    {
      week: 4,
      title: "Finding your rhythm",
      description:
        "Continue at a pace that feels sustainable and comfortable for you.",
      workload: "Moderate",
      focus: "Sustainable pace"
    }
  ],

  // Low-risk starter tasks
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
    },
    {
      task: "Attend internal walkthroughs or syncs",
      risk: "Very low",
      support: "Just listening is perfectly fine"
    },
    {
      task: "Explore updated tools or processes",
      risk: "Very low",
      support: "Take your time to explore"
    }
  ],

  // Skill gap identification framed as "optional refresh"
  skillRefresh: [
    {
      skill: "Internal project flow",
      optional: true,
      resources: "Team documentation and walkthroughs available",
      urgency: "None"
    },
    {
      skill: "Updated tools or frameworks",
      optional: true,
      resources: "Tutorials and team support available",
      urgency: "None"
    },
    {
      skill: "Team-specific conventions",
      optional: true,
      resources: "You can learn as you go",
      urgency: "None"
    }
  ],

  // Confidence-building milestones (affirming, not evaluative)
  confidenceMilestones: [
    {
      milestone: "Feeling familiar with current projects",
      description: "You'll naturally start recognizing patterns and context",
      timeframe: "When it feels right"
    },
    {
      milestone: "Comfortably participating in discussions",
      description: "Contributing thoughts and ideas as they come to you",
      timeframe: "At your own pace"
    },
    {
      milestone: "Contributing without constant guidance",
      description: "Feeling more independent in your work",
      timeframe: "No rush"
    }
  ]
};
