/**
 * Seed script to populate the database with demo data
 * Run with: node seed.js
 */
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Report = require('./models/Report');
const Notification = require('./models/Notification');

const connectDB = require('./config/db');

const seedData = async () => {
  try {
    await connectDB();
    console.log('🗑️  Clearing existing data...');
    await User.deleteMany({});
    await Report.deleteMany({});
    await Notification.deleteMany({});

    console.log('👥 Creating users...');
    const users = await User.create([
      {
        name: 'Amit Kumar',
        email: 'user@demo.com',
        password: 'password123',
        role: 'user',
        phone: '+91 9876543210',
        points: 150,
      },
      {
        name: 'Priya Sharma',
        email: 'admin@demo.com',
        password: 'password123',
        role: 'admin',
        phone: '+91 9876543211',
      },
      {
        name: 'Municipal Office Delhi',
        email: 'municipal@demo.com',
        password: 'password123',
        role: 'municipal',
        organization: 'Delhi Municipal Corporation',
        phone: '+91 9876543212',
      },
      {
        name: 'Green Earth NGO',
        email: 'ngo@demo.com',
        password: 'password123',
        role: 'ngo',
        organization: 'Green Earth Foundation',
        phone: '+91 9876543213',
      },
      {
        name: 'Rahul Verma',
        email: 'rahul@demo.com',
        password: 'password123',
        role: 'user',
        points: 80,
      },
      {
        name: 'Sneha Patel',
        email: 'sneha@demo.com',
        password: 'password123',
        role: 'user',
        points: 220,
      },
    ]);

    const [user1, admin, municipal, ngo, user2, user3] = users;

    console.log('📋 Creating reports...');
    await Report.create([
      {
        reporter: user1._id,
        title: 'Plastic waste dump near park',
        description: 'Large pile of plastic waste dumped near the children\'s park in Sector 15. Immediate cleanup needed.',
        wasteType: 'recyclable',
        category: 'plastic',
        priority: 'high',
        status: 'approved',
        location: { type: 'Point', coordinates: [77.2090, 28.6139] },
        address: 'Sector 15, Near Children\'s Park, New Delhi',
        pointsAwarded: 15,
      },
      {
        reporter: user2._id,
        title: 'Old furniture at roadside',
        description: 'Usable furniture including chairs and a table left at the roadside. Can be donated.',
        wasteType: 'donatable',
        category: 'furniture',
        priority: 'medium',
        status: 'approved',
        location: { type: 'Point', coordinates: [77.2273, 28.6353] },
        address: 'MG Road, Near Metro Station, Gurgaon',
        pointsAwarded: 20,
      },
      {
        reporter: user3._id,
        title: 'E-waste collection point overflowing',
        description: 'The designated e-waste bin near the IT park is overflowing with old electronics.',
        wasteType: 'recyclable',
        category: 'e-waste',
        priority: 'critical',
        status: 'assigned',
        assignedTo: municipal._id,
        location: { type: 'Point', coordinates: [77.0688, 28.4595] },
        address: 'IT Park, Sector 62, Noida',
        pointsAwarded: 15,
      },
      {
        reporter: user1._id,
        title: 'Books for donation',
        description: 'Around 50 used textbooks and novels in good condition. Available for pickup.',
        wasteType: 'donatable',
        category: 'books',
        priority: 'low',
        status: 'approved',
        location: { type: 'Point', coordinates: [77.1025, 28.7041] },
        address: 'Civil Lines, Delhi University Area, Delhi',
        pointsAwarded: 20,
      },
      {
        reporter: user2._id,
        title: 'Organic waste from restaurant',
        description: 'Daily organic waste from local restaurant. Can be composted.',
        wasteType: 'non-recyclable',
        category: 'organic',
        priority: 'medium',
        status: 'pending',
        location: { type: 'Point', coordinates: [77.2167, 28.6667] },
        address: 'Connaught Place, New Delhi',
      },
      {
        reporter: user3._id,
        title: 'Clothes donation drive',
        description: 'Collection of winter clothes, approx 30 pieces. All in wearable condition.',
        wasteType: 'donatable',
        category: 'clothes',
        priority: 'medium',
        status: 'approved',
        location: { type: 'Point', coordinates: [77.3910, 28.5355] },
        address: 'Sector 18, Noida',
        pointsAwarded: 20,
      },
      {
        reporter: user1._id,
        title: 'Metal scrap near construction site',
        description: 'Iron rods, metal sheets, and construction debris scattered near the site.',
        wasteType: 'recyclable',
        category: 'metal',
        priority: 'high',
        status: 'collected',
        location: { type: 'Point', coordinates: [77.0369, 28.4089] },
        address: 'Greater Noida Expressway, UP',
        pointsAwarded: 15,
      },
      {
        reporter: user2._id,
        title: 'Glass bottles dumped in drain',
        description: 'Hundreds of glass bottles blocking the drainage system. Urgent attention needed.',
        wasteType: 'recyclable',
        category: 'glass',
        priority: 'critical',
        status: 'in-progress',
        assignedTo: municipal._id,
        location: { type: 'Point', coordinates: [77.1734, 28.5494] },
        address: 'Sarojini Nagar, South Delhi',
        pointsAwarded: 15,
      },
    ]);

    console.log(`
✅ Seed complete!
━━━━━━━━━━━━━━━━━━━━━━━
📧 Demo Accounts:
━━━━━━━━━━━━━━━━━━━━━━━
User:       user@demo.com / password123
Admin:      admin@demo.com / password123
Municipal:  municipal@demo.com / password123
NGO:        ngo@demo.com / password123
━━━━━━━━━━━━━━━━━━━━━━━
    `);

    process.exit(0);
  } catch (error) {
    console.error('❌ Seed failed:', error.message);
    process.exit(1);
  }
};

seedData();
