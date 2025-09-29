/**
 * Pre-Postman Server Verification Script
 * 
 * Run this before testing in Postman to ensure all endpoints are accessible
 */

import fetch from 'node-fetch';

const BASE_URL = 'http://localhost:5000/api';

console.log('🔍 Pre-Postman Server Verification');
console.log('=====================================');

async function checkEndpoint(name, url, method = 'GET', expectedStatus = 200) {
  try {
    const response = await fetch(url, { method });
    const isSuccess = response.status === expectedStatus;
    
    console.log(`${isSuccess ? '✅' : '❌'} ${name}: ${response.status} ${response.statusText}`);
    
    if (name === 'Health Check' && isSuccess) {
      const data = await response.json();
      console.log(`   📊 Response: ${JSON.stringify(data)}`);
    }
    
    return isSuccess;
  } catch (error) {
    console.log(`❌ ${name}: Connection failed - ${error.message}`);
    return false;
  }
}

async function runPreChecks() {
  console.log('\n🏥 Testing Server Accessibility...\n');
  
  const results = [];
  
  // Test health endpoint
  results.push(await checkEndpoint('Health Check', `${BASE_URL}/health`, 'GET', 200));
  
  // Test that protected endpoints return 401 (not connection errors)
  results.push(await checkEndpoint('Donations (No Auth)', `${BASE_URL}/donations`, 'GET', 401));
  results.push(await checkEndpoint('Profile (No Auth)', `${BASE_URL}/donor/profile`, 'GET', 401));
  
  // Test that invalid endpoints return 404
  results.push(await checkEndpoint('Invalid Endpoint', `${BASE_URL}/nonexistent`, 'GET', 404));
  
  console.log('\n📋 Pre-Check Summary:');
  console.log('========================');
  
  const passed = results.filter(r => r).length;
  const total = results.length;
  
  if (passed === total) {
    console.log('🎉 All pre-checks PASSED!');
    console.log('✅ Server is running and accessible');
    console.log('✅ Authentication is working (401 responses)');
    console.log('✅ Error handling is working (404 responses)');
    console.log('\n🚀 Ready for Postman testing!');
    console.log('\nNext steps:');
    console.log('1. Open Postman');
    console.log('2. Import the collection and environment files');
    console.log('3. Follow the Step-by-Step guide');
  } else {
    console.log(`❌ ${total - passed} pre-checks FAILED`);
    console.log('\n🔧 Troubleshooting:');
    console.log('- Make sure server is running: npm run dev');
    console.log('- Check if port 5000 is available');
    console.log('- Verify no firewall blocking localhost:5000');
  }
  
  return passed === total;
}

// Run pre-checks
runPreChecks().then(success => {
  process.exit(success ? 0 : 1);
}).catch(error => {
  console.error('❌ Pre-check script failed:', error.message);
  process.exit(1);
});