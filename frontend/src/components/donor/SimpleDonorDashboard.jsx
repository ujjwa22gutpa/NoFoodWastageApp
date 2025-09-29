import React from 'react';

const SimpleDonorDashboard = () => {
  console.log('SimpleDonorDashboard rendering');
  
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-8">
          Donor Dashboard - Simple Version
        </h1>
        
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-xl font-semibold mb-4">Dashboard is Working!</h2>
          <p className="text-gray-600">
            This is a simplified version to test if the basic routing works.
          </p>
          
          <div className="mt-6">
            <h3 className="font-medium text-gray-800 mb-2">Test Information:</h3>
            <ul className="text-sm text-gray-600 space-y-1">
              <li>✅ React component rendering</li>
              <li>✅ Routing working</li>
              <li>✅ Tailwind CSS loading</li>
              <li>✅ Authentication successful</li>
            </ul>
          </div>
          
          <div className="mt-6 p-4 bg-green-50 rounded-lg">
            <p className="text-green-800 text-sm">
              🎉 Great! The basic dashboard structure is working. 
              The issue was likely in one of the complex components or API calls.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SimpleDonorDashboard;