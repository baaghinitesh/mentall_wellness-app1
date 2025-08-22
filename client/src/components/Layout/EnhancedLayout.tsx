import React, { useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { motion } from 'framer-motion';
import { EnhancedNavbar } from '../Navigation';
import Footer from './Footer';
import { useThemeStore } from '../../stores/themeStore';
import { useMoodStore } from '../../stores/moodStore';
import { useAccessibilityStore } from '../../stores/accessibilityStore';
import { cn } from '../../utils/cn';

const EnhancedLayout: React.FC = () => {
  const { theme } = useThemeStore();
  const { currentMood, getMoodColor, getMoodGradient } = useMoodStore();
  const { reducedMotion, textSize, highContrast } = useAccessibilityStore();

  // Apply theme and accessibility classes to document
  useEffect(() => {
    const root = document.documentElement;
    
    // Theme classes
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }

    // Accessibility classes
    root.classList.toggle('reduced-motion', reducedMotion);
    root.classList.toggle('high-contrast', highContrast);
    
    // Text size classes
    root.classList.remove('text-size-small', 'text-size-medium', 'text-size-large');
    root.classList.add(`text-size-${textSize}`);

    // Mood classes
    const moodClasses = ['mood-happy', 'mood-sad', 'mood-anxious', 'mood-calm', 'mood-excited', 'mood-angry', 'mood-peaceful', 'mood-stressed'];
    moodClasses.forEach(cls => root.classList.remove(cls));
    
    if (currentMood) {
      root.classList.add(`mood-${currentMood}`);
      
      // Set CSS custom properties for dynamic theming
      const moodColor = getMoodColor(currentMood as any);
      const moodGradient = getMoodGradient(currentMood as any);
      
      root.style.setProperty('--mood-color', moodColor);
      root.style.setProperty('--mood-gradient-from', moodGradient.split(' ')[0].replace('from-', ''));
      root.style.setProperty('--mood-gradient-to', moodGradient.split(' ')[1].replace('to-', ''));
    }
  }, [theme, currentMood, reducedMotion, textSize, highContrast, getMoodColor, getMoodGradient]);

  const layoutVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: {
        duration: reducedMotion ? 0.2 : 0.5,
        ease: "easeInOut" as any
      }
    }
  } as any;

  const mainVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: {
        duration: reducedMotion ? 0.3 : 0.6,
        delay: reducedMotion ? 0.1 : 0.2,
        ease: "easeInOut" as any
      }
    }
  } as any;

  const moodColor = currentMood ? getMoodColor(currentMood as any) : undefined;

  return (
    <motion.div
      variants={layoutVariants}
      initial="hidden"
      animate="visible"
      className={cn(
        'min-h-screen flex flex-col transition-colors duration-500',
        // Base background
        'bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-100',
        'dark:from-gray-900 dark:via-gray-800 dark:to-gray-900',
        // High contrast mode
        highContrast && 'bg-white dark:bg-black',
        // Mood-based background overlay
        currentMood && !highContrast && 'relative'
      )}
    >
      {/* Mood-based background overlay */}
      {currentMood && !highContrast && (
        <div
          className="fixed inset-0 pointer-events-none opacity-5 transition-opacity duration-1000"
          style={{
            background: `radial-gradient(circle at 30% 70%, ${moodColor}40 0%, transparent 50%), radial-gradient(circle at 70% 30%, ${moodColor}20 0%, transparent 50%)`
          }}
        />
      )}

      {/* Enhanced Navigation */}
      <EnhancedNavbar />
      
      {/* Main content area */}
      <motion.main
        variants={mainVariants}
        className={cn(
          'flex-1 pt-20 pb-8 relative z-10',
          // Add extra padding for accessibility
          textSize === 'large' && 'pt-24'
        )}
        id="main-content"
        role="main"
        aria-label="Main content"
      >
        {/* Content wrapper with mood-based styling */}
        <div
          className={cn(
            'transition-all duration-500',
            currentMood && !highContrast && 'backdrop-blur-[1px]'
          )}
        >
          <Outlet />
        </div>
      </motion.main>
      
      {/* Footer */}
      <Footer />

      {/* Accessibility announcements */}
      <div 
        id="accessibility-announcements" 
        className="sr-only" 
        aria-live="polite" 
        aria-atomic="true"
      />

      {/* Focus trap helper */}
      <div className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:bg-blue-600 focus:text-white focus:px-4 focus:py-2 focus:rounded">
        <a href="#main-content">Skip to main content</a>
      </div>

      {/* Mood transition effects */}
      {currentMood && !reducedMotion && !highContrast && (
        <div className="fixed inset-0 pointer-events-none z-0">
          {/* Subtle floating particles */}
          {[...Array(8)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-1 h-1 rounded-full opacity-20"
              style={{ backgroundColor: moodColor }}
              initial={{
                x: Math.random() * window.innerWidth,
                y: Math.random() * window.innerHeight,
              }}
              animate={{
                x: Math.random() * window.innerWidth,
                y: Math.random() * window.innerHeight,
              }}
              transition={{
                duration: Math.random() * 20 + 20,
                repeat: Infinity,
                repeatType: "reverse",
                ease: "linear"
              }}
            />
          ))}
        </div>
      )}
    </motion.div>
  );
};

export default EnhancedLayout;