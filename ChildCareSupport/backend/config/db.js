const mongoose = require('mongoose');

// In-memory fallback database - MUST be initialized before anything else
console.log('🔧 Initializing in-memory database...');
global.inMemoryDB = {
  users: [],
  childcare: [],
  matches: []
};
global.usingMongoDB = false;
console.log('✅ In-memory database initialized');

const connectDB = async () => {
  try {
    console.log('🔗 Attempting MongoDB connection to:', process.env.MONGO_URI);
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 5000
    });
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    global.usingMongoDB = true;
  } catch (error) {
    console.error(`⚠️  MongoDB connection failed: ${error.message}`);
    console.log('📦 Using in-memory database fallback for this session');
    console.log('💡 Data will NOT persist after restart');
    global.usingMongoDB = false;
    console.log('Current in-memory DB status:', {
      initialized: !!global.inMemoryDB,
      users: global.inMemoryDB?.users?.length || 0,
      usingMongoDB: global.usingMongoDB
    });
  }
};

module.exports = connectDB;