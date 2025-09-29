/**
 * List all users in database for testing
 */

import User from '../models/User.js';
import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

async function listUsers() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('🔗 Connected to MongoDB');
    
    const users = await User.find({}, { password: 0 }); // Exclude password field
    
    console.log(`\n👥 Found ${users.length} users:`);
    
    users.forEach((user, index) => {
      console.log(`\n${index + 1}. ${user.name}`);
      console.log(`   📧 Email: ${user.email}`);
      console.log(`   🔰 Role: ${user.role}`);
      console.log(`   ✅ Verified: ${user.isVerified}`);
      console.log(`   📅 Created: ${user.createdAt}`);
    });
    
    if (users.length === 0) {
      console.log('\n❌ No users found in database');
    }
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await mongoose.disconnect();
  }
}

listUsers();