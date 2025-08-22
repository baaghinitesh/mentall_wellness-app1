import React from 'react';

const ProfilePage: React.FC = () => {
  return (
    <main id="main-content" className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-6">
        Profile
      </h1>
      <div className="card">
        <p className="text-gray-600 dark:text-gray-400">
          User profile and preferences will be implemented here
        </p>
      </div>
    </main>
  );
};

export default ProfilePage;