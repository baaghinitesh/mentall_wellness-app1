import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';

// Stores
import { useAuthStore } from './stores/authStore';
import { useThemeStore } from './stores/themeStore';
import { useAccessibilityStore } from './stores/accessibilityStore';
import { useMoodStore } from './stores/moodStore';

// Components
import { Toaster } from 'react-hot-toast';
import EnhancedLayout from './components/Layout/EnhancedLayout';
import ProtectedRoute from './components/Auth/ProtectedRoute';
import LoadingSpinner from './components/UI/LoadingSpinner';
import SplashScreen from './components/SplashScreen';
import MoodQuiz from './components/MoodQuiz';

// Pages
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import MoodPage from './pages/MoodPage';
import StoriesPage from './pages/StoriesPage';
import ChatPage from './pages/ChatPage';
import MusicPage from './pages/MusicPage';
import ProfilePage from './pages/ProfilePage';
import SettingsPage from './pages/SettingsPage';
import NotFoundPage from './pages/NotFoundPage';

// Create QueryClient
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      staleTime: 5 * 60 * 1000, // 5 minutes
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: 1,
    },
  },
});

function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [showMoodQuiz, setShowMoodQuiz] = useState(false);
  const { checkAuth, loading: authLoading } = useAuthStore();
  const { initialize: initializeTheme } = useThemeStore();
  const { initialize: initializeAccessibility } = useAccessibilityStore();
  const { currentMood, hasCompletedInitialAssessment } = useMoodStore();

  useEffect(() => {
    // Initialize all stores
    initializeTheme();
    initializeAccessibility();
    checkAuth();
  }, [initializeTheme, initializeAccessibility, checkAuth]);

  const handleSplashComplete = () => {
    setShowSplash(false);
    // Show mood quiz if user hasn't completed initial assessment
    if (!hasCompletedInitialAssessment && !currentMood) {
      setShowMoodQuiz(true);
    }
  };

  const handleMoodQuizComplete = (mood: string) => {
    setShowMoodQuiz(false);
    // The mood is already set by the quiz component
  };

  // Show splash screen first
  if (showSplash) {
    return <SplashScreen onComplete={handleSplashComplete} />;
  }

  // Show mood quiz if needed
  if (showMoodQuiz) {
    return <MoodQuiz onComplete={handleMoodQuizComplete} />;
  }

  // Show loading spinner while checking authentication
  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 to-blue-50 dark:from-gray-900 dark:to-gray-800">
        <LoadingSpinner size="lg" text="Loading your wellness companion..." />
      </div>
    );
  }

  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <div className="App min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 transition-colors duration-300">
          {/* Skip to main content link for accessibility */}
          <a href="#main-content" className="skip-link">
            Skip to main content
          </a>

          <Routes>
            {/* Public routes */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            
            {/* Protected routes with layout */}
            <Route path="/" element={<EnhancedLayout />}>
              <Route index element={<HomePage />} />
              
              <Route 
                path="/mood" 
                element={
                  <ProtectedRoute>
                    <MoodPage />
                  </ProtectedRoute>
                } 
              />
              
              <Route 
                path="/stories" 
                element={
                  <ProtectedRoute>
                    <StoriesPage />
                  </ProtectedRoute>
                } 
              />
              
              <Route 
                path="/chat" 
                element={
                  <ProtectedRoute>
                    <ChatPage />
                  </ProtectedRoute>
                } 
              />
              
              <Route path="/music" element={<MusicPage />} />
              
              <Route 
                path="/profile" 
                element={
                  <ProtectedRoute>
                    <ProfilePage />
                  </ProtectedRoute>
                } 
              />
              
              <Route 
                path="/settings" 
                element={
                  <ProtectedRoute>
                    <SettingsPage />
                  </ProtectedRoute>
                } 
              />
            </Route>

            {/* 404 page */}
            <Route path="/404" element={<NotFoundPage />} />
            <Route path="*" element={<Navigate to="/404" replace />} />
          </Routes>

          {/* Toast notifications */}
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: 'var(--color-surface)',
                color: 'var(--color-text-primary)',
                border: '1px solid var(--color-border)',
                borderRadius: '0.75rem',
                fontSize: '0.875rem',
                maxWidth: '400px',
              },
              success: {
                iconTheme: {
                  primary: '#10b981',
                  secondary: '#ffffff',
                },
              },
              error: {
                iconTheme: {
                  primary: '#ef4444',
                  secondary: '#ffffff',
                },
              },
            }}
          />
        </div>
      </Router>

      {/* React Query DevTools (only in development) */}
      {process.env.NODE_ENV === 'development' && (
        <ReactQueryDevtools initialIsOpen={false} />
      )}
    </QueryClientProvider>
  );
}

export default App;