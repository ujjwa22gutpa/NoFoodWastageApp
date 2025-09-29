/**
 * Authentication Test Component
 * 
 * Simple test interface to verify backend integration
 */

import React, { useState } from 'react';
import authService from '../services/authService';

const AuthTest = () => {
  const [email, setEmail] = useState('test@example.com');
  const [password, setPassword] = useState('test123');
  const [name, setName] = useState('Test User');
  const [role, setRole] = useState('donor');
  const [response, setResponse] = useState(null);
  const [loading, setLoading] = useState(false);

  const testRegister = async () => {
    setLoading(true);
    try {
      const result = await authService.register({
        email,
        password,
        name,
        role
      });
      setResponse({ type: 'register', result });
    } catch (error) {
      setResponse({ type: 'register', error: error.message });
    }
    setLoading(false);
  };

  const testLogin = async () => {
    setLoading(true);
    try {
      const result = await authService.login(email, password, role);
      setResponse({ type: 'login', result });
    } catch (error) {
      setResponse({ type: 'login', error: error.message });
    }
    setLoading(false);
  };

  const testOTP = async () => {
    setLoading(true);
    try {
      const result = await authService.requestPasswordResetOTP(email);
      setResponse({ type: 'otp', result });
    } catch (error) {
      setResponse({ type: 'otp', error: error.message });
    }
    setLoading(false);
  };

  const checkAuth = () => {
    const isAuth = authService.isAuthenticated();
    const user = authService.getCurrentUser();
    setResponse({ 
      type: 'check', 
      result: { 
        isAuthenticated: isAuth, 
        user,
        token: localStorage.getItem('authToken')
      } 
    });
  };

  const logout = async () => {
    const result = await authService.logout();
    setResponse({ type: 'logout', result });
  };

  return (
    <div style={{ padding: '20px', maxWidth: '600px', margin: '0 auto' }}>
      <h2>🧪 Authentication Integration Test</h2>
      
      <div style={{ marginBottom: '20px', padding: '15px', border: '1px solid #ddd', borderRadius: '8px' }}>
        <h3>Test Credentials</h3>
        <div style={{ display: 'grid', gap: '10px' }}>
          <input
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={{ padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}
          />
          <input
            placeholder="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={{ padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}
          />
          <input
            placeholder="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            style={{ padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}
          />
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            style={{ padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}
          >
            <option value="donor">Donor</option>
            <option value="ngo">NGO</option>
          </select>
        </div>
      </div>

      <div style={{ display: 'grid', gap: '10px', marginBottom: '20px' }}>
        <button 
          onClick={testRegister} 
          disabled={loading}
          style={{ padding: '10px', backgroundColor: '#4CAF50', color: 'white', border: 'none', borderRadius: '4px' }}
        >
          {loading ? 'Testing...' : '📝 Test Register'}
        </button>
        
        <button 
          onClick={testLogin} 
          disabled={loading}
          style={{ padding: '10px', backgroundColor: '#2196F3', color: 'white', border: 'none', borderRadius: '4px' }}
        >
          {loading ? 'Testing...' : '🔑 Test Login'}
        </button>
        
        <button 
          onClick={testOTP} 
          disabled={loading}
          style={{ padding: '10px', backgroundColor: '#FF9800', color: 'white', border: 'none', borderRadius: '4px' }}
        >
          {loading ? 'Testing...' : '📧 Test Password Reset OTP'}
        </button>
        
        <button 
          onClick={checkAuth}
          style={{ padding: '10px', backgroundColor: '#9C27B0', color: 'white', border: 'none', borderRadius: '4px' }}
        >
          ✅ Check Authentication Status
        </button>
        
        <button 
          onClick={logout}
          style={{ padding: '10px', backgroundColor: '#f44336', color: 'white', border: 'none', borderRadius: '4px' }}
        >
          🚪 Logout
        </button>
      </div>

      {response && (
        <div style={{ 
          padding: '15px', 
          backgroundColor: response.error ? '#ffebee' : '#e8f5e8', 
          border: `1px solid ${response.error ? '#f44336' : '#4CAF50'}`,
          borderRadius: '8px',
          whiteSpace: 'pre-wrap'
        }}>
          <h4>Response ({response.type}):</h4>
          <pre style={{ margin: 0, fontSize: '12px' }}>
            {JSON.stringify(response.result || response.error, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
};

export default AuthTest;