/**
 * Analytics API Routes
 * Endpoints for productivity insights and performance metrics
 */

import { Router } from 'express';
import { authenticateToken, AuthRequest } from '../middleware/auth';
import { getCollection } from '../db/init';
import { toStringId } from '../db/mongodb';
import {
  calculateEnergyUtilization,
  calculateDeadlinePerformance,
  calculateTaskDistribution,
  calculateProductivityMetrics,
  generateWeeklyHeatmap,
} from '../services/analytics/calculator';
import { Task, ScheduleSlot, EnergyPreference } from '../../../shared/types';

const router = Router();
router.use(authenticateToken);

// Get comprehensive analytics dashboard data
router.get('/dashboard', async (req: AuthRequest, res, next) => {
  try {
    const [tasksCollection, schedulesCollection, energyPrefsCollection] = await Promise.all([
      getCollection('tasks'),
      getCollection('schedules'),
      getCollection('energy_preferences'),
    ]);

    const [tasks, schedules, energyPrefs] = await Promise.all([
      tasksCollection.find({ userId: req.userId! }).toArray(),
      schedulesCollection.find({ userId: req.userId! }).toArray(),
      energyPrefsCollection.find({ userId: req.userId! }).toArray(),
    ]);

    // Format tasks
    const formattedTasks: Task[] = tasks.map((t: any) => ({
      id: toStringId(t._id),
      userId: t.userId,
      title: t.title,
      description: t.description,
      priority: t.priority,
      type: t.type,
      estimatedDuration: t.estimatedDuration,
      deadline: t.deadline,
      isFlexible: t.isFlexible,
      dependencies: t.dependencies || [],
      status: t.status || 'pending',
      completedAt: t.completedAt,
      createdAt: t.createdAt,
      updatedAt: t.updatedAt,
    }));

    // Get all slots
    const allSlots: ScheduleSlot[] = schedules.flatMap(s => s.slots || []);

    // Format energy preferences
    const formattedEnergyPrefs: EnergyPreference[] = energyPrefs.map((ep: any) => ({
      id: toStringId(ep._id),
      userId: ep.userId,
      dayOfWeek: ep.dayOfWeek,
      timeSlot: ep.timeSlot,
      preferredEnergyLevel: ep.preferredEnergyLevel,
      label: ep.label,
      createdAt: ep.createdAt,
    }));

    // Calculate all analytics
    const energyUtilization = calculateEnergyUtilization(formattedTasks, allSlots, formattedEnergyPrefs);
    const deadlinePerformance = calculateDeadlinePerformance(formattedTasks);
    const taskDistribution = calculateTaskDistribution(formattedTasks);
    const productivityMetrics = calculateProductivityMetrics(formattedTasks, allSlots);
    const weeklyHeatmap = generateWeeklyHeatmap(formattedTasks, allSlots);

    res.json({
      energyUtilization,
      deadlinePerformance,
      taskDistribution,
      productivityMetrics,
      weeklyHeatmap,
      summary: {
        totalTasks: formattedTasks.length,
        scheduledHours: productivityMetrics.weeklyHours,
        onTimeRate: deadlinePerformance.onTimePercentage,
        energyAlignment: productivityMetrics.optimalEnergyAlignment,
      },
    });
  } catch (error) {
    next(error);
  }
});

