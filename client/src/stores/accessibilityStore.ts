import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { AccessibilityState } from '../types';
import { STORAGE_KEYS, TEXT_SIZE_MULTIPLIERS } from '../utils/constants';

interface AccessibilityStore extends AccessibilityState {
  initialize: () => void;
  updateDocumentClasses: () => void;
}

export const useAccessibilityStore = create<AccessibilityStore>()(
  persist(
    (set, get) => ({
      textSize: 'medium',
      reducedMotion: false,
      highContrast: false,

      initialize: () => {
        // Check for system reduced motion preference
        const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        
        // Listen for changes in reduced motion preference
        window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', (e) => {
          if (e.matches) {
            set({ reducedMotion: true });
            get().updateDocumentClasses();
          }
        });

        // Set initial reduced motion if system prefers it and user hasn't set preference
        if (prefersReducedMotion && !localStorage.getItem(STORAGE_KEYS.USER_PREFERENCES)) {
          set({ reducedMotion: true });
        }

        get().updateDocumentClasses();
      },

      setTextSize: (size: 'small' | 'medium' | 'large') => {
        set({ textSize: size });
        get().updateDocumentClasses();
      },

      toggleReducedMotion: () => {
        set((state) => ({ reducedMotion: !state.reducedMotion }));
        get().updateDocumentClasses();
      },

      toggleHighContrast: () => {
        set((state) => ({ highContrast: !state.highContrast }));
        get().updateDocumentClasses();
      },

      updateDocumentClasses: () => {
        const { textSize, reducedMotion, highContrast } = get();
        const root = document.documentElement;

        // Update CSS custom properties
        root.style.setProperty('--font-size-multiplier', TEXT_SIZE_MULTIPLIERS[textSize].toString());
        root.style.setProperty('--motion-reduce', reducedMotion ? '1' : '0');
        root.style.setProperty('--high-contrast', highContrast ? '1' : '0');

        // Update classes
        root.classList.toggle('text-size-small', textSize === 'small');
        root.classList.toggle('text-size-medium', textSize === 'medium');
        root.classList.toggle('text-size-large', textSize === 'large');
        root.classList.toggle('reduce-motion', reducedMotion);
        root.classList.toggle('high-contrast', highContrast);

        // Announce changes to screen readers
        const announcements = [];
        if (textSize !== 'medium') {
          announcements.push(`Text size changed to ${textSize}`);
        }
        if (reducedMotion) {
          announcements.push('Reduced motion enabled');
        }
        if (highContrast) {
          announcements.push('High contrast mode enabled');
        }

        if (announcements.length > 0) {
          const announcement = announcements.join(', ');
          // Create a temporary element to announce changes
          const announce = document.createElement('div');
          announce.setAttribute('aria-live', 'polite');
          announce.setAttribute('aria-atomic', 'true');
          announce.className = 'sr-only';
          announce.textContent = announcement;
          document.body.appendChild(announce);
          setTimeout(() => document.body.removeChild(announce), 1000);
        }
      }
    }),
    {
      name: 'accessibility-store',
      partialize: (state) => ({
        textSize: state.textSize,
        reducedMotion: state.reducedMotion,
        highContrast: state.highContrast
      })
    }
  )
);