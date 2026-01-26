const mongoose = require('mongoose');

const matchSchema = new mongoose.Schema({
  requestId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ChildcareRequest',
    required: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  providerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ChildcareProvider',
    required: true
  },
  matchScore: {
    type: Number,
    required: true,
    min: 0,
    max: 100
  },
  matchFactors: {
    location: Number,
    trustScore: Number,
    availability: Number,
    ageCompatibility: Number,
    budget: Number,
    preferences: Number
  },
  status: {
    type: String,
    enum: ['suggested', 'contacted', 'interviewing', 'accepted', 'rejected'],
    default: 'suggested'
  },
  notes: String,
  contactedAt: Date,
  decidedAt: Date
}, {
  timestamps: true
});

module.exports = mongoose.model('Match', matchSchema);