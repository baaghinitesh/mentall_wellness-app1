import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useMoodStore } from '../../stores/moodStore';
import { useAccessibilityStore } from '../../stores/accessibilityStore';
import { useAuthStore } from '../../stores/authStore';
import { cn } from '../../utils/cn';
import { Story, MoodType } from '../../types';

interface StoryGeneratorProps {
  onStoryGenerated: (story: Story) => void;
  isGenerating: boolean;
  onGeneratingChange: (generating: boolean) => void;
}

const StoryGenerator: React.FC<StoryGeneratorProps> = ({
  onStoryGenerated,
  isGenerating,
  onGeneratingChange
}) => {
  const { currentMood, getMoodColor, getMoodEmoji } = useMoodStore();
  const { reducedMotion, textSize, highContrast } = useAccessibilityStore();
  const { user } = useAuthStore();
  
  const [selectedMood, setSelectedMood] = useState<MoodType | null>(currentMood);
  const [selectedTheme, setSelectedTheme] = useState<string>('adventure');
  const [selectedLength, setSelectedLength] = useState<'short' | 'medium' | 'long'>('medium');
  const [customPrompt, setCustomPrompt] = useState('');
  const [showAdvanced, setShowAdvanced] = useState(false);

  const themes = [
    { id: 'adventure', name: 'Adventure', icon: '🗺️', description: 'Epic journeys and discoveries' },
    { id: 'friendship', name: 'Friendship', icon: '🤝', description: 'Stories about meaningful connections' },
    { id: 'nature', name: 'Nature', icon: '🌿', description: 'Tales from the natural world' },
    { id: 'mystery', name: 'Mystery', icon: '🔍', description: 'Puzzles and secrets to uncover' },
    { id: 'growth', name: 'Personal Growth', icon: '🌱', description: 'Self-discovery and transformation' },
    { id: 'fantasy', name: 'Fantasy', icon: '🦄', description: 'Magical worlds and creatures' },
    { id: 'science', name: 'Science Fiction', icon: '🚀', description: 'Future worlds and technology' },
    { id: 'slice-of-life', name: 'Slice of Life', icon: '☕', description: 'Everyday moments and experiences' }
  ];

  const moods = [
    { value: 'happy', label: 'Happy', emoji: '😊', color: '#f59e0b' },
    { value: 'calm', label: 'Calm', emoji: '😌', color: '#10b981' },
    { value: 'sad', label: 'Sad', emoji: '😔', color: '#3b82f6' },
    { value: 'anxious', label: 'Anxious', emoji: '😰', color: '#f97316' },
    { value: 'excited', label: 'Excited', emoji: '🤩', color: '#ec4899' },
    { value: 'angry', label: 'Angry', emoji: '😠', color: '#ef4444' },
    { value: 'peaceful', label: 'Peaceful', emoji: '☮️', color: '#06b6d4' },
    { value: 'stressed', label: 'Stressed', emoji: '😵', color: '#8b5cf6' }
  ];

  const getTextSizeClass = () => {
    switch (textSize) {
      case 'small': return 'text-sm';
      case 'large': return 'text-lg';
      default: return 'text-base';
    }
  };

  const generateStory = useCallback(async () => {
    if (!selectedMood) return;

    onGeneratingChange(true);

    try {
      // Simulate story generation with realistic delay
      await new Promise(resolve => setTimeout(resolve, 3000));

      // Create a mock story based on mood and theme
      const mockStory: Story = {
        _id: `story_${Date.now()}`,
        userId: user?.id || 'user',
        mood: selectedMood,
        title: generateStoryTitle(selectedMood, selectedTheme),
        content: generateStoryContent(selectedMood, selectedTheme, selectedLength),
        panels: generateStoryPanels(selectedMood, selectedTheme, selectedLength),
        generated: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      onStoryGenerated(mockStory);
    } catch (error) {
      console.error('Failed to generate story:', error);
    } finally {
      onGeneratingChange(false);
    }
  }, [selectedMood, selectedTheme, selectedLength, customPrompt, user, onStoryGenerated, onGeneratingChange]);

  const generateStoryTitle = (mood: MoodType, theme: string): string => {
    const titles = {
      happy: {
        adventure: "The Joyful Quest",
        friendship: "Friends Forever",
        nature: "Sunshine Meadows",
        mystery: "The Happy Detective",
        growth: "Blossoming Confidence",
        fantasy: "The Laughing Dragon",
        science: "Starlight Express",
        'slice-of-life': "A Perfect Day"
      },
      sad: {
        adventure: "The Melancholy Journey",
        friendship: "Finding Comfort",
        nature: "Rain on Leaves",
        mystery: "Shadows and Secrets",
        growth: "Through the Storm",
        fantasy: "The Weeping Willow",
        science: "Lost in Stars",
        'slice-of-life': "Quiet Moments"
      },
      // Add more mood-theme combinations...
    };

    return titles[mood]?.[theme] || `A ${theme} Story`;
  };

  const generateStoryContent = (mood: MoodType, theme: string, length: string): string => {
    const baseContent = `A ${theme} story that reflects your ${mood} mood...`;
    
    switch (length) {
      case 'short':
        return baseContent + " This is a brief tale that captures the essence of your emotional state.";
      case 'long':
        return baseContent + " This is an extended narrative with rich character development and detailed world-building that explores your emotional journey in depth.";
      default:
        return baseContent + " This is a medium-length story that balances character and plot development.";
    }
  };

  const generateStoryPanels = (mood: MoodType, theme: string, length: string): any[] => {
    const numPanels = length === 'short' ? 4 : length === 'long' ? 10 : 6;
    const moodColor = getMoodColor(mood);

    return Array.from({ length: numPanels }, (_, i) => ({
      id: `panel_${i + 1}`,
      text: `Panel ${i + 1}: This is where the story unfolds, with ${theme} elements that reflect your ${mood} mood.`,
      imagePrompt: `A ${theme} scene showing ${mood} emotions, panel ${i + 1} of ${numPanels}`,
      backgroundColor: moodColor + '20',
      textColor: highContrast ? '#000000' : '#2d3748',
      position: i
    }));
  };

  const containerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: {
        duration: reducedMotion ? 0.2 : 0.5,
        staggerChildren: reducedMotion ? 0 : 0.1
      }
    }
  } as any;

  const itemVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: {
        duration: reducedMotion ? 0.2 : 0.3
      }
    }
  } as any;

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className={cn('space-y-8', getTextSizeClass())}
    >
      {/* Mood Selection */}
      <motion.div variants={itemVariants} className="space-y-4">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
          Choose Your Mood
        </h2>
        <p className="text-gray-600 dark:text-gray-400">
          Select the emotional tone for your story
        </p>
        
        <div className="grid grid-cols-4 gap-3">
          {moods.map((mood) => (
            <motion.button
              key={mood.value}
              whileHover={!reducedMotion ? { scale: 1.05 } : {}}
              whileTap={!reducedMotion ? { scale: 0.95 } : {}}
              onClick={() => setSelectedMood(mood.value as MoodType)}
              className={cn(
                'p-4 rounded-xl border-2 transition-all duration-200 text-center',
                selectedMood === mood.value
                  ? highContrast
                    ? 'border-black bg-black text-white dark:border-white dark:bg-white dark:text-black'
                    : 'border-2 shadow-lg text-white'
                  : highContrast
                    ? 'border-gray-400 bg-white dark:bg-gray-800 hover:border-gray-600'
                    : 'border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 hover:border-gray-300'
              )}
              style={{
                backgroundColor: selectedMood === mood.value && !highContrast 
                  ? mood.color 
                  : undefined,
                borderColor: selectedMood === mood.value && !highContrast 
                  ? mood.color 
                  : undefined
              }}
              aria-label={`Select ${mood.label} mood`}
            >
              <div className="text-2xl mb-2">{mood.emoji}</div>
              <div className="text-sm font-medium">{mood.label}</div>
            </motion.button>
          ))}
        </div>
      </motion.div>

      {/* Theme Selection */}
      <motion.div variants={itemVariants} className="space-y-4">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
          Story Theme
        </h2>
        <p className="text-gray-600 dark:text-gray-400">
          What kind of story would you like to create?
        </p>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {themes.map((theme) => (
            <motion.button
              key={theme.id}
              whileHover={!reducedMotion ? { scale: 1.02 } : {}}
              onClick={() => setSelectedTheme(theme.id)}
              className={cn(
                'p-4 rounded-xl border-2 transition-all duration-200 text-left',
                selectedTheme === theme.id
                  ? highContrast
                    ? 'border-black bg-black text-white dark:border-white dark:bg-white dark:text-black'
                    : 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300'
                  : highContrast
                    ? 'border-gray-400 bg-white dark:bg-gray-800 hover:border-gray-600'
                    : 'border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 hover:border-gray-300'
              )}
            >
              <div className="flex items-center space-x-3 mb-2">
                <span className="text-2xl">{theme.icon}</span>
                <span className="font-semibold">{theme.name}</span>
              </div>
              <p className="text-sm opacity-75">{theme.description}</p>
            </motion.button>
          ))}
        </div>
      </motion.div>

      {/* Story Length */}
      <motion.div variants={itemVariants} className="space-y-4">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
          Story Length
        </h2>
        
        <div className="flex flex-wrap gap-3">
          {[
            { value: 'short', label: 'Short', description: '4 panels, ~2 min read' },
            { value: 'medium', label: 'Medium', description: '6 panels, ~5 min read' },
            { value: 'long', label: 'Long', description: '10 panels, ~10 min read' }
          ].map((length) => (
            <motion.button
              key={length.value}
              whileHover={!reducedMotion ? { scale: 1.02 } : {}}
              onClick={() => setSelectedLength(length.value as any)}
              className={cn(
                'px-6 py-3 rounded-xl border-2 transition-all duration-200',
                selectedLength === length.value
                  ? highContrast
                    ? 'border-black bg-black text-white dark:border-white dark:bg-white dark:text-black'
                    : 'border-green-500 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300'
                  : highContrast
                    ? 'border-gray-400 bg-white dark:bg-gray-800 hover:border-gray-600'
                    : 'border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 hover:border-gray-300'
              )}
            >
              <div className="font-semibold">{length.label}</div>
              <div className="text-sm opacity-75">{length.description}</div>
            </motion.button>
          ))}
        </div>
      </motion.div>

      {/* Advanced Options */}
      <motion.div variants={itemVariants} className="space-y-4">
        <button
          onClick={() => setShowAdvanced(!showAdvanced)}
          className="flex items-center space-x-2 text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-200 transition-colors"
        >
          <span>{showAdvanced ? '▼' : '▶'}</span>
          <span>Advanced Options</span>
        </button>

        <AnimatePresence>
          {showAdvanced && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="space-y-4"
            >
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Custom Prompt (Optional)
                </label>
                <textarea
                  value={customPrompt}
                  onChange={(e) => setCustomPrompt(e.target.value)}
                  placeholder="Add specific elements you'd like to include in your story..."
                  className={cn(
                    'w-full p-3 rounded-lg border-2 transition-colors resize-none',
                    highContrast
                      ? 'border-gray-400 bg-white dark:bg-gray-800'
                      : 'border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 focus:border-blue-500'
                  )}
                  rows={3}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Generate Button */}
      <motion.div variants={itemVariants} className="pt-6">
        <motion.button
          whileHover={!reducedMotion ? { scale: 1.02 } : {}}
          whileTap={!reducedMotion ? { scale: 0.98 } : {}}
          onClick={generateStory}
          disabled={!selectedMood || isGenerating}
          className={cn(
            'w-full py-4 px-8 rounded-xl font-bold text-lg transition-all duration-200',
            'disabled:opacity-50 disabled:cursor-not-allowed',
            selectedMood && !isGenerating
              ? highContrast
                ? 'bg-black text-white dark:bg-white dark:text-black hover:shadow-lg'
                : 'text-white shadow-lg hover:shadow-xl'
              : 'bg-gray-300 dark:bg-gray-600 text-gray-500 dark:text-gray-400'
          )}
          style={{
            backgroundColor: selectedMood && !highContrast && !isGenerating
              ? getMoodColor(selectedMood)
              : undefined
          }}
        >
          {isGenerating ? (
            <div className="flex items-center justify-center space-x-3">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white"></div>
              <span>Creating Your Story...</span>
            </div>
          ) : (
            <div className="flex items-center justify-center space-x-3">
              <span>✨</span>
              <span>Generate Story</span>
            </div>
          )}
        </motion.button>
      </motion.div>
    </motion.div>
  );
};

export default StoryGenerator;