import React from 'react';

const RegisterPage: React.FC = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 to-blue-50 dark:from-gray-900 dark:to-gray-800">
      <div className="max-w-md w-full space-y-8 p-8">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
            Create Account
          </h2>
          <p className="mt-2 text-gray-600 dark:text-gray-400">
            Join your mental wellness journey
          </p>
        </div>
        
        <div className="card">
          <p className="text-center text-gray-600 dark:text-gray-400">
            Registration form will be implemented here
          </p>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;