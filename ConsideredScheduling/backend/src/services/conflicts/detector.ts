/**
 * Conflict Detection Engine
 * Detects scheduling conflicts, overlaps, and energy mismatches
 */

import { Task, ScheduleSlot, Constraint, EnergyPreference } from '../../../../shared/types';
import { getOptimalEnergyLevel } from '../ai/analyzer';

export type ConflictSeverity = 'critical' | 'high' | 'medium' | 'low';

export interface Conflict {
  id: string;
  type: 'overlap' | 'near-miss' | 'constraint-violation' | 'energy-mismatch' | 'dependency-violation' | 'deadline-risk';
  severity: ConflictSeverity;
  message: string;
  affectedTasks: string[]; // Task IDs
  affectedSlots?: string[]; // Slot IDs
  suggestion?: string; // How to resolve
  autoResolvable: boolean;
}

/**
 * Detect all conflicts in a schedule
 */
export function detectConflicts(
  tasks: Task[],
  slots: ScheduleSlot[],
  constraints: Constraint[],
  energyPreferences: EnergyPreference[]
): Conflict[] {
  const conflicts: Conflict[] = [];

  // 1. Detect overlapping schedule slots
  conflicts.push(...detectOverlaps(slots));

  // 2. Detect near-miss (tasks too close, no buffer)
  conflicts.push(...detectNearMiss(slots, tasks));

  // 3. Detect constraint violations
  conflicts.push(...detectConstraintViolations(slots, constraints, tasks));

  // 4. Detect energy mismatches
  conflicts.push(...detectEnergyMismatches(slots, tasks, energyPreferences));

  // 5. Detect deadline risks
  conflicts.push(...detectDeadlineRisks(tasks, slots));

  return conflicts;
}

/**
 * Detect overlapping time slots
 */
function detectOverlaps(slots: ScheduleSlot[]): Conflict[] {
  const conflicts: Conflict[] = [];
  
  for (let i = 0; i < slots.length; i++) {
    for (let j = i + 1; j < slots.length; j++) {
      const slot1 = slots[i];
      const slot2 = slots[j];
      
      const start1 = new Date(slot1.startTime);
      const end1 = new Date(slot1.endTime);
      const start2 = new Date(slot2.startTime);
      const end2 = new Date(slot2.endTime);

      // Check for overlap
      if (start1 < end2 && start2 < end1) {
        conflicts.push({
          id: `overlap-${slot1.id}-${slot2.id}`,
          type: 'overlap',
          severity: 'critical',
          message: `Tasks overlap: ${start1.toISOString()} - ${end1.toISOString()} conflicts with ${start2.toISOString()} - ${end2.toISOString()}`,
          affectedTasks: [slot1.taskId, slot2.taskId].filter(Boolean) as string[],
          affectedSlots: [slot1.id, slot2.id],
          suggestion: 'Move one task to a different time slot',
          autoResolvable: true,
        });
      }
    }
  }
  
  return conflicts;
}

/**
 * Detect near-miss situations (tasks too close together)
 */
function detectNearMiss(slots: ScheduleSlot[], tasks: Task[]): Conflict[] {
  const conflicts: Conflict[] = [];
  const BUFFER_MINUTES = 30;

  const sortedSlots = [...slots].sort((a, b) => 
    new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
  );

  for (let i = 0; i < sortedSlots.length - 1; i++) {
    const current = sortedSlots[i];
    const next = sortedSlots[i + 1];

    if (!current.taskId || !next.taskId) continue;

    const currentTask = tasks.find(t => t.id === current.taskId);
    const nextTask = tasks.find(t => t.id === next.taskId);

    // Check if both are high cognitive load tasks
    const isHighLoad = (task: Task | undefined) => 
      task && (task.type === 'deep_work' || task.type === 'creative' || task.priority === 'critical');

    if (isHighLoad(currentTask) || isHighLoad(nextTask)) {
      const endTime = new Date(current.endTime);
      const nextStartTime = new Date(next.startTime);
      const gapMinutes = (nextStartTime.getTime() - endTime.getTime()) / (1000 * 60);

      if (gapMinutes < BUFFER_MINUTES) {
        conflicts.push({
          id: `near-miss-${current.id}-${next.id}`,
          type: 'near-miss',
          severity: 'medium',
          message: `Only ${Math.round(gapMinutes)} minutes between high-load tasks. Recommended: ${BUFFER_MINUTES} minute buffer.`,
          affectedTasks: [current.taskId, next.taskId].filter(Boolean) as string[],
          affectedSlots: [current.id, next.id],
          suggestion: `Add ${BUFFER_MINUTES - Math.round(gapMinutes)} minute buffer between tasks`,
          autoResolvable: true,
        });
      }
    }
  }

  return conflicts;
}

