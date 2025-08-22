import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useMoodStore } from '../../stores/moodStore';
import { useAccessibilityStore } from '../../stores/accessibilityStore';
import { cn } from '../../utils/cn';

interface QuickAction {
  id: string;
  title: string;
  description: string;
  icon: string;
  path: string;
  color: string;
  moodRelevant?: string[];
}

const QuickActions: React.FC = () => {
  const { currentMood, getMoodColor } = useMoodStore();
  const { reducedMotion, textSize, highContrast } = useAccessibilityStore();

  const quickActions: QuickAction[] = [
    {
      id: 'stories',
      title: 'Mood Stories',
      description: 'Generate personalized stories',
      icon: '📚',
      path: '/stories',
      color: '#8B5CF6',
      moodRelevant: ['happy', 'excited', 'calm', 'peaceful']
    },
    {
      id: 'chat',
      title: 'AI Friend',
      description: 'Chat with your wellness companion',
      icon: '🤖',
      path: '/chat',
      color: '#06B6D4',
      moodRelevant: ['sad', 'anxious', 'stressed', 'angry']
    },
    {
      id: 'music',
      title: 'Mood Music',
      description: 'Listen to adaptive soundscapes',
      icon: '🎵',
      path: '/music',
      color: '#10B981',
      moodRelevant: ['calm', 'peaceful', 'anxious', 'stressed']
    },
    {
      id: 'breathing',
      title: 'Breathing Exercise',
      description: 'Guided mindfulness practice',
      icon: '🫁',
      path: '/breathing',
      color: '#F59E0B',
      moodRelevant: ['anxious', 'stressed', 'angry']
    },
    {
      id: 'journal',
      title: 'Daily Journal',
      description: 'Reflect on your thoughts',
      icon: '📝',
      path: '/journal',
      color: '#EC4899',
      moodRelevant: ['sad', 'happy', 'excited', 'calm']
    },
    {
      id: 'activities',
      title: 'Wellness Activities',
      description: 'Discover mood-boosting activities',
      icon: '⭐',
      path: '/activities',
      color: '#EF4444',
      moodRelevant: ['sad', 'stressed', 'angry']
    }
  ];

  const getTextSizeClass = () => {
    switch (textSize) {
      case 'small': return 'text-sm';
      case 'large': return 'text-lg';
      default: return 'text-base';
    }
  };

  const containerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: {
        duration: reducedMotion ? 0.2 : 0.6,
        staggerChildren: reducedMotion ? 0 : 0.1,
        ease: "easeOut" as any
      }
    }
  };

  const actionVariants = {
    hidden: { opacity: 0, scale: 0.9 },
    visible: { 
      opacity: 1, 
      scale: 1,
      transition: {
        duration: reducedMotion ? 0.2 : 0.4,
        ease: "easeOut" as any
      }
    },
    hover: {
      scale: reducedMotion ? 1 : 1.02,
      y: reducedMotion ? 0 : -2,
      transition: { duration: 0.2 }
    },
    tap: {
      scale: reducedMotion ? 1 : 0.98,
      transition: { duration: 0.1 }
    }
  };

  // Filter and sort actions based on current mood
  const sortedActions = [...quickActions].sort((a, b) => {
    if (!currentMood) return 0;
    
    const aRelevant = a.moodRelevant?.includes(currentMood) ? 1 : 0;
    const bRelevant = b.moodRelevant?.includes(currentMood) ? 1 : 0;
    
    return bRelevant - aRelevant;
  });

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className={cn(
        'bg-white dark:bg-gray-800 rounded-2xl shadow-lg border-2 p-6 transition-all duration-300',
        highContrast 
          ? 'border-black dark:border-white' 
          : 'border-gray-200 dark:border-gray-700',
        getTextSizeClass()
      )}
    >
      {/* Header */}
      <div className="flex items-center space-x-3 mb-6">
        <div
          className={cn(
            'w-12 h-12 rounded-xl flex items-center justify-center text-2xl transition-all duration-300',
            highContrast
              ? 'bg-gray-200 dark:bg-gray-700'
              : 'bg-gradient-to-br from-purple-100 to-pink-100 dark:from-purple-900 dark:to-pink-900'
          )}
        >
          ⚡
        </div>
        <div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            Quick Actions
          </h2>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            {currentMood 
              ? `Recommended for your ${currentMood} mood`
              : 'Choose your wellness activity'
            }
          </p>
        </div>
      </div>

      {/* Actions Grid */}
      <div className="grid grid-cols-2 gap-4">
        {sortedActions.map((action, index) => {
          const isRelevant = currentMood && action.moodRelevant?.includes(currentMood);
          const actionColor = currentMood && isRelevant && !highContrast 
            ? getMoodColor(currentMood as any) 
            : action.color;

          return (
            <motion.div
              key={action.id}
              variants={actionVariants}
              whileHover="hover"
              whileTap="tap"
              className="relative"
            >
              <Link
                to={action.path}
                className={cn(
                  'block p-4 rounded-xl border-2 transition-all duration-200 group relative overflow-hidden',
                  highContrast
                    ? 'border-gray-400 bg-white dark:bg-gray-800 hover:border-black dark:hover:border-white'
                    : 'border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 hover:shadow-lg',
                  isRelevant && !highContrast && 'ring-2 ring-opacity-20',
                  'focus:outline-none focus:ring-2 focus:ring-opacity-50'
                )}
                style={{
                  '--ring-color': isRelevant && !highContrast ? actionColor : undefined
                } as React.CSSProperties}
              >
                {/* Mood relevance indicator */}
                {isRelevant && !highContrast && (
                  <div
                    className="absolute top-2 right-2 w-3 h-3 rounded-full animate-pulse"
                    style={{ backgroundColor: actionColor }}
                  />
                )}

                {/* Background gradient overlay */}
                {!highContrast && (
                  <div
                    className="absolute inset-0 opacity-0 group-hover:opacity-5 transition-opacity duration-300"
                    style={{
                      background: `linear-gradient(135deg, ${actionColor} 0%, transparent 100%)`
                    }}
                  />
                )}

                {/* Content */}
                <div className="relative z-10">
                  <div className="flex items-center space-x-3 mb-2">
                    <span 
                      className={cn(
                        'text-2xl p-2 rounded-lg transition-all duration-200',
                        highContrast
                          ? 'bg-gray-100 dark:bg-gray-600'
                          : 'bg-gray-50 dark:bg-gray-600 group-hover:scale-110'
                      )}
                      style={{
                        backgroundColor: !highContrast 
                          ? actionColor + '20' 
                          : undefined
                      }}
                    >
                      {action.icon}
                    </span>
                  </div>
                  
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-1 group-hover:text-opacity-90">
                    {action.title}
                  </h3>
                  
                  <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                    {action.description}
                  </p>

                  {/* Mood relevance badge */}
                  {isRelevant && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className={cn(
                        'mt-2 inline-flex items-center px-2 py-1 rounded-full text-xs font-medium',
                        highContrast
                          ? 'bg-black text-white dark:bg-white dark:text-black'
                          : 'text-white shadow-sm'
                      )}
                      style={{
                        backgroundColor: !highContrast ? actionColor : undefined
                      }}
                    >
                      <span className="mr-1">✨</span>
                      Recommended
                    </motion.div>
                  )}
                </div>

                {/* Pixel-art inspired corner accent */}
                {!highContrast && (
                  <div
                    className="absolute bottom-0 right-0 w-6 h-6 opacity-10"
                    style={{
                      background: `linear-gradient(135deg, transparent 50%, ${actionColor} 50%)`,
                      clipPath: 'polygon(50% 50%, 100% 0%, 100% 100%)'
                    }}
                  />
                )}
              </Link>
            </motion.div>
          );
        })}
      </div>

      {/* Mood-based suggestion */}
      {currentMood && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: reducedMotion ? 0 : 0.5 }}
          className={cn(
            'mt-6 p-4 rounded-xl border transition-all duration-300',
            highContrast
              ? 'border-gray-400 bg-gray-50 dark:bg-gray-900'
              : 'border-opacity-20 shadow-sm'
          )}
          style={{
            borderColor: !highContrast ? getMoodColor(currentMood as any) : undefined,
            backgroundColor: !highContrast 
              ? getMoodColor(currentMood as any) + '08' 
              : undefined
          }}
        >
          <div className="flex items-center space-x-3">
            <span className="text-2xl">💡</span>
            <div>
              <p className="font-medium text-gray-900 dark:text-white">
                Mood-Based Suggestion
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {currentMood === 'happy' && "Share your joy through creative stories or music!"}
                {currentMood === 'sad' && "Connect with your AI friend or try some calming music."}
                {currentMood === 'anxious' && "Try breathing exercises or chat with your AI companion."}
                {currentMood === 'calm' && "Perfect time for journaling or listening to peaceful music."}
                {currentMood === 'excited' && "Channel your energy into creative storytelling!"}
                {currentMood === 'angry' && "Take a deep breath with our breathing exercise or try calming activities."}
                {currentMood === 'peaceful' && "Enjoy some gentle music or reflect in your journal."}
                {currentMood === 'stressed' && "Consider breathing exercises, music, or talking to your AI friend."}
              </p>
            </div>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
};

export default QuickActions;