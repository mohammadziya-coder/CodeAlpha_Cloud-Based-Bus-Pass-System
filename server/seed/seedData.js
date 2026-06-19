// ============================================
// Database Seed Script — Demo Data
// ============================================

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const path = require('path');

// Load environment variables
dotenv.config({ path: path.join(__dirname, '..', '.env') });

const User = require('../models/User');
const Route = require('../models/Route');
const Pricing = require('../models/Pricing');
const Pass = require('../models/Pass');

const seedData = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB for seeding');

    // Clear existing data
    await User.deleteMany({});
    await Route.deleteMany({});
    await Pricing.deleteMany({});
    await Pass.deleteMany({});
    console.log('🗑️  Cleared existing data');

    // ──────────────────────────────────────
    // Seed Admin User
    // ──────────────────────────────────────
    const admin = await User.create({
      name: 'System Admin',
      email: 'admin@buspass.cloud',
      password: 'admin123',
      phone: '+91 9876543210',
      role: 'admin'
    });
    console.log('👤 Admin user created: admin@buspass.cloud / admin123');

    // ──────────────────────────────────────
    // Seed Demo Users
    // ──────────────────────────────────────
    const users = await User.create([
      {
        name: 'Rahul Sharma',
        email: 'rahul@example.com',
        password: 'user123',
        phone: '+91 9876543211',
        role: 'user'
      },
      {
        name: 'Priya Patel',
        email: 'priya@example.com',
        password: 'user123',
        phone: '+91 9876543212',
        role: 'user'
      },
      {
        name: 'Amit Kumar',
        email: 'amit@example.com',
        password: 'user123',
        phone: '+91 9876543213',
        role: 'user'
      }
    ]);
    console.log(`👥 ${users.length} demo users created`);

    // ──────────────────────────────────────
    // Seed Bus Routes
    // ──────────────────────────────────────
    const routes = await Route.create([
      {
        routeNumber: 'R-101',
        origin: 'Central Station',
        destination: 'Tech Park',
        stops: ['Market Square', 'City Hospital', 'University Gate', 'IT Junction'],
        distance: 15.5,
        isActive: true
      },
      {
        routeNumber: 'R-102',
        origin: 'Airport Terminal',
        destination: 'Downtown Hub',
        stops: ['Highway Junction', 'Shopping Mall', 'Business District'],
        distance: 25.0,
        isActive: true
      },
      {
        routeNumber: 'R-103',
        origin: 'Suburb East',
        destination: 'City Center',
        stops: ['Green Park', 'Metro Station', 'Clock Tower'],
        distance: 12.0,
        isActive: true
      },
      {
        routeNumber: 'R-104',
        origin: 'Industrial Area',
        destination: 'Railway Station',
        stops: ['Factory Gate', 'Workers Colony', 'Bus Depot', 'Old City'],
        distance: 18.5,
        isActive: true
      },
      {
        routeNumber: 'R-105',
        origin: 'University Campus',
        destination: 'Mall Road',
        stops: ['Library Circle', 'Sports Complex', 'Lake View', 'Food Court'],
        distance: 10.0,
        isActive: true
      }
    ]);
    console.log(`🚌 ${routes.length} bus routes created`);

    // ──────────────────────────────────────
    // Seed Pricing Rules
    // ──────────────────────────────────────
    const pricingData = [];
    const passTypes = ['monthly', 'student', 'general'];
    const priceMultipliers = { monthly: 1, student: 0.6, general: 1.5 };
    const validityMap = { monthly: 30, student: 90, general: 365 };

    for (const route of routes) {
      for (const passType of passTypes) {
        const basePrice = Math.round(route.distance * 50); // ₹50 per km base
        pricingData.push({
          routeId: route._id,
          passType,
          price: Math.round(basePrice * priceMultipliers[passType]),
          validityDays: validityMap[passType],
          isActive: true
        });
      }
    }

    await Pricing.create(pricingData);
    console.log(`💰 ${pricingData.length} pricing rules created`);

    // ──────────────────────────────────────
    // Summary
    // ──────────────────────────────────────
    console.log('\n✨ Seed completed successfully!');
    console.log('─'.repeat(40));
    console.log('Login Credentials:');
    console.log('  Admin: admin@buspass.cloud / admin123');
    console.log('  User:  rahul@example.com / user123');
    console.log('  User:  priya@example.com / user123');
    console.log('  User:  amit@example.com / user123');
    console.log('─'.repeat(40));

    process.exit(0);
  } catch (error) {
    console.error('❌ Seed error:', error);
    process.exit(1);
  }
};

seedData();
