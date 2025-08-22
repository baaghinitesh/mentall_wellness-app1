import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { MoodUIState, MoodType } from '../types';
import { MOOD_COLORS, MOOD_GRADIENTS } from '../utils/constants';

interface MoodStore extends MoodUIState {
  hasCompletedInitialAssessment: boolean;
  setMoodTheme: (mood: MoodType | null) => void;
  setCurrentMood: (mood: MoodType | null) => void;
  completeInitialAssessment: () => void;
  clearMood: () => void;
}

export const useMoodStore = create<MoodStore>()(
  persist(
    (set, get) => ({
      currentMood: null,
      hasCompletedInitialAssessment: false,
      moodColors: MOOD_COLORS,
      moodGradients: MOOD_GRADIENTS,

      setCurrentMood: (mood: MoodType | null) => {
        set({ currentMood: mood });
        get().setMoodTheme(mood);
        // Mark assessment as completed when mood is set
        if (mood && !get().hasCompletedInitialAssessment) {
          get().completeInitialAssessment();
        }
      },

      completeInitialAssessment: () => {
        set({ hasCompletedInitialAssessment: true });
      },

      getMoodColor: (mood: MoodType) => {
        return get().moodColors[mood] || '#6b7280';
      },

      getMoodGradient: (mood: MoodType) => {
        return get().moodGradients[mood] || 'from-gray-400 to-gray-500';
      },

      getMoodEmoji: (mood: MoodType) => {
        const moodEmojis = {
          happy: '😊',
          sad: '😢',
          anxious: '😰',
          calm: '😌',
          excited: '🤩',
          angry: '😡',
          peaceful: '☮️',
          stressed: '😫'
        };
        return moodEmojis[mood] || '😐';
      },

      setMoodTheme: (mood: MoodType | null) => {
        const root = document.documentElement;
        
        // Remove existing mood classes
        Object.keys(MOOD_COLORS).forEach(moodKey => {
          root.classList.remove(`mood-${moodKey}`);
        });

        if (mood) {
          // Add current mood class
          root.classList.add(`mood-${mood}`);
          
          // Set CSS custom properties for dynamic theming
          const color = get().getMoodColor(mood);
          root.style.setProperty('--current-mood-color', color);
          
          // Set meta theme color for mobile browsers
          const metaThemeColor = document.querySelector('meta[name="theme-color"]');
          if (metaThemeColor) {
            metaThemeColor.setAttribute('content', color);
          }
          
          // Update document background with subtle mood color
          document.body.style.setProperty(
            'background-image', 
            `linear-gradient(135deg, ${color}05 0%, transparent 50%)`
          );
        } else {
          // Reset to default
          root.style.removeProperty('--current-mood-color');
          document.body.style.removeProperty('background-image');
        }
      },

      clearMood: () => {
        set({ currentMood: null });
        get().setMoodTheme(null);
      }
    }),
    {
      name: 'mood-store',
      partialize: (state) => ({
        currentMood: state.currentMood,
        hasCompletedInitialAssessment: state.hasCompletedInitialAssessment
      })
    }
  )
);