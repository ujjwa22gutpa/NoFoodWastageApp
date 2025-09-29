import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import mongoose from 'mongoose';

// Load environment variables
dotenv.config();

// Create Express app
const app = express();

// Middleware
app.use(cors({
  origin: '*', // Allow all origins for development
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());

// MongoDB connection
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ MongoDB connected successfully');
    
    // Initialize default badges after successful DB connection
    await initializeDefaultBadges();
    console.log('✅ Default badges initialized');
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error.message);
    console.log('⚠️ Server will continue without database connection');
    // Don't exit the process, let server run without DB for testing
  }
};

// Connect to database (non-blocking)
connectDB();

// Import routes
import authRoutes from './routes/authRoutes.js';
import donationRoutes from './routes/donationRoutes.js';
import analyticsRoutes from './routes/analytics/donorAnalytics.js';
import gamificationRoutes from './routes/analytics/gamification.js';
import User from './models/User.js';
import { initializeDefaultBadges } from './controllers/analytics/gamificationController.js';

// Health check route
// Test comment for nodemon auto-restart verification
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    message: 'Backend running'
  });
});

// Debug endpoint to check database users
app.get('/api/debug/users', async (req, res) => {
  try {
    const users = await User.find({}, { password: 0 }); // Exclude passwords
    const dbInfo = {
      databaseName: mongoose.connection.db.databaseName,
      collectionName: User.collection.name,
      connectionString: process.env.MONGO_URI?.replace(/\/\/[^:]+:[^@]+@/, '//***:***@'), // Hide credentials
    };
    
    res.json({
      databaseInfo: dbInfo,
      count: users.length,
      users: users
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// API Routes - Order matters! More specific routes first
app.use('/api/auth', authRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/analytics', gamificationRoutes);
app.use('/api', donationRoutes); // Keep this last as it has a catch-all handler

console.log('✅ All routes registered');

// Get PORT from environment variables
const PORT = process.env.PORT || 5000;

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📍 Health check available at: http://localhost:${PORT}/api/health`);
  console.log(`🔧 Also try: http://127.0.0.1:${PORT}/api/health`);
});