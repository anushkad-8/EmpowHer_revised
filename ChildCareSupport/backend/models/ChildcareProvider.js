const mongoose = require('mongoose');

const childcareProviderSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  type: {
    type: String,
    enum: ['daycare', 'nanny', 'babysitter', 'after-school', 'shared-care'],
    required: true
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
      type: [Number],
      required: true
    },
    address: {
      type: String,
      required: true
    }
  },
  contact: {
    phone: String,
    email: String,
    website: String
  },
  details: {
    capacity: Number,
    ageRange: {
      min: Number,
      max: Number
    },
    operatingHours: {
      start: String,
      end: String
    },
    daysAvailable: [String],
    priceRange: {
      min: Number,
      max: Number,
      currency: {
        type: String,
        default: 'INR'
      }
    },
    languages: [String],
    specializations: [String]
  },
  verification: {
    isVerified: {
      type: Boolean,
      default: false
    },
    verifiedBy: String,
    verificationDate: Date,
    documents: [String],
    backgroundCheck: {
      completed: Boolean,
      date: Date
    }
  },
  trustScore: {
    overall: {
      type: Number,
      default: 0,
      min: 0,
      max: 100
    },
    factors: {
      verification: Number,
      experience: Number,
      reviews: Number,
      certifications: Number
    }
  },
  ratings: {
    average: {
      type: Number,
      default: 0
    },
    count: {
      type: Number,
      default: 0
    },
    reviews: [{
      userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      rating: Number,
      comment: String,
      date: Date
    }]
  },
  amenities: [String],
  certifications: [String],
  experience: {
    years: Number,
    description: String
  },
  photos: [String],
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

childcareProviderSchema.index({ location: '2dsphere' });
childcareProviderSchema.index({ organization: 1 });
childcareProviderSchema.index({ 'trustScore.overall': -1 });

module.exports = mongoose.model('ChildcareProvider', childcareProviderSchema);