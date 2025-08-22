import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAccessibilityStore } from '../../stores/accessibilityStore';
import { useMoodStore } from '../../stores/moodStore';

interface Question {
  id: number;
  text: string;
  options: {
    text: string;
    value: string;
    mood: string;
    emoji: string;
  }[];
}

interface MoodQuizProps {
  onComplete: (mood: string) => void;
}

const questions: Question[] = [
  {
    id: 1,
    text: "How are you feeling right now?",
    options: [
      { text: "Energetic and joyful", value: "energetic", mood: "happy", emoji: "😊" },
      { text: "Calm and peaceful", value: "peaceful", mood: "calm", emoji: "😌" },
      { text: "A bit overwhelmed", value: "overwhelmed", mood: "anxious", emoji: "😰" },
      { text: "Down or blue", value: "down", mood: "sad", emoji: "😔" }
    ]
  },
  {
    id: 2,
    text: "What would help you most right now?",
    options: [
      { text: "Something fun and uplifting", value: "uplifting", mood: "excited", emoji: "🎉" },
      { text: "Gentle relaxation", value: "relaxation", mood: "peaceful", emoji: "🧘" },
      { text: "A way to process emotions", value: "processing", mood: "sad", emoji: "💭" },
      { text: "Help managing stress", value: "stress", mood: "stressed", emoji: "🌱" }
    ]
  },
  {
    id: 3,
    text: "How would you like to engage today?",
    options: [
      { text: "Interactive and creative", value: "creative", mood: "excited", emoji: "🎨" },
      { text: "Quiet and reflective", value: "reflective", mood: "calm", emoji: "🤔" },
      { text: "Need some encouragement", value: "encouragement", mood: "anxious", emoji: "💪" },
      { text: "Just want to be heard", value: "heard", mood: "sad", emoji: "👂" }
    ]
  }
];

