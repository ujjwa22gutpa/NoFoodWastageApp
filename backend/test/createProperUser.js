import dotenv from 'dotenv';
import mongoose from 'mongoose';
import User from '../models/User.js';

dotenv.config();

async function createProperTestUser() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('🔗 Connected to MongoDB');

    // Delete existing test user if exists
    await User.deleteOne({ email: 'proper@example.com' });
    console.log('🗑️ Deleted any existing proper test user');

    // Create a fresh test user WITHOUT manually hashing - let the model do it
    const testUser = new User({
      name: 'Proper Test User',
      email: 'proper@example.com',
      password: 'testpass123', // Plain text - model will hash it
      role: 'donor'
    });

    await testUser.save();
    console.log('✅ Created proper test user:');
    console.log(`   Name: ${testUser.name}`);
    console.log(`   Email: ${testUser.email}`);
    console.log(`   Role: ${testUser.role}`);
    console.log(`   Password: testpass123 (plain text, model hashed it)`);
    
    // Test the comparePassword method immediately
    const isMatch = await testUser.comparePassword('testpass123');
    console.log(`   Password verification: ${isMatch ? '✅ PASS' : '❌ FAIL'}`);

    // Test wrong password
    const isWrongMatch = await testUser.comparePassword('wrongpass');
    console.log(`   Wrong password test: ${isWrongMatch ? '❌ FAIL (should be false)' : '✅ PASS (correctly rejected)'}`);

    await mongoose.disconnect();
    console.log('🔌 Disconnected from MongoDB');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

createProperTestUser();