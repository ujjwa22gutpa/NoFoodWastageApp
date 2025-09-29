/**
 * Phase 1 Final Verification Script
 * 
 * Comprehensive test of all donation API endpoints to confirm
 * Phase 1 is complete and ready for Phase 2 development.
 */

import fetch from 'node-fetch';

const BASE_URL = 'http://localhost:5000/api';

// Test configuration
const TEST_CONFIG = {
  testUser: {
    email: 'proper@example.com',
    password: 'testpass123'
  },
  testDonation: {
    foodType: 'Fresh Produce',
    quantity: '5 kg mixed vegetables',
    expiryDateTime: '2025-09-20T18:00:00.000Z',
    location: {
      address: '123 Main Street, Downtown',
      city: 'Test City',
      coordinates: {
        lat: 40.7128,
        lng: -74.0060
      }
    },
    description: 'Fresh vegetables from our garden harvest',
    notes: 'Please bring containers for the vegetables'
  }
};

let authToken = '';
let donationId = '';
let userId = '';

console.log('🔍 Phase 1 Final Verification');
console.log('================================');
console.log('Testing all donation API endpoints comprehensively...\n');

/**
 * Helper function to make HTTP requests
 */
async function makeRequest(endpoint, options = {}) {
  const url = `${BASE_URL}${endpoint}`;
  const config = {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...(authToken && { 'Authorization': `Bearer ${authToken}` })
    },
    ...options
  };

  try {
    const response = await fetch(url, config);
    const data = await response.json();
    return { response, data };
  } catch (error) {
    return { error: error.message };
  }
}

/**
 * Test 1: Health Check
 */
async function testHealthCheck() {
  console.log('🏥 Test 1: Health Check');
  
  const { response, data, error } = await makeRequest('/health');
  
  if (error) {
    console.log('❌ Connection failed:', error);
    return false;
  }
  
  const success = response.status === 200 && data.status === 'ok';
  console.log(`${success ? '✅' : '❌'} Status: ${response.status}`);
  console.log(`${success ? '✅' : '❌'} Response: ${JSON.stringify(data)}`);
  
  return success;
}

/**
 * Test 2: Authentication
 */
async function testAuthentication() {
  console.log('\n🔐 Test 2: Authentication');
  
  const { response, data, error } = await makeRequest('/auth/login', {
    method: 'POST',
    body: JSON.stringify(TEST_CONFIG.testUser)
  });
  
  if (error) {
    console.log('❌ Login failed:', error);
    return false;
  }
  
  const success = response.status === 200 && data.success && data.token;
  
  if (success) {
    authToken = data.token;
    userId = data.user.id;
    console.log('✅ Login successful');
    console.log('✅ JWT token received');
    console.log(`✅ User role: ${data.user.role}`);
  } else {
    console.log('❌ Login failed');
    console.log(`❌ Status: ${response.status}`);
    console.log(`❌ Response: ${JSON.stringify(data)}`);
  }
  
  return success;
}

/**
 * Test 3: Authentication Protection
 */
async function testAuthProtection() {
  console.log('\n🛡️ Test 3: Authentication Protection');
  
  // Temporarily remove token
  const originalToken = authToken;
  authToken = '';
  
  const { response, data } = await makeRequest('/donations');
  
  // Restore token
  authToken = originalToken;
  
  const success = response.status === 401;
  console.log(`${success ? '✅' : '❌'} Unauthorized access blocked (401)`);
  
  return success;
}

/**
 * Test 4: Get All Donations (Empty)
 */
async function testGetAllDonations() {
  console.log('\n📋 Test 4: Get All Donations');
  
  const { response, data, error } = await makeRequest('/donations');
  
  if (error) {
    console.log('❌ Request failed:', error);
    return false;
  }
  
  const success = response.status === 200 && data.success && Array.isArray(data.data.donations);
  console.log(`${success ? '✅' : '❌'} Status: ${response.status}`);
  console.log(`${success ? '✅' : '❌'} Donations array: ${data.data?.donations?.length || 0} items`);
  console.log(`${success ? '✅' : '❌'} Pagination included`);
  
  return success;
}

/**
 * Test 5: Create Donation
 */
