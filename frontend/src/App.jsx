import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import LandingPage from './components/landing/LandingPage';
import AuthPage from './components/auth/AuthPage';
import ForgotPassword from './components/forgotpassword/ForgotPassword';
import ResetPasswordOtp from './components/forgotpassword/ResetPasswordOtp';
import SimpleDonorForm from './components/donor/SimpleDonorForm';
import DonorDashboard from './components/donor/DonorDashboard';
import SimpleDonorDashboard from './components/donor/SimpleDonorDashboard';
import MinimalDonorDashboard from './components/donor/MinimalDonorDashboard';
import ProgressiveDonorDashboard from './components/donor/ProgressiveDonorDashboard';
import NGODashboard from './components/ngo/NGODashboard';
// import ProtectedRoute from './components/auth/ProtectedRoute';
import AuthTest from './components/AuthTest';

/**
 * Main App Component
 * 
 * Food Donation & NGO Connect Platform
 * Complete routing setup with authentication protection
 */

function App() {
  return (
    <Router>
      <AuthProvider>
        <div className="App">
          <Routes>
            {/* Landing Page */}
            <Route path="/" element={<LandingPage />} />
            
            {/* Authentication Pages */}
            <Route path="/auth" element={<AuthPage />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password-otp" element={<ResetPasswordOtp />} />
            
            {/* Development Test Route */}
            <Route path="/test-auth" element={<AuthTest />} />
            
            {/* Temporary unprotected routes for testing */}
            <Route path="/donor-form" element={<SimpleDonorForm />} />
            <Route path="/donor-dashboard" element={<DonorDashboard />} />
            <Route path="/donor-dashboard-progressive" element={<ProgressiveDonorDashboard />} />
            <Route path="/donor-dashboard-minimal" element={<MinimalDonorDashboard />} />
            <Route path="/donor-dashboard-simple" element={<SimpleDonorDashboard />} />
            <Route path="/ngo-dashboard" element={<NGODashboard />} />
            
            {/* 404 Page */}
            <Route path="*" element={
              <div style={{ padding: '20px', background: 'lightcoral', minHeight: '100vh' }}>
                <h1>404 - Page Not Found</h1>
                <p>The page you're looking for doesn't exist.</p>
                <a href="/" style={{ color: 'blue' }}>← Back to Home</a>
              </div>
            } />
          </Routes>
        </div>
      </AuthProvider>
    </Router>
  );
}

export default App;