// Get energy utilization only
router.get('/energy-utilization', async (req: AuthRequest, res, next) => {
  try {
    const [tasksCollection, schedulesCollection, energyPrefsCollection] = await Promise.all([
      getCollection('tasks'),
      getCollection('schedules'),
      getCollection('energy_preferences'),
    ]);

    const [tasks, schedules, energyPrefs] = await Promise.all([
      tasksCollection.find({ userId: req.userId! }).toArray(),
      schedulesCollection.find({ userId: req.userId! }).toArray(),
      energyPrefsCollection.find({ userId: req.userId! }).toArray(),
    ]);

    const formattedTasks: Task[] = tasks.map((t: any) => ({
      id: toStringId(t._id),
      userId: t.userId,
      title: t.title,
      type: t.type,
      estimatedDuration: t.estimatedDuration,
      priority: t.priority,
      deadline: t.deadline,
      isFlexible: t.isFlexible,
      dependencies: t.dependencies || [],
      createdAt: t.createdAt,
      updatedAt: t.updatedAt,
    }));

    const allSlots: ScheduleSlot[] = schedules.flatMap(s => s.slots || []);

    const formattedEnergyPrefs: EnergyPreference[] = energyPrefs.map((ep: any) => ({
      id: toStringId(ep._id),
      userId: ep.userId,
      dayOfWeek: ep.dayOfWeek,
      timeSlot: ep.timeSlot,
      preferredEnergyLevel: ep.preferredEnergyLevel,
      label: ep.label,
      createdAt: ep.createdAt,
    }));

    const energyUtilization = calculateEnergyUtilization(formattedTasks, allSlots, formattedEnergyPrefs);

    res.json(energyUtilization);
  } catch (error) {
    next(error);
  }
});

// Get deadline performance only
router.get('/deadline-performance', async (req: AuthRequest, res, next) => {
  try {
    const tasksCollection = await getCollection('tasks');
    const tasks = await tasksCollection.find({ userId: req.userId! }).toArray();

    const formattedTasks: Task[] = tasks.map((t: any) => ({
      id: toStringId(t._id),
      userId: t.userId,
      title: t.title,
      priority: t.priority,
      type: t.type,
      estimatedDuration: t.estimatedDuration,
      deadline: t.deadline,
      isFlexible: t.isFlexible,
      status: t.status || 'pending',
      completedAt: t.completedAt,
      dependencies: t.dependencies || [],
      createdAt: t.createdAt,
      updatedAt: t.updatedAt,
    }));

    const deadlinePerformance = calculateDeadlinePerformance(formattedTasks);

    res.json(deadlinePerformance);
  } catch (error) {
    next(error);
  }
});

// Get task distribution only
router.get('/task-distribution', async (req: AuthRequest, res, next) => {
  try {
    const tasksCollection = await getCollection('tasks');
    const tasks = await tasksCollection.find({ userId: req.userId! }).toArray();

    const formattedTasks: Task[] = tasks.map((t: any) => ({
      id: toStringId(t._id),
      userId: t.userId,
      title: t.title,
      priority: t.priority,
      type: t.type,
      estimatedDuration: t.estimatedDuration,
      deadline: t.deadline,
      isFlexible: t.isFlexible,
      dependencies: t.dependencies || [],
      createdAt: t.createdAt,
      updatedAt: t.updatedAt,
    }));

    const taskDistribution = calculateTaskDistribution(formattedTasks);

    res.json(taskDistribution);
  } catch (error) {
    next(error);
  }
});

// Get productivity heatmap only
router.get('/heatmap', async (req: AuthRequest, res, next) => {
  try {
    const [tasksCollection, schedulesCollection] = await Promise.all([
      getCollection('tasks'),
      getCollection('schedules'),
    ]);

    const [tasks, schedules] = await Promise.all([
      tasksCollection.find({ userId: req.userId! }).toArray(),
      schedulesCollection.find({ userId: req.userId! }).toArray(),
    ]);

    const formattedTasks: Task[] = tasks.map((t: any) => ({
      id: toStringId(t._id),
      userId: t.userId,
      title: t.title,
      priority: t.priority,
      type: t.type,
      estimatedDuration: t.estimatedDuration,
      deadline: t.deadline,
      isFlexible: t.isFlexible,
      dependencies: t.dependencies || [],
      createdAt: t.createdAt,
      updatedAt: t.updatedAt,
    }));

    const allSlots: ScheduleSlot[] = schedules.flatMap(s => s.slots || []);

    const heatmap = generateWeeklyHeatmap(formattedTasks, allSlots);

    res.json(heatmap);
  } catch (error) {
    next(error);
  }
});

export { router as analyticsRoutes };
