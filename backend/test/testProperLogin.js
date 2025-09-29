import fetch from 'node-fetch';

async function testProperLogin() {
  try {
    console.log('🧪 Testing login with properly created user...\n');

    const response = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ 
        email: 'proper@example.com', 
        password: 'testpass123' 
      })
    });

    const data = await response.json();
    
    if (response.ok) {
      console.log('✅ LOGIN SUCCESS!');
      console.log(`   Token: ${data.token.substring(0, 30)}...`);
      console.log(`   User: ${data.user.name} (${data.user.role})`);
      console.log(`   Email: ${data.user.email}`);
      return { success: true, token: data.token, user: data.user };
    } else {
      console.log(`❌ LOGIN FAILED: ${data.message}`);
      return { success: false, error: data.message };
    }
  } catch (error) {
    console.log(`🔥 ERROR: ${error.message}`);
    return { success: false, error: error.message };
  }
}

testProperLogin();