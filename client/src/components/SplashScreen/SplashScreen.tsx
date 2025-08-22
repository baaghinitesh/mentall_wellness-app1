import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAccessibilityStore } from '../../stores/accessibilityStore';

interface SplashScreenProps {
  onComplete: () => void;
}

const SplashScreen: React.FC<SplashScreenProps> = ({ onComplete }) => {
  const [step, setStep] = useState(0);
  const { reducedMotion } = useAccessibilityStore();

  // Animation variants
  const logoVariants = {
    hidden: { 
      opacity: 0, 
      scale: 0.8,
      y: 20
    },
    visible: { 
      opacity: 1, 
      scale: 1,
      y: 0,
      transition: {
        duration: reducedMotion ? 0.3 : 1.2,
        ease: [0.25, 0.46, 0.45, 0.94] as any
      }
    },
    exit: {
      opacity: 0,
      scale: 1.1,
      transition: {
        duration: reducedMotion ? 0.2 : 0.8
      }
    }
  };

  const textVariants = {
    hidden: { 
      opacity: 0, 
      y: 30 
    },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: {
        duration: reducedMotion ? 0.3 : 0.8,
        delay: reducedMotion ? 0.1 : 0.6
      }
    }
  };

  const backgroundVariants = {
    initial: {
      background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)"
    },
    animate: {
      background: [
        "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
        "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
        "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)",
        "linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)"
      ],
      transition: {
        duration: reducedMotion ? 2 : 8,
        repeat: Infinity,
        repeatType: "reverse" as const,
        ease: [0.455, 0.03, 0.515, 0.955] as any
      }
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      setStep(1);
    }, reducedMotion ? 1000 : 2000);

    return () => clearTimeout(timer);
  }, [reducedMotion]);

  useEffect(() => {
    if (step === 1) {
      const timer = setTimeout(() => {
        setStep(2);
      }, reducedMotion ? 800 : 1500);

      return () => clearTimeout(timer);
    }
  }, [step, reducedMotion]);

  useEffect(() => {
    if (step === 2) {
      const timer = setTimeout(() => {
        onComplete();
      }, reducedMotion ? 500 : 1000);

      return () => clearTimeout(timer);
    }
  }, [step, onComplete, reducedMotion]);

  return (
    <AnimatePresence>
      <motion.div
        variants={backgroundVariants}
        initial="initial"
        animate="animate"
        className="fixed inset-0 z-50 flex items-center justify-center"
        style={{
          background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)"
        }}
      >
        <div className="text-center space-y-8 px-6">
          {/* Logo Animation */}
          <motion.div
            variants={logoVariants}
            initial="hidden"
            animate={step >= 0 ? "visible" : "hidden"}
            exit="exit"
            className="mb-8"
          >
            <div className="relative">
              {/* Main Logo Circle */}
              <motion.div
                className="w-24 h-24 mx-auto rounded-full bg-white/20 backdrop-blur-sm border-2 border-white/30 flex items-center justify-center mb-4"
                animate={reducedMotion ? {} : {
                  rotate: [0, 360],
                  scale: [1, 1.05, 1]
                }}
                transition={{
                  rotate: {
                    duration: 20,
                    repeat: Infinity,
                    ease: "linear"
                  },
                  scale: {
                    duration: 3,
                    repeat: Infinity,
                    ease: "easeInOut"
                  }
                }}
              >
                {/* Inner Icon */}
                <motion.div
                  className="text-white text-3xl"
                  animate={reducedMotion ? {} : {
                    scale: [1, 1.2, 1]
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                >
                  🌸
                </motion.div>
              </motion.div>

              {/* Floating particles */}
              {!reducedMotion && (
                <>
                  {[...Array(6)].map((_, i) => (
                    <motion.div
                      key={i}
                      className="absolute w-2 h-2 bg-white/40 rounded-full"
                      style={{
                        left: `${50 + Math.cos(i * 60 * Math.PI / 180) * 60}px`,
                        top: `${50 + Math.sin(i * 60 * Math.PI / 180) * 60}px`,
                      }}
                      animate={{
                        y: [-10, 10, -10],
                        opacity: [0.3, 0.8, 0.3],
                        scale: [0.8, 1.2, 0.8]
                      }}
                      transition={{
                        duration: 3,
                        repeat: Infinity,
                        delay: i * 0.5,
                        ease: "easeInOut"
                      }}
                    />
                  ))}
                </>
              )}
            </div>
          </motion.div>

          {/* Title */}
          <motion.div
            variants={textVariants}
            initial="hidden"
            animate={step >= 0 ? "visible" : "hidden"}
            className="space-y-2"
          >
            <h1 className="text-4xl md:text-5xl font-bold text-white drop-shadow-lg">
              MindBloom
            </h1>
            <p className="text-lg md:text-xl text-white/90 font-light">
              Your journey to wellness begins here
            </p>
          </motion.div>

          {/* Loading indicator */}
          {step >= 1 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-4"
            >
              <div className="flex justify-center">
                <motion.div
                  className="w-8 h-1 bg-white/60 rounded-full"
                  animate={reducedMotion ? {} : {
                    scaleX: [0, 1, 0]
                  }}
                  transition={{
                    duration: 1.5,
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                />
              </div>
              <p className="text-white/80 text-sm">
                Preparing your personalized experience...
              </p>
            </motion.div>
          )}
        </div>

        {/* Background decoration */}
        {!reducedMotion && (
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            {[...Array(20)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute w-1 h-1 bg-white/20 rounded-full"
                style={{
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 100}%`,
                }}
                animate={{
                  y: [-20, -100],
                  opacity: [0, 1, 0],
                }}
                transition={{
                  duration: Math.random() * 3 + 2,
                  repeat: Infinity,
                  delay: Math.random() * 2,
                  ease: "easeOut"
                }}
              />
            ))}
          </div>
        )}
      </motion.div>
    </AnimatePresence>
  );
};

export default SplashScreen;