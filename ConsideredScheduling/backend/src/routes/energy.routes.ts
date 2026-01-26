/**
 * Energy Preferences routes
 * Handles CRUD operations for energy preferences
 */

import { Router } from 'express';
import { authenticateToken, AuthRequest } from '../middleware/auth';
import { getCollection } from '../db/init';
import { toObjectId, toStringId } from '../db/mongodb';
import { z } from 'zod';

const router = Router();
router.use(authenticateToken);

const createEnergyPrefSchema = z.object({
  dayOfWeek: z.number().int().min(0).max(6),
  timeSlot: z.string(),
  preferredEnergyLevel: z.enum(['high', 'medium', 'low', 'variable']),
  label: z.string().optional(),
});

// Get all user energy preferences
router.get('/', async (req: AuthRequest, res, next) => {
  try {
    const energyPrefsCollection = await getCollection('energy_preferences');
    const prefs = await energyPrefsCollection
      .find({ userId: req.userId! })
      .sort({ dayOfWeek: 1, timeSlot: 1 })
      .toArray();

    const formatted = prefs.map((p: any) => ({
      id: toStringId(p._id),
      userId: p.userId,
      dayOfWeek: p.dayOfWeek,
      timeSlot: p.timeSlot,
      preferredEnergyLevel: p.preferredEnergyLevel,
      label: p.label,
    }));

    res.json({ energyPreferences: formatted });
  } catch (error) {
    next(error);
  }
});

// Create energy preference
router.post('/', async (req: AuthRequest, res, next) => {
  try {
    const data = createEnergyPrefSchema.parse(req.body);
    const energyPrefsCollection = await getCollection('energy_preferences');

    const result = await energyPrefsCollection.insertOne({
      userId: req.userId!,
      dayOfWeek: data.dayOfWeek,
      timeSlot: data.timeSlot,
      preferredEnergyLevel: data.preferredEnergyLevel,
      label: data.label,
      createdAt: new Date(),
    });

    const pref = await energyPrefsCollection.findOne({ _id: result.insertedId });

    res.status(201).json({
      energyPreference: {
        id: toStringId(pref!._id),
        userId: pref!.userId,
        dayOfWeek: pref!.dayOfWeek,
        timeSlot: pref!.timeSlot,
        preferredEnergyLevel: pref!.preferredEnergyLevel,
        label: pref!.label,
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation error', details: error.errors });
    }
    next(error);
  }
});

// Delete energy preference
router.delete('/:id', async (req: AuthRequest, res, next) => {
  try {
    const energyPrefsCollection = await getCollection('energy_preferences');
    const result = await energyPrefsCollection.findOneAndDelete({
      _id: toObjectId(req.params.id),
      userId: req.userId!,
    });

    if (!result) {
      return res.status(404).json({ error: 'Energy preference not found' });
    }

    res.json({ message: 'Energy preference deleted', id: toStringId(result._id) });
  } catch (error) {
    next(error);
  }
});

export { router as energyRoutes };