/**
 * Detect constraint violations
 */
function detectConstraintViolations(
  slots: ScheduleSlot[],
  constraints: Constraint[],
  tasks: Task[]
): Conflict[] {
  const conflicts: Conflict[] = [];

  for (const slot of slots) {
    if (!slot.taskId) continue;

    const slotStart = new Date(slot.startTime);
    const slotEnd = new Date(slot.endTime);
    const task = tasks.find(t => t.id === slot.taskId);

    // Check against explicit constraints
    for (const constraint of constraints) {
      const constraintStart = new Date(constraint.startTime);
      const constraintEnd = new Date(constraint.endTime);

      // Check if slot overlaps with constraint
      if (slotStart < constraintEnd && constraintStart < slotEnd) {
        conflicts.push({
          id: `constraint-${slot.id}-${constraint.type}`,
          type: 'constraint-violation',
          severity: constraint.type === 'caregiving' ? 'critical' : 'high',
          message: `Task "${task?.title || slot.taskId}" scheduled during ${constraint.type} constraint (${constraintStart.toISOString()} - ${constraintEnd.toISOString()})`,
          affectedTasks: [slot.taskId],
          affectedSlots: [slot.id],
          suggestion: `Reschedule task outside of ${constraint.type} time`,
          autoResolvable: task?.isFlexible || false,
        });
      }
    }

    // Check against fixed-time tasks (treat them as constraints)
    for (const fixedTask of tasks) {
      if (fixedTask.id === slot.taskId) continue; // Don't check against itself
      if (!fixedTask.isFixedTime || !fixedTask.fixedStartTime || !fixedTask.fixedEndTime) continue;

      // Parse fixed times (HH:MM format) - use same day as slot for comparison
      const [startHour, startMin] = fixedTask.fixedStartTime.split(':').map(Number);
      const [endHour, endMin] = fixedTask.fixedEndTime.split(':').map(Number);

      const fixedStart = new Date(slotStart);
      fixedStart.setHours(startHour, startMin, 0, 0);

      const fixedEnd = new Date(slotStart);
      fixedEnd.setHours(endHour, endMin, 0, 0);

      // Check for overlap
      if (slotStart < fixedEnd && fixedStart < slotEnd) {
        conflicts.push({
          id: `fixed-time-${slot.id}-${fixedTask.id}`,
          type: 'constraint-violation',
          severity: 'critical',
          message: `Task "${task?.title || slot.taskId}" conflicts with fixed-time task "${fixedTask.title}" (${fixedTask.fixedStartTime} - ${fixedTask.fixedEndTime})`,
          affectedTasks: [slot.taskId, fixedTask.id],
          affectedSlots: [slot.id],
          suggestion: `Cannot schedule during fixed time. Reschedule to a different time.`,
          autoResolvable: false,
        });
      }
    }
  }

  return conflicts;
}

/**
 * Detect energy mismatches
 */
