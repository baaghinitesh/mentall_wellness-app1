import React from 'react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import { Dashboard } from '../components/Dashboard';

const HomePage: React.FC = () => {
  const { isAuthenticated, user } = useAuthStore();

  if (isAuthenticated && user) {
    return <Dashboard />;
  }

  return (
    <main id="main-content" className="container mx-auto px-4 py-8">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-gray-100 mb-4">
          Welcome to MindBloom
        </h1>
        
        <div className="space-y-4">
          <p className="text-xl text-gray-600 dark:text-gray-400">
            Your AI-powered mental wellness companion with mood tracking, storytelling, and supportive chat.
          </p>
          
          <div className="flex gap-4 justify-center">
            <Link 
              to="/login" 
              className="btn btn-primary px-6 py-3 text-lg"
            >
              Get Started
            </Link>
            <Link 
              to="/register" 
              className="btn btn-secondary px-6 py-3 text-lg"
            >
              Create Account
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
};

export default HomePage;