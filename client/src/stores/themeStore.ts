import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { ThemeState } from '../types';
import { STORAGE_KEYS } from '../utils/constants';

interface ThemeStore extends ThemeState {
  initialize: () => void;
}

export const useThemeStore = create<ThemeStore>()(
  persist(
    (set, get) => ({
      theme: 'light',
      systemTheme: 'light',

      initialize: () => {
        // Get system preference
        const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
        
        // Listen for system theme changes
        window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
          const newSystemTheme = e.matches ? 'dark' : 'light';
          set({ systemTheme: newSystemTheme });
          
          // If user hasn't set a preference, follow system
          const stored = localStorage.getItem(STORAGE_KEYS.THEME);
          if (!stored) {
            get().setTheme(newSystemTheme);
          }
        });

        set({ systemTheme });

        // Apply initial theme
        const currentTheme = get().theme;
        document.documentElement.classList.toggle('dark', currentTheme === 'dark');
      },

      toggleTheme: () => {
        const { theme } = get();
        const newTheme = theme === 'light' ? 'dark' : 'light';
        get().setTheme(newTheme);
      },

      setTheme: (theme: 'light' | 'dark') => {
        set({ theme });
        document.documentElement.classList.toggle('dark', theme === 'dark');
        
        // Update meta theme-color for mobile browsers
        const metaThemeColor = document.querySelector('meta[name="theme-color"]');
        if (metaThemeColor) {
          metaThemeColor.setAttribute('content', theme === 'dark' ? '#1a1a1a' : '#ffffff');
        }
      }
    }),
    {
      name: 'theme-store',
      partialize: (state) => ({
        theme: state.theme
      })
    }
  )
);