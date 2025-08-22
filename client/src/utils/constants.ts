import { MoodType } from '../types';

// API Configuration
export const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Mood Configuration
export const MOODS: { value: MoodType; label: string; emoji: string; color: string; description: string }[] = [
  {
    value: 'happy',
    label: 'Happy',
    emoji: '😊',
    color: '#f59e0b',
    description: 'Feeling joyful and positive'
  },
  {
    value: 'calm',
    label: 'Calm',
    emoji: '😌',
    color: '#10b981',
    description: 'Feeling peaceful and relaxed'
  },
  {
    value: 'sad',
    label: 'Sad',
    emoji: '😢',
    color: '#64748b',
    description: 'Feeling down or melancholic'
  },
  {
    value: 'anxious',
    label: 'Anxious',
    emoji: '😰',
    color: '#ef4444',
    description: 'Feeling worried or nervous'
  },
  {
    value: 'excited',
    label: 'Excited',
    emoji: '🤗',
    color: '#f97316',
    description: 'Feeling energetic and enthusiastic'
  },
  {
    value: 'angry',
    label: 'Angry',
    emoji: '😠',
    color: '#dc2626',
    description: 'Feeling frustrated or annoyed'
  },
  {
    value: 'peaceful',
    label: 'Peaceful',
    emoji: '☮️',
    color: '#0ea5e9',
    description: 'Feeling serene and harmonious'
  },
  {
    value: 'stressed',
    label: 'Stressed',
    emoji: '😵',
    color: '#a855f7',
    description: 'Feeling overwhelmed or pressured'
  }
];

// Mood Colors and Gradients
export const MOOD_COLORS: Record<MoodType, string> = {
  happy: '#fbbf24',
  calm: '#34d399',
  sad: '#94a3b8',
  anxious: '#f87171',
  excited: '#fb923c',
  angry: '#f87171',
  peaceful: '#38bdf8',
  stressed: '#c084fc'
};

export const MOOD_GRADIENTS: Record<MoodType, string> = {
  happy: 'from-yellow-400 to-orange-400',
  calm: 'from-green-400 to-blue-400',
  sad: 'from-gray-400 to-blue-400',
  anxious: 'from-red-400 to-pink-400',
  excited: 'from-orange-400 to-red-400',
  angry: 'from-red-500 to-red-600',
  peaceful: 'from-blue-400 to-purple-400',
  stressed: 'from-purple-400 to-pink-400'
};

export const MOOD_BACKGROUNDS: Record<MoodType, string> = {
  happy: '#fef3c7',
  calm: '#d1fae5',
  sad: '#f1f5f9',
  anxious: '#fee2e2',
  excited: '#ffedd5',
  angry: '#fee2e2',
  peaceful: '#e0f2fe',
  stressed: '#f3e8ff'
};

// Quiz Questions for Mood Assessment
export const MOOD_QUIZ_QUESTIONS = [
  {
    id: 'energy',
    question: 'How are your energy levels today?',
    options: [
      { value: 'very-low', label: 'Very Low', weight: -2 },
      { value: 'low', label: 'Low', weight: -1 },
      { value: 'normal', label: 'Normal', weight: 0 },
      { value: 'high', label: 'High', weight: 1 },
      { value: 'very-high', label: 'Very High', weight: 2 }
    ]
  },
  {
    id: 'social',
    question: 'How do you feel about social interactions right now?',
    options: [
      { value: 'avoiding', label: 'Want to avoid them', weight: -2 },
      { value: 'reluctant', label: 'Feeling reluctant', weight: -1 },
      { value: 'neutral', label: 'Neutral', weight: 0 },
      { value: 'welcoming', label: 'Welcoming them', weight: 1 },
      { value: 'seeking', label: 'Actively seeking them', weight: 2 }
    ]
  },
  {
    id: 'outlook',
    question: 'How would you describe your current outlook?',
    options: [
      { value: 'pessimistic', label: 'Pessimistic', weight: -2 },
      { value: 'concerned', label: 'Somewhat concerned', weight: -1 },
      { value: 'balanced', label: 'Balanced', weight: 0 },
      { value: 'optimistic', label: 'Optimistic', weight: 1 },
      { value: 'very-positive', label: 'Very positive', weight: 2 }
    ]
  }
];

