/**
 * Debug User Script
 * Check if test user exists and can authenticate
 */

import User from '../models/User.js';
import bcrypt from 'bcrypt';
import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

async function debugUser() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('🔗 Connected to MongoDB');
    
    // Find the test user
    const user = await User.findByEmail('testuser@foodconnect.com');
    
    if (!user) {
      console.log('❌ User not found');
      return false;
    }
    
    console.log('✅ User found:');
    console.log('📧 Email:', user.email);
    console.log('👤 Name:', user.name);
    console.log('🔰 Role:', user.role);
    console.log('✅ Verified:', user.isVerified);
    
    // Test password
    const passwordMatch = await bcrypt.compare('TestPass123!', user.password);
    console.log('🔑 Password matches:', passwordMatch);
    
    if (!passwordMatch) {
      console.log('❌ Password does not match - this is the issue!');
      
      // Create a new user with correct password
      await User.deleteOne({ email: 'testuser@foodconnect.com' });
      
      const hashedPassword = await bcrypt.hash('TestPass123!', 12);
      const newUser = new User({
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
      
      await newUser.save();
      console.log('🔄 Created new user with correct password');
    }
    
    return true;
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    return false;
  } finally {
    await mongoose.disconnect();
  }
}

debugUser().then(success => {
  process.exit(success ? 0 : 1);
});