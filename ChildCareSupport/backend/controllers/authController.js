const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');

// Validation helper functions
const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

const validatePassword = (password) => {
  return password && password.length >= 6;
};

// In-Memory Database Helper Functions
const findUserByEmailInMemory = (email) => {
  return global.inMemoryDB.users.find(u => u.email === email);
};

const findUserByIdInMemory = (id) => {
  return global.inMemoryDB.users.find(u => u.id === id);
};

const createUserInMemory = (userData) => {
  try {
    console.log('Creating in-memory user with data:', { name: userData.name, email: userData.email });
    const newUser = {
      id: crypto.randomBytes(12).toString('hex'),
      ...userData,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    console.log('User object created:', { id: newUser.id, email: newUser.email });
    
    if (!global.inMemoryDB) {
      console.error('❌ CRITICAL: global.inMemoryDB is not defined!');
      throw new Error('In-memory database not initialized');
    }
    
    if (!Array.isArray(global.inMemoryDB.users)) {
      console.error('❌ CRITICAL: global.inMemoryDB.users is not an array!');
      throw new Error('In-memory database users array not initialized');
    }
    
    console.log('Current users in memory before push:', global.inMemoryDB.users.length);
    global.inMemoryDB.users.push(newUser);
    console.log('User pushed to array. Total users now:', global.inMemoryDB.users.length);
    
    return newUser;
  } catch (error) {
    console.error('❌ Error creating in-memory user:', error.message);
    throw error;
  }
};

exports.register = async (req, res) => {
  try {
    console.log('📝 Registration request received');
    console.log('Request body:', JSON.stringify(req.body, null, 2));
    
    const { name, email, password, organization, location, profile } = req.body;

    // Validation
    if (!name || !name.trim()) {
      console.log('❌ Validation failed: Name is required');
      return res.status(400).json({ message: 'Name is required' });
    }

    if (!email || !validateEmail(email)) {
      console.log('❌ Validation failed: Valid email is required');
      return res.status(400).json({ message: 'Valid email is required' });
    }

    if (!password || !validatePassword(password)) {
      console.log('❌ Validation failed: Password must be at least 6 characters');
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    if (!organization || !organization.trim()) {
      console.log('❌ Validation failed: Organization is required');
      return res.status(400).json({ message: 'Organization is required' });
    }

    if (!location || !location.address || !location.address.trim()) {
      console.log('❌ Validation failed: Location is required');
      return res.status(400).json({ message: 'Location is required' });
    }

    console.log('✅ All validations passed');

    // Hash password
    console.log('🔐 Hashing password...');
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    console.log('✅ Password hashed successfully');

    let newUser;

    if (global.usingMongoDB) {
      console.log('📊 Using MongoDB for user creation');
      // Check if user exists in MongoDB
      const existingUser = await User.findOne({ email });
      if (existingUser) {
        console.log('❌ User already exists:', email);
        return res.status(400).json({ message: 'User with this email already exists' });
      }

      // Create user in MongoDB
      const user = new User({
        name,
        email,
        password: hashedPassword,
        organization,
        location,
        profile: profile || { phone: '', numberOfChildren: 0 }
      });

      newUser = await user.save();
      console.log('✅ User saved to MongoDB:', newUser._id);
    } else {
      console.log('📦 Using in-memory database for user creation');
      // Check if user exists in memory
      const existingUser = findUserByEmailInMemory(email);
      if (existingUser) {
        console.log('❌ User already exists:', email);
        return res.status(400).json({ message: 'User with this email already exists' });
      }

      // Create user in memory
      newUser = createUserInMemory({
        name,
        email,
        password: hashedPassword,
        organization,
        location,
        profile: profile || { phone: '', numberOfChildren: 0 },
        role: 'employee'
      });
      console.log('✅ User created in memory:', newUser.id);
    }

    // Create token
    console.log('🔑 Creating JWT token...');
    const token = jwt.sign(
      { userId: newUser._id || newUser.id },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );
    console.log('✅ JWT token created successfully');

    console.log('✅ Registration successful! Sending response...');
    res.status(201).json({
      success: true,
      token,
      user: {
        id: newUser._id || newUser.id,
        name: newUser.name,
        email: newUser.email,
        organization: newUser.organization,
        role: newUser.role || 'employee'
      }
    });
  } catch (error) {
    console.error('❌ Registration error:', error);
    console.error('Error stack:', error.stack);
    console.error('Error message:', error.message);
    res.status(500).json({ 
      message: 'Server error', 
      error: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validation
    if (!email || !validateEmail(email)) {
      return res.status(400).json({ message: 'Valid email is required' });
    }

    if (!password) {
      return res.status(400).json({ message: 'Password is required' });
    }

    let user;

    if (global.usingMongoDB) {
      // Find user in MongoDB
      user = await User.findOne({ email });
      if (!user) {
        return res.status(401).json({ message: 'Invalid email or password' });
      }

      // Check password
      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return res.status(401).json({ message: 'Invalid email or password' });
      }
    } else {
      // Find user in memory
      user = findUserByEmailInMemory(email);
      if (!user) {
        return res.status(401).json({ message: 'Invalid email or password' });
      }

      // Check password
      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return res.status(401).json({ message: 'Invalid email or password' });
      }
    }

    // Create token
    const token = jwt.sign(
      { userId: user._id || user.id },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      success: true,
      token,
      user: {
        id: user._id || user.id,
        name: user.name,
        email: user.email,
        organization: user.organization,
        role: user.role || 'employee',
        location: user.location
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getProfile = async (req, res) => {
  try {
    let user;

    if (global.usingMongoDB) {
      user = await User.findById(req.userId).select('-password');
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }
    } else {
      user = findUserByIdInMemory(req.userId);
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }
      // Remove password from response
      const { password, ...userWithoutPassword } = user;
      user = userWithoutPassword;
    }

    res.json({
      success: true,
      user
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const updates = req.body;
    delete updates.password; // Don't allow password update through this route
    delete updates.email; // Don't allow email update

    let user;

    if (global.usingMongoDB) {
      user = await User.findByIdAndUpdate(
        req.userId,
        { $set: updates },
        { new: true, runValidators: true }
      ).select('-password');
    } else {
      // Update user in memory
      user = findUserByIdInMemory(req.userId);
      if (user) {
        Object.assign(user, updates);
        user.updatedAt = new Date();
        const { password, ...userWithoutPassword } = user;
        user = userWithoutPassword;
      }
    }

    res.json({
      success: true,
      user
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};