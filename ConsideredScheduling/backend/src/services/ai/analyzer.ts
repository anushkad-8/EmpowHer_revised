/**
 * AI Task Analysis Engine
 * Provides sophisticated analysis for scheduling optimization
 */

import { Task, Constraint, EnergyPreference, TaskPriority, TaskType } from '../../../../shared/types';

export interface TaskAnalysis {
  taskId: string;
  urgencyScore: number; // 0-100
  importanceScore: number; // 0-100
  quadrant: 'urgent-important' | 'urgent-not-important' | 'not-urgent-important' | 'not-urgent-not-important';
  cognitiveLoad: number; // 0-10
  optimalEnergyLevel: 'high' | 'medium' | 'low';
  deadlineRisk: 'critical' | 'high' | 'medium' | 'low' | 'none';
  estimatedFocusHours: number;
}

export interface ScheduleAnalysis {
  tasks: TaskAnalysis[];
  totalCognitiveLoad: number;
  energyTaskAlignment: number; // 0-100 percentage
  deadlineRisks: {
    critical: number;
    high: number;
    medium: number;
  };
  recommendations: string[];
}

/**
 * Calculate Eisenhower Matrix position for a task
 */
export function analyzeTaskPriority(task: Task): Pick<TaskAnalysis, 'urgencyScore' | 'importanceScore' | 'quadrant'> {
  let urgencyScore = 0;
  let importanceScore = 0;

  // Calculate urgency based on deadline
  if (task.deadline) {
    const now = new Date();
    const deadline = new Date(task.deadline);
    const hoursUntilDeadline = (deadline.getTime() - now.getTime()) / (1000 * 60 * 60);
    
    if (hoursUntilDeadline < 24) urgencyScore = 100;
    else if (hoursUntilDeadline < 48) urgencyScore = 80;
    else if (hoursUntilDeadline < 72) urgencyScore = 60;
    else if (hoursUntilDeadline < 168) urgencyScore = 40; // 1 week
    else urgencyScore = 20;
  } else {
    urgencyScore = 10; // No deadline = low urgency
  }

  // Calculate importance based on priority and type
  const priorityScores: Record<TaskPriority, number> = {
    critical: 100,
    high: 75,
    medium: 50,
    low: 25,
  };
  importanceScore = priorityScores[task.priority];

  // Adjust importance based on task type
  if (task.type === 'deep_work' || task.type === 'creative') {
    importanceScore = Math.min(100, importanceScore + 10);
  }

  // Determine quadrant
  const isUrgent = urgencyScore >= 50;
  const isImportant = importanceScore >= 50;
  
  let quadrant: TaskAnalysis['quadrant'];
  if (isUrgent && isImportant) quadrant = 'urgent-important';
  else if (isUrgent && !isImportant) quadrant = 'urgent-not-important';
  else if (!isUrgent && isImportant) quadrant = 'not-urgent-important';
  else quadrant = 'not-urgent-not-important';

  return { urgencyScore, importanceScore, quadrant };
}

/**
 * Calculate cognitive load for a task
 */
export function calculateCognitiveLoad(task: Task): number {
  let load = 5; // Base load

  // Task type impact
  const typeLoadMap: Record<TaskType, number> = {
    deep_work: 9,
    creative: 8,
    meeting: 6,
    admin: 3,
    async: 2,
  };
  load = typeLoadMap[task.type] || 5;

  // Duration impact (longer tasks = higher sustained load)
  if (task.estimatedDuration > 3) load = Math.min(10, load + 1);
  if (task.estimatedDuration > 5) load = Math.min(10, load + 1);

  // Priority impact (critical tasks add mental pressure)
  if (task.priority === 'critical') load = Math.min(10, load + 2);
  else if (task.priority === 'high') load = Math.min(10, load + 1);

  return load;
}

/**
 * Determine optimal energy level for a task
 */
export function getOptimalEnergyLevel(task: Task): 'high' | 'medium' | 'low' {
  if (task.type === 'deep_work' || task.type === 'creative') return 'high';
  if (task.type === 'meeting') return 'medium';
  if (task.type === 'admin' || task.type === 'async') return 'low';
  return 'medium'; // Default
}

/**
 * Assess deadline risk for a task
 */
