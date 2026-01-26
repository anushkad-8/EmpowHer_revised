const mongoose = require('mongoose');

const childcareRequestSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  childDetails: {
    age: {
      type: Number,
      required: true
    },
    specialNeeds: String,
    medicalConditions: String,
    allergies: String
  },
  preferences: {
    type: {
      type: [String],
      default: []
    },
    caregiverGender: String,
    languages: {
      type: [String],
      default: []
    },
    location: {
      maxDistance: {
        type: Number,
        default: 10
      },
      preferredAreas: {
        type: [String],
        default: []
      }
    },
    schedule: {
      days: {
        type: [String],
        default: []
      },
      hours: {
        start: {
          type: String,
          default: '08:00'
        },
        end: {
          type: String,
          default: '18:00'
        }
      }
    },
    budget: {
      min: {
        type: Number,
        default: 0
      },
      max: {
        type: Number,
        default: 50000
      }
    }
  },
  urgency: {
    type: String,
    enum: ['immediate', 'within-week', 'within-month', 'flexible'],
    default: 'flexible'
  },
  status: {
    type: String,
    enum: ['pending', 'matched', 'in-progress', 'completed', 'cancelled'],
    default: 'pending'
  },
  aiAnalysis: {
    recommendations: [{
      providerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'ChildcareProvider'
      },
      matchScore: Number,
      reasons: [String]
    }],
    insights: String,
    generatedAt: Date
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('ChildcareRequest', childcareRequestSchema);