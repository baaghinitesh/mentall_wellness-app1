import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { AuthState, User, LoginFormData, RegisterFormData } from '../types';
import { authAPI } from '../services/api';
import { STORAGE_KEYS } from '../utils/constants';

interface AuthStore extends AuthState {
  login: (credentials: LoginFormData) => Promise<void>;
  register: (userData: RegisterFormData) => Promise<void>;
  logout: () => void;
  updateUser: (updates: Partial<User>) => void;
  checkAuth: () => Promise<void>;
  clearError: () => void;
  error: string | null;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      loading: false,
      error: null,

      login: async (credentials: LoginFormData) => {
        set({ loading: true, error: null });
        
        try {
          const { user, token } = await authAPI.login(credentials);
          
          // Store token in localStorage
          localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, token);
          
          set({
            user,
            token,
            isAuthenticated: true,
            loading: false,
            error: null
          });
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : 'Login failed';
          set({
            loading: false,
            error: errorMessage,
            isAuthenticated: false,
            user: null,
            token: null
          });
          localStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
          throw error;
        }
      },

      register: async (userData: RegisterFormData) => {
        set({ loading: true, error: null });
        
        try {
          const { user, token } = await authAPI.register(userData);
          
          // Store token in localStorage
          localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, token);
          
          set({
            user,
            token,
            isAuthenticated: true,
            loading: false,
            error: null
          });
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : 'Registration failed';
          set({
            loading: false,
            error: errorMessage,
            isAuthenticated: false,
            user: null,
            token: null
          });
          localStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
          throw error;
        }
      },

      logout: () => {
        localStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
        localStorage.removeItem(STORAGE_KEYS.USER_PREFERENCES);
        localStorage.removeItem(STORAGE_KEYS.CURRENT_MOOD);
        
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          loading: false,
          error: null
        });
      },

      updateUser: (updates: Partial<User>) => {
        const { user } = get();
        if (user) {
          set({
            user: { ...user, ...updates }
          });
        }
      },

      checkAuth: async () => {
        const token = localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
        
        if (!token) {
          set({ isAuthenticated: false, user: null, token: null });
          return;
        }

        set({ loading: true });
        
        try {
          const user = await authAPI.getProfile();
          set({
            user,
            token,
            isAuthenticated: true,
            loading: false,
            error: null
          });
        } catch (error) {
          // Token is invalid or expired
          localStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
          set({
            user: null,
            token: null,
            isAuthenticated: false,
            loading: false,
            error: null
          });
        }
      },

      clearError: () => {
        set({ error: null });
      }
    }),
    {
      name: 'auth-store',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated
      })
    }
  )
);