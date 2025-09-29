import axios from 'axios';

async function testLogin() {
  try {
    console.log('🔄 Testing login endpoint...');
    
    const response = await axios.post('http://localhost:5000/api/auth/login', {
      email: 'donor@test.com',
      password: 'testpass123',
      role: 'donor'
    }, {
      headers: {
        'Content-Type': 'application/json'
      }
    });

    console.log('✅ Login successful!');
    console.log('Response:', response.data);
    
    if (response.data.token) {
      console.log('🎯 Token received:', response.data.token.substring(0, 20) + '...');
    }

  } catch (error) {
    console.error('❌ Login failed:');
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Data:', error.response.data);
    } else {
      console.error('Error:', error.message);
    }
  }
}

testLogin();