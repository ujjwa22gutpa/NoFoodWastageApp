import fetch from 'node-fetch';

const testCredentials = [
  { email: 'test@example.com', password: 'password123' },
  { email: 'ujjwal@gmial.com', password: 'password123' },
  { email: 'john@example.com', password: 'password123' },
  { email: 'testuser@foodconnect.com', password: 'password123' }
];

async function testLogin(email, password) {
  try {
    const response = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ email, password })
    });

    const data = await response.json();
    
    if (response.ok) {
      console.log(`✅ Login SUCCESS for ${email}`);
      console.log(`   Token: ${data.token.substring(0, 20)}...`);
      console.log(`   User: ${data.user.name} (${data.user.role})`);
      return { success: true, token: data.token, user: data.user };
    } else {
      console.log(`❌ Login FAILED for ${email}: ${data.message}`);
      return { success: false, error: data.message };
    }
  } catch (error) {
    console.log(`🔥 ERROR for ${email}: ${error.message}`);
    return { success: false, error: error.message };
  }
}

async function main() {
  console.log('🧪 Testing login with existing users...\n');

  for (const { email, password } of testCredentials) {
    console.log(`Testing ${email}...`);
    await testLogin(email, password);
    console.log(''); // Empty line for readability
  }
}

main();