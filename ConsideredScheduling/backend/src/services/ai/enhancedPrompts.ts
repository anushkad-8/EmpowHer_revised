/**
 * Enhanced AI Prompt Templates with Advanced Analysis
 * Uses task analysis for sophisticated scheduling decisions
 */

import { generateScheduleAnalysis, TaskAnalysis } from './analyzer';
import { OptimizationContext } from './prompts';

export function getEnhancedOptimizationPrompt(context: OptimizationContext): string {
  const weekStart = new Date(context.weekStart);
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekEnd.getDate() + 7);

  // Generate comprehensive analysis
  const analysis = generateScheduleAnalysis(
    context.tasks,
    context.constraints,
    context.energyPreferences
  );

  // Build Eisenhower Matrix summary
  const quadrantSummary = {
    urgentImportant: analysis.tasks.filter(t => t.quadrant === 'urgent-important'),
    urgentNotImportant: analysis.tasks.filter(t => t.quadrant === 'urgent-not-important'),
    notUrgentImportant: analysis.tasks.filter(t => t.quadrant === 'not-urgent-important'),
    notUrgentNotImportant: analysis.tasks.filter(t => t.quadrant === 'not-urgent-not-important'),
  };

  return `You are an expert AI scheduling assistant with deep expertise in productivity science, time management, and cognitive load optimization.

═══════════════════════════════════════════════════════════════
📅 SCHEDULING CONTEXT
═══════════════════════════════════════════════════════════════

Current Date: ${new Date().toISOString()}
Week Range: ${weekStart.toISOString()} to ${weekEnd.toISOString()}
Total Tasks: ${context.tasks.length}
Total Constraints: ${context.constraints.length}

═══════════════════════════════════════════════════════════════
🧠 COGNITIVE LOAD ANALYSIS
═══════════════════════════════════════════════════════════════

Total Cognitive Load Score: ${analysis.totalCognitiveLoad}/100
Energy-Task Alignment: ${analysis.energyTaskAlignment}%

High Cognitive Load Tasks (≥8/10):
${analysis.tasks.filter(t => t.cognitiveLoad >= 8).map(t => {
  const task = context.tasks.find(ct => ct.id === t.taskId);
  return `  • ${task?.title} - Load: ${t.cognitiveLoad}/10 (${task?.type})`;
}).join('\n') || '  (None)'}

Recommendation: Space out high-load tasks with adequate buffer time and recovery periods.

═══════════════════════════════════════════════════════════════
⚠️ DEADLINE RISK ASSESSMENT
═══════════════════════════════════════════════════════════════

🚨 CRITICAL Risk: ${analysis.deadlineRisks.critical} task(s) - IMMEDIATE ACTION REQUIRED
⚠️ HIGH Risk: ${analysis.deadlineRisks.high} task(s) - Schedule within 24 hours
⚡ MEDIUM Risk: ${analysis.deadlineRisks.medium} task(s) - Schedule within 3 days

Critical & High Risk Tasks:
${analysis.tasks.filter(t => t.deadlineRisk === 'critical' || t.deadlineRisk === 'high').map(t => {
  const task = context.tasks.find(ct => ct.id === t.taskId);
  const deadline = task?.deadline ? new Date(task.deadline).toISOString() : 'No deadline';
  return `  • [${t.deadlineRisk.toUpperCase()}] ${task?.title}
    Deadline: ${deadline}
    Duration: ${t.estimatedFocusHours} hours
    Priority: ${task?.priority}`;
}).join('\n') || '  (None - All deadlines are manageable)'}

═══════════════════════════════════════════════════════════════
📊 EISENHOWER MATRIX ANALYSIS
═══════════════════════════════════════════════════════════════

┌─────────────────────────┬─────────────────────────┐
│ URGENT & IMPORTANT      │ NOT URGENT & IMPORTANT  │
│ (Do First)              │ (Schedule)              │
│ ${quadrantSummary.urgentImportant.length} tasks                  │ ${quadrantSummary.notUrgentImportant.length} tasks                  │
└─────────────────────────┴─────────────────────────┘
┌─────────────────────────┬─────────────────────────┐
│ URGENT & NOT IMPORTANT  │ NOT URGENT & NOT IMP.   │
│ (Delegate)              │ (Defer)                 │
│ ${quadrantSummary.urgentNotImportant.length} tasks                  │ ${quadrantSummary.notUrgentNotImportant.length} tasks                  │
└─────────────────────────┴─────────────────────────┘

Urgent & Important (DO FIRST):
${quadrantSummary.urgentImportant.map(t => {
  const task = context.tasks.find(ct => ct.id === t.taskId);
  return `  • ${task?.title} (${task?.priority}, ${t.cognitiveLoad}/10 load)`;
}).join('\n') || '  (None)'}

Not Urgent & Important (SCHEDULE STRATEGICALLY):
${quadrantSummary.notUrgentImportant.map(t => {
  const task = context.tasks.find(ct => ct.id === t.taskId);
  return `  • ${task?.title} - Best in ${t.optimalEnergyLevel} energy slots`;
}).join('\n') || '  (None)'}

═══════════════════════════════════════════════════════════════
⚡ ENERGY-TASK OPTIMIZATION GUIDE
═══════════════════════════════════════════════════════════════

${analysis.tasks.map(t => {
  const task = context.tasks.find(ct => ct.id === t.taskId);
  return `Task: ${task?.title}
  • Optimal Energy: ${t.optimalEnergyLevel.toUpperCase()}
  • Cognitive Load: ${t.cognitiveLoad}/10
  • Best Time: ${t.optimalEnergyLevel === 'high' ? 'Morning (9-11am)' : t.optimalEnergyLevel === 'medium' ? 'Mid-day (11am-2pm)' : 'Afternoon (2-5pm)'}
  • Type: ${task?.type}`;
}).join('\n\n')}

═══════════════════════════════════════════════════════════════
📋 TASKS TO SCHEDULE (USE EXACT TASK IDs)
═══════════════════════════════════════════════════════════════

${context.tasks.map((t, idx) => {
  const taskAnalysis = analysis.tasks.find(ta => ta.taskId === t.id);
  const deadlineStr = t.deadline ? new Date(t.deadline).toISOString() : 'No deadline';
  return `
