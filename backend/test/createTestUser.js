/**
 * Test User Creation Script
 * 
 * Creates a test user for Postman API testing
 */

import User from '../models/User.js';
import bcrypt from 'bcrypt';
import mongoose from 'mongoose';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

async function createTestUser() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('📊 Connected to MongoDB');

    // Check if test user already exists
    const existingUser = await User.findOne({ email: 'testuser@foodconnect.com' });
    
    if (existingUser) {
      console.log('✅ Test user already exists:');
      console.log('   📧 Email: testuser@foodconnect.com');
      console.log('   🔑 Password: TestPass123!');
      console.log('   👤 Role:', existingUser.role);
      console.log('   📛 Name:', existingUser.name);
      return;
    }

    // Create test user
    const hashedPassword = await bcrypt.hash('TestPass123!', 12);
    
    const testUser = new User({
      name: 'Test Donor User',
      email: 'testuser@foodconnect.com',
      password: hashedPassword,
      role: 'donor',
      isVerified: true,
      location: {
        address: '123 Test Street, Test City',
        city: 'Test City',
        coordinates: {
          latitude: 40.7128,
          longitude: -74.0060
        }
      }
    });

    await testUser.save();

    console.log('🎉 Test user created successfully!');
    console.log('');
    console.log('📋 Test User Credentials:');
    console.log('   📧 Email: testuser@foodconnect.com');
    console.log('   🔑 Password: TestPass123!');
    console.log('   👤 Role: donor');
    console.log('   📛 Name: Test Donor User');
    console.log('');
    console.log('🚀 Ready for Postman testing!');
    console.log('   1. Import the Postman collection');
    console.log('   2. Import the environment file');
    console.log('   3. Use the Login request with above credentials');
    console.log('   4. Start testing the donation endpoints!');

  } catch (error) {
    console.error('❌ Error creating test user:', error.message);
  } finally {
    await mongoose.disconnect();
    console.log('📊 Disconnected from MongoDB');
    process.exit(0);
  }
}

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  createTestUser();
}

export { createTestUser };