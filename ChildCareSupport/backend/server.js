const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const errorHandler = require('./middleware/errorHandler');

// Load env vars
dotenv.config();

// Connect to database (with fallback)
console.log('🚀 Starting ChildCareSupport Backend...');
connectDB();

const app = express();

// Middleware
app.use(cors({
  origin: '*',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Verify database setup before handling requests
app.use((req, res, next) => {
  if (!global.inMemoryDB) {
    console.error('❌ CRITICAL: global.inMemoryDB is undefined!');
    return res.status(500).json({ error: 'Database not initialized' });
  }
  next();
});

// Add request logging with more detail
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.path} - Status: ${res.statusCode} - ${duration}ms`);
  });
  next();
});

// Test connectivity endpoint
app.get('/api/test', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'Backend is reachable',
    timestamp: new Date().toISOString(),
    database: {
      usingMongoDB: global.usingMongoDB,
      inMemoryUsersCount: global.inMemoryDB?.users?.length || 0
    }
  });
});

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/childcare', require('./routes/childcare'));
app.use('/api/matching', require('./routes/matching'));

// Health check
app.get('/health', (req, res) => {
  const dbStatus = global.usingMongoDB ? 'MongoDB' : 'In-Memory (Demo)';
  res.json({ 
    status: 'OK', 
    message: 'Server is running',
    database: dbStatus
  });
});

// Status endpoint
app.get('/api/status', (req, res) => {
  const dbStatus = global.usingMongoDB 
    ? '✅ MongoDB Connected' 
    : '📦 Using In-Memory Database (data will NOT persist after restart)';
  res.json({ 
    status: 'Running',
    database: dbStatus,
    message: 'ChildCare Support API'
  });
});

// 404 handler
app.use((req, res) => {
  console.log('404 - Route not found:', req.method, req.path);
  res.status(404).json({ message: 'Route not found' });
});

// Error handler
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  const dbStatus = global.usingMongoDB ? '✅ MongoDB' : '📦 In-Memory DB';
  console.log(`\n🚀 Server running on port ${PORT}`);
  console.log(`📊 Database: ${dbStatus}`);
  console.log(`📍 Health Check: http://localhost:${PORT}/health`);
  console.log(`📍 Test Endpoint: http://localhost:${PORT}/api/test`);
  console.log(`📍 Status Endpoint: http://localhost:${PORT}/api/status\n`);
});