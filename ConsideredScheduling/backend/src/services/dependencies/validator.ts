/**
 * Task Dependency Validator
 * Ensures task dependencies are valid and detects circular dependencies
 */

import { Task, TaskDependency, DependencyType } from '../../../../shared/types';

export interface DependencyValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
  dependencyChain?: string[]; // Task IDs in dependency order
}

/**
 * Validate a task's dependencies
 */
export function validateTaskDependencies(
  task: Task,
  allTasks: Task[]
): DependencyValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (!task.dependencies || task.dependencies.length === 0) {
    return { valid: true, errors, warnings };
  }

  // Check each dependency exists
  for (const dep of task.dependencies) {
    const dependentTask = allTasks.find(t => t.id === dep.taskId);
    if (!dependentTask) {
      errors.push(`Dependency task ${dep.taskId} not found`);
      continue;
    }

    // Check for self-dependency
    if (dep.taskId === task.id) {
      errors.push('Task cannot depend on itself');
    }

    // Warn if depending on a flexible task
    if (dependentTask.isFlexible) {
      warnings.push(`Dependency "${dependentTask.title}" is flexible and may be rescheduled`);
    }

    // Check deadline conflicts
    if (task.deadline && dependentTask.deadline) {
      const taskDeadline = new Date(task.deadline);
      const depDeadline = new Date(dependentTask.deadline);
      
      if (taskDeadline < depDeadline) {
        errors.push(
          `Task deadline (${taskDeadline.toISOString()}) is before dependency "${dependentTask.title}" deadline (${depDeadline.toISOString()})`
        );
      }
    }
  }

  // Check for circular dependencies
  const circularCheck = detectCircularDependencies(task, allTasks);
  if (circularCheck.hasCircular) {
    errors.push(`Circular dependency detected: ${circularCheck.chain?.join(' → ')}`);
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
    dependencyChain: circularCheck.chain,
  };
}

/**
 * Detect circular dependencies
 */
function detectCircularDependencies(
  task: Task,
  allTasks: Task[],
  visited: Set<string> = new Set(),
  chain: string[] = []
): { hasCircular: boolean; chain?: string[] } {
  if (visited.has(task.id)) {
    return { hasCircular: true, chain: [...chain, task.id] };
  }

  visited.add(task.id);
  chain.push(task.id);

  if (!task.dependencies || task.dependencies.length === 0) {
    return { hasCircular: false, chain };
  }

  for (const dep of task.dependencies) {
    const dependentTask = allTasks.find(t => t.id === dep.taskId);
    if (dependentTask) {
      const result = detectCircularDependencies(
        dependentTask,
        allTasks,
        new Set(visited),
        [...chain]
      );
      if (result.hasCircular) {
        return result;
      }
    }
  }

  return { hasCircular: false, chain };
}

/**
 * Get dependency chain for a task (in execution order)
 */
export function getDependencyChain(task: Task, allTasks: Task[]): Task[] {
  const chain: Task[] = [];
  const visited = new Set<string>();

  function traverse(currentTask: Task) {
    if (visited.has(currentTask.id)) return;
    visited.add(currentTask.id);

    if (currentTask.dependencies) {
      for (const dep of currentTask.dependencies) {
        const depTask = allTasks.find(t => t.id === dep.taskId);
        if (depTask) {
          traverse(depTask);
        }
      }
    }

    chain.push(currentTask);
  }

  traverse(task);
  return chain;
}

/**
 * Calculate earliest start time for a task based on dependencies
 */
export function calculateEarliestStart(
  task: Task,
  allTasks: Task[],
  completedTasks: Set<string>
): Date | null {
  if (!task.dependencies || task.dependencies.length === 0) {
    return new Date(); // Can start now
  }

  let latestDependencyEnd: Date | null = null;

  for (const dep of task.dependencies) {
    const depTask = allTasks.find(t => t.id === dep.taskId);
    if (!depTask) continue;

    // If dependency type is finish-to-start, task must wait for dependency to finish
    if (dep.type === 'finish-to-start' || !dep.type) {
      if (!completedTasks.has(dep.taskId)) {
        // Dependency not yet complete - estimate completion time
        const depStart = depTask.completedAt || new Date();
        const depEnd = new Date(depStart.getTime() + (depTask.estimatedDuration * 60 * 1000));
        
        if (!latestDependencyEnd || depEnd > latestDependencyEnd) {
          latestDependencyEnd = depEnd;
        }
      }
    }
  }

  return latestDependencyEnd || new Date();
}

/**
 * Check if a task can be scheduled at a given time considering dependencies
 */
export function canScheduleAt(
  task: Task,
  scheduledTime: Date,
  allTasks: Task[],
  scheduledTasks: Map<string, Date> // taskId -> scheduled start time
): { canSchedule: boolean; reason?: string } {
  if (!task.dependencies || task.dependencies.length === 0) {
    return { canSchedule: true };
  }

  for (const dep of task.dependencies) {
    const depTask = allTasks.find(t => t.id === dep.taskId);
    if (!depTask) continue;

    const depScheduledTime = scheduledTasks.get(dep.taskId);
    if (!depScheduledTime) {
      return {
        canSchedule: false,
        reason: `Dependency "${depTask.title}" has not been scheduled yet`,
      };
    }

    if (dep.type === 'finish-to-start' || !dep.type) {
      const depEndTime = new Date(
        depScheduledTime.getTime() + (depTask.estimatedDuration * 60 * 1000)
      );
      
      if (scheduledTime < depEndTime) {
        return {
          canSchedule: false,
          reason: `Task cannot start before dependency "${depTask.title}" finishes at ${depEndTime.toISOString()}`,
        };
      }
    } else if (dep.type === 'start-to-start') {
      if (scheduledTime < depScheduledTime) {
        return {
          canSchedule: false,
          reason: `Task must start at or after dependency "${depTask.title}" starts at ${depScheduledTime.toISOString()}`,
        };
      }
    }
  }

  return { canSchedule: true };
}
