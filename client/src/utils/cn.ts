import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Utility function to merge Tailwind CSS classes with clsx
 * Handles conditional classes and removes conflicts
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Generate mood-based CSS classes
 */
export function getMoodClasses(mood: string) {
  const moodClasses = {
    happy: 'mood-happy gradient-mood-happy',
    calm: 'mood-calm gradient-mood-calm',
    sad: 'mood-sad gradient-mood-sad',
    anxious: 'mood-anxious gradient-mood-anxious',
    excited: 'mood-excited gradient-mood-excited',
    angry: 'mood-angry gradient-mood-angry',
    peaceful: 'mood-peaceful gradient-mood-peaceful',
    stressed: 'mood-stressed gradient-mood-stressed',
  };

  return moodClasses[mood as keyof typeof moodClasses] || '';
}

/**
 * Generate responsive classes based on screen size
 */
export function getResponsiveClasses(
  mobile: string,
  tablet?: string,
  desktop?: string
) {
  return cn(
    mobile,
    tablet && `md:${tablet}`,
    desktop && `lg:${desktop}`
  );
}

/**
 * Apply accessibility classes based on user preferences
 */
export function getAccessibilityClasses(preferences: {
  textSize?: 'small' | 'medium' | 'large';
  reducedMotion?: boolean;
  highContrast?: boolean;
}) {
  return cn(
    preferences.textSize && `text-size-${preferences.textSize}`,
    preferences.reducedMotion && 'reduce-motion',
    preferences.highContrast && 'high-contrast'
  );
}