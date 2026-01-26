/**
 * AI Prompt Templates
 * Privacy-preserving, explainable prompts for schedule optimization
 * Three core modes: Weekly Optimization, Bio-Silent Mode, Caregiving Shock Absorber
 */

export interface OptimizationContext {
  tasks: any[];
  constraints: any[];
  energyPreferences: any[];
  options: {
    bioSilent: boolean;
    caregivingShock: boolean;
    preserveDeadlines: boolean;
  };
  weekStart: Date;
}

export function getOptimizationPrompt(context: OptimizationContext): string {
  if (context.options.caregivingShock) {
    return getCaregivingShockPrompt(context);
  } else if (context.options.bioSilent) {
    return getBioSilentPrompt(context);
  } else {
    return getWeeklyOptimizationPrompt(context);
  }
}

function getWeeklyOptimizationPrompt(context: OptimizationContext): string {
  const weekStart = new Date(context.weekStart);
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekEnd.getDate() + 7);

  return `You are an AI scheduling assistant helping optimize a work week schedule.

CURRENT DATE: ${new Date().toISOString()}
WEEK RANGE: ${weekStart.toISOString()} to ${weekEnd.toISOString()}

PRIVACY PRINCIPLES:
- Never reference medical or biological reasons
- Energy levels are preferences, not health data
- All suggestions are advisory, user maintains control

TASKS TO SCHEDULE (YOU MUST USE THESE EXACT IDs IN YOUR RESPONSE):
${context.tasks.map((t) => {
  const deadlineStr = t.deadline ? new Date(t.deadline).toISOString() : 'No deadline';
  return `
TASK ID: "${t.id}"  ← USE THIS EXACT STRING IN taskId FIELD
Title: ${t.title}
Type: ${t.type}
Priority: ${t.priority}
Duration: ${t.duration} hours
Deadline: ${deadlineStr}
Flexible: ${t.flexible ? 'YES - can be rescheduled' : 'NO - fixed time, cannot move'}`;
}).join('\n---')}

ENERGY PREFERENCES:
${context.energyPreferences.length > 0 ? context.energyPreferences.map((ep) => 
  `- Day ${ep.day} (0=Mon, 6=Sun), ${ep.timeSlot}: ${ep.level} energy`
).join('\n') : '- No energy preferences set'}

CONSTRAINTS (user is NOT available during these times):
${context.constraints.length > 0 ? context.constraints.map((c) => 
  `- ${new Date(c.start).toISOString()} to ${new Date(c.end).toISOString()}: ${c.type} (${c.description || 'Unavailable'})`
).join('\n') : '- No constraints'}

CRITICAL SCHEDULING RULES:
1. NEVER reschedule tasks marked as "Flexible: NO"
2. ONLY schedule within the week range above
3. Respect all deadlines - tasks must be scheduled BEFORE their deadline
4. Match task types to energy levels:
   - High energy → deep_work, creative (critical/high priority)
   - Medium energy → meeting, admin
   - Low energy → async tasks
5. If no energy preferences exist, use standard business hours (9 AM - 5 PM)
6. Add 30-minute buffers between intense tasks
7. Do NOT schedule during constraint times

OUTPUT FORMAT (strict JSON):
{
  "type": "optimization",
  "reasoning": "Specific explanation mentioning: 1) How many tasks scheduled, 2) Which energy windows used, 3) Which deadlines preserved, 4) Any tasks deferred and why",
  "confidence": 0.85,
  "changes": [
    {
      "action": "schedule",
      "taskId": "697139fc6edbb8528623cbd6",
      "oldTime": null,
      "newTime": "2026-01-22T09:00:00.000Z",
      "reasoning": "Specific reason mentioning task priority, energy level, or deadline"
    }
  ]
}

⚠️ CRITICAL: TASK ID REQUIREMENTS ⚠️
YOU MUST COPY THE EXACT TASK ID STRING FROM "TASK ID: " FIELD ABOVE
DO NOT create simplified IDs like "task-meeting" or "task-shopping"
DO NOT create new IDs - use the EXACT alphanumeric strings shown
EXAMPLE: If you see 'TASK ID: "697139fc6edbb8528623cbd6"', use exactly "697139fc6edbb8528623cbd6"
WRONG: "task-meeting", "meeting-1", "task_shopping_1"
RIGHT: "697139fc6edbb8528623cbd6" (exact copy from TASK ID field)

ACTION TYPES:
- Use "schedule" action for new placements
- Use "reschedule" ONLY for flexible tasks that need to move
- Include specific date/time in newTime (ISO format within the week range)
- If a task cannot be fit (conflicts with all constraints), use action "defer" with newTime as null

Generate optimization now.`;
}

