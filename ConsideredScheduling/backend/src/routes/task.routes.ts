/**
 * Task routes
 * Handles CRUD operations for tasks
 */

import { Router } from 'express';
import { authenticateToken, AuthRequest } from '../middleware/auth';
import { getCollection } from '../db/init';
import { toObjectId, toStringId } from '../db/mongodb';
import { z } from 'zod';

const router = Router();
router.use(authenticateToken);

const createTaskSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  priority: z.enum(['critical', 'high', 'medium', 'low']),
  type: z.enum(['deep_work', 'meeting', 'async', 'admin', 'creative']),
  estimatedDuration: z.number().int().positive(),
  deadline: z.string().transform((str) => new Date(str)).optional(),
  isFlexible: z.boolean().default(true),
  dependencies: z.array(z.string()).optional(),
});

const updateTaskSchema = createTaskSchema.partial();

// Get all user tasks
router.get('/', async (req: AuthRequest, res, next) => {
  try {
    const tasksCollection = await getCollection('tasks');
    const tasks = await tasksCollection
      .find({ userId: req.userId! })
      .sort({ createdAt: -1 })
      .toArray();

    const formattedTasks = tasks.map((task: any) => ({
      id: toStringId(task._id),
      userId: task.userId,
      title: task.title,
      description: task.description,
      priority: task.priority,
      type: task.type,
      estimatedDuration: task.estimatedDuration,
      deadline: task.deadline,
      isFlexible: task.isFlexible,
      dependencies: task.dependencies || [],
      createdAt: task.createdAt,
      updatedAt: task.updatedAt,
    }));

    res.json({ tasks: formattedTasks });
  } catch (error) {
    next(error);
  }
});

// Get task by ID
router.get('/:id', async (req: AuthRequest, res, next) => {
  try {
    const tasksCollection = await getCollection('tasks');
    const task = await tasksCollection.findOne({
      _id: toObjectId(req.params.id),
      userId: req.userId!,
    });

    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    res.json({
      task: {
        id: toStringId(task._id),
        userId: task.userId,
        title: task.title,
        description: task.description,
        priority: task.priority,
        type: task.type,
        estimatedDuration: task.estimatedDuration,
        deadline: task.deadline,
        isFlexible: task.isFlexible,
        dependencies: task.dependencies || [],
        createdAt: task.createdAt,
        updatedAt: task.updatedAt,
      },
    });
  } catch (error) {
    next(error);
  }
});

// Create new task
router.post('/', async (req: AuthRequest, res, next) => {
  try {
    const data = createTaskSchema.parse(req.body);
    const tasksCollection = await getCollection('tasks');

    const result = await tasksCollection.insertOne({
      userId: req.userId!,
      title: data.title,
      description: data.description,
      priority: data.priority,
      type: data.type,
      estimatedDuration: data.estimatedDuration,
      deadline: data.deadline,
      isFlexible: data.isFlexible,
      dependencies: data.dependencies || [],
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const task = await tasksCollection.findOne({ _id: result.insertedId });

    res.status(201).json({
      task: {
        id: toStringId(task!._id),
        userId: task!.userId,
        title: task!.title,
        description: task!.description,
        priority: task!.priority,
        type: task!.type,
        estimatedDuration: task!.estimatedDuration,
        deadline: task!.deadline,
        isFlexible: task!.isFlexible,
        dependencies: task!.dependencies || [],
        createdAt: task!.createdAt,
        updatedAt: task!.updatedAt,
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation error', details: error.errors });
    }
    next(error);
  }
});

// Update task
router.patch('/:id', async (req: AuthRequest, res, next) => {
  try {
    const data = updateTaskSchema.parse(req.body);
    const tasksCollection = await getCollection('tasks');

    const updateData: any = { updatedAt: new Date() };
    if (data.title !== undefined) updateData.title = data.title;
    if (data.description !== undefined) updateData.description = data.description;
    if (data.priority !== undefined) updateData.priority = data.priority;
    if (data.type !== undefined) updateData.type = data.type;
    if (data.estimatedDuration !== undefined) updateData.estimatedDuration = data.estimatedDuration;
    if (data.deadline !== undefined) updateData.deadline = data.deadline;
    if (data.isFlexible !== undefined) updateData.isFlexible = data.isFlexible;
    if (data.dependencies !== undefined) updateData.dependencies = data.dependencies;

    const result = await tasksCollection.findOneAndUpdate(
      { _id: toObjectId(req.params.id), userId: req.userId! },
      { $set: updateData },
      { returnDocument: 'after' }
    );

    if (!result) {
      return res.status(404).json({ error: 'Task not found' });
    }

    res.json({
      task: {
        id: toStringId(result._id),
        userId: result.userId,
        title: result.title,
        description: result.description,
        priority: result.priority,
        type: result.type,
        estimatedDuration: result.estimatedDuration,
        deadline: result.deadline,
        isFlexible: result.isFlexible,
        dependencies: result.dependencies || [],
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

// Delete task
router.delete('/:id', async (req: AuthRequest, res, next) => {
  try {
    const tasksCollection = await getCollection('tasks');
    const schedulesCollection = await getCollection('schedules');
    
    const taskId = toStringId(toObjectId(req.params.id));
    
    const result = await tasksCollection.findOneAndDelete({
      _id: toObjectId(req.params.id),
      userId: req.userId!,
    });

    if (!result) {
      return res.status(404).json({ error: 'Task not found' });
    }

    // Remove task from any schedules
    await schedulesCollection.updateMany(
      { userId: req.userId!, 'slots.taskId': taskId },
      { $pull: { slots: { taskId: taskId } } } as any
    );

    console.log(`🗑️ Deleted task ${taskId} and removed from schedules`);

    res.json({ message: 'Task deleted', id: taskId });
  } catch (error) {
    next(error);
  }
});

export { router as taskRoutes };
