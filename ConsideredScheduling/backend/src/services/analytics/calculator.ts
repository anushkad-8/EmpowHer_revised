/**
 * Analytics Service
 * Generates productivity insights, energy utilization, and performance metrics
 */

import { Task, EnergyPreference, ScheduleSlot, EnergyLevel } from '../../../../shared/types';

export interface EnergyUtilization {
  high: { used: number; available: number; percentage: number };
  medium: { used: number; available: number; percentage: number };
  low: { used: number; available: number; percentage: number };
  insights: string[];
}

export interface DeadlinePerformance {
  totalTasks: number;
  completedOnTime: number;
  completedLate: number;
  pending: number;
  onTimePercentage: number;
  averageBufferDays: number;
  trend: 'improving' | 'declining' | 'stable';
  insights: string[];
}

export interface TaskDistribution {
  byType: Record<string, { count: number; hours: number; percentage: number }>;
  byPriority: Record<string, { count: number; hours: number; percentage: number }>;
  totalHours: number;
  insights: string[];
}

export interface ProductivityMetrics {
  weeklyHours: number;
  focusHoursPerWeek: number; // deep_work + creative
  meetingHoursPerWeek: number;
  adminHoursPerWeek: number;
  focusToMeetingRatio: number;
  optimalEnergyAlignment: number; // 0-100%
  insights: string[];
}

export interface WeeklyHeatmap {
  data: number[][]; // [day][hour] = productivity score 0-100
  peakHours: { day: number; hour: number; score: number }[];
  lowHours: { day: number; hour: number; score: number }[];
  insights: string[];
}

/**
 * Calculate energy utilization metrics
 */
export function calculateEnergyUtilization(
  tasks: Task[],
  slots: ScheduleSlot[],
  energyPrefs: EnergyPreference[]
): EnergyUtilization {
  const utilization: EnergyUtilization = {
    high: { used: 0, available: 0, percentage: 0 },
    medium: { used: 0, available: 0, percentage: 0 },
    low: { used: 0, available: 0, percentage: 0 },
    insights: [],
  };

  // Calculate available hours for each energy level based on preferences
  const hoursPerTimeSlot = 3; // Rough estimate
  energyPrefs.forEach(pref => {
    const level = pref.preferredEnergyLevel;
    const key =
      level === EnergyLevel.HIGH
        ? 'high'
        : level === EnergyLevel.MEDIUM
          ? 'medium'
          : level === EnergyLevel.LOW
            ? 'low'
            : null;

    if (key) {
      utilization[key].available += hoursPerTimeSlot;
    }
  });

  // Calculate used hours from scheduled tasks
  slots.forEach(slot => {
    if (!slot.taskId) return;

    const task = tasks.find(t => t.id === slot.taskId);
    if (!task) return;

    const duration = task.estimatedDuration / 60; // Convert minutes to hours
    
    // Determine optimal energy level for task
    let energyLevel: 'high' | 'medium' | 'low' = 'medium';
    if (task.type === 'deep_work' || task.type === 'creative') energyLevel = 'high';
    else if (task.type === 'admin' || task.type === 'async') energyLevel = 'low';

    utilization[energyLevel].used += duration;
  });

  // Calculate percentages
  Object.keys(utilization).forEach(key => {
    if (key === 'insights') return;
    const level = key as 'high' | 'medium' | 'low';
    if (utilization[level].available > 0) {
      utilization[level].percentage = Math.round(
        (utilization[level].used / utilization[level].available) * 100
      );
    }
  });

  // Generate insights
  if (utilization.high.percentage < 60) {
    utilization.insights.push(
      `High energy slots are underutilized (${utilization.high.percentage}%). Consider scheduling more critical tasks during these times.`
    );
  }
  if (utilization.low.percentage < 40) {
    utilization.insights.push(
      `Low energy slots are underused. Schedule admin tasks or async work during these periods.`
    );
  }
  if (utilization.high.percentage > 100) {
    utilization.insights.push(
      `⚠️ Overallocating high energy slots (${utilization.high.percentage}%). This may lead to burnout.`
    );
  }

  return utilization;
}

/**
 * Calculate deadline performance
 */