export function assessDeadlineRisk(task: Task): TaskAnalysis['deadlineRisk'] {
  if (!task.deadline) return 'none';

  const now = new Date();
  const deadline = new Date(task.deadline);
  const hoursUntilDeadline = (deadline.getTime() - now.getTime()) / (1000 * 60 * 60);
  const taskDuration = task.estimatedDuration || 1;

  // Critical: Less than 2x task duration remaining
  if (hoursUntilDeadline < taskDuration * 2) return 'critical';
  
  // High: Less than 1 day remaining
  if (hoursUntilDeadline < 24) return 'high';
  
  // Medium: Less than 3 days remaining
  if (hoursUntilDeadline < 72) return 'medium';
  
  // Low: Less than 1 week remaining
  if (hoursUntilDeadline < 168) return 'low';
  
  return 'none';
}

/**
 * Analyze all tasks comprehensively
 */
export function analyzeTasks(tasks: Task[]): TaskAnalysis[] {
  return tasks.map(task => {
    const priority = analyzeTaskPriority(task);
    return {
      taskId: task.id,
      ...priority,
      cognitiveLoad: calculateCognitiveLoad(task),
      optimalEnergyLevel: getOptimalEnergyLevel(task),
      deadlineRisk: assessDeadlineRisk(task),
      estimatedFocusHours: task.estimatedDuration || 1,
    };
  });
}

/**
 * Calculate energy-task alignment score
 */
export function calculateEnergyAlignment(
  taskAnalyses: TaskAnalysis[],
  energyPreferences: EnergyPreference[]
): number {
  if (energyPreferences.length === 0) return 50; // Default score if no preferences

  // This is a simplified calculation
  // In a real implementation, you'd compare scheduled tasks against energy preferences
  const highEnergyTasks = taskAnalyses.filter(t => t.optimalEnergyLevel === 'high').length;
  const totalTasks = taskAnalyses.length;
  
  // Assume 30% of time is high energy
  const idealHighEnergyRatio = 0.3;
  const actualHighEnergyRatio = highEnergyTasks / totalTasks;
  
  const alignment = 100 - Math.abs(idealHighEnergyRatio - actualHighEnergyRatio) * 100;
  return Math.round(alignment);
}

/**
 * Generate schedule analysis with recommendations
 */
export function generateScheduleAnalysis(
  tasks: Task[],
  constraints: Constraint[],
  energyPreferences: EnergyPreference[]
): ScheduleAnalysis {
  const taskAnalyses = analyzeTasks(tasks);
  
  const totalCognitiveLoad = taskAnalyses.reduce((sum, t) => sum + t.cognitiveLoad, 0);
  const energyAlignment = calculateEnergyAlignment(taskAnalyses, energyPreferences);
  
  const deadlineRisks = {
    critical: taskAnalyses.filter(t => t.deadlineRisk === 'critical').length,
    high: taskAnalyses.filter(t => t.deadlineRisk === 'high').length,
    medium: taskAnalyses.filter(t => t.deadlineRisk === 'medium').length,
  };

  // Generate recommendations
  const recommendations: string[] = [];
  
  if (deadlineRisks.critical > 0) {
    recommendations.push(`🚨 ${deadlineRisks.critical} task(s) have CRITICAL deadline risk - schedule immediately`);
  }
  
  if (deadlineRisks.high > 0) {
    recommendations.push(`⚠️ ${deadlineRisks.high} task(s) have HIGH deadline risk - prioritize within 24 hours`);
  }
  
  const urgentImportantTasks = taskAnalyses.filter(t => t.quadrant === 'urgent-important').length;
  if (urgentImportantTasks > 3) {
    recommendations.push(`📋 ${urgentImportantTasks} tasks in Urgent-Important quadrant - consider delegation or deadline negotiation`);
  }
  
  const highLoadTasks = taskAnalyses.filter(t => t.cognitiveLoad >= 8).length;
  if (highLoadTasks > 0) {
    recommendations.push(`🧠 ${highLoadTasks} high cognitive load task(s) detected - schedule with adequate buffer time`);
  }
  
  if (energyAlignment < 60) {
    recommendations.push(`⚡ Energy-task alignment is ${energyAlignment}% - consider adjusting energy preferences or task distribution`);
  }
  
  if (constraints.length > 0) {
    const caregivingConstraints = constraints.filter(c => c.type === 'caregiving').length;
    if (caregivingConstraints > 0) {
      recommendations.push(`👶 ${caregivingConstraints} caregiving constraint(s) detected - applying Bio-Silent Mode for privacy`);
    }
  }

  return {
    tasks: taskAnalyses,
    totalCognitiveLoad,
    energyTaskAlignment: energyAlignment,
    deadlineRisks,
    recommendations,
  };
}
