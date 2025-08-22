import axios, { AxiosResponse, AxiosError } from 'axios';
import { 
  ApiResponse, 
  PaginatedResponse, 
  User, 
  MoodEntry, 
  CreateMoodRequest, 
  MoodStats,
  Story,
  GenerateStoryRequest,
  ChatSession,
  ChatMessageRequest,
  MusicTrack,
  MusicRecommendationsRequest,
  LoginFormData,
  RegisterFormData
} from '../types';
import { API_BASE_URL, STORAGE_KEYS } from '../utils/constants';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response: AxiosResponse) => response,
  (error: AxiosError) => {
    // Handle token expiration
    if (error.response?.status === 401) {
      localStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
      window.location.href = '/login';
    }
    
    return Promise.reject(error);
  }
);

// Generic API call wrapper
const apiCall = async <T>(
  request: () => Promise<AxiosResponse<ApiResponse<T>>>
): Promise<T> => {
  try {
    const response = await request();
    
    if (!response.data.success) {
      throw new Error(response.data.message || 'API call failed');
    }
    
    return response.data.data as T;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const message = error.response?.data?.message || error.message;
      throw new Error(message);
    }
    throw error;
  }
};

// Auth API
export const authAPI = {
  login: async (credentials: LoginFormData): Promise<{ user: User; token: string }> => {
    return apiCall(() => api.post('/users/login', credentials));
  },

  register: async (userData: RegisterFormData): Promise<{ user: User; token: string }> => {
    return apiCall(() => api.post('/users/register', userData));
  },

  getProfile: async (): Promise<User> => {
    return apiCall(() => api.get('/users/profile'));
  },

  updateProfile: async (updates: Partial<User>): Promise<User> => {
    return apiCall(() => api.put('/users/profile', updates));
  },

  updatePreferences: async (preferences: Partial<User['preferences']>): Promise<{ preferences: User['preferences'] }> => {
    return apiCall(() => api.patch('/users/preferences', preferences));
  },

  changePassword: async (passwordData: { currentPassword: string; newPassword: string }): Promise<void> => {
    return apiCall(() => api.patch('/users/password', passwordData));
  },

  deleteAccount: async (password: string): Promise<void> => {
    return apiCall(() => api.delete('/users/account', { data: { password } }));
  }
};

// Mood API
export const moodAPI = {
  createMoodEntry: async (moodData: CreateMoodRequest): Promise<MoodEntry> => {
    return apiCall(() => api.post('/moods', moodData));
  },

  getMoodHistory: async (page = 1, limit = 20): Promise<PaginatedResponse<MoodEntry>> => {
    const response = await api.get(`/moods/history?page=${page}&limit=${limit}`);
    return response.data;
  },

  getCurrentMood: async (): Promise<MoodEntry | null> => {
    return apiCall(() => api.get('/moods/current'));
  },

  getMoodStats: async (days = 30): Promise<MoodStats> => {
    return apiCall(() => api.get(`/moods/stats?days=${days}`));
  },

  getMoodEntry: async (id: string): Promise<MoodEntry> => {
    return apiCall(() => api.get(`/moods/${id}`));
  },

  updateMoodEntry: async (id: string, updates: Partial<CreateMoodRequest>): Promise<MoodEntry> => {
    return apiCall(() => api.put(`/moods/${id}`, updates));
  },

  deleteMoodEntry: async (id: string): Promise<void> => {
    return apiCall(() => api.delete(`/moods/${id}`));
  },

  getPublicInsights: async (): Promise<any> => {
    return apiCall(() => api.get('/moods/insights/public'));
  }
};