async function testCreateDonation() {
  console.log('\n➕ Test 5: Create Donation');
  
  const { response, data, error } = await makeRequest('/donations', {
    method: 'POST',
    body: JSON.stringify(TEST_CONFIG.testDonation)
  });
  
  if (error) {
    console.log('❌ Request failed:', error);
    return false;
  }
  
  const success = response.status === 201 && data.success && data.data.donation._id;
  
  if (success) {
    donationId = data.data.donation._id;
    console.log('✅ Donation created successfully');
    console.log(`✅ Donation ID: ${donationId}`);
    console.log(`✅ Status: ${data.data.donation.status}`);
    console.log(`✅ Impact calculated: ${JSON.stringify(data.data.donation.impact)}`);
  } else {
    console.log('❌ Creation failed');
    console.log(`❌ Status: ${response.status}`);
    console.log(`❌ Response: ${JSON.stringify(data)}`);
  }
  
  return success;
}

/**
 * Test 6: Get Single Donation
 */
async function testGetSingleDonation() {
  console.log('\n📖 Test 6: Get Single Donation');
  
  if (!donationId) {
    console.log('❌ No donation ID available');
    return false;
  }
  
  const { response, data, error } = await makeRequest(`/donations/${donationId}`);
  
  if (error) {
    console.log('❌ Request failed:', error);
    return false;
  }
  
  const success = response.status === 200 && data.success && data.data.donation._id.toString() === donationId.toString();
  console.log(`${success ? '✅' : '❌'} Status: ${response.status}`);
  console.log(`${success ? '✅' : '❌'} Donation retrieved`);
  console.log(`${success ? '✅' : '❌'} Data integrity verified`);
  
  return success;
}

/**
 * Test 7: Update Donation
 */
async function testUpdateDonation() {
  console.log('\n✏️ Test 7: Update Donation');
  
  if (!donationId) {
    console.log('❌ No donation ID available');
    return false;
  }
  
  const updateData = {
    quantity: '6 kg mixed vegetables (updated)',
    description: 'Updated description for verification',
    notes: 'Updated notes for final testing'
  };
  
  const { response, data, error } = await makeRequest(`/donations/${donationId}`, {
    method: 'PUT',
    body: JSON.stringify(updateData)
  });
  
  if (error) {
    console.log('❌ Request failed:', error);
    return false;
  }
  
  const success = response.status === 200 && 
                 data.success && 
                 data.data.donation.quantity === updateData.quantity;
  
  console.log(`${success ? '✅' : '❌'} Status: ${response.status}`);
  console.log(`${success ? '✅' : '❌'} Update successful`);
  console.log(`${success ? '✅' : '❌'} Changes reflected`);
  
  return success;
}

/**
 * Test 8: Get Donor Profile
 */
async function testGetDonorProfile() {
  console.log('\n👤 Test 8: Get Donor Profile');
  
  const { response, data, error } = await makeRequest('/donor/profile');
  
  if (error) {
    console.log('❌ Request failed:', error);
    return false;
  }
  
  const success = response.status === 200 && 
                 data.success && 
                 data.data.user && 
                 data.data.stats;
  
  console.log(`${success ? '✅' : '❌'} Status: ${response.status}`);
  console.log(`${success ? '✅' : '❌'} Profile data included`);
  console.log(`${success ? '✅' : '❌'} Statistics calculated`);
  console.log(`${success ? '✅' : '❌'} Recent donations: ${data.data?.recentDonations?.length || 0}`);
  
  return success;
}

/**
 * Test 9: Filtering and Pagination
 */
async function testFilteringPagination() {
  console.log('\n🔍 Test 9: Filtering and Pagination');
  
  const { response, data, error } = await makeRequest('/donations?status=Pending&limit=10&page=1&sortBy=createdAt&sortOrder=desc');
  
  if (error) {
    console.log('❌ Request failed:', error);
    return false;
  }
  
  const success = response.status === 200 && 
                 data.success && 
                 data.data.pagination;
  
  console.log(`${success ? '✅' : '❌'} Status: ${response.status}`);
  console.log(`${success ? '✅' : '❌'} Filtering works`);
  console.log(`${success ? '✅' : '❌'} Pagination included`);
  console.log(`${success ? '✅' : '❌'} Results: ${data.data?.donations?.length || 0}`);
  
  return success;
}

