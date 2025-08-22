import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useMoodStore } from '../../stores/moodStore';
import { useAccessibilityStore } from '../../stores/accessibilityStore';
import { useAuthStore } from '../../stores/authStore';
import { cn } from '../../utils/cn';
import MoodTracker from './MoodTracker';
import QuickActions from './QuickActions';
import WellnessInsights from './WellnessInsights';

const Dashboard: React.FC = () => {
  const { currentMood, getMoodColor, getMoodEmoji } = useMoodStore();
  const { reducedMotion, textSize, highContrast } = useAccessibilityStore();
  const { user } = useAuthStore();
  const [currentTime, setCurrentTime] = useState(new Date());
  const [weatherEmoji, setWeatherEmoji] = useState('☀️');

  // Update current time
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000); // Update every minute

    return () => clearInterval(timer);
  }, []);

  // Simulate weather (in a real app, this would come from an API)
  useEffect(() => {
    const weathers = ['☀️', '⛅', '🌤️', '🌦️', '🌈'];
    setWeatherEmoji(weathers[Math.floor(Math.random() * weathers.length)]);
  }, []);

  const getTimeGreeting = () => {
    const hour = currentTime.getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const getTextSizeClass = () => {
    switch (textSize) {
      case 'small': return 'text-sm';
      case 'large': return 'text-lg';
      default: return 'text-base';
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: {
        duration: reducedMotion ? 0.2 : 0.8,
        staggerChildren: reducedMotion ? 0 : 0.1,
        ease: "easeOut" as any
      }
    }
  };

  const headerVariants = {
    hidden: { opacity: 0, y: -20 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: {
        duration: reducedMotion ? 0.2 : 0.6,
        ease: "easeOut" as any
      }
    }
  };

  const gridVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: {
        duration: reducedMotion ? 0.2 : 0.6,
        staggerChildren: reducedMotion ? 0 : 0.15,
        ease: "easeOut" as any
      }
    }
  };

  const cardVariants = {
    hidden: { opacity: 0, scale: 0.95, y: 20 },
    visible: { 
      opacity: 1, 
      scale: 1, 
      y: 0,
      transition: {
        duration: reducedMotion ? 0.2 : 0.5,
        ease: "easeOut" as any
      }
    }
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className={cn(
        'min-h-screen p-4 sm:p-6 lg:p-8 transition-all duration-500',
        getTextSizeClass()
      )}
    >
      {/* Header Section */}
      <motion.div variants={headerVariants} className="mb-8">
        <div
          className={cn(
            'relative rounded-3xl p-8 overflow-hidden transition-all duration-500',
            highContrast
              ? 'bg-white dark:bg-black border-2 border-black dark:border-white'
              : 'bg-gradient-to-br from-white via-gray-50 to-gray-100 dark:from-gray-800 dark:via-gray-700 dark:to-gray-800 shadow-xl border border-gray-200 dark:border-gray-600'
          )}
          style={{
            background: currentMood && !highContrast
              ? `linear-gradient(135deg, ${getMoodColor(currentMood as any)}08 0%, ${getMoodColor(currentMood as any)}03 50%, transparent 100%)`
              : undefined
          }}
        >
          {/* Pixel-art inspired background elements */}
          {!highContrast && (
            <>
              <div className="absolute top-4 right-4 w-16 h-16 bg-gradient-to-br from-purple-200 to-pink-200 dark:from-purple-800 dark:to-pink-800 rounded-2xl opacity-20 transform rotate-12" />
              <div className="absolute bottom-4 left-4 w-12 h-12 bg-gradient-to-br from-blue-200 to-cyan-200 dark:from-blue-800 dark:to-cyan-800 rounded-xl opacity-20 transform -rotate-12" />
              <div className="absolute top-1/2 right-1/4 w-8 h-8 bg-gradient-to-br from-green-200 to-emerald-200 dark:from-green-800 dark:to-emerald-800 rounded-lg opacity-15 transform rotate-45" />
              
              {/* Floating particles effect */}
              {!reducedMotion && [...Array(6)].map((_, i) => (
                <motion.div
                  key={i}
                  className="absolute w-2 h-2 rounded-full bg-gradient-to-r from-purple-400 to-pink-400 opacity-30"
                  initial={{
                    x: Math.random() * 300,
                    y: Math.random() * 200,
                  }}
                  animate={{
                    x: Math.random() * 300,
                    y: Math.random() * 200,
                  }}
                  transition={{
                    duration: Math.random() * 10 + 10,
                    repeat: Infinity,
                    repeatType: "reverse",
                    ease: "linear"
                  }}
                />
              ))}
            </>
          )}

          <div className="relative z-10">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
              <div className="mb-4 sm:mb-0">
                <motion.h1 
                  className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-2"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: reducedMotion ? 0 : 0.2 }}
                >
                  {getTimeGreeting()}{user?.username ? `, ${user.username}` : ''}!
                </motion.h1>
                
                <motion.div 
                  className="flex items-center space-x-4"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: reducedMotion ? 0 : 0.3 }}
                >
                  <div className="flex items-center space-x-2 text-gray-600 dark:text-gray-400">
                    <span className="text-xl">{weatherEmoji}</span>
                    <span>{currentTime.toLocaleDateString('en-US', { 
                      weekday: 'long', 
                      month: 'long', 
                      day: 'numeric' 
                    })}</span>
                  </div>
                  
                  {currentMood && (
                    <div className="flex items-center space-x-2">
                      <span className="text-xl">{getMoodEmoji(currentMood as any)}</span>
                      <span className="text-gray-600 dark:text-gray-400 capitalize">
                        Feeling {currentMood}
                      </span>
                    </div>
                  )}
                </motion.div>
              </div>

              {/* Quick stats */}
              <motion.div 
                className="flex space-x-4"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: reducedMotion ? 0 : 0.4 }}
              >
                <div
                  className={cn(
                    'text-center p-3 rounded-xl transition-all duration-200',
                    highContrast
                      ? 'bg-gray-100 dark:bg-gray-800'
                      : 'bg-white dark:bg-gray-700 shadow-md'
                  )}
                >
                  <div className="text-xl font-bold text-gray-900 dark:text-white">
                    {Math.floor(Math.random() * 7) + 1}
                  </div>
                  <div className="text-xs text-gray-600 dark:text-gray-400">
                    Day Streak
                  </div>
                </div>
                
                <div
                  className={cn(
                    'text-center p-3 rounded-xl transition-all duration-200',
                    highContrast
                      ? 'bg-gray-100 dark:bg-gray-800'
                      : 'bg-white dark:bg-gray-700 shadow-md'
                  )}
                >
                  <div className="text-xl font-bold text-gray-900 dark:text-white">
                    {JSON.parse(localStorage.getItem('moodHistory') || '[]').length}
                  </div>
                  <div className="text-xs text-gray-600 dark:text-gray-400">
                    Entries
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Dashboard Grid */}
      <motion.div 
        variants={gridVariants}
        className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8"
      >
        {/* Mood Tracker - Takes full width on mobile, spans 2 columns on large screens */}
        <motion.div variants={cardVariants} className="lg:col-span-2">
          <MoodTracker />
        </motion.div>

        {/* Quick Actions */}
        <motion.div variants={cardVariants}>
          <QuickActions />
        </motion.div>
      </motion.div>

      {/* Secondary Row */}
      <motion.div 
        variants={gridVariants}
        className="grid grid-cols-1 lg:grid-cols-2 gap-6"
      >
        {/* Wellness Insights */}
        <motion.div variants={cardVariants}>
          <WellnessInsights />
        </motion.div>

        {/* Daily Quote/Tip */}
        <motion.div variants={cardVariants}>
          <div
            className={cn(
              'bg-white dark:bg-gray-800 rounded-2xl shadow-lg border-2 p-6 transition-all duration-300 relative overflow-hidden',
              highContrast 
                ? 'border-black dark:border-white' 
                : 'border-gray-200 dark:border-gray-700'
            )}
          >
            {/* Decorative background */}
            {!highContrast && (
              <div className="absolute inset-0 bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 dark:from-indigo-900 dark:via-purple-900 dark:to-pink-900 opacity-50" />
            )}

            <div className="relative z-10">
              <div className="flex items-center space-x-3 mb-4">
                <div
                  className={cn(
                    'w-12 h-12 rounded-xl flex items-center justify-center text-2xl',
                    highContrast
                      ? 'bg-gray-200 dark:bg-gray-700'
                      : 'bg-gradient-to-br from-indigo-100 to-purple-100 dark:from-indigo-800 dark:to-purple-800'
                  )}
                >
                  💭
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                    Daily Inspiration
                  </h2>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Thought for today
                  </p>
                </div>
              </div>

              <blockquote className="text-gray-700 dark:text-gray-300 italic mb-4 text-lg leading-relaxed">
                "Every moment is a fresh beginning, and every breath is a chance to reset your emotional state."
              </blockquote>

              <div className="flex items-center justify-between">
                <div className="text-sm text-gray-500 dark:text-gray-400">
                  — Mindfulness Practice
                </div>
                
                <motion.button
                  whileHover={!reducedMotion ? { scale: 1.05 } : {}}
                  whileTap={!reducedMotion ? { scale: 0.95 } : {}}
                  className={cn(
                    'px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200',
                    highContrast
                      ? 'bg-black text-white dark:bg-white dark:text-black'
                      : 'bg-purple-100 text-purple-700 hover:bg-purple-200 dark:bg-purple-800 dark:text-purple-200 dark:hover:bg-purple-700'
                  )}
                >
                  💖 Like
                </motion.button>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>

      {/* Floating Action Button for Quick Mood Log */}
      <AnimatePresence>
        {!currentMood && (
          <motion.button
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0 }}
            whileHover={!reducedMotion ? { scale: 1.1 } : {}}
            whileTap={!reducedMotion ? { scale: 0.9 } : {}}
            onClick={() => document.querySelector('[data-mood-tracker]')?.scrollIntoView({ behavior: 'smooth' })}
            className={cn(
              'fixed bottom-6 right-6 w-16 h-16 rounded-full shadow-xl flex items-center justify-center text-2xl z-50 transition-all duration-300',
              highContrast
                ? 'bg-black text-white dark:bg-white dark:text-black border-2 border-white dark:border-black'
                : 'bg-gradient-to-r from-purple-500 to-pink-500 text-white hover:shadow-2xl'
            )}
            title="Log your mood"
          >
            😊
          </motion.button>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default Dashboard;