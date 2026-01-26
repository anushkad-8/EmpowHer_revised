/**
 * AI optimization routes
 * Handles AI-powered schedule optimization requests
 */

import { Router } from 'express';
import { authenticateToken, AuthRequest } from '../middleware/auth';
import { optimizeSchedule } from '../services/ai/optimizer';
import { getCollection } from '../db/init';
import { toObjectId, toStringId } from '../db/mongodb';
import { z } from 'zod';
import { startOfWeek, endOfWeek } from 'date-fns';

const router = Router();
router.use(authenticateToken);

const optimizationRequestSchema = z.object({
  weekStart: z.string().transform((str) => new Date(str)).optional(),
  enableBioSilent: z.boolean().optional(),
  enableCaregivingShock: z.boolean().optional(),
  preserveDeadlines: z.boolean().optional(),
});

// Request AI optimization for a week
router.post('/optimize', async (req: AuthRequest, res, next) => {
  try {
    const options = optimizationRequestSchema.parse(req.body);
    
    // Default to current week if not specified
    const weekStart = options.weekStart || startOfWeek(new Date(), { weekStartsOn: 1 });
    const weekEnd = endOfWeek(weekStart, { weekStartsOn: 1 });

    const schedulesCollection = await getCollection('schedules');
    const tasksCollection = await getCollection('tasks');
    const constraintsCollection = await getCollection('constraints');
    const energyPrefsCollection = await getCollection('energy_preferences');
    const aiSuggestionsCollection = await getCollection('ai_suggestions');

    // Get or create schedule
    let schedule = await schedulesCollection.findOne({
      userId: req.userId!,
      weekStart: weekStart,
    });

    let scheduleId: string;
    if (!schedule) {
      const result = await schedulesCollection.insertOne({
        userId: req.userId!,
        weekStart,
        weekEnd,
        status: 'draft',
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      scheduleId = toStringId(result.insertedId);
    } else {
      scheduleId = toStringId(schedule._id);
    }

    // Get user's tasks, constraints, and energy preferences
    const [tasks, constraints, energyPreferences] = await Promise.all([
      tasksCollection.find({ userId: req.userId! }).toArray(),
      constraintsCollection.find({
        userId: req.userId!,
        startTime: { $gte: weekStart },
        endTime: { $lte: weekEnd },
      }).toArray(),
      energyPrefsCollection.find({ userId: req.userId! }).toArray(),
    ]);

    const formattedTasks = tasks.map((t: any) => ({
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

    // Log task IDs being sent to AI
    console.log('\n📝 Task IDs being sent to AI:', formattedTasks.map(t => `${t.id} - ${t.title}`).join(', '));

    const formattedConstraints = constraints.map((c: any) => ({
      id: toStringId(c._id),
      userId: c.userId,
      type: c.type,
      startTime: c.startTime,
      endTime: c.endTime,
      description: c.description,
      isRecurring: c.isRecurring,
      recurrencePattern: c.recurrencePattern,
      createdAt: c.createdAt,
    }));

    const formattedEnergyPrefs = energyPreferences.map((ep: any) => ({
      id: toStringId(ep._id),
      userId: ep.userId,
      dayOfWeek: ep.dayOfWeek,
      timeSlot: ep.timeSlot,
      preferredEnergyLevel: ep.preferredEnergyLevel,
      label: ep.label,
    }));

    // Call AI optimizer
    const optimization = await optimizeSchedule({
      userId: req.userId!,
      weekStart,
      tasks: formattedTasks,
      constraints: formattedConstraints,
      energyPreferences: formattedEnergyPrefs,
      options: {
        enableBioSilent: options.enableBioSilent ?? true,
        enableCaregivingShock: options.enableCaregivingShock ?? true,
        preserveDeadlines: options.preserveDeadlines ?? true,
      },
    });

    // Save AI suggestion
    await aiSuggestionsCollection.insertOne({
      scheduleId: toObjectId(scheduleId),
      type: optimization.type,
      changes: optimization.changes,
      reasoning: optimization.reasoning,
      confidence: optimization.confidence,
      createdAt: new Date(),
    });

    // Update schedule with optimization metadata
    await schedulesCollection.updateOne(
      { _id: toObjectId(scheduleId) },
      {
        $set: {
          status: 'optimized',
          aiOptimizedAt: new Date(),
          aiOptimizationReason: optimization.reasoning,
          updatedAt: new Date(),
        },
      }
    );

    res.json({
      scheduleId,
      optimization,
      message: 'Schedule optimized successfully',
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation error', details: error.errors });
    }
    next(error);
  }
});

// Apply AI suggestions to schedule
router.post('/apply-suggestion', async (req: AuthRequest, res, next) => {
  try {
    const { scheduleId, suggestionId, changes } = z.object({
      scheduleId: z.string(),
      suggestionId: z.string().optional(),
      changes: z.array(z.any()).optional(),
    }).parse(req.body);

    const schedulesCollection = await getCollection('schedules');
    const tasksCollection = await getCollection('tasks');

    // If scheduleId is 'auto', get or create current week schedule
    let actualScheduleId = scheduleId;
    if (scheduleId === 'auto') {
      const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 });
      const weekEnd = endOfWeek(weekStart, { weekStartsOn: 1 });

      let schedule = await schedulesCollection.findOne({
        userId: req.userId!,
        weekStart,
      });

      if (!schedule) {
        const result = await schedulesCollection.insertOne({
          userId: req.userId!,
          weekStart,
          weekEnd,
          status: 'draft',
          slots: [],
          createdAt: new Date(),
          updatedAt: new Date(),
        });
        actualScheduleId = toStringId(result.insertedId);
      } else {
        actualScheduleId = toStringId(schedule._id);
      }
    }

    // Verify schedule ownership
    const schedule = await schedulesCollection.findOne({
      _id: toObjectId(actualScheduleId),
      userId: req.userId!,
    });

    if (!schedule) {
      return res.status(404).json({ error: 'Schedule not found' });
    }

    // Use changes from request (from optimize endpoint) or fetch from database
    let changesToApply = changes;
    if (!changesToApply && suggestionId) {
      const aiSuggestionsCollection = await getCollection('ai_suggestions');
      const suggestion = await aiSuggestionsCollection.findOne({
        _id: toObjectId(suggestionId),
      });
      changesToApply = suggestion?.changes || [];
    }

    if (!changesToApply || changesToApply.length === 0) {
      return res.status(400).json({ error: 'No changes to apply' });
    }

    // Create schedule slots from changes
    const slots = [];
    for (const change of changesToApply) {
      if (!change.newTime) continue; // Skip deferred tasks
      
      // Get task details - handle both ObjectId and string formats
      let taskQuery;
      try {
        // Try as ObjectId first
        taskQuery = { _id: toObjectId(change.taskId) };
      } catch (e) {
        // If that fails, try matching by string ID
        const allTasks = await tasksCollection.find({ userId: req.userId! }).toArray();
        const matchingTask = allTasks.find(t => toStringId(t._id) === change.taskId);
        if (matchingTask) {
          taskQuery = { _id: matchingTask._id };
        } else {
          console.error(`Task not found for taskId: ${change.taskId}`);
          continue;
        }
      }
      
      const task = await tasksCollection.findOne(taskQuery);
      if (!task) {
        console.error(`Task not found: ${change.taskId}`);
        continue;
      }

      const startTime = new Date(change.newTime);
      const endTime = new Date(startTime);
      endTime.setHours(endTime.getHours() + (task.estimatedDuration || 1));

      slots.push({
        id: toStringId(task._id),
        taskId: toStringId(task._id),
        taskTitle: task.title,
        startTime: startTime.toISOString(),
        endTime: endTime.toISOString(),
        isBuffer: change.action === 'buffer',
        isRecovery: false,
      });
    }

    // Update schedule with slots
    console.log(`\n📅 Creating ${slots.length} schedule slots for schedule ${actualScheduleId}`);
    console.log('Slots:', slots.map(s => `${s.taskTitle} at ${s.startTime}`).join(', '));
    
    await schedulesCollection.updateOne(
      { _id: toObjectId(actualScheduleId) },
      { 
        $set: { 
          slots,
          status: 'approved', 
          updatedAt: new Date() 
        } 
      }
    );

    console.log('✅ Schedule updated successfully');

    res.json({
      message: `Successfully applied ${slots.length} schedule changes`,
      scheduleId: actualScheduleId,
      slotsCreated: slots.length,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation error', details: error.errors });
    }
    next(error);
  }
});

// Get AI suggestions for a schedule
router.get('/suggestions/:scheduleId', async (req: AuthRequest, res, next) => {
  try {
    const { scheduleId } = req.params;
    const schedulesCollection = await getCollection('schedules');
    const aiSuggestionsCollection = await getCollection('ai_suggestions');

    // Verify schedule ownership
    const schedule = await schedulesCollection.findOne({
      _id: toObjectId(scheduleId),
      userId: req.userId!,
    });

    if (!schedule) {
      return res.status(404).json({ error: 'Schedule not found' });
    }

    const suggestions = await aiSuggestionsCollection
      .find({ scheduleId: toObjectId(scheduleId) })
      .sort({ createdAt: -1 })
      .toArray();

    res.json({
      suggestions: suggestions.map((s: any) => ({
        id: toStringId(s._id),
        scheduleId: toStringId(s.scheduleId),
        type: s.type,
        changes: s.changes,
        reasoning: s.reasoning,
        confidence: s.confidence,
        createdAt: s.createdAt,
      })),
    });
  } catch (error) {
    next(error);
  }
});

export { router as aiRoutes };
