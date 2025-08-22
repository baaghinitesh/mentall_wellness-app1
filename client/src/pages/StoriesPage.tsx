import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useMoodStore } from '../stores/moodStore';
import { useAccessibilityStore } from '../stores/accessibilityStore';
import { useAuthStore } from '../stores/authStore';
import { cn } from '../utils/cn';
import StoryGenerator from '../components/Stories/StoryGenerator';
import StoryLibrary from '../components/Stories/StoryLibrary';
import ComicRenderer from '../components/Stories/ComicRenderer';
import { Story, StoryPanel } from '../types';

const StoriesPage: React.FC = () => {
  const { currentMood, getMoodColor, getMoodEmoji } = useMoodStore();
  const { reducedMotion, textSize, highContrast } = useAccessibilityStore();
  const { user } = useAuthStore();
  const [activeTab, setActiveTab] = useState<'generate' | 'library' | 'reader'>('generate');
  const [selectedStory, setSelectedStory] = useState<Story | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const getTextSizeClass = () => {
    switch (textSize) {
      case 'small': return 'text-sm';
      case 'large': return 'text-lg';
      default: return 'text-base';
    }
  };

  const pageVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: {
        duration: reducedMotion ? 0.2 : 0.5,
        ease: "easeInOut"
      }
    }
  } as any;

  const tabVariants = {
    hidden: { opacity: 0, x: -20 },
    visible: { 
      opacity: 1, 
      x: 0,
      transition: {
        duration: reducedMotion ? 0.1 : 0.3
      }
    },
    exit: {
      opacity: 0,
      x: 20,
      transition: {
        duration: reducedMotion ? 0.1 : 0.2
      }
    }
  } as any;

  const tabs = [
    { 
      id: 'generate' as const, 
      label: 'Create Story', 
      icon: '✨', 
      description: 'Generate new mood-based stories'
    },
    { 
      id: 'library' as const, 
      label: 'My Stories', 
      icon: '📚', 
      description: 'Browse your story collection'
    },
    { 
      id: 'reader' as const, 
      label: 'Story Reader', 
      icon: '📖', 
      description: 'Read stories in comic format',
      disabled: !selectedStory
    }
  ];

  return (
    <motion.div
      variants={pageVariants}
      initial="hidden"
      animate="visible"
      className={cn(
        'container mx-auto px-4 py-8 min-h-screen',
        getTextSizeClass()
      )}
    >
      {/* Header */}
      <div className="mb-8">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center space-x-4 mb-4"
        >
          <div
            className={cn(
              'w-16 h-16 rounded-2xl flex items-center justify-center text-3xl shadow-lg transition-all duration-300',
              currentMood && !highContrast
                ? 'shadow-xl'
                : 'bg-purple-100 dark:bg-purple-900'
            )}
            style={{
              backgroundColor: currentMood && !highContrast 
                ? getMoodColor(currentMood as any) + '20' 
                : undefined,
              borderColor: currentMood && !highContrast 
                ? getMoodColor(currentMood as any) + '40' 
                : undefined
            }}
          >
            📚
          </div>
          <div>
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
              Story Studio
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Create personalized stories that reflect your emotional journey
            </p>
          </div>
        </motion.div>

        {/* Current Mood Context */}
        {currentMood && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className={cn(
              'p-4 rounded-xl border-2 inline-flex items-center space-x-3',
              highContrast 
                ? 'border-gray-400 bg-gray-50 dark:bg-gray-900' 
                : 'shadow-sm'
            )}
            style={{
              background: !highContrast 
                ? `linear-gradient(135deg, ${getMoodColor(currentMood as any)}10 0%, ${getMoodColor(currentMood as any)}05 100%)`
                : undefined,
              borderColor: !highContrast ? getMoodColor(currentMood as any) + '30' : undefined
            }}
          >
            <span className="text-2xl">{getMoodEmoji(currentMood as any)}</span>
            <div>
              <p className="font-medium text-gray-900 dark:text-white">
                Current Mood: <span className="capitalize">{currentMood}</span>
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Stories will be tailored to your emotional state
              </p>
            </div>
          </motion.div>
        )}
      </div>

      {/* Tab Navigation */}
      <div className="mb-8">
        <div className="flex flex-wrap gap-2">
          {tabs.map((tab, index) => (
            <motion.button
              key={tab.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: reducedMotion ? 0 : index * 0.1 }}
              onClick={() => !tab.disabled && setActiveTab(tab.id)}
              disabled={tab.disabled}
              className={cn(
                'px-6 py-3 rounded-xl font-medium transition-all duration-200 flex items-center space-x-2',
                'disabled:opacity-50 disabled:cursor-not-allowed',
                activeTab === tab.id
                  ? highContrast
                    ? 'bg-black text-white dark:bg-white dark:text-black border-2 border-black dark:border-white'
                    : 'text-white shadow-lg transform scale-105'
                  : highContrast
                    ? 'bg-white dark:bg-gray-800 border-2 border-gray-400 hover:border-gray-600'
                    : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:shadow-md',
                !reducedMotion && 'hover:scale-105'
              )}
              style={{
                backgroundColor: activeTab === tab.id && !highContrast 
                  ? currentMood ? getMoodColor(currentMood as any) : '#6366f1'
                  : undefined
              }}
              aria-label={`${tab.label}: ${tab.description}`}
            >
              <span className="text-lg">{tab.icon}</span>
              <span>{tab.label}</span>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          variants={tabVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          className="min-h-[600px]"
        >
          {activeTab === 'generate' && (
            <StoryGenerator
              onStoryGenerated={(story) => {
                setSelectedStory(story);
                setActiveTab('reader');
              }}
              isGenerating={isGenerating}
              onGeneratingChange={setIsGenerating}
            />
          )}

          {activeTab === 'library' && (
            <StoryLibrary
              onStorySelect={(story) => {
                setSelectedStory(story);
                setActiveTab('reader');
              }}
            />
          )}

          {activeTab === 'reader' && selectedStory && (
            <div className="space-y-6">
              {/* Back button */}
              <motion.button
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                onClick={() => setActiveTab('library')}
                className={cn(
                  'px-4 py-2 rounded-lg font-medium transition-all duration-200 flex items-center space-x-2',
                  highContrast
                    ? 'bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-white hover:bg-gray-300 dark:hover:bg-gray-600'
                    : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                )}
              >
                <span>←</span>
                <span>Back to Library</span>
              </motion.button>

              <ComicRenderer story={selectedStory} />
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Loading Overlay */}
      <AnimatePresence>
        {isGenerating && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center z-50"
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-2xl max-w-md w-full mx-4"
            >
              <div className="text-center">
                <div className="text-6xl mb-4">✨</div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                  Creating Your Story
                </h3>
                <p className="text-gray-600 dark:text-gray-400 mb-6">
                  Crafting a personalized narrative based on your mood...
                </p>
                <div className="flex justify-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default StoriesPage;