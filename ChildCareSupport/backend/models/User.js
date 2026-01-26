const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true,
    unique: true
  },
  password: {
    type: String,
    required: true
  },
  role: {
    type: String,
    enum: ['employee', 'admin'],
    default: 'employee'
  },
  organization: {
    type: String,
    required: true
  },
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      default: [73.8567, 18.5204] // Default to Pune
    },
    address: {
      type: String,
      default: 'Pune, Maharashtra, India'
    }
  },
  profile: {
    phone: String,
    emergencyContact: String,
    numberOfChildren: {
      type: Number,
      default: 0
    },
    childrenAges: [Number]
  }
}, {
  timestamps: true
});

userSchema.index({ location: '2dsphere' });

module.exports = mongoose.model('User', userSchema);