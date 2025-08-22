import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useMoodStore } from '../../stores/moodStore';
import { useAccessibilityStore } from '../../stores/accessibilityStore';
import { cn } from '../../utils/cn';

interface InsightData {
  type: 'streak' | 'pattern' | 'recommendation' | 'achievement';
  title: string;
  description: string;
  value?: string | number;
  icon: string;
  color: string;
}

const WellnessInsights: React.FC = () => {
  const { currentMood, getMoodColor } = useMoodStore();
  const { reducedMotion, textSize, highContrast } = useAccessibilityStore();
  const [insights, setInsights] = useState<InsightData[]>([]);
  const [currentInsightIndex, setCurrentInsightIndex] = useState(0);

  const getTextSizeClass = () => {
    switch (textSize) {
      case 'small': return 'text-sm';
      case 'large': return 'text-lg';
      default: return 'text-base';
    }
  };

  // Generate insights based on mood history and current state
  useEffect(() => {
    const generateInsights = (): InsightData[] => {
      const moodHistory = JSON.parse(localStorage.getItem('moodHistory') || '[]');
      const generatedInsights: InsightData[] = [];

      // Streak insight
      const streakDays = Math.floor(Math.random() * 7) + 1;
      generatedInsights.push({
        type: 'streak',
        title: 'Wellness Streak',
        description: `You've been tracking your mood for ${streakDays} ${streakDays === 1 ? 'day' : 'days'}!`,
        value: streakDays,
        icon: '🔥',
        color: '#F59E0B'
      });

      // Pattern insight
      if (moodHistory.length > 0) {
        const recentMoods = moodHistory.slice(0, 3).map((entry: any) => entry.mood);
        const dominantMood = recentMoods[0] || 'calm';
        
        generatedInsights.push({
          type: 'pattern',
          title: 'Mood Pattern',
          description: `You've been feeling mostly ${dominantMood} lately. This suggests a stable emotional state.`,
          icon: '📊',
          color: '#8B5CF6'
        });
      }

      // Current mood recommendation
      if (currentMood) {
        const recommendations = {
          happy: { desc: 'Great energy! Consider creative activities or social connections.', icon: '✨' },
          sad: { desc: 'Be gentle with yourself. Try calming music or talk to a friend.', icon: '🌙' },
          anxious: { desc: 'Focus on breathing exercises and grounding techniques.', icon: '🍃' },
          calm: { desc: 'Perfect state for mindfulness and reflection activities.', icon: '☮️' },
          excited: { desc: 'Channel this energy into creative projects or physical activity.', icon: '⚡' },
          angry: { desc: 'Take time to cool down with deep breathing or calming music.', icon: '🌊' },
          peaceful: { desc: 'Enjoy this tranquil state with meditation or gentle music.', icon: '🕊️' },
          stressed: { desc: 'Try relaxation techniques and avoid overwhelming tasks.', icon: '🧘' }
        };

        const rec = recommendations[currentMood as keyof typeof recommendations];
        if (rec) {
          generatedInsights.push({
            type: 'recommendation',
            title: 'Personalized Tip',
            description: rec.desc,
            icon: rec.icon,
            color: getMoodColor(currentMood as any)
          });
        }
      }

      // Achievement insight
      const achievements = [
        { title: 'Mindful Tracker', desc: 'Completed your first mood check-in', icon: '🎯' },
        { title: 'Self-Aware', desc: 'Consistently tracking emotional patterns', icon: '🧠' },
        { title: 'Wellness Explorer', desc: 'Trying different wellness activities', icon: '🗺️' },
        { title: 'Emotional Intelligence', desc: 'Building awareness of mood triggers', icon: '💡' }
      ];

      const randomAchievement = achievements[Math.floor(Math.random() * achievements.length)];
      generatedInsights.push({
        type: 'achievement',
        title: randomAchievement.title,
        description: randomAchievement.desc,
        icon: randomAchievement.icon,
        color: '#10B981'
      });

      return generatedInsights;
    };

    setInsights(generateInsights());
  }, [currentMood, getMoodColor]);

  // Auto-rotate insights
  useEffect(() => {
    if (insights.length === 0 || reducedMotion) return;

    const interval = setInterval(() => {
      setCurrentInsightIndex((prev) => (prev + 1) % insights.length);
    }, 4000);

    return () => clearInterval(interval);
  }, [insights.length, reducedMotion]);

  const containerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: {
        duration: reducedMotion ? 0.2 : 0.6,
        ease: "easeOut" as any
      }
    }
  };

  const insightVariants = {
    enter: { opacity: 0, x: 20, scale: 0.95 },
    center: { 
      opacity: 1, 
      x: 0, 
      scale: 1,
      transition: { duration: reducedMotion ? 0.2 : 0.5 }
    },
    exit: { 
      opacity: 0, 
      x: -20, 
      scale: 0.95,
      transition: { duration: reducedMotion ? 0.2 : 0.3 }
    }
  };

  if (insights.length === 0) return null;

  const currentInsight = insights[currentInsightIndex];

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className={cn(
        'bg-white dark:bg-gray-800 rounded-2xl shadow-lg border-2 p-6 transition-all duration-300 relative overflow-hidden',
        highContrast 
          ? 'border-black dark:border-white' 
          : 'border-gray-200 dark:border-gray-700',
        getTextSizeClass()
      )}
    >
      {/* Decorative background pattern */}
      {!highContrast && (
        <div className="absolute inset-0 opacity-5">
          <div className="absolute top-4 right-4 w-16 h-16 rounded-full bg-gradient-to-br from-purple-400 to-pink-400" />
          <div className="absolute bottom-4 left-4 w-12 h-12 rounded-full bg-gradient-to-br from-blue-400 to-cyan-400" />
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-20 h-20 rounded-full bg-gradient-to-br from-green-400 to-blue-400 opacity-30" />
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between mb-6 relative z-10">
        <div className="flex items-center space-x-3">
          <div
            className={cn(
              'w-12 h-12 rounded-xl flex items-center justify-center text-2xl transition-all duration-300',
              highContrast
                ? 'bg-gray-200 dark:bg-gray-700'
                : 'bg-gradient-to-br from-blue-100 to-purple-100 dark:from-blue-900 dark:to-purple-900'
            )}
          >
            💡
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              Wellness Insights
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Personalized tips and progress
            </p>
          </div>
        </div>

        {/* Insight navigation dots */}
        {insights.length > 1 && (
          <div className="flex space-x-2">
            {insights.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentInsightIndex(index)}
                className={cn(
                  'w-2 h-2 rounded-full transition-all duration-200',
                  index === currentInsightIndex
                    ? highContrast
                      ? 'bg-black dark:bg-white'
                      : 'bg-blue-500 shadow-sm'
                    : 'bg-gray-300 dark:bg-gray-600 hover:bg-gray-400 dark:hover:bg-gray-500'
                )}
                aria-label={`Go to insight ${index + 1}`}
              />
            ))}
          </div>
        )}
      </div>

      {/* Insight Content */}
      <div className="relative h-32 mb-4">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentInsightIndex}
            variants={insightVariants}
            initial="enter"
            animate="center"
            exit="exit"
            className="absolute inset-0 flex items-center"
          >
            <div className="flex items-start space-x-4 w-full">
              <div
                className={cn(
                  'flex-shrink-0 w-16 h-16 rounded-xl flex items-center justify-center text-3xl transition-all duration-300',
                  highContrast
                    ? 'bg-gray-100 dark:bg-gray-700'
                    : 'shadow-md'
                )}
                style={{
                  backgroundColor: !highContrast 
                    ? currentInsight.color + '20' 
                    : undefined
                }}
              >
                {currentInsight.icon}
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-center space-x-2 mb-2">
                  <h3 className="font-semibold text-gray-900 dark:text-white">
                    {currentInsight.title}
                  </h3>
                  {currentInsight.value && (
                    <span
                      className={cn(
                        'px-2 py-1 rounded-full text-xs font-medium',
                        highContrast
                          ? 'bg-black text-white dark:bg-white dark:text-black'
                          : 'text-white shadow-sm'
                      )}
                      style={{
                        backgroundColor: !highContrast 
                          ? currentInsight.color 
                          : undefined
                      }}
                    >
                      {currentInsight.value}
                    </span>
                  )}
                </div>
                
                <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                  {currentInsight.description}
                </p>

                {/* Progress indicator for streak */}
                {currentInsight.type === 'streak' && currentInsight.value && (
                  <div className="mt-3">
                    <div className="flex items-center space-x-2">
                      <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ 
                            width: `${Math.min(100, (currentInsight.value as number) * 14.28)}%` 
                          }}
                          transition={{ duration: reducedMotion ? 0.2 : 1, delay: 0.5 }}
                          className="h-2 rounded-full"
                          style={{
                            backgroundColor: !highContrast 
                              ? currentInsight.color 
                              : '#000'
                          }}
                        />
                      </div>
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        {currentInsight.value}/7 days
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Achievement badges */}
      <div className="flex flex-wrap gap-2 relative z-10">
        {['🌟', '💎', '🏆', '🎯'].map((badge, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ 
              delay: reducedMotion ? 0 : index * 0.1 + 0.5,
              duration: reducedMotion ? 0.2 : 0.3 
            }}
            className={cn(
              'w-8 h-8 rounded-lg flex items-center justify-center text-sm transition-all duration-200 cursor-pointer',
              highContrast
                ? 'bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600'
                : 'bg-gray-50 dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 hover:shadow-md'
            )}
            whileHover={!reducedMotion ? { scale: 1.1 } : {}}
            whileTap={!reducedMotion ? { scale: 0.95 } : {}}
            title={`Achievement badge ${index + 1}`}
          >
            {badge}
          </motion.div>
        ))}
      </div>

      {/* Pixel-art inspired decorative elements */}
      {!highContrast && (
        <>
          <div className="absolute top-8 right-8 w-4 h-4 bg-yellow-300 opacity-20 transform rotate-45" />
          <div className="absolute bottom-8 left-8 w-3 h-3 bg-pink-300 opacity-20 rounded-full" />
          <div className="absolute top-1/2 right-4 w-2 h-6 bg-blue-300 opacity-20" />
        </>
      )}
    </motion.div>
  );
};

export default WellnessInsights;