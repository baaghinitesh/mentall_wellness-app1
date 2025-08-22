// API Response Types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message: string;
  error?: string;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

// User Types
export interface User {
  id: string;
  username: string;
  email: string;
  preferences: UserPreferences;
  currentMood?: string;
  createdAt: string;
  updatedAt: string;
}

export interface UserPreferences {
  theme: 'light' | 'dark';
  reducedMotion: boolean;
  textSize: 'small' | 'medium' | 'large';
  highContrast: boolean;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  loading: boolean;
}

// Mood Types
export type MoodType = 'happy' | 'sad' | 'anxious' | 'calm' | 'excited' | 'angry' | 'peaceful' | 'stressed';

export interface MoodEntry {
  _id: string;
  userId: string;
  mood: MoodType;
  intensity: number;
  tags: string[];
  notes?: string;
  timestamp: string;
  quizResponses?: {
    question1: string;
    question2: string;
    question3: string;
    moodScore: number;
  };
  createdAt: string;
  updatedAt: string;
}

export interface CreateMoodRequest {
  mood: MoodType;
  intensity: number;
  tags?: string[];
  notes?: string;
  quizResponses?: {
    question1: string;
    question2: string;
    question3: string;
    moodScore: number;
  };
}

export interface MoodStats {
  stats: Array<{
    _id: MoodType;
    count: number;
    avgIntensity: number;
  }>;
  recent: MoodEntry[];
  period: string;
}

// Story Types
export interface StoryPanel {
  id: string;
  text: string;
  imagePrompt: string;
  imageUrl?: string;
  backgroundColor: string;
  textColor: string;
  position: number;
}

export interface Story {
  _id: string;
  userId: string;
  mood: MoodType;
  title: string;
  content: string;
  panels: StoryPanel[];
  generated: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface GenerateStoryRequest {
  mood: MoodType;
  theme?: string;
  length?: 'short' | 'medium' | 'long';
}

// Chat Types
export interface ChatMessage {
  id: string;
  content: string;
  sender: 'user' | 'ai';
  timestamp: string;
  mood?: MoodType;
}

export interface ChatSession {
  _id: string;
  userId: string;
  sessionId: string;
  messages: ChatMessage[];
  mood?: MoodType;
  startedAt: string;
  lastMessageAt: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ChatMessageRequest {
  content: string;
  sessionId?: string;
  mood?: MoodType;
}

// Music Types
export interface MusicTrack {
  _id: string;
  name: string;
  artist: string;
  url: string;
  mood: MoodType[];
  genre: string;
  duration: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface MusicRecommendationsRequest {
  moods: MoodType[];
  limit?: number;
}

// UI State Types
export interface ThemeState {
  theme: 'light' | 'dark';
  systemTheme: 'light' | 'dark';
  toggleTheme: () => void;
  setTheme: (theme: 'light' | 'dark') => void;
}

export interface AccessibilityState {
  textSize: 'small' | 'medium' | 'large';
  reducedMotion: boolean;
  highContrast: boolean;
  setTextSize: (size: 'small' | 'medium' | 'large') => void;
  toggleReducedMotion: () => void;
  toggleHighContrast: () => void;
}

export interface MoodUIState {
  currentMood: MoodType | null;
  moodColors: Record<MoodType, string>;
  moodGradients: Record<MoodType, string>;
  setCurrentMood: (mood: MoodType | null) => void;
  getMoodColor: (mood: MoodType) => string;
  getMoodGradient: (mood: MoodType) => string;
  getMoodEmoji: (mood: MoodType) => string;
}

// Component Props Types
export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'mood';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

export interface MoodSelectorProps {
  selectedMood?: MoodType;
  onMoodSelect: (mood: MoodType) => void;
  showIntensity?: boolean;
  intensity?: number;
  onIntensityChange?: (intensity: number) => void;
}

export interface StoryPanelProps {
  panel: StoryPanel;
  index: number;
  isActive?: boolean;
  onClick?: () => void;
}

export interface ChatBubbleProps {
  message: ChatMessage;
  isLast: boolean;
}

export interface MusicPlayerProps {
  track: MusicTrack | null;
  isPlaying: boolean;
  onPlay: () => void;
  onPause: () => void;
  onNext: () => void;
  onPrevious: () => void;
  volume: number;
  onVolumeChange: (volume: number) => void;
}

// Form Types
export interface LoginFormData {
  email: string;
  password: string;
}

export interface RegisterFormData {
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export interface MoodFormData {
  mood: MoodType;
  intensity: number;
  tags: string[];
  notes: string;
}

export interface QuizFormData {
  question1: string;
  question2: string;
  question3: string;
}

// Navigation Types
export interface NavItem {
  label: string;
  path: string;
  icon: React.ReactNode;
  requiresAuth?: boolean;
  moodDependent?: boolean;
}

// Error Types
export interface AppError {
  message: string;
  code?: string;
  details?: any;
}

// Loading States
export interface LoadingState {
  isLoading: boolean;
  error: AppError | null;
}

// Feature Flags
export interface FeatureFlags {
  enableAIChat: boolean;
  enableStoryGeneration: boolean;
  enableMusicRecommendations: boolean;
  enableMoodTracking: boolean;
  enableAccessibilityFeatures: boolean;
}

// Analytics Types
export interface AnalyticsEvent {
  name: string;
  properties?: Record<string, any>;
  timestamp?: Date;
}

// App Configuration
export interface AppConfig {
  apiBaseUrl: string;
  features: FeatureFlags;
  theme: {
    defaultTheme: 'light' | 'dark';
    respectSystemPreference: boolean;
  };
  accessibility: {
    defaultTextSize: 'small' | 'medium' | 'large';
    defaultReducedMotion: boolean;
    defaultHighContrast: boolean;
  };
}