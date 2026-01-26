/**
 * Recurring Task Generator
 * Generates instances of recurring tasks based on recurrence patterns
 */

import { Task, RecurrencePattern, RecurrenceConfig } from '../../../../shared/types';

/**
 * Generate recurring task instances for the next N weeks
 */
export function generateRecurringInstances(
  parentTask: Task,
  weeksAhead: number = 4
): Task[] {
  if (!parentTask.recurrence) {
    return [];
  }

  const instances: Task[] = [];
  const config = parentTask.recurrence;
  const startDate = new Date();
  const endDate = new Date();
  endDate.setDate(endDate.getDate() + (weeksAhead * 7));

  // Respect configured end date if earlier
  const configEndDate = config.endDate ? new Date(config.endDate) : null;
  const actualEndDate = configEndDate && configEndDate < endDate ? configEndDate : endDate;

  let currentDate = new Date(startDate);
  let occurrenceCount = 0;

  while (currentDate <= actualEndDate) {
    // Check max occurrences
    if (config.maxOccurrences && occurrenceCount >= config.maxOccurrences) {
      break;
    }

    // Generate instance based on pattern
    const shouldGenerate = shouldGenerateOnDate(currentDate, config);
    
    if (shouldGenerate) {
      const instance: Task = {
        ...parentTask,
        id: `${parentTask.id}-${currentDate.toISOString().split('T')[0]}`,
        parentTaskId: parentTask.id,
        deadline: calculateInstanceDeadline(currentDate, parentTask.deadline),
        createdAt: new Date(),
        updatedAt: new Date(),
        // Remove recurrence from instance (only parent has it)
        recurrence: undefined,
      };
      
      instances.push(instance);
      occurrenceCount++;
    }

    // Move to next potential date
    currentDate = getNextDate(currentDate, config);
  }

  return instances;
}

/**
 * Check if a task should be generated on a specific date
 */
function shouldGenerateOnDate(date: Date, config: RecurrenceConfig): boolean {
  const dayOfWeek = date.getDay();

  switch (config.pattern) {
    case RecurrencePattern.DAILY:
      // Check if it's every Nth day
      return true; // Simplified - would need to track start date

    case RecurrencePattern.WEEKLY:
      // Check if this day of week is in the allowed days
      if (config.daysOfWeek && config.daysOfWeek.length > 0) {
        return config.daysOfWeek.includes(dayOfWeek);
      }
      return true;

    case RecurrencePattern.BIWEEKLY:
      // Every 2 weeks on specified days
      if (config.daysOfWeek && config.daysOfWeek.length > 0) {
        return config.daysOfWeek.includes(dayOfWeek);
      }
      return true;

    case RecurrencePattern.MONTHLY:
      // Same day of month
      return date.getDate() === new Date().getDate();

    default:
      return false;
  }
}

/**
 * Get next date to check for recurrence
 */
function getNextDate(current: Date, config: RecurrenceConfig): Date {
  const next = new Date(current);

  switch (config.pattern) {
    case RecurrencePattern.DAILY:
      next.setDate(next.getDate() + (config.interval || 1));
      break;

    case RecurrencePattern.WEEKLY:
      next.setDate(next.getDate() + 7 * (config.interval || 1));
      break;

    case RecurrencePattern.BIWEEKLY:
      next.setDate(next.getDate() + 14 * (config.interval || 1));
      break;

    case RecurrencePattern.MONTHLY:
      next.setMonth(next.getMonth() + (config.interval || 1));
      break;

    default:
      next.setDate(next.getDate() + 1);
  }

  // Skip holidays if configured
  if (config.skipHolidays) {
    while (isHoliday(next)) {
      next.setDate(next.getDate() + 1);
    }
  }

  return next;
}

/**
 * Calculate deadline for a recurring instance
 */
function calculateInstanceDeadline(instanceDate: Date, parentDeadline?: Date): Date | undefined {
  if (!parentDeadline) return undefined;

  // Set deadline to same time of day as parent, but on instance date
  const deadline = new Date(instanceDate);
  const parentDeadlineDate = new Date(parentDeadline);
  deadline.setHours(parentDeadlineDate.getHours());
  deadline.setMinutes(parentDeadlineDate.getMinutes());
  
  return deadline;
}

/**
 * Check if a date is a holiday (simplified - would use a real holiday API)
 */
function isHoliday(date: Date): boolean {
  // Simplified: just check for weekends
  const day = date.getDay();
  return day === 0 || day === 6; // Sunday or Saturday
}

/**
 * Update all instances of a recurring task
 */
export function updateRecurringInstances(
  parentTask: Task,
  existingInstances: Task[],
  updateType: 'single' | 'all' | 'future',
  instanceDate?: Date
): { toUpdate: Task[]; toDelete: string[] } {
  const toUpdate: Task[] = [];
  const toDelete: string[] = [];

  if (updateType === 'single' && instanceDate) {
    // Only update the specific instance
    const instance = existingInstances.find(i => 
      new Date(i.createdAt).toDateString() === instanceDate.toDateString()
    );
    if (instance) {
      toUpdate.push({ ...instance, ...parentTask, id: instance.id });
    }
  } else if (updateType === 'all') {
    // Update all instances
    for (const instance of existingInstances) {
      toUpdate.push({ ...instance, ...parentTask, id: instance.id, parentTaskId: parentTask.id });
    }
  } else if (updateType === 'future' && instanceDate) {
    // Update future instances only
    for (const instance of existingInstances) {
      const instDate = new Date(instance.createdAt);
      if (instDate >= instanceDate) {
        toUpdate.push({ ...instance, ...parentTask, id: instance.id, parentTaskId: parentTask.id });
      }
    }
  }

  return { toUpdate, toDelete };
}

/**
 * Delete recurring task instances
 */
export function deleteRecurringInstances(
  parentTaskId: string,
  existingInstances: Task[],
  deleteType: 'single' | 'all' | 'future',
  instanceDate?: Date
): string[] {
  const toDelete: string[] = [];

  if (deleteType === 'single' && instanceDate) {
    const instance = existingInstances.find(i => 
      new Date(i.createdAt).toDateString() === instanceDate.toDateString()
    );
    if (instance) {
      toDelete.push(instance.id);
    }
  } else if (deleteType === 'all') {
    toDelete.push(...existingInstances.map(i => i.id));
  } else if (deleteType === 'future' && instanceDate) {
    for (const instance of existingInstances) {
      const instDate = new Date(instance.createdAt);
      if (instDate >= instanceDate) {
        toDelete.push(instance.id);
      }
    }
  }

  return toDelete;
}

/**
 * Get next occurrence date for a recurring task
 */
export function getNextOccurrence(task: Task): Date | null {
  if (!task.recurrence) return null;

  const now = new Date();
  let nextDate = getNextDate(now, task.recurrence);

  // Find the first valid date
  while (!shouldGenerateOnDate(nextDate, task.recurrence)) {
    nextDate = getNextDate(nextDate, task.recurrence);
    
    // Safety check - don't search forever
    if (nextDate > new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000)) {
      return null;
    }
  }

  return nextDate;
}