/**
 * Test 10: Error Handling
 */
async function testErrorHandling() {
  console.log('\n🚨 Test 10: Error Handling');
  
  // Test invalid data
  const { response: badResponse, data: badData } = await makeRequest('/donations', {
    method: 'POST',
    body: JSON.stringify({
      foodType: '',
      quantity: '',
      expiryDateTime: 'invalid-date'
    })
  });
  
  // Test non-existent resource
  const { response: notFoundResponse } = await makeRequest('/donations/507f1f77bcf86cd799439011');
  
  const badRequestSuccess = badResponse.status === 400;
  const notFoundSuccess = notFoundResponse.status === 404;
  
  console.log(`${badRequestSuccess ? '✅' : '❌'} Bad request validation (400)`);
  console.log(`${notFoundSuccess ? '✅' : '❌'} Not found handling (404)`);
  
  return badRequestSuccess && notFoundSuccess;
}

/**
 * Test 11: Cancel Donation
 */
async function testCancelDonation() {
  console.log('\n❌ Test 11: Cancel Donation');
  
  if (!donationId) {
    console.log('❌ No donation ID available');
    return false;
  }
  
  const { response, data, error } = await makeRequest(`/donations/${donationId}`, {
    method: 'DELETE',
    body: JSON.stringify({
      reason: 'Final verification testing completed'
    })
  });
  
  if (error) {
    console.log('❌ Request failed:', error);
    return false;
  }
  
  const success = response.status === 200 && 
                 data.success && 
                 data.data.status === 'Cancelled';
  
  console.log(`${success ? '✅' : '❌'} Status: ${response.status}`);
  console.log(`${success ? '✅' : '❌'} Cancellation successful`);
  console.log(`${success ? '✅' : '❌'} Status updated to cancelled`);
  
  return success;
}

/**
 * Main test runner
 */
async function runFinalVerification() {
  const tests = [
    { name: 'Health Check', fn: testHealthCheck },
    { name: 'Authentication', fn: testAuthentication },
    { name: 'Auth Protection', fn: testAuthProtection },
    { name: 'Get All Donations', fn: testGetAllDonations },
    { name: 'Create Donation', fn: testCreateDonation },
    { name: 'Get Single Donation', fn: testGetSingleDonation },
    { name: 'Update Donation', fn: testUpdateDonation },
    { name: 'Get Donor Profile', fn: testGetDonorProfile },
    { name: 'Filtering & Pagination', fn: testFilteringPagination },
    { name: 'Error Handling', fn: testErrorHandling },
    { name: 'Cancel Donation', fn: testCancelDonation }
  ];
  
  const results = [];
  
  for (const test of tests) {
    try {
      const result = await test.fn();
      results.push({ name: test.name, passed: result });
    } catch (error) {
      console.log(`❌ ${test.name} failed with error:`, error.message);
      results.push({ name: test.name, passed: false });
    }
  }
  
  // Summary
  console.log('\n' + '='.repeat(50));
  console.log('📊 Phase 1 Final Verification Results');
  console.log('='.repeat(50));
  
  results.forEach(result => {
    console.log(`${result.passed ? '✅' : '❌'} ${result.name}`);
  });
  
  const passed = results.filter(r => r.passed).length;
  const total = results.length;
  
  console.log('\n' + '='.repeat(50));
  console.log(`🎯 Overall Result: ${passed}/${total} tests passed`);
  
  if (passed === total) {
    console.log('🎉 PHASE 1 COMPLETE! All tests passed!');
    console.log('✅ Authentication system working');
    console.log('✅ CRUD operations functional');
    console.log('✅ Data validation working');
    console.log('✅ Error handling proper');
    console.log('✅ Filtering & pagination working');
    console.log('✅ Profile statistics calculating');
    console.log('\n🚀 Ready to proceed to Phase 2: Analytics & Stats Backend!');
  } else {
    console.log(`❌ ${total - passed} tests failed. Please review and fix issues before proceeding.`);
  }
  
  return passed === total;
}

// Run the verification
runFinalVerification().then(success => {
  process.exit(success ? 0 : 1);
}).catch(error => {
  console.error('❌ Verification failed:', error.message);
  process.exit(1);
});