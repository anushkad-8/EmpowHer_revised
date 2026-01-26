/**
 * Schedule routes
 * Handles CRUD operations for schedules and schedule slots
 */

import { Router } from 'express';
import { authenticateToken, AuthRequest } from '../middleware/auth';
import { getCollection } from '../db/init';
import { toObjectId, toStringId } from '../db/mongodb';
import { z } from 'zod';

const router = Router();
router.use(authenticateToken);

const createScheduleSchema = z.object({
  weekStart: z.string().transform((str) => new Date(str)),
  weekEnd: z.string().transform((str) => new Date(str)),
});

// Get user's schedules
router.get('/', async (req: AuthRequest, res, next) => {
  try {
    const schedulesCollection = await getCollection('schedules');
    
    const schedules = await schedulesCollection
      .find({ userId: req.userId! })
      .sort({ weekStart: -1 })
      .toArray();

    const formattedSchedules = schedules.map((schedule: any) => ({
      id: toStringId(schedule._id),
      userId: schedule.userId,
      weekStart: schedule.weekStart,
      weekEnd: schedule.weekEnd,
      status: schedule.status,
      aiOptimizedAt: schedule.aiOptimizedAt,
      aiOptimizationReason: schedule.aiOptimizationReason,
      createdAt: schedule.createdAt,
      updatedAt: schedule.updatedAt,
      slots: schedule.slots || [], // Get slots directly from schedule document
    }));

    console.log(`\n📊 Returning ${formattedSchedules.length} schedules with total ${formattedSchedules.reduce((sum, s) => sum + s.slots.length, 0)} slots`);
    if (formattedSchedules.length > 0 && formattedSchedules[0].slots.length > 0) {
      console.log('First schedule slots:', formattedSchedules[0].slots.map((s: any) => `${s.taskTitle} at ${s.startTime}`).join(', '));
    }

    res.json({ schedules: formattedSchedules });
  } catch (error) {
    next(error);
  }
});

// Get schedule by ID
router.get('/:id', async (req: AuthRequest, res, next) => {
  try {
    const schedulesCollection = await getCollection('schedules');
    const scheduleSlotsCollection = await getCollection('schedule_slots');

    const schedule = await schedulesCollection.findOne({
      _id: toObjectId(req.params.id),
      userId: req.userId!,
    });

    if (!schedule) {
      return res.status(404).json({ error: 'Schedule not found' });
    }

    const slots = await scheduleSlotsCollection
      .find({ scheduleId: toObjectId(req.params.id) })
      .sort({ startTime: 1 })
      .toArray();

    res.json({
      schedule: {
        id: toStringId(schedule._id),
        userId: schedule.userId,
        weekStart: schedule.weekStart,
        weekEnd: schedule.weekEnd,
        status: schedule.status,
        aiOptimizedAt: schedule.aiOptimizedAt,
        aiOptimizationReason: schedule.aiOptimizationReason,
        createdAt: schedule.createdAt,
        updatedAt: schedule.updatedAt,
        slots: slots.map((slot: any) => ({
          id: toStringId(slot._id),
          taskId: slot.taskId ? toStringId(slot.taskId) : null,
          startTime: slot.startTime,
          endTime: slot.endTime,
          energyLevel: slot.energyLevel,
          isBuffer: slot.isBuffer,
          isRecovery: slot.isRecovery,
          notes: slot.notes,
        })),
      },
    });
  } catch (error) {
    next(error);
  }
});

// Create new schedule
router.post('/', async (req: AuthRequest, res, next) => {
  try {
    const { weekStart, weekEnd } = createScheduleSchema.parse(req.body);
    const schedulesCollection = await getCollection('schedules');

    const result = await schedulesCollection.insertOne({
      userId: req.userId!,
      weekStart,
      weekEnd,
      status: 'draft',
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const schedule = await schedulesCollection.findOne({ _id: result.insertedId });

    res.status(201).json({
      schedule: {
        id: toStringId(schedule!._id),
        userId: schedule!.userId,
        weekStart: schedule!.weekStart,
        weekEnd: schedule!.weekEnd,
        status: schedule!.status,
        createdAt: schedule!.createdAt,
        updatedAt: schedule!.updatedAt,
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation error', details: error.errors });
    }
    next(error);
  }
});

// Update schedule status
router.patch('/:id/status', async (req: AuthRequest, res, next) => {
  try {
    const { status } = z.object({
      status: z.enum(['draft', 'optimized', 'approved', 'active']),
    }).parse(req.body);

    const schedulesCollection = await getCollection('schedules');
    const result = await schedulesCollection.findOneAndUpdate(
      { _id: toObjectId(req.params.id), userId: req.userId! },
      { $set: { status, updatedAt: new Date() } },
      { returnDocument: 'after' }
    );

    if (!result) {
      return res.status(404).json({ error: 'Schedule not found' });
    }

    res.json({
      schedule: {
        id: toStringId(result._id),
        userId: result.userId,
        weekStart: result.weekStart,
        weekEnd: result.weekEnd,
        status: result.status,
        createdAt: result.createdAt,
        updatedAt: result.updatedAt,
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation error', details: error.errors });
    }
    next(error);
  }
});

// Get team availability (for managers)
router.get('/team/availability', async (req: AuthRequest, res, next) => {
  try {
    if (req.userRole !== 'manager' && req.userRole !== 'hr_admin') {
      return res.status(403).json({ error: 'Manager access required' });
    }

    const { startDate, endDate } = z.object({
      startDate: z.string().transform((str) => new Date(str)),
      endDate: z.string().transform((str) => new Date(str)),
    }).parse(req.query);

    const schedulesCollection = await getCollection('schedules');
    const scheduleSlotsCollection = await getCollection('schedule_slots');
    const usersCollection = await getCollection('users');

    // Get approved/active schedules in date range
    const schedules = await schedulesCollection
      .find({
        status: { $in: ['approved', 'active'] },
        weekStart: { $lte: endDate },
        weekEnd: { $gte: startDate },
      })
      .toArray();

    const scheduleIds = schedules.map(s => s._id);
    const slots = await scheduleSlotsCollection
      .find({
        scheduleId: { $in: scheduleIds },
        startTime: { $gte: startDate },
        endTime: { $lte: endDate },
      })
      .sort({ startTime: 1 })
      .toArray();

    // Get user info
    const userIds = [...new Set(schedules.map(s => s.userId))];
    const users = await usersCollection
      .find({ _id: { $in: userIds } })
      .toArray();

    const userMap = new Map(users.map((u: any) => [toStringId(u._id), u]));

    // Group by user
    const availability: Record<string, any> = {};
    slots.forEach((slot: any) => {
      const schedule = schedules.find(s => s._id.equals(slot.scheduleId));
      if (!schedule) return;

      const userId = schedule.userId;
      const user = userMap.get(userId);
      if (!user) return;

      if (!availability[userId]) {
        availability[userId] = {
          userId,
          name: user.name,
          timeSlots: [],
        };
      }

      const available = !slot.isBuffer && !slot.isRecovery;
      availability[userId].timeSlots.push({
        start: slot.startTime,
        end: slot.endTime,
        available,
        reason: available ? undefined : 'Limited availability',
      });
    });

    res.json({ availability: Object.values(availability) });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation error', details: error.errors });
    }
    next(error);
  }
});

export { router as scheduleRoutes };