function detectEnergyMismatches(
  slots: ScheduleSlot[],
  tasks: Task[],
  energyPreferences: EnergyPreference[]
): Conflict[] {
  const conflicts: Conflict[] = [];

  if (energyPreferences.length === 0) return conflicts; // Can't detect without preferences

  for (const slot of slots) {
    if (!slot.taskId) continue;

    const task = tasks.find(t => t.id === slot.taskId);
    if (!task) continue;

    const optimalEnergy = getOptimalEnergyLevel(task);
    const slotStart = new Date(slot.startTime);
    const dayOfWeek = slotStart.getDay();
    const hour = slotStart.getHours();

    // Determine time slot
    let timeSlot: string;
    if (hour >= 6 && hour < 12) timeSlot = 'morning';
    else if (hour >= 12 && hour < 17) timeSlot = 'afternoon';
    else timeSlot = 'evening';

    // Find matching energy preference
    const energyPref = energyPreferences.find(
      ep => ep.dayOfWeek === dayOfWeek && ep.timeSlot === timeSlot
    );

    if (energyPref) {
      const prefLevel = energyPref.preferredEnergyLevel;

      // Check mismatch
      const isMismatch = 
        (optimalEnergy === 'high' && prefLevel === 'low') ||
        (optimalEnergy === 'low' && prefLevel === 'high');

      if (isMismatch) {
        conflicts.push({
          id: `energy-${slot.id}`,
          type: 'energy-mismatch',
          severity: task.priority === 'critical' ? 'high' : 'medium',
          message: `Task "${task.title}" requires ${optimalEnergy} energy but scheduled in ${prefLevel} energy slot`,
          affectedTasks: [slot.taskId],
          affectedSlots: [slot.id],
          suggestion: `Move to a ${optimalEnergy} energy time slot for better productivity`,
          autoResolvable: task.isFlexible,
        });
      }
    }
  }

  return conflicts;
}

/**
 * Detect deadline risks
 */
function detectDeadlineRisks(tasks: Task[], slots: ScheduleSlot[]): Conflict[] {
  const conflicts: Conflict[] = [];
  const now = new Date();

  for (const task of tasks) {
    if (!task.deadline) continue;

    const deadline = new Date(task.deadline);
    const hoursUntilDeadline = (deadline.getTime() - now.getTime()) / (1000 * 60 * 60);

    // Check if task is scheduled
    const scheduledSlot = slots.find(s => s.taskId === task.id);
    
    if (!scheduledSlot) {
      // Task not scheduled yet
      if (hoursUntilDeadline < 48) {
        conflicts.push({
          id: `deadline-unscheduled-${task.id}`,
          type: 'deadline-risk',
          severity: hoursUntilDeadline < 24 ? 'critical' : 'high',
          message: `Task "${task.title}" has deadline in ${Math.round(hoursUntilDeadline)} hours but is not scheduled`,
          affectedTasks: [task.id],
          suggestion: 'Schedule this task immediately',
          autoResolvable: true,
        });
      }
    } else {
      // Task is scheduled - check if enough time before deadline
      const scheduledStart = new Date(scheduledSlot.startTime);
      const scheduledEnd = new Date(scheduledSlot.endTime);
      
      if (scheduledEnd > deadline) {
        conflicts.push({
          id: `deadline-overrun-${task.id}`,
          type: 'deadline-risk',
          severity: 'critical',
          message: `Task "${task.title}" scheduled to finish after deadline (${deadline.toISOString()})`,
          affectedTasks: [task.id],
          affectedSlots: [scheduledSlot.id],
          suggestion: `Reschedule to complete before ${deadline.toISOString()}`,
          autoResolvable: task.isFlexible,
        });
      }
    }
  }

  return conflicts;
}

/**
 * Get conflicts for a specific task
 */
export function getTaskConflicts(
  taskId: string,
  allConflicts: Conflict[]
): Conflict[] {
  return allConflicts.filter(c => c.affectedTasks.includes(taskId));
}

/**
 * Check if adding a new task at a specific time would create conflicts
 */
export function checkNewTaskConflicts(
  newTask: Task,
  proposedStart: Date,
  existingSlots: ScheduleSlot[],
  constraints: Constraint[]
): Conflict[] {
  const proposedEnd = new Date(proposedStart.getTime() + (newTask.estimatedDuration * 60 * 1000));
  
  const tempSlot: ScheduleSlot = {
    id: 'temp',
    scheduleId: 'temp',
    taskId: newTask.id,
    startTime: proposedStart,
    endTime: proposedEnd,
    isBuffer: false,
    isRecovery: false,
  };

  const conflicts: Conflict[] = [];

  // Check overlaps with existing slots
  conflicts.push(...detectOverlaps([...existingSlots, tempSlot]));

  // Check constraint violations
  conflicts.push(...detectConstraintViolations([tempSlot], constraints, [newTask]));

  return conflicts.filter(c => c.affectedTasks.includes(newTask.id) || c.affectedSlots?.includes('temp'));
}
