/**
 * Constraint routes
 * Handles CRUD operations for user constraints (caregiving, personal, etc.)
 */

import { Router } from 'express';
import { authenticateToken, AuthRequest } from '../middleware/auth';
import { getCollection } from '../db/init';
import { toObjectId, toStringId } from '../db/mongodb';
import { z } from 'zod';

const router = Router();
router.use(authenticateToken);

const createConstraintSchema = z.object({
  type: z.enum(['caregiving', 'personal', 'medical', 'other']),
  startTime: z.string().transform((str) => new Date(str)),
  endTime: z.string().transform((str) => new Date(str)),
  description: z.string().optional(),
  isRecurring: z.boolean().default(false),
  recurrencePattern: z.string().optional(),
});

// Get all user constraints
router.get('/', async (req: AuthRequest, res, next) => {
  try {
    const constraintsCollection = await getCollection('constraints');
    const constraints = await constraintsCollection
      .find({ userId: req.userId! })
      .sort({ startTime: -1 })
      .toArray();

    const formatted = constraints.map((c: any) => ({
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

    res.json({ constraints: formatted });
  } catch (error) {
    next(error);
  }
});

// Get constraint by ID
router.get('/:id', async (req: AuthRequest, res, next) => {
  try {
    const constraintsCollection = await getCollection('constraints');
    const constraint = await constraintsCollection.findOne({
      _id: toObjectId(req.params.id),
      userId: req.userId!,
    });

    if (!constraint) {
      return res.status(404).json({ error: 'Constraint not found' });
    }

    res.json({
      constraint: {
        id: toStringId(constraint._id),
        userId: constraint.userId,
        type: constraint.type,
        startTime: constraint.startTime,
        endTime: constraint.endTime,
        description: constraint.description,
        isRecurring: constraint.isRecurring,
        recurrencePattern: constraint.recurrencePattern,
        createdAt: constraint.createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
});

// Create new constraint
router.post('/', async (req: AuthRequest, res, next) => {
  try {
    const data = createConstraintSchema.parse(req.body);
    const constraintsCollection = await getCollection('constraints');

    const result = await constraintsCollection.insertOne({
      userId: req.userId!,
      type: data.type,
      startTime: data.startTime,
      endTime: data.endTime,
      description: data.description,
      isRecurring: data.isRecurring,
      recurrencePattern: data.recurrencePattern,
      createdAt: new Date(),
    });

    const constraint = await constraintsCollection.findOne({ _id: result.insertedId });

    res.status(201).json({
      constraint: {
        id: toStringId(constraint!._id),
        userId: constraint!.userId,
        type: constraint!.type,
        startTime: constraint!.startTime,
        endTime: constraint!.endTime,
        description: constraint!.description,
        isRecurring: constraint!.isRecurring,
        recurrencePattern: constraint!.recurrencePattern,
        createdAt: constraint!.createdAt,
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation error', details: error.errors });
    }
    next(error);
  }
});

// Update constraint
router.patch('/:id', async (req: AuthRequest, res, next) => {
  try {
    const data = createConstraintSchema.partial().parse(req.body);
    const constraintsCollection = await getCollection('constraints');

    const updateData: any = {};
    if (data.type !== undefined) updateData.type = data.type;
    if (data.startTime !== undefined) updateData.startTime = data.startTime;
    if (data.endTime !== undefined) updateData.endTime = data.endTime;
    if (data.description !== undefined) updateData.description = data.description;
    if (data.isRecurring !== undefined) updateData.isRecurring = data.isRecurring;
    if (data.recurrencePattern !== undefined) updateData.recurrencePattern = data.recurrencePattern;

    const result = await constraintsCollection.findOneAndUpdate(
      { _id: toObjectId(req.params.id), userId: req.userId! },
      { $set: updateData },
      { returnDocument: 'after' }
    );

    if (!result) {
      return res.status(404).json({ error: 'Constraint not found' });
    }

    res.json({
      constraint: {
        id: toStringId(result._id),
        userId: result.userId,
        type: result.type,
        startTime: result.startTime,
        endTime: result.endTime,
        description: result.description,
        isRecurring: result.isRecurring,
        recurrencePattern: result.recurrencePattern,
        createdAt: result.createdAt,
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation error', details: error.errors });
    }
    next(error);
  }
});

// Delete constraint
router.delete('/:id', async (req: AuthRequest, res, next) => {
  try {
    const constraintsCollection = await getCollection('constraints');
    const result = await constraintsCollection.findOneAndDelete({
      _id: toObjectId(req.params.id),
      userId: req.userId!,
    });

    if (!result) {
      return res.status(404).json({ error: 'Constraint not found' });
    }

    res.json({ message: 'Constraint deleted', id: toStringId(result._id) });
  } catch (error) {
    next(error);
  }
});

export { router as constraintRoutes };