// Navigation Items
export const NAV_ITEMS = [
  {
    label: 'Home',
    path: '/',
    icon: '🏠',
    requiresAuth: false
  },
  {
    label: 'Mood',
    path: '/mood',
    icon: '💭',
    requiresAuth: true,
    moodDependent: false
  },
  {
    label: 'Stories',
    path: '/stories',
    icon: '📚',
    requiresAuth: true,
    moodDependent: true
  },
  {
    label: 'Chat',
    path: '/chat',
    icon: '💬',
    requiresAuth: true,
    moodDependent: false
  },
  {
    label: 'Music',
    path: '/music',
    icon: '🎵',
    requiresAuth: false,
    moodDependent: true
  }
];

// Animation Durations
export const ANIMATION_DURATIONS = {
  fast: 150,
  normal: 300,
  slow: 500,
  reduced: 50 // For reduced motion preference
};

// Breakpoints (matching Tailwind)
export const BREAKPOINTS = {
  xs: 375,
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  '2xl': 1536
};

// Text Sizes
export const TEXT_SIZE_MULTIPLIERS = {
  small: 0.875,
  medium: 1,
  large: 1.125
};

// Storage Keys
export const STORAGE_KEYS = {
  AUTH_TOKEN: 'mental_wellness_token',
  USER_PREFERENCES: 'mental_wellness_preferences',
  THEME: 'mental_wellness_theme',
  CURRENT_MOOD: 'mental_wellness_current_mood',
  CHAT_HISTORY: 'mental_wellness_chat_history',
  MUSIC_PREFERENCES: 'mental_wellness_music_preferences'
};

// Feature Flags
export const FEATURE_FLAGS = {
  enableAIChat: true,
  enableStoryGeneration: true,
  enableMusicRecommendations: true,
  enableMoodTracking: true,
  enableAccessibilityFeatures: true,
  enablePixiJS: true,
  enableAdvancedAnimations: true
};

// Error Messages
export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Network error. Please check your connection and try again.',
  UNAUTHORIZED: 'Please log in to access this feature.',
  FORBIDDEN: 'You don\'t have permission to access this resource.',
  NOT_FOUND: 'The requested resource was not found.',
  SERVER_ERROR: 'Something went wrong on our end. Please try again later.',
  VALIDATION_ERROR: 'Please check your input and try again.',
  RATE_LIMIT: 'Too many requests. Please wait a moment and try again.',
  UNKNOWN_ERROR: 'An unexpected error occurred. Please try again.'
};

// Success Messages
export const SUCCESS_MESSAGES = {
  MOOD_SAVED: 'Your mood has been saved successfully!',
  STORY_GENERATED: 'Your personalized story has been created!',
  MESSAGE_SENT: 'Message sent successfully!',
  PREFERENCES_UPDATED: 'Your preferences have been updated!',
  ACCOUNT_CREATED: 'Welcome! Your account has been created successfully!',
  LOGIN_SUCCESS: 'Welcome back!',
  LOGOUT_SUCCESS: 'You\'ve been logged out successfully.'
};

// Mental Health Resources
export const MENTAL_HEALTH_RESOURCES = {
  crisis: {
    name: 'Suicide & Crisis Lifeline',
    phone: '988',
    website: 'https://suicidepreventionlifeline.org/'
  },
  text: {
    name: 'Crisis Text Line',
    number: '741741',
    instructions: 'Text HOME to 741741'
  },
  emergency: {
    name: 'Emergency Services',
    number: '911'
  },
  websites: [
    {
      name: 'National Alliance on Mental Illness',
      url: 'https://nami.org/'
    },
    {
      name: 'Mental Health America',
      url: 'https://mhanational.org/'
    },
    {
      name: 'Anxiety and Depression Association of America',
      url: 'https://adaa.org/'
    }
  ]
};

// App Metadata
export const APP_METADATA = {
  name: 'Mental Wellness Companion',
  description: 'Your personal AI-powered mental wellness companion with mood tracking, storytelling, and supportive chat.',
  version: '1.0.0',
  author: 'Mental Wellness Team',
  keywords: ['mental health', 'wellness', 'mood tracking', 'AI chat', 'storytelling'],
  supportEmail: 'support@mentalwellness.app'
};