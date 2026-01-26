/**
 * AI Schedule Optimizer
 * Uses AI to optimize schedules based on energy preferences, constraints, and tasks
 * Implements three core features: Energy-Aware Planning, Bio-Silent Mode, Caregiving Shock Absorber
 */

import { getOptimizationPrompt } from './prompts';
import { callAI } from './aiClient';
import { getEnhancedOptimizationPrompt } from './enhancedPrompts';
import { OptimizationRequest, AISuggestion, ScheduleChange } from '../../../../shared/types';

export async function optimizeSchedule(
  request: OptimizationRequest
): Promise<AISuggestion> {
  // Build context for AI
  const context = buildOptimizationContext(request);

  // Get enhanced prompt with detailed analysis
  const prompt = getEnhancedOptimizationPrompt(context);

  // Call AI
  const aiResponse = await callAI(prompt);

  // Parse AI response into structured format
  const optimization = parseAIResponse(aiResponse, request);

  return optimization;
}

function buildOptimizationContext(request: OptimizationRequest) {
  const { tasks, constraints, energyPreferences, options } = request;

  // Check for caregiving constraints (triggers shock absorber)
  const hasCaregivingConstraints = constraints.some(
    (c) => c.type === 'caregiving' || c.type === 'personal'
  );

  // Check for bio-silent mode triggers (difficult days)
  const shouldEnableBioSilent = options.enableBioSilent && hasCaregivingConstraints;

  return {
    tasks: tasks.map((t) => ({
      id: t.id,
      title: t.title,
      priority: t.priority,
      type: t.type,
      duration: t.estimatedDuration,
      deadline: t.deadline,
      flexible: t.isFlexible,
      dependencies: t.dependencies || [],
    })),
    constraints: constraints.map((c) => ({
      type: c.type,
      start: c.startTime,
      end: c.endTime,
      description: c.description,
    })),
    energyPreferences: energyPreferences.map((ep) => ({
      day: ep.dayOfWeek,
      timeSlot: ep.timeSlot,
      level: ep.preferredEnergyLevel,
      label: ep.label,
    })),
    options: {
      bioSilent: shouldEnableBioSilent || false,
      caregivingShock: (options.enableCaregivingShock && hasCaregivingConstraints) || false,
      preserveDeadlines: options.preserveDeadlines ?? true,
    },
    weekStart: request.weekStart,
  };
}

function parseAIResponse(aiResponse: string, request: OptimizationRequest): AISuggestion {
  try {
    // Log AI response for debugging
    console.log('\n🤖 AI Response:', aiResponse.substring(0, 500));
    
    // Try to parse JSON response
    const parsed = JSON.parse(aiResponse);

    // Fix task IDs - AI often returns task titles instead of IDs
    // Create a mapping of task titles/keywords to actual IDs
    const taskIdMap = new Map<string, string>();
    request.tasks.forEach(task => {
      taskIdMap.set(task.id, task.id); // Exact ID
      taskIdMap.set(task.title.toLowerCase(), task.id); // Title lowercase
      taskIdMap.set(task.title, task.id); // Title exact
      // Also map simplified versions (e.g., "Shopping" -> actual ID)
      const simplified = task.title.toLowerCase().replace(/[^a-z0-9]/g, '');
      taskIdMap.set(simplified, task.id);
    });

    // Fix each change's taskId
    const fixedChanges = (parsed.changes || []).map((change: any) => {
      let taskId = change.taskId;
      
      // Try to find matching task ID
      const searchKey = taskId.toLowerCase().replace(/[^a-z0-9]/g, '');
      for (const [key, id] of taskIdMap.entries()) {
        const keySimplified = key.toLowerCase().replace(/[^a-z0-9]/g, '');
        if (keySimplified === searchKey || key === taskId) {
          taskId = id;
          console.log(`✅ Mapped AI taskId "${change.taskId}" → "${taskId}"`);
          break;
        }
      }
      
      return { ...change, taskId };
    });

    return {
      id: '', // Will be set by database
      scheduleId: '', // Will be set by caller
      type: parsed.type || 'optimization',
      changes: fixedChanges,
      reasoning: parsed.reasoning || aiResponse,
      confidence: parsed.confidence || 0.8,
      createdAt: new Date(),
    };
  } catch {
    // Fallback: treat as reasoning text, create minimal suggestion
    return {
      id: '',
      scheduleId: '',
      type: 'optimization',
      changes: [],
      reasoning: aiResponse,
      confidence: 0.7,
      createdAt: new Date(),
    };
  }
}
