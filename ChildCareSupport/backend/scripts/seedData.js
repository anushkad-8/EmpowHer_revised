const mongoose = require('mongoose');
const dotenv = require('dotenv');
const ChildcareProvider = require('../models/ChildcareProvider');
const trustScoreService = require('../services/trustScoreService');

dotenv.config();

const sampleProviders = [
  {
    name: "Little Stars Daycare",
    type: "daycare",
    organization: "TechCorp",
    location: {
      type: "Point",
      coordinates: [73.8567, 18.5204],
      address: "123 Koregaon Park, Pune, Maharashtra 411001"
    },
    contact: {
      phone: "+91 9876543210",
      email: "contact@littlestars.com",
      website: "www.littlestars.com"
    },
    details: {
      capacity: 30,
      ageRange: { min: 1, max: 5 },
      operatingHours: { start: "07:00", end: "19:00" },
      daysAvailable: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      priceRange: { min: 12000, max: 18000, currency: "INR" },
      languages: ["English", "Hindi", "Marathi"],
      specializations: ["Montessori", "Early Learning", "Music & Arts"]
    },
    verification: {
      isVerified: true,
      verifiedBy: "TechCorp HR",
      verificationDate: new Date("2024-01-15"),
      backgroundCheck: { completed: true, date: new Date("2024-01-10") }
    },
    ratings: {
      average: 4.8,
      count: 45,
      reviews: [
        {
          rating: 5,
          comment: "Excellent care! My daughter loves going there every day.",
          date: new Date("2024-10-15")
        },
        {
          rating: 4,
          comment: "Good facilities and caring staff. Highly recommended.",
          date: new Date("2024-09-20")
        }
      ]
    },
    amenities: ["Indoor Play Area", "CCTV Surveillance", "Meals Included", "Transport Available"],
    certifications: ["ISO Certified", "First Aid Trained", "Child Safety Certified"],
    experience: {
      years: 8,
      description: "Established in 2016, we have been providing quality childcare with a focus on holistic development."
    },
    isActive: true
  },
  {
    name: "Sunshine Nannies",
    type: "nanny",
    organization: "TechCorp",
    location: {
      type: "Point",
      coordinates: [73.8567, 18.5304],
      address: "456 Viman Nagar, Pune, Maharashtra 411014"
    },
    contact: {
      phone: "+91 9876543211",
      email: "info@sunshinenannies.com"
    },
    details: {
      capacity: 1,
      ageRange: { min: 0, max: 12 },
      operatingHours: { start: "08:00", end: "20:00" },
      daysAvailable: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
      priceRange: { min: 15000, max: 25000, currency: "INR" },
      languages: ["English", "Hindi"],
      specializations: ["Newborn Care", "Special Needs", "Tutoring"]
    },
    verification: {
      isVerified: true,
      verifiedBy: "TechCorp HR",
      verificationDate: new Date("2024-02-20"),
      backgroundCheck: { completed: true, date: new Date("2024-02-15") }
    },
    ratings: {
      average: 4.9,
      count: 62,
      reviews: [
        {
          rating: 5,
          comment: "The nanny was professional, caring, and my kids loved her!",
          date: new Date("2024-11-01")
        }
      ]
    },
    amenities: ["Background Verified", "CPR Certified", "Experience with Newborns"],
    certifications: ["Childcare Certification", "CPR & First Aid", "Police Verification"],
    experience: {
      years: 12,
      description: "Professional nanny service with trained and verified caregivers."
    },
    isActive: true
  },
  {
    name: "Happy Kids After-School",
    type: "after-school",
    organization: "TechCorp",
    location: {
      type: "Point",
      coordinates: [73.8467, 18.5104],
      address: "789 Baner Road, Pune, Maharashtra 411045"
    },
    contact: {
      phone: "+91 9876543212",
      email: "contact@happykids.com"
    },
    details: {
      capacity: 25,
      ageRange: { min: 5, max: 12 },
      operatingHours: { start: "14:00", end: "19:00" },
      daysAvailable: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      priceRange: { min: 8000, max: 12000, currency: "INR" },
      languages: ["English", "Hindi", "Marathi"],
      specializations: ["Homework Help", "Sports Activities", "Arts & Crafts"]
    },
    verification: {
      isVerified: true,
      verifiedBy: "TechCorp HR",
      verificationDate: new Date("2024-03-10"),
      backgroundCheck: { completed: true, date: new Date("2024-03-05") }
    },
    ratings: {
      average: 4.6,
      count: 38,
      reviews: [
        {
          rating: 5,
          comment: "Great program! My son enjoys the activities and learns a lot.",
          date: new Date("2024-10-28")
        }
      ]
    },
    amenities: ["Homework Support", "Outdoor Activities", "Snacks Provided", "Safe Environment"],
    certifications: ["Child Safety Certified", "Teaching Certified"],
    experience: {
      years: 5,
      description: "Providing engaging after-school programs focusing on learning and fun."
    },
    isActive: true
  },
  {
    name: "Care & Share Community",
    type: "shared-care",
    organization: "TechCorp",
    location: {
      type: "Point",
      coordinates: [73.8667, 18.5404],
      address: "321 Hinjewadi Phase 1, Pune, Maharashtra 411057"
    },
    contact: {
      phone: "+91 9876543213",
      email: "info@careshare.com"
    },
    details: {
      capacity: 10,
      ageRange: { min: 2, max: 8 },
      operatingHours: { start: "09:00", end: "17:00" },
      daysAvailable: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      priceRange: { min: 6000, max: 10000, currency: "INR" },
      languages: ["English", "Hindi"],
      specializations: ["Group Play", "Social Skills", "Collaborative Learning"]
    },
    verification: {
      isVerified: true,
      verifiedBy: "TechCorp HR",
      verificationDate: new Date("2024-04-12"),
      backgroundCheck: { completed: true, date: new Date("2024-04-08") }
    },
    ratings: {
      average: 4.7,
      count: 28,
      reviews: [
        {
          rating: 5,
          comment: "Wonderful community! Parents help each other and kids have fun together.",
          date: new Date("2024-11-05")
        }
      ]
    },
    amenities: ["Parent Involvement", "Flexible Scheduling", "Community Events"],
    certifications: ["Child Safety Training"],
    experience: {
      years: 3,
      description: "Community-based shared childcare where parents collaborate."
    },
    isActive: true
  },
  {
    name: "Tiny Tots Care Center",
    type: "daycare",
    organization: "TechCorp",
    location: {
      type: "Point",
      coordinates: [73.8367, 18.5004],
      address: "555 Kothrud, Pune, Maharashtra 411038"
    },
    contact: {
      phone: "+91 9876543214",
      email: "contact@tinytots.com"
    },
    details: {
      capacity: 40,
      ageRange: { min: 0, max: 6 },
      operatingHours: { start: "06:30", end: "20:00" },
      daysAvailable: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
      priceRange: { min: 10000, max: 16000, currency: "INR" },
      languages: ["English", "Hindi", "Marathi"],
      specializations: ["Infant Care", "Toddler Programs", "Preschool Prep"]
    },
    verification: {
      isVerified: true,
      verifiedBy: "TechCorp HR",
      verificationDate: new Date("2024-01-25"),
      backgroundCheck: { completed: true, date: new Date("2024-01-20") }
    },
    ratings: {
      average: 4.5,
      count: 52,
      reviews: [
        {
          rating: 4,
          comment: "Good facilities and caring staff. My baby is happy here.",
          date: new Date("2024-10-22")
        }
      ]
    },
    amenities: ["Extended Hours", "Infant Care Specialists", "Nutritious Meals", "Learning Programs"],
    certifications: ["State Licensed", "Infant CPR Certified", "Hygiene Certified"],
    experience: {
      years: 10,
      description: "Decade of experience in infant and toddler care with trained professionals."
    },
    isActive: true
  },
  // Additional Providers with unique locations
  {
    name: "Rainbow Kids Daycare",
    type: "daycare",
    organization: "TechCorp",
    location: {
      type: "Point",
      coordinates: [73.8967, 18.5362],
      address: "222 Koregaon Park, Pune, Maharashtra 411001"
    },
    contact: {
      phone: "+91 9876543215",
      email: "info@rainbowkids.com"
    },
    details: {
      capacity: 40,
      ageRange: { min: 2, max: 6 },
      operatingHours: { start: "06:30", end: "20:00" },
      daysAvailable: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
      priceRange: { min: 10000, max: 15000, currency: "INR" },
      languages: ["English", "Hindi"],
      specializations: ["Play-based Learning", "Creative Arts", "Outdoor Activities"]
    },
    verification: {
      isVerified: true,
      verifiedBy: "TechCorp HR",
      verificationDate: new Date("2024-02-15"),
      backgroundCheck: { completed: true, date: new Date("2024-02-10") }
    },
    ratings: {
      average: 4.6,
      count: 38,
      reviews: []
    },
    amenities: ["Outdoor Play Area", "Library", "Dance Classes", "Swimming Pool"],
    certifications: ["State Licensed", "CPR Certified"],
    experience: {
      years: 6,
      description: "Nurturing young minds with creative learning approaches."
    },
    isActive: true
  },
  {
    name: "Bright Beginnings Center",
    type: "daycare",
    organization: "TechCorp",
    location: {
      type: "Point",
      coordinates: [73.9197, 18.5679],
      address: "333 Viman Nagar, Pune, Maharashtra 411014"
    },
    contact: {
      phone: "+91 9876543216",
      email: "hello@brightbeginnings.com"
    },
    details: {
      capacity: 25,
      ageRange: { min: 1, max: 4 },
      operatingHours: { start: "07:30", end: "18:30" },
      daysAvailable: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      priceRange: { min: 13000, max: 19000, currency: "INR" },
      languages: ["English", "Marathi"],
      specializations: ["Infant Care", "Toddler Development", "Pre-school Prep"]
    },
    verification: {
      isVerified: true,
      verifiedBy: "TechCorp HR",
      verificationDate: new Date("2024-03-01"),
      backgroundCheck: { completed: true, date: new Date("2024-02-25") }
    },
    ratings: {
      average: 4.9,
      count: 52,
      reviews: []
    },
    amenities: ["AC Classrooms", "CCTV", "Nutritionist-planned Meals"],
    certifications: ["Infant Care Certified", "Pediatric First Aid"],
    experience: {
      years: 10,
      description: "A decade of excellence in early childhood education."
    },
    isActive: true
  },
  {
    name: "Angel Care Nannies",
    type: "nanny",
    organization: "TechCorp",
    location: {
      type: "Point",
      coordinates: [73.7797, 18.5590],
      address: "444 Baner Road, Pune, Maharashtra 411045"
    },
    contact: {
      phone: "+91 9876543217",
      email: "hello@angelcare.com"
    },
    details: {
      capacity: 1,
      ageRange: { min: 0, max: 10 },
      operatingHours: { start: "07:00", end: "21:00" },
      daysAvailable: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
      priceRange: { min: 18000, max: 30000, currency: "INR" },
      languages: ["English", "Hindi", "Marathi"],
      specializations: ["Infant Care", "Homework Help", "Meal Preparation"]
    },
    verification: {
      isVerified: true,
      verifiedBy: "TechCorp HR",
      verificationDate: new Date("2024-03-20"),
      backgroundCheck: { completed: true, date: new Date("2024-03-15") }
    },
    ratings: {
      average: 5.0,
      count: 28,
      reviews: []
    },
    amenities: ["Live-in Option", "Trained Professionals", "Medical Knowledge"],
    certifications: ["Certified Nanny", "First Aid", "Background Check"],
    experience: {
      years: 15,
      description: "Premium nanny placement service with experienced caregivers."
    },
    isActive: true
  },
  {
    name: "QuickCare Babysitters",
    type: "babysitter",
    organization: "TechCorp",
    location: {
      type: "Point",
      coordinates: [73.8078, 18.5074],
      address: "555 Kothrud, Pune, Maharashtra 411038"
    },
    contact: {
      phone: "+91 9876543218",
      email: "book@quickcare.com"
    },
    details: {
      capacity: 1,
      ageRange: { min: 1, max: 10 },
      operatingHours: { start: "17:00", end: "23:00" },
      daysAvailable: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
      priceRange: { min: 300, max: 600, currency: "INR" },
      languages: ["English", "Hindi"],
      specializations: ["Evening Care", "Date Night", "Emergency Backup"]
    },
    verification: {
      isVerified: true,
      verifiedBy: "TechCorp HR",
      verificationDate: new Date("2024-04-01"),
      backgroundCheck: { completed: true, date: new Date("2024-03-28") }
    },
    ratings: {
      average: 4.4,
      count: 89,
      reviews: []
    },
    amenities: ["On-demand Booking", "Vetted Sitters", "Same-day Availability"],
    certifications: ["Background Checked", "CPR Trained"],
    experience: {
      years: 4,
      description: "Reliable babysitting services when you need them most."
    },
    isActive: true
  },
  {
    name: "Learn & Play After-School Club",
    type: "after-school",
    organization: "TechCorp",
    location: {
      type: "Point",
      coordinates: [73.9297, 18.5089],
      address: "666 Hadapsar, Pune, Maharashtra 411028"
    },
    contact: {
      phone: "+91 9876543219",
      email: "info@learnplay.com"
    },
    details: {
      capacity: 30,
      ageRange: { min: 6, max: 14 },
      operatingHours: { start: "13:30", end: "18:30" },
      daysAvailable: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      priceRange: { min: 9000, max: 14000, currency: "INR" },
      languages: ["English", "Hindi"],
      specializations: ["STEM Activities", "Coding Classes", "Robotics"]
    },
    verification: {
      isVerified: true,
      verifiedBy: "TechCorp HR",
      verificationDate: new Date("2024-04-10"),
      backgroundCheck: { completed: true, date: new Date("2024-04-05") }
    },
    ratings: {
      average: 4.8,
      count: 42,
      reviews: []
    },
    amenities: ["Tech Lab", "Library", "Sports Ground"],
    certifications: ["STEM Certified", "Child Safety"],
    experience: {
      years: 4,
      description: "Technology-focused after-school learning programs."
    },
    isActive: true
  },
  {
    name: "Together We Care Collective",
    type: "shared-care",
    organization: "TechCorp",
    location: {
      type: "Point",
      coordinates: [73.8077, 18.5642],
      address: "777 Aundh, Pune, Maharashtra 411007"
    },
    contact: {
      phone: "+91 9876543220",
      email: "together@care.com"
    },
    details: {
      capacity: 12,
      ageRange: { min: 3, max: 10 },
      operatingHours: { start: "08:00", end: "18:00" },
      daysAvailable: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      priceRange: { min: 5000, max: 9000, currency: "INR" },
      languages: ["English", "Hindi", "Marathi"],
      specializations: ["Cooperative Learning", "Shared Resources", "Parent Participation"]
    },
    verification: {
      isVerified: true,
      verifiedBy: "TechCorp HR",
      verificationDate: new Date("2024-04-20"),
      backgroundCheck: { completed: true, date: new Date("2024-04-15") }
    },
    ratings: {
      average: 4.4,
      count: 22,
      reviews: []
    },
    amenities: ["Parent Co-op", "Rotating Schedules", "Shared Costs"],
    certifications: ["First Aid Trained"],
    experience: {
      years: 2,
      description: "Affordable community childcare through cooperative parenting."
    },
    isActive: true
  },
  {
    name: "Smart Kids Academy",
    type: "daycare",
    organization: "TechCorp",
    location: {
      type: "Point",
      coordinates: [73.8553, 18.5304],
      address: "888 Shivajinagar, Pune, Maharashtra 411005"
    },
    contact: {
      phone: "+91 9876543221",
      email: "smart@kids.com"
    },
    details: {
      capacity: 45,
      ageRange: { min: 2, max: 6 },
      operatingHours: { start: "07:00", end: "19:30" },
      daysAvailable: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
      priceRange: { min: 14000, max: 20000, currency: "INR" },
      languages: ["English", "Hindi"],
      specializations: ["STEM Education", "Language Development", "Critical Thinking"]
    },
    verification: {
      isVerified: true,
      verifiedBy: "TechCorp HR",
      verificationDate: new Date("2024-05-01"),
      backgroundCheck: { completed: true, date: new Date("2024-04-25") }
    },
    ratings: {
      average: 4.8,
      count: 58,
      reviews: []
    },
    amenities: ["Smart Classrooms", "Digital Learning", "Parent App"],
    certifications: ["STEM Certified", "Technology Enhanced Learning"],
    experience: {
      years: 5,
      description: "Preparing children for the future with technology-enhanced learning."
    },
    isActive: true
  },
  {
    name: "Premier Nanny Solutions",
    type: "nanny",
    organization: "TechCorp",
    location: {
      type: "Point",
      coordinates: [73.7549, 18.5986],
      address: "999 Wakad, Pune, Maharashtra 411057"
    },
    contact: {
      phone: "+91 9876543222",
      email: "premier@nanny.com"
    },
    details: {
      capacity: 1,
      ageRange: { min: 0, max: 14 },
      operatingHours: { start: "05:00", end: "23:00" },
      daysAvailable: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
      priceRange: { min: 25000, max: 45000, currency: "INR" },
      languages: ["English", "Hindi"],
      specializations: ["Executive Families", "Travel Nanny", "Household Management"]
    },
    verification: {
      isVerified: true,
      verifiedBy: "TechCorp HR",
      verificationDate: new Date("2024-05-10"),
      backgroundCheck: { completed: true, date: new Date("2024-05-05") }
    },
    ratings: {
      average: 5.0,
      count: 19,
      reviews: []
    },
    amenities: ["Luxury Service", "Chauffeur", "Multilingual"],
    certifications: ["Advanced Childcare", "Household Management"],
    experience: {
      years: 14,
      description: "Premium family support services for executive families."
    },
    isActive: true
  },
  {
    name: "Weekend Warriors Club",
    type: "after-school",
    organization: "TechCorp",
    location: {
      type: "Point",
      coordinates: [73.7279, 18.5912],
      address: "1010 Hinjewadi Phase 1, Pune, Maharashtra 411057"
    },
    contact: {
      phone: "+91 9876543223",
      email: "warriors@weekend.com"
    },
    details: {
      capacity: 30,
      ageRange: { min: 6, max: 14 },
      operatingHours: { start: "09:00", end: "17:00" },
      daysAvailable: ["Saturday", "Sunday"],
      priceRange: { min: 6000, max: 10000, currency: "INR" },
      languages: ["English", "Hindi"],
      specializations: ["Adventure Sports", "Team Building", "Leadership"]
    },
    verification: {
      isVerified: true,
      verifiedBy: "TechCorp HR",
      verificationDate: new Date("2024-05-15"),
      backgroundCheck: { completed: true, date: new Date("2024-05-10") }
    },
    ratings: {
      average: 4.8,
      count: 44,
      reviews: []
    },
    amenities: ["Outdoor Activities", "Sports Equipment", "Safety Gear"],
    certifications: ["Adventure Sports Certified", "First Aid"],
    experience: {
      years: 3,
      description: "Weekend adventure and learning programs for active children."
    },
    isActive: true
  },
  {
    name: "Nature's Nest Preschool",
    type: "daycare",
    organization: "TechCorp",
    location: {
      type: "Point",
      coordinates: [73.9345, 18.5156],
      address: "1111 Magarpatta City, Pune, Maharashtra 411028"
    },
    contact: {
      phone: "+91 9876543224",
      email: "nature@nest.com"
    },
    details: {
      capacity: 20,
      ageRange: { min: 2, max: 5 },
      operatingHours: { start: "08:00", end: "17:00" },
      daysAvailable: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      priceRange: { min: 15000, max: 21000, currency: "INR" },
      languages: ["English"],
      specializations: ["Outdoor Learning", "Nature Education", "Environmental Awareness"]
    },
    verification: {
      isVerified: true,
      verifiedBy: "TechCorp HR",
      verificationDate: new Date("2024-05-20"),
      backgroundCheck: { completed: true, date: new Date("2024-05-15") }
    },
    ratings: {
      average: 4.9,
      count: 35,
      reviews: []
    },
    amenities: ["Organic Garden", "Nature Trails", "Eco-friendly Facility"],
    certifications: ["Nature-based Education", "Sustainability Certified"],
    experience: {
      years: 4,
      description: "Learning through nature and environmental awareness."
    },
    isActive: true
  }
];

const seedDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    // Clear existing providers
    await ChildcareProvider.deleteMany({});
    console.log('Cleared existing providers');

    // Calculate trust scores and insert providers
    for (const providerData of sampleProviders) {
      const provider = new ChildcareProvider(providerData);
      trustScoreService.updateProviderTrustScore(provider);
      await provider.save();
      console.log(`Created provider: ${provider.name} (Trust Score: ${provider.trustScore.overall})`);
    }

    console.log('\n✅ Database seeded successfully!');
    console.log(`📊 Created ${sampleProviders.length} childcare providers`);
    
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();