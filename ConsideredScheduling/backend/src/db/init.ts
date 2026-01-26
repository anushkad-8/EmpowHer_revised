/**
 * Database initialization and connection setup
 * MongoDB connection and collection setup
 */

import { MongoClient, Db, Collection } from 'mongodb';
import { createClient } from 'redis';

let client: MongoClient | null = null;
let db: Db | null = null;

export async function getDatabase(): Promise<Db> {
  if (!db) {
    const mongoUrl = process.env.MONGODB_URL || 
      `mongodb://${process.env.DB_HOST || 'localhost'}:${process.env.DB_PORT || '27017'}/${process.env.DB_NAME || 'ai_scheduling'}`;
    
    client = new MongoClient(mongoUrl);
    await client.connect();
    db = client.db(process.env.DB_NAME || 'ai_scheduling');
    console.log('✅ MongoDB connected');
  }
  return db;
}

let redisClient: ReturnType<typeof createClient> | null = null;

export async function getRedisClient() {
  if (!redisClient) {
    redisClient = createClient({
      socket: {
        host: process.env.REDIS_HOST || 'localhost',
        port: parseInt(process.env.REDIS_PORT || '6379'),
      },
      password: process.env.REDIS_PASSWORD || undefined,
    });
    
    redisClient.on('error', (err) => console.error('Redis Client Error', err));
    await redisClient.connect();
    console.log('✅ Redis connected');
  }
  return redisClient;
}

export async function initializeDatabase() {
  try {
    const database = await getDatabase();
    
    // Create collections and indexes
    await createCollections(database);
    
    // Initialize Redis (optional)
    if (process.env.REDIS_HOST) {
      await getRedisClient();
    }
  } catch (error) {
    console.error('Database initialization error:', error);
    throw error;
  }
}

async function createCollections(database: Db) {
  // Users collection
  const users = database.collection('users');
  await users.createIndex({ email: 1 }, { unique: true });
  await users.createIndex({ role: 1 });

  // Energy preferences collection
  const energyPrefs = database.collection('energy_preferences');
  await energyPrefs.createIndex({ userId: 1, dayOfWeek: 1, timeSlot: 1 }, { unique: true });
  await energyPrefs.createIndex({ userId: 1 });

  // Constraints collection
  const constraints = database.collection('constraints');
  await constraints.createIndex({ userId: 1, startTime: 1, endTime: 1 });
  await constraints.createIndex({ userId: 1 });

  // Tasks collection
  const tasks = database.collection('tasks');
  await tasks.createIndex({ userId: 1, createdAt: -1 });
  await tasks.createIndex({ userId: 1 });

  // Schedules collection
  const schedules = database.collection('schedules');
  await schedules.createIndex({ userId: 1, weekStart: 1, weekEnd: 1 });
  await schedules.createIndex({ userId: 1 });

  // Schedule slots collection
  const scheduleSlots = database.collection('schedule_slots');
  await scheduleSlots.createIndex({ scheduleId: 1 });
  await scheduleSlots.createIndex({ taskId: 1 });

  // AI suggestions collection
  const aiSuggestions = database.collection('ai_suggestions');
  await aiSuggestions.createIndex({ scheduleId: 1, createdAt: -1 });
  await aiSuggestions.createIndex({ scheduleId: 1 });

  console.log('✅ Database collections and indexes created/verified');
}

// Helper function to get a collection
export async function getCollection<T = any>(name: string): Promise<Collection<T>> {
  const database = await getDatabase();
  return database.collection<T>(name);
}

// Export db for backward compatibility (will be a function call)
export { getDatabase as db };
