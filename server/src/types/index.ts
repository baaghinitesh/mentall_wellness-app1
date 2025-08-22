import { Document } from 'mongoose';

export interface IUser extends Document {
  username: string;
  email: string;
  passwordHash?: string;
  preferences: {
    theme: 'light' | 'dark';
    reducedMotion: boolean;
    textSize: 'small' | 'medium' | 'large';
    highContrast: boolean;
  };
  currentMood?: IMoodEntry['_id'];
  createdAt: Date;
  updatedAt: Date;
}

export interface IMoodEntry extends Document {
  userId: IUser['_id'];
  mood: 'happy' | 'sad' | 'anxious' | 'calm' | 'excited' | 'angry' | 'peaceful' | 'stressed';
  intensity: number; // 1-10 scale
  tags: string[];
  notes?: string;
  timestamp: Date;
  quizResponses?: {
    question1: string;
    question2: string;
    question3: string;
    moodScore: number;
  };
}

export interface IStory extends Document {
  userId: IUser['_id'];
  mood: IMoodEntry['mood'];
  title: string;
  content: string;
  panels: IStoryPanel[];
  generated: boolean;
  createdAt: Date;
}

export interface IStoryPanel {
  id: string;
  text: string;
  imagePrompt: string;
  imageUrl?: string;
  backgroundColor: string;
  textColor: string;
  position: number;
}

export interface IChatSession extends Document {
  userId: IUser['_id'];
  sessionId: string;
  messages: IChatMessage[];
  mood?: IMoodEntry['mood'];
  startedAt: Date;
  lastMessageAt: Date;
  isActive: boolean;
}

export interface IChatMessage {
  id: string;
  content: string;
  sender: 'user' | 'ai';
  timestamp: Date;
  mood?: IMoodEntry['mood'];
}

export interface IMusicTrack extends Document {
  name: string;
  artist: string;
  url: string;
  mood: IMoodEntry['mood'][];
  genre: string;
  duration: number; // in seconds
  isActive: boolean;
}

export interface IHealthCheck {
  status: 'healthy' | 'unhealthy';
  timestamp: Date;
  services: {
    database: 'connected' | 'disconnected';
    ai: 'available' | 'unavailable';
  };
  uptime: number;
}

// API Response types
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

// Request types
export interface CreateMoodRequest {
  mood: IMoodEntry['mood'];
  intensity: number;
  tags?: string[];
  notes?: string;
  quizResponses?: IMoodEntry['quizResponses'];
}

export interface ChatMessageRequest {
  content: string;
  sessionId?: string;
  mood?: IMoodEntry['mood'];
}

export interface GenerateStoryRequest {
  mood: IMoodEntry['mood'];
  theme?: string;
  length?: 'short' | 'medium' | 'long';
}