const MoodQuiz: React.FC<MoodQuizProps> = ({ onComplete }) => {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const { reducedMotion, textSize } = useAccessibilityStore();
  const { setCurrentMood } = useMoodStore();

  const handleOptionSelect = (option: string) => {
    setSelectedOption(option);
  };

  const handleNext = () => {
    if (!selectedOption) return;

    const newAnswers = [...answers, selectedOption];
    setAnswers(newAnswers);

    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
      setSelectedOption(null);
    } else {
      // Calculate dominant mood
      const moodCounts: { [key: string]: number } = {};
      
      questions.forEach((question, index) => {
        const selectedOptionData = question.options.find(opt => opt.value === newAnswers[index]);
        if (selectedOptionData) {
          const mood = selectedOptionData.mood;
          moodCounts[mood] = (moodCounts[mood] || 0) + 1;
        }
      });

      const dominantMood = Object.keys(moodCounts).reduce((a, b) => 
        moodCounts[a] > moodCounts[b] ? a : b
      ) as import('../../types').MoodType;

      setCurrentMood(dominantMood);
      onComplete(dominantMood);
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
      setSelectedOption(answers[currentQuestion - 1]);
      setAnswers(answers.slice(0, -1));
    }
  };

  const containerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: {
        duration: reducedMotion ? 0.2 : 0.5,
        ease: [0.25, 0.46, 0.45, 0.94] as any
      }
    },
    exit: { 
      opacity: 0, 
      y: -20,
      transition: {
        duration: reducedMotion ? 0.1 : 0.3
      }
    }
  };

  const optionVariants = {
    hidden: { opacity: 0, x: -20 },
    visible: (i: number) => ({
      opacity: 1,
      x: 0,
      transition: {
        delay: reducedMotion ? 0 : i * 0.1,
        duration: reducedMotion ? 0.2 : 0.4,
        ease: [0.25, 0.46, 0.45, 0.94] as any
      }
    }),
    hover: {
      scale: reducedMotion ? 1 : 1.02,
      transition: {
        duration: 0.2
      }
    },
    tap: {
      scale: reducedMotion ? 1 : 0.98
    }
  };

  const getTextSizeClass = () => {
    switch (textSize) {
      case 'small': return 'text-sm';
      case 'large': return 'text-lg';
      default: return 'text-base';
    }
  };

  const getTitleSizeClass = () => {
    switch (textSize) {
      case 'small': return 'text-xl';
      case 'large': return 'text-3xl';
      default: return 'text-2xl';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-2">
            <span className={`text-gray-600 font-medium ${getTextSizeClass()}`}>
              Question {currentQuestion + 1} of {questions.length}
            </span>
            <span className={`text-gray-500 ${getTextSizeClass()}`}>
              {Math.round(((currentQuestion + 1) / questions.length) * 100)}%
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <motion.div
              className="bg-gradient-to-r from-purple-500 to-blue-500 h-2 rounded-full"
              initial={{ width: "0%" }}
              animate={{ 
                width: `${((currentQuestion + 1) / questions.length) * 100}%` 
              }}
              transition={{ 
                duration: reducedMotion ? 0.2 : 0.5,
                ease: "easeOut" 
              }}
            />
          </div>
        </div>

        {/* Question Card */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentQuestion}
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="bg-white rounded-2xl p-8 shadow-xl border border-gray-100"
          >
            {/* Question */}
            <motion.h2 
              className={`font-bold text-gray-800 mb-8 text-center ${getTitleSizeClass()}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: reducedMotion ? 0 : 0.2 }}
            >
              {questions[currentQuestion].text}
            </motion.h2>

            {/* Options */}
            <div className="space-y-4 mb-8">
              {questions[currentQuestion].options.map((option, index) => (
                <motion.button
                  key={option.value}
                  custom={index}
                  variants={optionVariants}
                  initial="hidden"
                  animate="visible"
                  whileHover="hover"
                  whileTap="tap"
                  onClick={() => handleOptionSelect(option.value)}
                  className={`w-full p-4 rounded-xl border-2 text-left transition-all duration-200 ${
                    selectedOption === option.value
                      ? 'border-purple-500 bg-purple-50 shadow-md'
                      : 'border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50'
                  }`}
                  aria-pressed={selectedOption === option.value}
                >
                  <div className="flex items-center space-x-4">
                    <span className="text-2xl" role="img" aria-label="mood emoji">
                      {option.emoji}
                    </span>
                    <span className={`font-medium text-gray-800 ${getTextSizeClass()}`}>
                      {option.text}
                    </span>
                  </div>
                </motion.button>
              ))}
            </div>

            {/* Navigation Buttons */}
            <div className="flex justify-between items-center">
              <motion.button
                onClick={handlePrevious}
                disabled={currentQuestion === 0}
                className={`px-6 py-3 rounded-lg font-medium transition-all duration-200 ${
                  currentQuestion === 0
                    ? 'text-gray-400 cursor-not-allowed'
                    : 'text-gray-600 hover:text-gray-800 hover:bg-gray-100'
                } ${getTextSizeClass()}`}
                whileHover={currentQuestion > 0 && !reducedMotion ? { scale: 1.05 } : {}}
                whileTap={currentQuestion > 0 && !reducedMotion ? { scale: 0.95 } : {}}
              >
                Previous
              </motion.button>

              <motion.button
                onClick={handleNext}
                disabled={!selectedOption}
                className={`px-8 py-3 rounded-lg font-medium transition-all duration-200 ${
                  selectedOption
                    ? 'bg-gradient-to-r from-purple-500 to-blue-500 text-white hover:from-purple-600 hover:to-blue-600 shadow-lg'
                    : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                } ${getTextSizeClass()}`}
                whileHover={selectedOption && !reducedMotion ? { scale: 1.05 } : {}}
                whileTap={selectedOption && !reducedMotion ? { scale: 0.95 } : {}}
              >
                {currentQuestion === questions.length - 1 ? 'Complete' : 'Next'}
              </motion.button>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Skip Option */}
        <motion.div 
          className="text-center mt-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: reducedMotion ? 0.3 : 1 }}
        >
          <button
            onClick={() => onComplete('neutral')}
            className={`text-gray-500 hover:text-gray-700 underline transition-colors duration-200 ${getTextSizeClass()}`}
          >
            Skip assessment for now
          </button>
        </motion.div>
      </div>
    </div>
  );
};

export default MoodQuiz;