// Story API
export const storyAPI = {
  generateStory: async (request: GenerateStoryRequest): Promise<Story> => {
    return apiCall(() => api.post('/stories/generate', request));
  },

  getMyStories: async (page = 1, limit = 10, mood?: string): Promise<PaginatedResponse<Story>> => {
    const params = new URLSearchParams({ page: page.toString(), limit: limit.toString() });
    if (mood) params.append('mood', mood);
    
    const response = await api.get(`/stories/my-stories?${params}`);
    return response.data;
  },

  getStory: async (id: string): Promise<Story> => {
    return apiCall(() => api.get(`/stories/${id}`));
  },

  updateStory: async (id: string, updates: { title?: string; content?: string }): Promise<Story> => {
    return apiCall(() => api.put(`/stories/${id}`, updates));
  },

  deleteStory: async (id: string): Promise<void> => {
    return apiCall(() => api.delete(`/stories/${id}`));
  },

  getFeaturedStories: async (mood?: string, limit = 5): Promise<Story[]> => {
    const params = new URLSearchParams({ limit: limit.toString() });
    if (mood) params.append('mood', mood);
    
    return apiCall(() => api.get(`/stories/featured/public?${params}`));
  },

  getStorySuggestions: async (mood: string, limit = 3): Promise<any> => {
    return apiCall(() => api.get(`/stories/suggestions/${mood}?limit=${limit}`));
  }
};

// Chat API
export const chatAPI = {
  createSession: async (mood?: string): Promise<ChatSession> => {
    return apiCall(() => api.post('/chat/sessions', { mood }));
  },

  sendMessage: async (request: ChatMessageRequest): Promise<ChatSession> => {
    return apiCall(() => api.post('/chat/messages', request));
  },

  getSession: async (sessionId: string): Promise<ChatSession> => {
    return apiCall(() => api.get(`/chat/sessions/${sessionId}`));
  },

  getSessions: async (limit = 10): Promise<{ sessions: any[]; count: number }> => {
    return apiCall(() => api.get(`/chat/sessions?limit=${limit}`));
  },

  getActiveSession: async (): Promise<ChatSession> => {
    return apiCall(() => api.get('/chat/sessions/active/current'));
  },

  endSession: async (sessionId: string): Promise<any> => {
    return apiCall(() => api.patch(`/chat/sessions/${sessionId}/end`));
  },

  deleteSession: async (sessionId: string): Promise<void> => {
    return apiCall(() => api.delete(`/chat/sessions/${sessionId}`));
  },

  getChatStats: async (): Promise<any> => {
    return apiCall(() => api.get('/chat/stats'));
  }
};

// Music API
export const musicAPI = {
  getTracksByMood: async (mood: string, limit = 10, random = false): Promise<{ mood: string; tracks: MusicTrack[]; count: number }> => {
    const params = new URLSearchParams({ limit: limit.toString() });
    if (random) params.append('random', 'true');
    
    return apiCall(() => api.get(`/music/mood/${mood}?${params}`));
  },

  getGenres: async (): Promise<{ genres: string[] }> => {
    return apiCall(() => api.get('/music/genres'));
  },

  getTracksByGenre: async (genre: string, page = 1, limit = 10): Promise<any> => {
    const params = new URLSearchParams({ 
      page: page.toString(), 
      limit: limit.toString() 
    });
    
    return apiCall(() => api.get(`/music/genre/${genre}?${params}`));
  },

  getFeaturedTracks: async (limit = 15): Promise<{ tracks: MusicTrack[]; count: number }> => {
    return apiCall(() => api.get(`/music/featured?limit=${limit}`));
  },

  getRecommendations: async (request: MusicRecommendationsRequest): Promise<{ moods: string[]; tracks: MusicTrack[]; count: number }> => {
    return apiCall(() => api.post('/music/recommendations', request));
  },

  searchTracks: async (query: string, filters?: { genre?: string; mood?: string }, page = 1, limit = 10): Promise<any> => {
    const params = new URLSearchParams({ 
      q: query,
      page: page.toString(), 
      limit: limit.toString() 
    });
    
    if (filters?.genre) params.append('genre', filters.genre);
    if (filters?.mood) params.append('mood', filters.mood);
    
    return apiCall(() => api.get(`/music/search?${params}`));
  },

  getTrack: async (id: string): Promise<MusicTrack> => {
    return apiCall(() => api.get(`/music/${id}`));
  }
};

// Health Check API
export const healthAPI = {
  checkHealth: async (): Promise<any> => {
    const response = await api.get('/health');
    return response.data;
  }
};

export default api;