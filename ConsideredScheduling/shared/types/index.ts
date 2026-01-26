/**
 * Shared TypeScript types for the AI Flexible Scheduling system
 * Used by both frontend and backend for type safety
 */

export enum UserRole {
  EMPLOYEE = 'employee',
  MANAGER = 'manager',
  HR_ADMIN = 'hr_admin'
}

export enum EnergyLevel {
  HIGH = 'high',
  MEDIUM = 'medium',
  LOW = 'low',
  VARIABLE = 'variable'
}

export enum TaskPriority {
  CRITICAL = 'critical',
  HIGH = 'high',
  MEDIUM = 'medium',
  LOW = 'low'
}

export enum TaskType {
  DEEP_WORK = 'deep_work',
  MEETING = 'meeting',
  ASYNC = 'async',
  ADMIN = 'admin',
  CREATIVE = 'creative'
}

export enum ConstraintType {
  CAREGIVING = 'caregiving',
  PERSONAL = 'personal',
  MEDICAL = 'medical',
  OTHER = 'other'
}

export enum ScheduleStatus {
  DRAFT = 'draft',
  OPTIMIZED = 'optimized',
  APPROVED = 'approved',
  ACTIVE = 'active'
}

export enum RecurrencePattern {
  DAILY = 'daily',
  WEEKLY = 'weekly',
  BIWEEKLY = 'biweekly',
  MONTHLY = 'monthly'
}

export enum DependencyType {
  FINISH_TO_START = 'finish-to-start', // B starts after A finishes
  START_TO_START = 'start-to-start', // B starts when A starts
  FINISH_TO_FINISH = 'finish-to-finish', // B finishes when A finishes
  START_TO_FINISH = 'start-to-finish' // B finishes when A starts (rare)
}

export interface TaskDependency {
  taskId: string;
  type: DependencyType;
}

export interface RecurrenceConfig {
  pattern: RecurrencePattern;
  interval: number; // Every N days/weeks/months
  daysOfWeek?: number[]; // 0-6 for weekly patterns
  endDate?: Date; // When recurrence stops
  maxOccurrences?: number; // Alternative to endDate
  skipHolidays?: boolean;
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
}

export interface EnergyPreference {
  id: string;
  userId: string;
  dayOfWeek: number; // 0-6 (Sunday-Saturday)
  timeSlot: string; // "09:00-12:00" format
  preferredEnergyLevel: EnergyLevel;
  label?: string; // Optional user-friendly label
}

export interface Constraint {
  id: string;
  userId: string;
  type: ConstraintType;
  startTime: Date;
  endTime: Date;
  description?: string; // User-facing, not stored as medical data
  isRecurring: boolean;
  recurrencePattern?: string;
  createdAt: Date;
}

export interface Task {
  id: string;
  userId: string;
  title: string;
  description?: string;
  priority: TaskPriority;
  type: TaskType;
  estimatedDuration: number; // minutes
  deadline?: Date;
  isFlexible: boolean; // Can be moved by AI
  isFixedTime?: boolean; // Has fixed timing (family function, fixed meeting, etc.)
  fixedStartTime?: string; // HH:MM format for fixed time tasks
  fixedEndTime?: string; // HH:MM format for fixed time tasks
  dependencies?: TaskDependency[]; // Tasks that must complete first
  recurrence?: RecurrenceConfig; // For recurring tasks
  parentTaskId?: string; // If this is an instance of a recurring task
  completedAt?: Date; // When task was completed
  status?: 'pending' | 'in-progress' | 'completed' | 'cancelled';
  createdAt: Date;
  updatedAt: Date;
}

export interface ScheduleSlot {
  id: string;
  scheduleId: string;
  taskId?: string; // Optional - can be a buffer/recovery period
  startTime: Date;
  endTime: Date;
  energyLevel?: EnergyLevel;
  isBuffer: boolean;
  isRecovery: boolean;
  notes?: string;
}

export interface Schedule {
  id: string;
  userId: string;
  weekStart: Date;
  weekEnd: Date;
  status: ScheduleStatus;
  slots: ScheduleSlot[];
  aiOptimizedAt?: Date;
  aiOptimizationReason?: string; // Explainable AI reasoning
  createdAt: Date;
  updatedAt: Date;
}

export interface AISuggestion {
  id: string;
  scheduleId: string;
  type: 'optimization' | 'bio_silent' | 'caregiving_adjustment';
  changes: ScheduleChange[];
  reasoning: string; // Human-readable explanation
  confidence: number; // 0-1
  createdAt: Date;
}

export interface ScheduleChange {
  action: 'move' | 'reschedule' | 'defer' | 'async' | 'buffer';
  taskId?: string;
  slotId?: string;
  oldTime?: Date;
  newTime?: Date;
  reason: string;
}

export interface OptimizationRequest {
  userId: string;
  weekStart: Date;
  tasks: Task[];
  constraints: Constraint[];
  energyPreferences: EnergyPreference[];
  options: {
    enableBioSilent?: boolean;
    enableCaregivingShock?: boolean;
    preserveDeadlines?: boolean;
  };
}

export interface CalendarAvailability {
  userId: string;
  timeSlots: {
    start: Date;
    end: Date;
    available: boolean;
    reason?: string; // "Limited availability" - no personal details
  }[];
}
