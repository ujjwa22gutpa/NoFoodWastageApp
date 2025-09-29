import dotenv from 'dotenv';
import mongoose from 'mongoose';
import User from '../models/User.js';
import bcrypt from 'bcrypt';

dotenv.config();

async function createWorkingTestUser() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('🔗 Connected to MongoDB');

    // Delete existing test user if exists
    await User.deleteOne({ email: 'workingtest@example.com' });
    console.log('🗑️ Deleted any existing working test user');

    // Create a fresh test user with proper password hashing
    const hashedPassword = await bcrypt.hash('testpass123', 10);
    
    const testUser = new User({
      name: 'Working Test User',
      email: 'workingtest@example.com',
      password: hashedPassword,
      role: 'donor'
    });

    await testUser.save();
    console.log('✅ Created working test user:');
    console.log(`   Name: ${testUser.name}`);
    console.log(`   Email: ${testUser.email}`);
    console.log(`   Role: ${testUser.role}`);
    console.log(`   Password: testpass123`);
    
    // Verify the password immediately
    const isMatch = await bcrypt.compare('testpass123', testUser.password);
    console.log(`   Password verification: ${isMatch ? '✅ PASS' : '❌ FAIL'}`);

    await mongoose.disconnect();
    console.log('🔌 Disconnected from MongoDB');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

createWorkingTestUser();