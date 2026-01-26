/**
 * Demo Data Seeding Script
 * Creates sample tasks for demo scenarios
 * Run: tsx src/db/seedDemo.ts
 */

import { MongoClient } from 'mongodb';

const MONGODB_URL =
  process.env.MONGODB_URL ||
  'mongodb+srv://DhanashreeP:Gauri%4008@feature3.wrqyztg.mongodb.net/ai_scheduling?retryWrites=true&w=majority&appName=Feature3';

async function seedDemoData() {
  const client = new MongoClient(MONGODB_URL);

  try {
    await client.connect();
    const db = client.db('ai_scheduling');

    console.log('🌱 Seeding demo data...\n');

    // Get first user (or create demo user)
    const usersCollection = db.collection('users');
    let demoUser = await usersCollection.findOne({
      email: 'demo@example.com',
    });

    if (!demoUser) {
      console.log('Creating demo user...');
      const result = await usersCollection.insertOne({
        name: 'Sarah Chen',
        email: 'demo@example.com',
        password: 'hashedpassword',
        role: 'employee',
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      demoUser = await usersCollection.findOne({ _id: result.insertedId });
    }

    if (!demoUser) {
      throw new Error('Failed to create or find demo user');
    }

    const userId = demoUser._id.toString();
    console.log(`✓ Using user: ${demoUser.name} (${demoUser.email})\n`);

    // Demo tasks - IT Professional scenario
    const tasksCollection = db.collection('tasks');
    const existingTasks = await tasksCollection
      .countDocuments({ userId })
      .then();

    if (existingTasks === 0) {
      console.log('📝 Creating IT Professional demo tasks...');

      const demoTasks = [
        {
          userId,
          title: 'Review Q1 Product Roadmap',
          description:
            'Deep analysis of product strategy for next quarter, requires focused time',
          priority: 'critical',
          type: 'deep_work',
          estimatedDuration: 3,
          deadline: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
          isFlexible: true,
          dependencies: [],
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          userId,
          title: 'Team Standup Meeting',
          description: 'Daily standup with engineering team',
          priority: 'high',
          type: 'meeting',
          estimatedDuration: 0.5,
          deadline: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000),
          isFlexible: false,
          dependencies: [],
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          userId,
          title: 'Code Review - Auth Module',
          description: 'Review pull requests from junior developers',
          priority: 'high',
          type: 'deep_work',
          estimatedDuration: 2,
          deadline: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
          isFlexible: true,
          dependencies: [],
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          userId,
          title: 'Respond to Slack Messages',
          description: 'Check and respond to async communications',
          priority: 'medium',
          type: 'async',
          estimatedDuration: 1,
          deadline: null,
          isFlexible: true,
          dependencies: [],
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          userId,
          title: 'Update Documentation',
          description: 'Update API documentation for new endpoints',
          priority: 'medium',
          type: 'admin',
          estimatedDuration: 1.5,
          deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
          isFlexible: true,
          dependencies: [],
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          userId,
          title: 'Design Brainstorm Session',
          description: 'Creative discussion on new UI patterns',
          priority: 'medium',
          type: 'creative',
          estimatedDuration: 1.5,
          deadline: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
          isFlexible: false,
          dependencies: [],
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          userId,
          title: 'Fix Critical Bug - Login Issue',
          description:
            'Users unable to login on mobile. P1 bug - needs immediate fix',
          priority: 'critical',
          type: 'deep_work',
          estimatedDuration: 2.5,
          deadline: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000),
          isFlexible: false,
          dependencies: [],
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          userId,
          title: 'Email Management',
          description: 'Process and organize emails',
          priority: 'low',
          type: 'admin',
          estimatedDuration: 0.75,
          deadline: null,
          isFlexible: true,
          dependencies: [],
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      const result = await tasksCollection.insertMany(demoTasks);
      console.log(`✓ Created ${Object.keys(result.insertedIds).length} tasks\n`);

      // Create energy preferences
      const energyCollection = db.collection('energy_preferences');
      const demoEnergy = [
        {
          userId,
          dayOfWeek: 0, // Monday
          timeSlot: 'morning',
          preferredEnergyLevel: 'high',
          createdAt: new Date(),
        },
        {
          userId,
          dayOfWeek: 0,
          timeSlot: 'afternoon',
          preferredEnergyLevel: 'medium',
          createdAt: new Date(),
        },
        {
          userId,
          dayOfWeek: 0,
          timeSlot: 'evening',
          preferredEnergyLevel: 'low',
          createdAt: new Date(),
        },
      ];

      const energyResult = await energyCollection.insertMany(demoEnergy);
      console.log(`✓ Created ${Object.keys(energyResult.insertedIds).length} energy preferences\n`);

      // Create constraints
      const constraintsCollection = db.collection('constraints');
      const demoConstraints = [
        {
          userId,
          type: 'caregiving',
          title: 'Pickup from school',
          startTime: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000),
          endTime: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000 + 60 * 60 * 1000),
          isRecurring: true,
          recurringDays: [0, 1, 2, 3, 4],
          createdAt: new Date(),
        },
      ];

      const constraintResult = await constraintsCollection.insertMany(
        demoConstraints
      );
      console.log(
        `✓ Created ${Object.keys(constraintResult.insertedIds).length} constraints\n`
      );

      console.log('✅ Demo data seeded successfully!\n');
      console.log('Demo credentials:');
      console.log('  Email: demo@example.com');
      console.log('  Password: (use signup flow)\n');
    } else {
      console.log('✓ Demo data already exists, skipping seed\n');
    }
  } catch (error) {
    console.error('❌ Seeding failed:', error);
  } finally {
    await client.close();
  }
}

seedDemoData();
