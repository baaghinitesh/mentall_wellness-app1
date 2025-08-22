import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useMoodStore } from '../../stores/moodStore';
import { useAccessibilityStore } from '../../stores/accessibilityStore';
import { cn } from '../../utils/cn';

interface MoodEntry {
  id: string;
  mood: string;
  timestamp: Date;
  note?: string;
  intensity: number;
}

const MoodTracker: React.FC = () => {
  const { currentMood, setCurrentMood, getMoodColor, getMoodEmoji } = useMoodStore();
  const { reducedMotion, textSize, highContrast } = useAccessibilityStore();
  const [moodHistory, setMoodHistory] = useState<MoodEntry[]>([]);
  const [selectedIntensity, setSelectedIntensity] = useState(5);
  const [moodNote, setMoodNote] = useState('');
  const [showMoodSelector, setShowMoodSelector] = useState(false);

  const moods = [
    { value: 'happy', label: 'Happy', emoji: '😊', color: '#10B981' },
    { value: 'sad', label: 'Sad', emoji: '😢', color: '#6366F1' },
    { value: 'anxious', label: 'Anxious', emoji: '😰', color: '#F59E0B' },
    { value: 'calm', label: 'Calm', emoji: '😌', color: '#06B6D4' },
    { value: 'excited', label: 'Excited', emoji: '🤩', color: '#EC4899' },
    { value: 'angry', label: 'Angry', emoji: '😡', color: '#EF4444' },
    { value: 'peaceful', label: 'Peaceful', emoji: '☮️', color: '#84CC16' },
    { value: 'stressed', label: 'Stressed', emoji: '😫', color: '#F97316' }
  ];

  // Load mood history from localStorage
  useEffect(() => {
    const savedHistory = localStorage.getItem('moodHistory');
    if (savedHistory) {
      const parsed = JSON.parse(savedHistory).map((entry: any) => ({
        ...entry,
        timestamp: new Date(entry.timestamp)
      }));
      setMoodHistory(parsed);
    }
  }, []);

  const saveMoodEntry = () => {
    if (!currentMood) return;

    const newEntry: MoodEntry = {
      id: Date.now().toString(),
      mood: currentMood,
      timestamp: new Date(),
      note: moodNote,
      intensity: selectedIntensity
    };

    const updatedHistory = [newEntry, ...moodHistory.slice(0, 6)]; // Keep last 7 entries
    setMoodHistory(updatedHistory);
    localStorage.setItem('moodHistory', JSON.stringify(updatedHistory));
    
    setMoodNote('');
    setShowMoodSelector(false);
  };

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
        ease: "easeOut" as any
      }
    }
  };

  const moodCardVariants = {
    hidden: { opacity: 0, scale: 0.9 },
    visible: (i: number) => ({
      opacity: 1,
      scale: 1,
      transition: {
        delay: reducedMotion ? 0 : i * 0.1,
        duration: reducedMotion ? 0.2 : 0.4,
        ease: "easeOut" as any
      }
    }),
    hover: {
      scale: reducedMotion ? 1 : 1.02,
      transition: { duration: 0.2 }
    }
  };

  // const currentMoodData = moods.find(m => m.value === currentMood);

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      data-mood-tracker
      className={cn(
        'bg-white dark:bg-gray-800 rounded-2xl shadow-lg border-2 p-6 transition-all duration-300',
        highContrast 
          ? 'border-black dark:border-white' 
          : 'border-gray-200 dark:border-gray-700',
        currentMood && !highContrast && 'shadow-lg',
        getTextSizeClass()
      )}
      style={{
        borderColor: currentMood && !highContrast ? getMoodColor(currentMood as any) + '40' : undefined,
        boxShadow: currentMood && !highContrast 
          ? `0 4px 20px ${getMoodColor(currentMood as any)}20` 
          : undefined
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div
            className={cn(
              'w-12 h-12 rounded-xl flex items-center justify-center text-2xl transition-all duration-300',
              currentMood && !highContrast
                ? 'shadow-md'
                : 'bg-gray-100 dark:bg-gray-700'
            )}
            style={{
              backgroundColor: currentMood && !highContrast 
                ? getMoodColor(currentMood as any) + '20' 
                : undefined
            }}
          >
            {currentMood ? getMoodEmoji(currentMood as any) : '📊'}
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              Mood Tracker
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              How are you feeling today?
            </p>
          </div>
        </div>
        
        <motion.button
          whileHover={!reducedMotion ? { scale: 1.05 } : {}}
          whileTap={!reducedMotion ? { scale: 0.95 } : {}}
          onClick={() => setShowMoodSelector(!showMoodSelector)}
          className={cn(
            'px-4 py-2 rounded-xl font-medium transition-all duration-200',
            currentMood && !highContrast
              ? 'text-white shadow-md'
              : 'bg-blue-100 text-blue-700 hover:bg-blue-200 dark:bg-blue-900 dark:text-blue-300'
          )}
          style={{
            backgroundColor: currentMood && !highContrast 
              ? getMoodColor(currentMood as any) 
              : undefined
          }}
        >
          {showMoodSelector ? 'Close' : 'Log Mood'}
        </motion.button>
      </div>

      {/* Current Mood Display */}
      {currentMood && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className={cn(
            'mb-6 p-4 rounded-xl border-2 transition-all duration-300',
            highContrast 
              ? 'border-gray-400 bg-gray-50 dark:bg-gray-900' 
              : 'bg-gradient-to-r shadow-md'
          )}
          style={{
            background: !highContrast 
              ? `linear-gradient(135deg, ${getMoodColor(currentMood as any)}10 0%, ${getMoodColor(currentMood as any)}05 100%)`
              : undefined,
            borderColor: !highContrast ? getMoodColor(currentMood as any) + '30' : undefined
          }}
        >
          <div className="flex items-center space-x-3">
            <span className="text-3xl">{getMoodEmoji(currentMood as any)}</span>
            <div>
              <p className="font-semibold text-gray-900 dark:text-white capitalize">
                Currently feeling {currentMood}
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Last updated: {new Date().toLocaleTimeString()}
              </p>
            </div>
          </div>
        </motion.div>
      )}

      {/* Mood Selector */}
      <AnimatePresence>
        {showMoodSelector && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: reducedMotion ? 0.2 : 0.3 }}
            className="mb-6 overflow-hidden"
          >
            <div className="grid grid-cols-4 gap-3 mb-4">
              {moods.map((mood, index) => (
                <motion.button
                  key={mood.value}
                  custom={index}
                  variants={moodCardVariants}
                  initial="hidden"
                  animate="visible"
                  whileHover="hover"
                  onClick={() => setCurrentMood(mood.value as any)}
                  className={cn(
                    'p-3 rounded-xl border-2 transition-all duration-200 text-center',
                    currentMood === mood.value
                      ? highContrast
                        ? 'border-black bg-black text-white dark:border-white dark:bg-white dark:text-black'
                        : 'border-2 shadow-md text-white'
                      : highContrast
                        ? 'border-gray-400 bg-white dark:bg-gray-800 hover:border-gray-600'
                        : 'border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 hover:border-gray-300 dark:hover:border-gray-500'
                  )}
                  style={{
                    backgroundColor: currentMood === mood.value && !highContrast 
                      ? mood.color 
                      : undefined,
                    borderColor: currentMood === mood.value && !highContrast 
                      ? mood.color 
                      : undefined
                  }}
                >
                  <div className="text-2xl mb-1">{mood.emoji}</div>
                  <div className="text-xs font-medium">{mood.label}</div>
                </motion.button>
              ))}
            </div>

            {/* Intensity Slider */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Intensity: {selectedIntensity}/10
              </label>
              <input
                type="range"
                min="1"
                max="10"
                value={selectedIntensity}
                onChange={(e) => setSelectedIntensity(Number(e.target.value))}
                className={cn(
                  'w-full h-2 rounded-lg appearance-none cursor-pointer',
                  'bg-gray-200 dark:bg-gray-700'
                )}
                style={{
                  background: currentMood && !highContrast
                    ? `linear-gradient(to right, ${getMoodColor(currentMood as any)} 0%, ${getMoodColor(currentMood as any)} ${selectedIntensity * 10}%, #e5e7eb ${selectedIntensity * 10}%, #e5e7eb 100%)`
                    : undefined
                }}
              />
            </div>

            {/* Note Input */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Add a note (optional)
              </label>
              <textarea
                value={moodNote}
                onChange={(e) => setMoodNote(e.target.value)}
                placeholder="How are you feeling? What's on your mind?"
                className={cn(
                  'w-full p-3 rounded-xl border-2 resize-none transition-all duration-200',
                  'focus:outline-none focus:ring-2',
                  highContrast
                    ? 'border-gray-400 focus:border-black dark:focus:border-white'
                    : 'border-gray-200 dark:border-gray-600 focus:border-blue-500 dark:focus:border-blue-400',
                  'bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white'
                )}
                rows={3}
              />
            </div>

            {/* Save Button */}
            <motion.button
              whileHover={!reducedMotion ? { scale: 1.02 } : {}}
              whileTap={!reducedMotion ? { scale: 0.98 } : {}}
              onClick={saveMoodEntry}
              disabled={!currentMood}
              className={cn(
                'w-full py-3 px-4 rounded-xl font-medium transition-all duration-200',
                currentMood && !highContrast
                  ? 'text-white shadow-md hover:shadow-lg'
                  : 'bg-blue-600 text-white hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed'
              )}
              style={{
                backgroundColor: currentMood && !highContrast 
                  ? getMoodColor(currentMood as any) 
                  : undefined
              }}
            >
              Save Mood Entry
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mood History */}
      {moodHistory.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Recent Entries
          </h3>
          <div className="space-y-3">
            {moodHistory.slice(0, 3).map((entry, index) => {
              const moodData = moods.find(m => m.value === entry.mood);
              return (
                <motion.div
                  key={entry.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: reducedMotion ? 0 : index * 0.1 }}
                  className={cn(
                    'flex items-center space-x-3 p-3 rounded-xl transition-all duration-200',
                    highContrast
                      ? 'bg-gray-100 dark:bg-gray-700'
                      : 'bg-gray-50 dark:bg-gray-800 hover:shadow-md'
                  )}
                  style={{
                    backgroundColor: !highContrast 
                      ? moodData?.color + '08' 
                      : undefined
                  }}
                >
                  <span className="text-2xl">{moodData?.emoji}</span>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-gray-900 dark:text-white capitalize">
                        {entry.mood}
                      </span>
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        {entry.timestamp.toLocaleDateString()}
                      </span>
                    </div>
                    {entry.note && (
                      <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                        {entry.note}
                      </p>
                    )}
                    <div className="flex items-center mt-1">
                      <span className="text-xs text-gray-500 dark:text-gray-400 mr-2">
                        Intensity:
                      </span>
                      <div className="flex space-x-1">
                        {[...Array(10)].map((_, i) => (
                          <div
                            key={i}
                            className={cn(
                              'w-1.5 h-1.5 rounded-full',
                              i < entry.intensity
                                ? highContrast
                                  ? 'bg-black dark:bg-white'
                                  : 'bg-current'
                                : 'bg-gray-300 dark:bg-gray-600'
                            )}
                            style={{
                              color: !highContrast && i < entry.intensity 
                                ? moodData?.color 
                                : undefined
                            }}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default MoodTracker;