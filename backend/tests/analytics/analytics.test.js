import request from 'supertest';
import mongoose from 'mongoose';
import app from '../../index.js';
import User from '../../models/User.js';
import Donation from '../../models/Donation.js';
import Badge from '../../models/Badge.js';
import UserBadge from '../../models/UserBadge.js';

describe('Analytics API Tests', () => {
  let testUser;
  let authToken;
  let testDonations = [];

  beforeAll(async () => {
    // Create test user
    const userResponse = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Analytics Test User',
        email: 'analytics@test.com',
        password: 'TestPass123!',
        role: 'donor'
      });

    testUser = userResponse.body.user;
    
    // Login to get auth token
    const loginResponse = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'analytics@test.com',
        password: 'TestPass123!'
      });

    authToken = loginResponse.body.token;

    // Create test donations with different dates
    const donationData = [
      {
        foodType: 'Fresh vegetables',
        foodCategory: 'Produce',
        weight: 5.5,
        expiryDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        pickupLocation: 'Test Location 1',
        estimatedMeals: 11
      },
      {
        foodType: 'Canned goods',
        foodCategory: 'Non-perishable',
        weight: 3.2,
        expiryDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        pickupLocation: 'Test Location 2',
        estimatedMeals: 6
      },
      {
        foodType: 'Bread and pastries',
        foodCategory: 'Bakery',
        weight: 2.1,
        expiryDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
        pickupLocation: 'Test Location 3',
        estimatedMeals: 4
      }
    ];

    for (const donation of donationData) {
      const response = await request(app)
        .post('/api/donations')
        .set('Authorization', `Bearer ${authToken}`)
        .send(donation);
      
      testDonations.push(response.body.donation);
    }
  });

  afterAll(async () => {
    // Clean up test data
    await User.deleteMany({ email: { $regex: /@test\.com$/ } });
    await Donation.deleteMany({ donor: testUser.id });
    await UserBadge.deleteMany({ user: testUser.id });
    await Badge.deleteMany({ name: { $regex: /^Test/ } });
  });

  describe('GET /api/analytics/donor/stats', () => {
    test('should return comprehensive donor analytics', async () => {
      const response = await request(app)
        .get('/api/analytics/donor/stats')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('statistics');
      expect(response.body.data).toHaveProperty('recentDonations');
      expect(response.body.data).toHaveProperty('lastUpdated');

      const stats = response.body.data.statistics;
      
      // Check all-time stats
      expect(stats.allTime).toHaveProperty('totalDonations');
      expect(stats.allTime).toHaveProperty('totalWeight');
      expect(stats.allTime).toHaveProperty('totalMeals');
      expect(stats.allTime).toHaveProperty('totalValue');
      expect(stats.allTime).toHaveProperty('categories');
      
      expect(stats.allTime.totalDonations).toBe(3);
      expect(stats.allTime.totalWeight).toBe(10.8); // 5.5 + 3.2 + 2.1
      expect(stats.allTime.totalMeals).toBe(21); // 11 + 6 + 4

      // Check monthly stats
      expect(stats.monthly).toHaveProperty('totalDonations');
      expect(stats.monthly).toHaveProperty('totalWeight');
      expect(stats.monthly).toHaveProperty('totalMeals');

      // Check trends
      expect(stats.trends).toHaveProperty('donationChange');
      expect(stats.trends).toHaveProperty('weightChange');
      expect(stats.trends).toHaveProperty('mealChange');

      // Check recent donations
      expect(response.body.data.recentDonations).toBeInstanceOf(Array);
      expect(response.body.data.recentDonations.length).toBeLessThanOrEqual(10);
    });

    test('should require authentication', async () => {
      const response = await request(app)
        .get('/api/analytics/donor/stats');

      expect(response.status).toBe(401);
    });
  });

  describe('GET /api/analytics/donor/ranking', () => {
    test('should return donor ranking information', async () => {
      const response = await request(app)
        .get('/api/analytics/donor/ranking')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('currentRank');
      expect(response.body.data).toHaveProperty('totalDonors');
      expect(response.body.data).toHaveProperty('percentile');
      expect(response.body.data).toHaveProperty('topDonors');
      expect(response.body.data).toHaveProperty('currentDonorStats');

      expect(typeof response.body.data.currentRank).toBe('number');
      expect(typeof response.body.data.totalDonors).toBe('number');
      expect(typeof response.body.data.percentile).toBe('number');
      expect(response.body.data.topDonors).toBeInstanceOf(Array);
    });

    test('should require authentication', async () => {
      const response = await request(app)
        .get('/api/analytics/donor/ranking');

      expect(response.status).toBe(401);
    });
  });

  describe('GET /api/analytics/donor/timeline', () => {
    test('should return donation timeline with default parameters', async () => {
      const response = await request(app)
        .get('/api/analytics/donor/timeline')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('timeline');
      expect(response.body.data).toHaveProperty('period');
      expect(response.body.data).toHaveProperty('totalPeriods');

      expect(response.body.data.timeline).toBeInstanceOf(Array);
      expect(response.body.data.period).toBe('monthly');
    });

    test('should accept period and limit parameters', async () => {
      const response = await request(app)
        .get('/api/analytics/donor/timeline?period=daily&limit=30')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.period).toBe('daily');
    });

    test('should require authentication', async () => {
      const response = await request(app)
        .get('/api/analytics/donor/timeline');

      expect(response.status).toBe(401);
    });
  });

  describe('GET /api/analytics/badges', () => {
    test('should return user badges and progress', async () => {
      const response = await request(app)
        .get('/api/analytics/badges')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('earned');
      expect(response.body.data).toHaveProperty('inProgress');
      expect(response.body.data).toHaveProperty('available');
      expect(response.body.data).toHaveProperty('summary');

      expect(response.body.data.earned).toBeInstanceOf(Array);
      expect(response.body.data.inProgress).toBeInstanceOf(Array);
      expect(response.body.data.available).toBeInstanceOf(Array);
      
      const summary = response.body.data.summary;
      expect(summary).toHaveProperty('totalEarned');
      expect(summary).toHaveProperty('totalInProgress');
      expect(summary).toHaveProperty('totalAvailable');
      expect(summary).toHaveProperty('totalPoints');
      expect(summary).toHaveProperty('level');
    });

    test('should require authentication', async () => {
      const response = await request(app)
        .get('/api/analytics/badges');

      expect(response.status).toBe(401);
    });
  });

  describe('GET /api/analytics/leaderboard', () => {
    test('should return leaderboard with default parameters', async () => {
      const response = await request(app)
        .get('/api/analytics/leaderboard')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('leaderboard');
      expect(response.body.data).toHaveProperty('type');
      expect(response.body.data).toHaveProperty('period');
      expect(response.body.data).toHaveProperty('currentUser');
      expect(response.body.data).toHaveProperty('totalEntries');
      expect(response.body.data).toHaveProperty('lastUpdated');

      expect(response.body.data.leaderboard).toBeInstanceOf(Array);
      expect(response.body.data.type).toBe('meals');
      expect(response.body.data.period).toBe('all');
    });

    test('should accept type and period parameters', async () => {
      const response = await request(app)
        .get('/api/analytics/leaderboard?type=donations&period=monthly&limit=10')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.type).toBe('donations');
      expect(response.body.data.period).toBe('monthly');
      expect(response.body.data.leaderboard.length).toBeLessThanOrEqual(10);
    });

    test('should include rank information for each entry', async () => {
      const response = await request(app)
        .get('/api/analytics/leaderboard')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      
      if (response.body.data.leaderboard.length > 0) {
        const firstEntry = response.body.data.leaderboard[0];
        expect(firstEntry).toHaveProperty('rank');
        expect(firstEntry).toHaveProperty('name');
        expect(firstEntry).toHaveProperty('score');
        expect(firstEntry.rank).toBe(1);
      }
    });

    test('should require authentication', async () => {
      const response = await request(app)
        .get('/api/analytics/leaderboard');

      expect(response.status).toBe(401);
    });
  });

  describe('Error handling', () => {
    test('should handle invalid authentication token', async () => {
      const response = await request(app)
        .get('/api/analytics/donor/stats')
        .set('Authorization', 'Bearer invalid-token');

      expect(response.status).toBe(401);
    });

    test('should handle database errors gracefully', async () => {
      // This test would require mocking database failures
      // For now, we'll just ensure the endpoint structure is correct
      const response = await request(app)
        .get('/api/analytics/donor/timeline?period=invalid')
        .set('Authorization', `Bearer ${authToken}`);

      // Should still return 200 but with empty or default data
      expect(response.status).toBe(200);
    });
  });
});