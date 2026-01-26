/**
 * Main entry point for the AI Flexible Scheduling backend API
 * Express server with routes for schedules, tasks, constraints, and AI optimization
 */

import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { scheduleRoutes } from './routes/schedule.routes';
import { taskRoutes } from './routes/task.routes';
import { constraintRoutes } from './routes/constraint.routes';
import { aiRoutes } from './routes/ai.routes';
import { authRoutes } from './routes/auth.routes';
import { energyRoutes } from './routes/energy.routes';
import { conflictRoutes } from './routes/conflict.routes';
import { analyticsRoutes } from './routes/analytics.routes';
import { errorHandler } from './middleware/errorHandler';
import { initializeDatabase } from './db/init';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/schedules', scheduleRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/constraints', constraintRoutes);
app.use('/api/energy-preferences', energyRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/conflicts', conflictRoutes);
app.use('/api/analytics', analyticsRoutes);

// Error handling
app.use(errorHandler);

// Initialize database and start server
async function start() {
  try {
    // Try to initialize database, but don't fail if it's not available
    try {
      await initializeDatabase();
      console.log('📊 Database connected');
    } catch (dbError) {
      console.warn('⚠️  Database not available, running in demo mode');
    }
    
    app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
      console.log(`📅 AI Flexible Scheduling API ready`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

start();
