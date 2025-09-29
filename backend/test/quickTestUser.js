/**
 * Quick Test User Creator
 * Creates a test user if none exists
 */

import User from '../models/User.js';
import bcrypt from 'bcrypt';
import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

async function quickCreateTestUser() {
  try {
    console.log('🔗 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGO_URI);
    
    // Check for existing test user
    const existing = await User.findOne({ email: 'testuser@foodconnect.com' });
    
    if (existing) {
      console.log('✅ Test user already exists!');
      console.log('📧 Email: testuser@foodconnect.com');
      console.log('🔑 Password: TestPass123!');
      return true;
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
        address: '123 Test Street',
        city: 'Test City',
        coordinates: {
          latitude: 40.7128,
          longitude: -74.0060
        }
      }
    });
    
    await testUser.save();
    
    console.log('🎉 Test user created successfully!');
    console.log('📧 Email: testuser@foodconnect.com');
    console.log('🔑 Password: TestPass123!');
    
    return true;
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    return false;
  } finally {
    await mongoose.disconnect();
  }
}

quickCreateTestUser().then(success => {
  process.exit(success ? 0 : 1);
});