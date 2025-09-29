/**
 * Phase 1 API Testing Script
 * 
 * Tests the core donation API endpoints to ensure they're working correctly.
 */

import fetch from 'node-fetch';

const BASE_URL = 'http://localhost:5000/api';

/**
 * Test health endpoint
 */
async function testHealthEndpoint() {
  try {
    console.log('\n🏥 Testing Health Endpoint...');
    const response = await fetch(`${BASE_URL}/health`);
    const data = await response.json();
    
    console.log(`Status: ${response.status}`);
    console.log('Response:', JSON.stringify(data, null, 2));
    
    if (response.ok && data.status === 'ok') {
      console.log('✅ Health endpoint working correctly');
      return true;
    } else {
      console.log('❌ Health endpoint failed');
      return false;
    }
  } catch (error) {
    console.log('❌ Health endpoint error:', error.message);
    return false;
  }
}

/**
 * Test donation endpoints (without authentication for structure validation)
 */
async function testDonationEndpoints() {
  try {
    console.log('\n🍽️ Testing Donation Endpoints Structure...');
    
    // Test GET /donations (should return 401 for unauthenticated)
    const response = await fetch(`${BASE_URL}/donations`);
    console.log(`GET /donations - Status: ${response.status}`);
    
    if (response.status === 401) {
      console.log('✅ Donation endpoint requires authentication (expected behavior)');
      return true;
    } else {
      console.log('❌ Unexpected response from donation endpoint');
      return false;
    }
  } catch (error) {
    console.log('❌ Donation endpoint error:', error.message);
    return false;
  }
}

/**
 * Test route structure
 */
async function testRouteStructure() {
  try {
    console.log('\n🛣️ Testing Route Structure...');
    
    // Test invalid route (should hit main app's 404, not donation routes)
    const response = await fetch(`${BASE_URL}/invalid-endpoint-test`);
    console.log(`Invalid route - Status: ${response.status}`);
    
    // The response could be 404 or might be handled by the app differently
    if (response.status === 404 || response.status === 401) {
      console.log('✅ Route handling working correctly');
      return true;
    } else {
      console.log('❌ Unexpected response for invalid route');
      return false;
    }
  } catch (error) {
    console.log('❌ Route structure error:', error.message);
    return false;
  }
}

/**
 * Main test runner
 */
async function runTests() {
  console.log('🧪 Starting Phase 1 API Tests...');
  console.log('=' .repeat(50));
  
  const results = {
    health: await testHealthEndpoint(),
    donations: await testDonationEndpoints(),
    routes: await testRouteStructure()
  };
  
  console.log('\n📊 Test Results Summary:');
  console.log('=' .repeat(50));
  
  Object.entries(results).forEach(([test, passed]) => {
    console.log(`${passed ? '✅' : '❌'} ${test}: ${passed ? 'PASSED' : 'FAILED'}`);
  });
  
  const allPassed = Object.values(results).every(result => result);
  
  console.log('\n🎯 Overall Result:');
  console.log(allPassed ? '✅ All tests PASSED! Phase 1 API is working correctly.' : '❌ Some tests FAILED. Please review the issues above.');
  
  return allPassed;
}

// Run tests if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  runTests().then(success => {
    process.exit(success ? 0 : 1);
  });
}

export { runTests };