export function calculateDeadlinePerformance(tasks: Task[]): DeadlinePerformance {
  const now = new Date();
  let completedOnTime = 0;
  let completedLate = 0;
  let pending = 0;
  let totalBufferDays = 0;
  let bufferedTasks = 0;

  tasks.forEach(task => {
    if (!task.deadline) return;

    const deadline = new Date(task.deadline);

    if (task.status === 'completed' && task.completedAt) {
      const completedDate = new Date(task.completedAt);
      if (completedDate <= deadline) {
        completedOnTime++;
        const bufferDays = (deadline.getTime() - completedDate.getTime()) / (1000 * 60 * 60 * 24);
        totalBufferDays += bufferDays;
        bufferedTasks++;
      } else {
        completedLate++;
      }
    } else if (task.status !== 'cancelled') {
      pending++;
    }
  });

  const total = completedOnTime + completedLate;
  const onTimePercentage = total > 0 ? Math.round((completedOnTime / total) * 100) : 0;
  const averageBufferDays = bufferedTasks > 0 ? totalBufferDays / bufferedTasks : 0;

  // Determine trend (simplified - would compare to previous period)
  let trend: 'improving' | 'declining' | 'stable' = 'stable';
  if (onTimePercentage >= 90) trend = 'improving';
  else if (onTimePercentage < 70) trend = 'declining';

  const insights: string[] = [];
  
  if (onTimePercentage < 80) {
    insights.push(`⚠️ On-time completion rate is ${onTimePercentage}%. Consider better time estimates or deadline negotiation.`);
  } else if (onTimePercentage >= 90) {
    insights.push(`✅ Excellent deadline performance at ${onTimePercentage}%!`);
  }

  if (averageBufferDays < 1) {
    insights.push(`⏰ Average buffer of ${averageBufferDays.toFixed(1)} days is tight. Aim for 1-2 day buffers.`);
  }

  if (completedLate > 0) {
    insights.push(`${completedLate} task(s) completed late. Review time estimates and priorities.`);
  }

  return {
    totalTasks: total,
    completedOnTime,
    completedLate,
    pending,
    onTimePercentage,
    averageBufferDays,
    trend,
    insights,
  };
}

/**
 * Calculate task distribution metrics
 */
export function calculateTaskDistribution(tasks: Task[]): TaskDistribution {
  const byType: Record<string, { count: number; hours: number; percentage: number }> = {};
  const byPriority: Record<string, { count: number; hours: number; percentage: number }> = {};
  let totalHours = 0;

  tasks.forEach(task => {
    const hours = task.estimatedDuration / 60;
    totalHours += hours;

    // By type
    if (!byType[task.type]) {
      byType[task.type] = { count: 0, hours: 0, percentage: 0 };
    }
    byType[task.type].count++;
    byType[task.type].hours += hours;

    // By priority
    if (!byPriority[task.priority]) {
      byPriority[task.priority] = { count: 0, hours: 0, percentage: 0 };
    }
    byPriority[task.priority].count++;
    byPriority[task.priority].hours += hours;
  });

  // Calculate percentages
  Object.keys(byType).forEach(type => {
    byType[type].percentage = Math.round((byType[type].hours / totalHours) * 100);
  });
  Object.keys(byPriority).forEach(priority => {
    byPriority[priority].percentage = Math.round((byPriority[priority].hours / totalHours) * 100);
  });

  const insights: string[] = [];

  // Check for imbalances
  const deepWorkHours = (byType['deep_work']?.hours || 0) + (byType['creative']?.hours || 0);
  const meetingHours = byType['meeting']?.hours || 0;

  if (deepWorkHours < totalHours * 0.3) {
    insights.push(`📊 Only ${Math.round((deepWorkHours/totalHours)*100)}% deep work time. Consider blocking more focus hours.`);
  }

  if (meetingHours > totalHours * 0.4) {
    insights.push(`⚠️ Meetings consume ${Math.round((meetingHours/totalHours)*100)}% of your time. Consider declining/delegating some.`);
  }

  const criticalHours = byPriority['critical']?.hours || 0;
  if (criticalHours > totalHours * 0.4) {
    insights.push(`🚨 ${Math.round((criticalHours/totalHours)*100)}% of time on critical tasks. May indicate priority management issues.`);
  }

  return {
    byType,
    byPriority,
    totalHours,
    insights,
  };
}

