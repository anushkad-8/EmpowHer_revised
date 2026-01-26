/**
 * Conflict Detection API Routes
 * Endpoints for detecting and resolving scheduling conflicts
 */

import { Router } from 'express';
import { authenticateToken, AuthRequest } from '../middleware/auth';
import { getCollection } from '../db/init';
import { toStringId } from '../db/mongodb';
import { detectConflicts, checkNewTaskConflicts } from '../services/conflicts/detector';
import { Task, ScheduleSlot, Constraint, EnergyPreference } from '../../../shared/types';

const router = Router();
router.use(authenticateToken);

// Detect conflicts in current schedule
router.get('/detect', async (req: AuthRequest, res, next) => {
  try {
    const [tasksCollection, schedulesCollection, constraintsCollection, energyPrefsCollection] = await Promise.all([
      getCollection('tasks'),
      getCollection('schedules'),
      getCollection('constraints'),
      getCollection('energy_preferences'),
    ]);

    const [tasks, schedules, constraints, energyPrefs] = await Promise.all([
      tasksCollection.find({ userId: req.userId! }).toArray(),
      schedulesCollection.find({ userId: req.userId! }).toArray(),
      constraintsCollection.find({ userId: req.userId! }).toArray(),
      energyPrefsCollection.find({ userId: req.userId! }).toArray(),
    ]);

    // Get all slots from all schedules
    const allSlots: ScheduleSlot[] = schedules.flatMap(s => s.slots || []);

    // Format data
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
      createdAt: t.createdAt,
      updatedAt: t.updatedAt,
    }));

    const formattedConstraints: Constraint[] = constraints.map((c: any) => ({
      id: toStringId(c._id),
      userId: c.userId,
      type: c.type,
      startTime: c.startTime,
      endTime: c.endTime,
      description: c.description,
      isRecurring: c.isRecurring || false,
      createdAt: c.createdAt,
    }));

    const formattedEnergyPrefs: EnergyPreference[] = energyPrefs.map((ep: any) => ({
      id: toStringId(ep._id),
      userId: ep.userId,
      dayOfWeek: ep.dayOfWeek,
      timeSlot: ep.timeSlot,
      preferredEnergyLevel: ep.preferredEnergyLevel,
      label: ep.label,
      createdAt: ep.createdAt,
    }));

    // Detect conflicts
    const conflicts = detectConflicts(
      formattedTasks,
      allSlots,
      formattedConstraints,
      formattedEnergyPrefs
    );

    res.json({
      conflicts,
      summary: {
        total: conflicts.length,
        critical: conflicts.filter(c => c.severity === 'critical').length,
        high: conflicts.filter(c => c.severity === 'high').length,
        medium: conflicts.filter(c => c.severity === 'medium').length,
        low: conflicts.filter(c => c.severity === 'low').length,
        autoResolvable: conflicts.filter(c => c.autoResolvable).length,
      },
    });
  } catch (error) {
    next(error);
  }
});

// Check conflicts for a specific task at a proposed time
router.post('/check-task', async (req: AuthRequest, res, next) => {
  try {
    const { taskId, proposedStart } = req.body;

    if (!taskId || !proposedStart) {
      return res.status(400).json({ error: 'taskId and proposedStart are required' });
    }

    const [tasksCollection, schedulesCollection, constraintsCollection] = await Promise.all([
      getCollection('tasks'),
      getCollection('schedules'),
      getCollection('constraints'),
    ]);

    // Find task by taskId (string), not MongoDB _id
    const allTasks = await tasksCollection.find({ userId: req.userId! }).toArray();
    const task = allTasks.find(t => toStringId(t._id) === taskId);
    
    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    const formattedTask: Task = {
      id: toStringId(task._id),
      userId: task.userId,
      title: task.title,
      description: task.description,
      priority: task.priority,
      type: task.type,
      estimatedDuration: task.estimatedDuration,
      deadline: task.deadline,
      isFlexible: task.isFlexible,
      isFixedTime: task.isFixedTime,
      fixedStartTime: task.fixedStartTime,
      fixedEndTime: task.fixedEndTime,
      dependencies: task.dependencies || [],
      createdAt: task.createdAt,
      updatedAt: task.updatedAt,
    };

    const schedules = await schedulesCollection.find({ userId: req.userId! }).toArray();
    const allSlots: ScheduleSlot[] = schedules.flatMap(s => s.slots || []);

    const constraints = await constraintsCollection.find({ userId: req.userId! }).toArray();
    const formattedConstraints: Constraint[] = constraints.map((c: any) => ({
      id: toStringId(c._id),
      userId: c.userId,
      type: c.type,
      startTime: c.startTime,
      endTime: c.endTime,
      description: c.description,
      isRecurring: c.isRecurring || false,
      createdAt: c.createdAt,
    }));

    const conflicts = checkNewTaskConflicts(
      formattedTask,
      new Date(proposedStart),
      allSlots,
      formattedConstraints
    );

    res.json({
      hasConflicts: conflicts.length > 0,
      conflicts,
    });
  } catch (error) {
    next(error);
  }
});

export { router as conflictRoutes };