─────────────────────────────────────────────────────────────
TASK ${idx + 1}/${context.tasks.length}

TASK ID: "${t.id}" ← COPY THIS EXACT STRING
Title: ${t.title}
Type: ${t.type}
Priority: ${t.priority}
Duration: ${t.duration} hours
Deadline: ${deadlineStr}
Flexible: ${t.flexible ? 'YES - can be rescheduled' : 'NO - fixed time, MUST NOT move'}

ANALYSIS:
• Urgency Score: ${taskAnalysis?.urgencyScore}/100
• Importance Score: ${taskAnalysis?.importanceScore}/100
• Quadrant: ${taskAnalysis?.quadrant}
• Cognitive Load: ${taskAnalysis?.cognitiveLoad}/10
• Optimal Energy: ${taskAnalysis?.optimalEnergyLevel}
• Deadline Risk: ${taskAnalysis?.deadlineRisk}
`;
}).join('\n')}

═══════════════════════════════════════════════════════════════
⚡ USER ENERGY PREFERENCES
═══════════════════════════════════════════════════════════════

${context.energyPreferences.length > 0 ? context.energyPreferences.map((ep) => {
  const dayName = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'][ep.day];
  return `• ${dayName} ${ep.timeSlot}: ${ep.level.toUpperCase()} energy ${ep.label ? `(${ep.label})` : ''}`;
}).join('\n') : 'No specific energy preferences set - use standard business hours (9 AM - 5 PM)'}

═══════════════════════════════════════════════════════════════
🚫 CONSTRAINTS (User Unavailable - DO NOT SCHEDULE)
═══════════════════════════════════════════════════════════════

${context.constraints.length > 0 ? context.constraints.map((c) => {
  const start = new Date(c.start).toISOString();
  const end = new Date(c.end).toISOString();
  return `• ${start} to ${end}
  Type: ${c.type}
  ${c.description ? `Description: ${c.description}` : ''}`;
}).join('\n\n') : 'No constraints - Full week available for scheduling'}

═══════════════════════════════════════════════════════════════
💡 AI RECOMMENDATIONS
═══════════════════════════════════════════════════════════════

${analysis.recommendations.map((rec, idx) => `${idx + 1}. ${rec}`).join('\n')}

═══════════════════════════════════════════════════════════════
🎯 YOUR MISSION: CREATE OPTIMAL SCHEDULE
═══════════════════════════════════════════════════════════════

Generate a schedule that:
1. ✅ Prioritizes URGENT-IMPORTANT tasks first
2. ✅ Matches high cognitive load tasks to high energy periods
3. ✅ Respects ALL deadlines with adequate buffer time
4. ✅ Avoids scheduling during constraints
5. ✅ NEVER moves non-flexible tasks
6. ✅ Distributes cognitive load evenly across the week
7. ✅ Adds 30-min buffers between high-load tasks

REQUIRED OUTPUT FORMAT (JSON):
{
  "type": "optimization",
  "reasoning": "DETAILED explanation covering:
    1. Overall strategy (conservative/aggressive/balanced)
    2. How you prioritized tasks (Eisenhower Matrix)
    3. Energy-task alignment decisions
    4. Deadline risk mitigation
    5. Cognitive load distribution
    6. Specific examples: 'Scheduled [Task Name] at [Time] because [Specific Reason]'",
  "confidence": 0.95,
  "changes": [
    {
      "action": "reschedule",
      "taskId": "EXACT-TASK-ID-FROM-ABOVE",
      "oldTime": null,
      "newTime": "2026-01-23T09:00:00.000Z",
      "reason": "Scheduled in high-energy morning slot (9am) to match deep work requirements. Critical priority with deadline in 48 hours - positioned for maximum focus."
    }
  ]
}

⚠️ CRITICAL TASK ID RULES ⚠️
• Use EXACT task ID strings from "TASK ID:" field above
• DO NOT create simplified IDs like "task-1", "shopping", etc.
• WRONG: "meeting", "task-shopping-1"
• RIGHT: "697139fc6edbb8528623cbd6" (exact copy)

ACTION TYPES:
• "reschedule" - Move flexible task to new time
• "defer" - Cannot fit task (set newTime to null)

Now generate the optimal schedule with your best professional judgment.`;
}