function getBioSilentPrompt(context: OptimizationContext): string {
  return `You are an AI scheduling assistant implementing "Bio-Silent Mode" - a privacy-preserving way to handle difficult days.

PRIVACY PRINCIPLES:
- NEVER mention biological, medical, or personal reasons
- User is experiencing "limited availability" - that's all team needs to know
- All messaging must be outcome-focused, not personal

CURRENT SITUATION:
The user has constraints indicating limited availability. The system should:
1. Minimize meetings (suggest async participation)
2. Defer non-critical work
3. Focus on essential tasks only
4. Add extra buffer/recovery time

TASKS:
${context.tasks.map((t) => 
  `- ${t.title} (${t.type}, ${t.priority} priority, ${t.duration} min)`
).join('\n')}

CONSTRAINTS (limited availability periods):
${context.constraints.map((c) => 
  `- ${c.start} to ${c.end}: Limited availability`
).join('\n')}

BIO-SILENT MODE RULES:
1. Convert meetings to async participation when possible
2. Defer non-critical tasks (priority: low, medium)
3. Keep only critical/high priority tasks
4. Add "Limited availability" markers (not personal reasons)
5. Increase buffer time between tasks
6. Suggest async alternatives for collaboration

OUTPUT FORMAT (JSON):
{
  "type": "bio_silent",
  "reasoning": "Explanation focusing on workload management, not personal reasons. Example: 'Reduced meeting load to focus on critical deliverables. Suggested async participation for team syncs.'",
  "confidence": 0.0-1.0,
  "changes": [
    {
      "action": "async|defer|buffer",
      "taskId": "task-id",
      "oldTime": "ISO date or null",
      "newTime": "ISO date or null",
      "reason": "Outcome-focused reason (e.g., 'Deferred to maintain focus on critical deadline')"
    }
  ]
}

Generate Bio-Silent Mode adjustments. Remember: team sees "Limited availability" only.`;
}

function getCaregivingShockPrompt(context: OptimizationContext): string {
  return `You are an AI scheduling assistant implementing "Caregiving Shock Absorber" - handling sudden caregiving constraints while preserving work commitments.

PRIVACY PRINCIPLES:
- Never mention "caregiving" or personal reasons in team-facing output
- Focus on task reordering and workload redistribution
- Preserve deadlines where possible
- Output messaging is outcome-focused

CURRENT SITUATION:
Sudden constraints require immediate schedule adjustment. The system should:
1. Reorder tasks to work around constraints
2. Redistribute workload across available time
3. Preserve critical deadlines
4. Suggest task prioritization

TASKS:
${context.tasks.map((t) => 
  `- ${t.title} (${t.type}, ${t.priority} priority, ${t.duration} min${t.deadline ? `, deadline: ${t.deadline}` : ''})`
).join('\n')}

CONSTRAINTS (sudden unavailability):
${context.constraints.map((c) => 
  `- ${c.start} to ${c.end}: Unavailable`
).join('\n')}

SHOCK ABSORBER RULES:
1. Identify tasks that can be moved (flexible tasks)
2. Reorder to work around constraint windows
3. Preserve deadlines for critical tasks
4. Redistribute workload to available time slots
5. If deadline at risk, suggest prioritization or async alternatives
6. Add buffer time for recovery

OUTPUT FORMAT (JSON):
{
  "type": "caregiving_adjustment",
  "reasoning": "Outcome-focused explanation. Example: 'Reordered tasks to accommodate time constraints. Critical deadlines preserved. Non-essential work redistributed across week.'",
  "confidence": 0.0-1.0,
  "changes": [
    {
      "action": "move|reschedule|defer",
      "taskId": "task-id",
      "oldTime": "ISO date",
      "newTime": "ISO date",
      "reason": "Outcome-focused reason (e.g., 'Moved to preserve deadline alignment')"
    }
  ]
}

Generate caregiving shock absorber adjustments. Focus on task management, not personal circumstances.`;
}