/**
 * Calculate overall productivity metrics
 */
export function calculateProductivityMetrics(
  tasks: Task[],
  slots: ScheduleSlot[]
): ProductivityMetrics {
  let weeklyHours = 0;
  let focusHours = 0;
  let meetingHours = 0;
  let adminHours = 0;

  slots.forEach(slot => {
    if (!slot.taskId) return;

    const task = tasks.find(t => t.id === slot.taskId);
    if (!task) return;

    const hours = task.estimatedDuration / 60;
    weeklyHours += hours;

    if (task.type === 'deep_work' || task.type === 'creative') {
      focusHours += hours;
    } else if (task.type === 'meeting') {
      meetingHours += hours;
    } else if (task.type === 'admin') {
      adminHours += hours;
    }
  });

  const focusToMeetingRatio = meetingHours > 0 ? focusHours / meetingHours : focusHours;
  const optimalEnergyAlignment = 75; // Simplified - would calculate from actual scheduling

  const insights: string[] = [];

  if (focusToMeetingRatio < 1) {
    insights.push(`⚠️ More meeting time than focus time (ratio: ${focusToMeetingRatio.toFixed(2)}). Aim for 2:1 ratio.`);
  } else if (focusToMeetingRatio > 3) {
    insights.push(`✅ Excellent focus-to-meeting ratio: ${focusToMeetingRatio.toFixed(2)}:1`);
  }

  if (weeklyHours > 50) {
    insights.push(`⚠️ ${weeklyHours} scheduled hours/week may lead to burnout. Consider reducing workload.`);
  } else if (weeklyHours < 30) {
    insights.push(`📊 ${weeklyHours} scheduled hours/week. Room for additional high-value work.`);
  }

  return {
    weeklyHours,
    focusHoursPerWeek: focusHours,
    meetingHoursPerWeek: meetingHours,
    adminHoursPerWeek: adminHours,
    focusToMeetingRatio,
    optimalEnergyAlignment,
    insights,
  };
}

/**
 * Generate weekly productivity heatmap
 */
export function generateWeeklyHeatmap(tasks: Task[], slots: ScheduleSlot[]): WeeklyHeatmap {
  // Initialize 7 days x 24 hours grid
  const data: number[][] = Array(7).fill(null).map(() => Array(24).fill(0));

  // Calculate productivity score for each hour slot
  slots.forEach(slot => {
    if (!slot.taskId) return;

    const task = tasks.find(t => t.id === slot.taskId);
    if (!task) return;

    const startTime = new Date(slot.startTime);
    const day = startTime.getDay();
    const hour = startTime.getHours();

    // Score based on task priority and type
    let score = 50; // Base score
    
    if (task.priority === 'critical') score += 40;
    else if (task.priority === 'high') score += 30;
    else if (task.priority === 'medium') score += 20;
    else score += 10;

    if (task.type === 'deep_work' || task.type === 'creative') score += 10;

    data[day][hour] = Math.min(100, score);
  });

  // Find peak and low hours
  const peakHours: { day: number; hour: number; score: number }[] = [];
  const lowHours: { day: number; hour: number; score: number }[] = [];

  for (let day = 0; day < 7; day++) {
    for (let hour = 0; hour < 24; hour++) {
      const score = data[day][hour];
      if (score >= 80) {
        peakHours.push({ day, hour, score });
      } else if (score > 0 && score <= 30) {
        lowHours.push({ day, hour, score });
      }
    }
  }

  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const insights: string[] = [];

  if (peakHours.length > 0) {
    const peakDay = dayNames[peakHours[0].day];
    insights.push(`🟢 Peak productivity: ${peakDay}s at ${peakHours[0].hour}:00`);
  }

  if (lowHours.length > 3) {
    insights.push(`📉 Multiple low productivity slots detected. Consider redistributing high-value tasks.`);
  }

  // Check for consistent patterns
  const morningScores = data.map(day => day.slice(8, 12).reduce((sum, s) => sum + s, 0) / 4);
  const avgMorningScore = morningScores.reduce((sum, s) => sum + s, 0) / 7;
  
  if (avgMorningScore > 60) {
    insights.push(`☀️ You're a morning person! Mornings show highest productivity.`);
  }

  return {
    data,
    peakHours,
    lowHours,
    insights,
  };
}
