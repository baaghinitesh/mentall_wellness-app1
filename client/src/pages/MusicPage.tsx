import React from 'react';

const MusicPage: React.FC = () => {
  return (
    <main id="main-content" className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-6">
        Mood Music
      </h1>
      <div className="card">
        <p className="text-gray-600 dark:text-gray-400">
          Music player and mood-based recommendations will be implemented here
        </p>
      </div>
    </main>
  );
};

export default MusicPage;