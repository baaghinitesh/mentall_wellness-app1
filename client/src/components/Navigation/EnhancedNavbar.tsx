import React, { useState, useRef, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuthStore } from '../../stores/authStore';
import { useThemeStore } from '../../stores/themeStore';
import { useMoodStore } from '../../stores/moodStore';
import { useAccessibilityStore } from '../../stores/accessibilityStore';
import { cn } from '../../utils/cn';

interface NavItem {
  path: string;
  label: string;
  icon: string;
  public: boolean;
  description?: string;
}

const EnhancedNavbar: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, user, logout } = useAuthStore();
  const { theme, toggleTheme } = useThemeStore();
  const { currentMood, getMoodColor, getMoodGradient } = useMoodStore();
  const { reducedMotion, textSize, highContrast } = useAccessibilityStore();
  
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isMoodSelectorOpen, setIsMoodSelectorOpen] = useState(false);
  
  const menuRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const moodSelectorRef = useRef<HTMLDivElement>(null);

  const navItems: NavItem[] = [
    { 
      path: '/', 
      label: 'Home', 
      icon: '🏠', 
      public: true, 
      description: 'Dashboard and overview' 
    },
    { 
      path: '/mood', 
      label: 'Mood', 
      icon: '🎭', 
      public: false, 
      description: 'Track your emotions' 
    },
    { 
      path: '/stories', 
      label: 'Stories', 
      icon: '📚', 
      public: false, 
      description: 'Personalized narratives' 
    },
    { 
      path: '/chat', 
      label: 'Chat', 
      icon: '💬', 
      public: false, 
      description: 'AI companion' 
    },
    { 
      path: '/music', 
      label: 'Music', 
      icon: '🎵', 
      public: true, 
      description: 'Mood-based soundscapes' 
    },
  ];

  const moods = [
    { value: 'happy', label: 'Happy', icon: '😊', color: '#f59e0b' },
    { value: 'calm', label: 'Calm', icon: '😌', color: '#10b981' },
    { value: 'sad', label: 'Sad', icon: '😔', color: '#3b82f6' },
    { value: 'anxious', label: 'Anxious', icon: '😰', color: '#f97316' },
    { value: 'excited', label: 'Excited', icon: '🤩', color: '#ec4899' },
    { value: 'angry', label: 'Angry', icon: '😠', color: '#ef4444' },
    { value: 'peaceful', label: 'Peaceful', icon: '☮️', color: '#06b6d4' },
    { value: 'stressed', label: 'Stressed', icon: '😵', color: '#8b5cf6' },
  ];

  // Close menus when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setIsUserMenuOpen(false);
      }
      if (moodSelectorRef.current && !moodSelectorRef.current.contains(event.target as Node)) {
        setIsMoodSelectorOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Close menus on route change
  useEffect(() => {
    setIsMenuOpen(false);
    setIsUserMenuOpen(false);
    setIsMoodSelectorOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    logout();
    setIsUserMenuOpen(false);
    navigate('/');
  };

  const handleMoodChange = (mood: string) => {
    useMoodStore.getState().setCurrentMood(mood as any);
    setIsMoodSelectorOpen(false);
  };

  const getTextSizeClass = () => {
    switch (textSize) {
      case 'small': return 'text-sm';
      case 'large': return 'text-lg';
      default: return 'text-base';
    }
  };

  const navbarVariants = {
    hidden: { y: -100, opacity: 0 },
    visible: { 
      y: 0, 
      opacity: 1,
      transition: {
        duration: reducedMotion ? 0.2 : 0.5,
        ease: "easeInOut" as any
      }
    }
  } as any;

  const menuVariants = {
    hidden: { 
      opacity: 0, 
      scale: reducedMotion ? 1 : 0.95,
      y: reducedMotion ? 0 : -10
    },
    visible: { 
      opacity: 1, 
      scale: 1,
      y: 0,
      transition: {
        duration: reducedMotion ? 0.1 : 0.2,
        ease: "easeInOut" as any
      }
    },
    exit: {
      opacity: 0,
      scale: reducedMotion ? 1 : 0.95,
      y: reducedMotion ? 0 : -10,
      transition: {
        duration: reducedMotion ? 0.1 : 0.15
      }
    }
  } as any;

  const mobileMenuVariants = {
    hidden: { 
      opacity: 0, 
      height: 0,
      transition: { duration: reducedMotion ? 0.1 : 0.3 }
    },
    visible: { 
      opacity: 1, 
      height: 'auto',
      transition: { duration: reducedMotion ? 0.1 : 0.3 }
    }
  } as any;

  const currentMoodData = moods.find(m => m.value === currentMood);
  const moodColor = currentMood ? getMoodColor(currentMood as any) : '#6b7280';
  const moodGradient = currentMood ? getMoodGradient(currentMood as any) : 'from-gray-400 to-gray-500';

  return (
    <motion.nav
      variants={navbarVariants}
      initial="hidden"
      animate="visible"
      className={cn(
        'fixed top-0 left-0 right-0 z-50 backdrop-blur-md border-b transition-all duration-300',
        highContrast
          ? 'bg-white dark:bg-black border-black dark:border-white'
          : 'bg-white/80 dark:bg-gray-900/80 border-gray-200/50 dark:border-gray-700/50',
        currentMood && `shadow-lg shadow-[${moodColor}]/10`
      )}
      style={{
        background: currentMood && !highContrast
          ? `linear-gradient(135deg, ${moodColor}08 0%, transparent 100%)`
          : undefined
      }}
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo with mood adaptation */}
          <Link 
            to="/" 
            className={cn(
              'flex items-center space-x-3 font-bold transition-all duration-300 group',
              getTextSizeClass(),
              currentMood ? 'text-gray-800 dark:text-white' : 'text-primary-600 dark:text-primary-400'
            )}
          >
            <motion.div
              className={cn(
                'w-10 h-10 rounded-xl flex items-center justify-center text-2xl transition-all duration-300',
                currentMood && !highContrast
                  ? `bg-gradient-to-br ${moodGradient} shadow-lg`
                  : 'bg-primary-100 dark:bg-primary-900'
              )}
              whileHover={!reducedMotion ? { scale: 1.05, rotate: [0, -5, 5, 0] } : {}}
              whileTap={!reducedMotion ? { scale: 0.95 } : {}}
            >
              🌸
            </motion.div>
            <div className="flex flex-col">
              <span className="text-xl leading-none">MindBloom</span>
              {currentMood && (
                <span className="text-xs opacity-70 leading-none capitalize">
                  {currentMood} mode
                </span>
              )}
            </div>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-1">
            {navItems.map((item) => {
              if (!item.public && !isAuthenticated) return null;
              
              const isActive = location.pathname === item.path;
              
              return (
                <motion.div key={item.path} whileHover={!reducedMotion ? { scale: 1.02 } : {}}>
                  <Link
                    to={item.path}
                    className={cn(
                      'relative flex items-center space-x-2 px-4 py-2 rounded-xl font-medium transition-all duration-200 group',
                      getTextSizeClass(),
                      isActive
                        ? currentMood && !highContrast
                          ? `bg-gradient-to-r ${moodGradient} text-white shadow-md`
                          : 'bg-primary-100 text-primary-800 dark:bg-primary-900 dark:text-primary-200'
                        : 'text-gray-700 hover:text-gray-900 hover:bg-gray-100 dark:text-gray-300 dark:hover:text-white dark:hover:bg-gray-800'
                    )}
                    title={item.description}
                  >
                    <span className="text-lg" role="img" aria-label={item.label}>
                      {item.icon}
                    </span>
                    <span>{item.label}</span>
                    
                    {/* Mood-based active indicator */}
                    {isActive && currentMood && (
                      <motion.div
                        className="absolute -bottom-1 left-1/2 w-2 h-2 rounded-full"
                        style={{ backgroundColor: moodColor }}
                        initial={{ scale: 0, x: '-50%' }}
                        animate={{ scale: 1, x: '-50%' }}
                        transition={{ delay: 0.1 }}
                      />
                    )}
                  </Link>
                </motion.div>
              );
            })}
          </div>

          {/* Right side controls */}
          <div className="flex items-center space-x-2">
            {/* Mood selector */}
            {isAuthenticated && (
              <div className="relative" ref={moodSelectorRef}>
                <motion.button
                  onClick={() => setIsMoodSelectorOpen(!isMoodSelectorOpen)}
                  className={cn(
                    'flex items-center space-x-2 px-3 py-2 rounded-xl font-medium transition-all duration-200',
                    getTextSizeClass(),
                    currentMood && !highContrast
                      ? `bg-gradient-to-r ${moodGradient} text-white shadow-md`
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700'
                  )}
                  whileHover={!reducedMotion ? { scale: 1.02 } : {}}
                  whileTap={!reducedMotion ? { scale: 0.98 } : {}}
                  aria-label={`Current mood: ${currentMood || 'none'}`}
                >
                  <span className="text-lg">
                    {currentMoodData?.icon || '😐'}
                  </span>
                  <span className="hidden sm:block capitalize">
                    {currentMood || 'Mood'}
                  </span>
                  <svg 
                    className={cn(
                      'w-4 h-4 transition-transform duration-200',
                      isMoodSelectorOpen ? 'rotate-180' : ''
                    )} 
                    fill="currentColor" 
                    viewBox="0 0 20 20"
                  >
                    <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                </motion.button>

                {/* Mood selector dropdown */}
                <AnimatePresence>
                  {isMoodSelectorOpen && (
                    <motion.div
                      variants={menuVariants}
                      initial="hidden"
                      animate="visible"
                      exit="exit"
                      className={cn(
                        'absolute right-0 mt-2 w-64 rounded-2xl shadow-xl border backdrop-blur-md',
                        highContrast
                          ? 'bg-white dark:bg-black border-black dark:border-white'
                          : 'bg-white/90 dark:bg-gray-800/90 border-gray-200/50 dark:border-gray-700/50'
                      )}
                    >
                      <div className="p-3">
                        <h3 className={cn('font-semibold text-gray-900 dark:text-white mb-3', getTextSizeClass())}>
                          How are you feeling?
                        </h3>
                        <div className="grid grid-cols-2 gap-2">
                          {moods.map((mood) => (
                            <motion.button
                              key={mood.value}
                              onClick={() => handleMoodChange(mood.value)}
                              className={cn(
                                'flex items-center space-x-2 p-2 rounded-lg transition-all duration-200 text-left',
                                getTextSizeClass(),
                                currentMood === mood.value
                                  ? 'bg-gray-900 text-white dark:bg-white dark:text-gray-900'
                                  : 'bg-gray-50 text-gray-700 hover:bg-gray-100 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600'
                              )}
                              whileHover={!reducedMotion ? { scale: 1.02 } : {}}
                              whileTap={!reducedMotion ? { scale: 0.98 } : {}}
                            >
                              <span className="text-lg">{mood.icon}</span>
                              <span className="font-medium">{mood.label}</span>
                            </motion.button>
                          ))}
                        </div>
                        <button
                          onClick={() => handleMoodChange('')}
                          className={cn(
                            'w-full mt-2 p-2 rounded-lg text-center transition-all duration-200',
                            getTextSizeClass(),
                            'text-gray-500 hover:text-gray-700 hover:bg-gray-100 dark:text-gray-400 dark:hover:text-gray-300 dark:hover:bg-gray-700'
                          )}
                        >
                          Clear mood
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}

            {/* Theme toggle with mood adaptation */}
            <motion.button
              onClick={toggleTheme}
              className={cn(
                'p-2 rounded-xl transition-all duration-200',
                currentMood && !highContrast
                  ? 'bg-white/20 hover:bg-white/30 text-white backdrop-blur-sm'
                  : 'bg-gray-100 hover:bg-gray-200 text-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 dark:text-gray-300'
              )}
              whileHover={!reducedMotion ? { scale: 1.05, rotate: [0, -10, 10, 0] } : {}}
              whileTap={!reducedMotion ? { scale: 0.95 } : {}}
              aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
            >
              <span className="text-xl">
                {theme === 'light' ? '🌙' : '☀️'}
              </span>
            </motion.button>

            {/* User menu */}
            {isAuthenticated ? (
              <div className="relative" ref={userMenuRef}>
                <motion.button
                  onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                  className={cn(
                    'flex items-center space-x-2 p-2 rounded-xl transition-all duration-200',
                    currentMood && !highContrast
                      ? 'bg-white/20 hover:bg-white/30 backdrop-blur-sm'
                      : 'bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700'
                  )}
                  whileHover={!reducedMotion ? { scale: 1.02 } : {}}
                  whileTap={!reducedMotion ? { scale: 0.98 } : {}}
                  aria-label="User menu"
                >
                  <div 
                    className={cn(
                      'w-8 h-8 rounded-lg flex items-center justify-center font-medium',
                      currentMood && !highContrast
                        ? 'bg-white text-gray-900'
                        : 'bg-primary-600 text-white'
                    )}
                  >
                    {user?.username.charAt(0).toUpperCase() || 'U'}
                  </div>
                  <span 
                    className={cn(
                      'hidden sm:block font-medium',
                      getTextSizeClass(),
                      currentMood && !highContrast 
                        ? 'text-white' 
                        : 'text-gray-700 dark:text-gray-300'
                    )}
                  >
                    {user?.username}
                  </span>
                </motion.button>

                {/* User dropdown menu */}
                <AnimatePresence>
                  {isUserMenuOpen && (
                    <motion.div
                      variants={menuVariants}
                      initial="hidden"
                      animate="visible"
                      exit="exit"
                      className={cn(
                        'absolute right-0 mt-2 w-48 rounded-xl shadow-xl border backdrop-blur-md',
                        highContrast
                          ? 'bg-white dark:bg-black border-black dark:border-white'
                          : 'bg-white/90 dark:bg-gray-800/90 border-gray-200/50 dark:border-gray-700/50'
                      )}
                    >
                      <div className="py-2">
                        <Link
                          to="/profile"
                          className={cn(
                            'flex items-center px-4 py-2 transition-colors duration-200',
                            getTextSizeClass(),
                            'text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700'
                          )}
                        >
                          <span className="mr-3">👤</span>
                          Profile
                        </Link>
                        <Link
                          to="/settings"
                          className={cn(
                            'flex items-center px-4 py-2 transition-colors duration-200',
                            getTextSizeClass(),
                            'text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700'
                          )}
                        >
                          <span className="mr-3">⚙️</span>
                          Settings
                        </Link>
                        <hr className="my-2 border-gray-200 dark:border-gray-700" />
                        <button
                          onClick={handleLogout}
                          className={cn(
                            'flex items-center w-full px-4 py-2 text-left transition-colors duration-200',
                            getTextSizeClass(),
                            'text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20'
                          )}
                        >
                          <span className="mr-3">🚪</span>
                          Sign Out
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Link
                  to="/login"
                  className={cn(
                    'px-4 py-2 rounded-xl font-medium transition-all duration-200',
                    getTextSizeClass(),
                    'text-gray-700 hover:text-gray-900 hover:bg-gray-100 dark:text-gray-300 dark:hover:text-white dark:hover:bg-gray-800'
                  )}
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className={cn(
                    'px-4 py-2 rounded-xl font-medium transition-all duration-200',
                    getTextSizeClass(),
                    currentMood && !highContrast
                      ? `bg-gradient-to-r ${moodGradient} text-white shadow-md hover:shadow-lg`
                      : 'bg-primary-600 text-white hover:bg-primary-700 shadow-md hover:shadow-lg'
                  )}
                >
                  Sign Up
                </Link>
              </div>
            )}

            {/* Mobile menu button */}
            <motion.button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className={cn(
                'md:hidden p-2 rounded-xl transition-all duration-200',
                currentMood && !highContrast
                  ? 'bg-white/20 hover:bg-white/30 backdrop-blur-sm'
                  : 'bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700'
              )}
              whileHover={!reducedMotion ? { scale: 1.05 } : {}}
              whileTap={!reducedMotion ? { scale: 0.95 } : {}}
              aria-label="Toggle mobile menu"
              aria-expanded={isMenuOpen}
            >
              <div className="w-6 h-6 flex flex-col justify-center items-center">
                <motion.span 
                  className={cn(
                    'block h-0.5 w-6 rounded-full transition-all duration-300',
                    currentMood && !highContrast ? 'bg-white' : 'bg-gray-600 dark:bg-gray-400'
                  )}
                  animate={{
                    rotate: isMenuOpen ? 45 : 0,
                    y: isMenuOpen ? 4 : 0
                  }}
                />
                <motion.span 
                  className={cn(
                    'block h-0.5 w-6 rounded-full transition-all duration-300 mt-1',
                    currentMood && !highContrast ? 'bg-white' : 'bg-gray-600 dark:bg-gray-400'
                  )}
                  animate={{
                    opacity: isMenuOpen ? 0 : 1
                  }}
                />
                <motion.span 
                  className={cn(
                    'block h-0.5 w-6 rounded-full transition-all duration-300 mt-1',
                    currentMood && !highContrast ? 'bg-white' : 'bg-gray-600 dark:bg-gray-400'
                  )}
                  animate={{
                    rotate: isMenuOpen ? -45 : 0,
                    y: isMenuOpen ? -4 : 0
                  }}
                />
              </div>
            </motion.button>
          </div>
        </div>

        {/* Mobile Navigation */}
        <AnimatePresence>
          {isMenuOpen && (
            <motion.div
              ref={menuRef}
              variants={mobileMenuVariants}
              initial="hidden"
              animate="visible"
              exit="hidden"
              className="md:hidden border-t border-gray-200/50 dark:border-gray-700/50"
            >
              <div className="py-4 space-y-2">
                {navItems.map((item) => {
                  if (!item.public && !isAuthenticated) return null;
                  
                  const isActive = location.pathname === item.path;
                  
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      className={cn(
                        'flex items-center space-x-3 px-4 py-3 rounded-xl font-medium transition-all duration-200',
                        getTextSizeClass(),
                        isActive
                          ? currentMood && !highContrast
                            ? `bg-gradient-to-r ${moodGradient} text-white shadow-md`
                            : 'bg-primary-100 text-primary-800 dark:bg-primary-900 dark:text-primary-200'
                          : 'text-gray-700 hover:text-gray-900 hover:bg-gray-100 dark:text-gray-300 dark:hover:text-white dark:hover:bg-gray-800'
                      )}
                    >
                      <span className="text-xl" role="img" aria-label={item.label}>
                        {item.icon}
                      </span>
                      <div>
                        <div>{item.label}</div>
                        <div className="text-xs opacity-70">{item.description}</div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Mobile menu backdrop */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black/25 backdrop-blur-sm md:hidden"
            onClick={() => setIsMenuOpen(false)}
          />
        )}
      </AnimatePresence>
    </motion.nav>
  );
};

export default EnhancedNavbar;