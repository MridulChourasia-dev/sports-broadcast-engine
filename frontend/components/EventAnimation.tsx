'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useState } from 'react';
import { Trophy } from 'lucide-react';

interface EventAnimationProps {
  event: string | null | undefined;
}

export function EventAnimation({ event }: EventAnimationProps) {
  const [showAnimation, setShowAnimation] = useState(false);

  useEffect(() => {
    if (event) {
      setShowAnimation(true);
      const timer = setTimeout(() => setShowAnimation(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [event]);

  const getEventConfig = (eventType: string) => {
    switch (eventType) {
      case 'SIX':
        return {
          text: '6️⃣ SIX!',
          color: 'from-yellow-400 to-orange-500',
          emoji: '🎯',
        };
      case 'FOUR':
        return {
          text: '4️⃣ FOUR!',
          color: 'from-blue-400 to-blue-600',
          emoji: '🏏',
        };
      case 'WICKET':
        return {
          text: '🎯 WICKET!',
          color: 'from-red-500 to-red-700',
          emoji: '⚡',
        };
      default:
        return null;
    }
  };

  const config = event ? getEventConfig(event) : null;

  return (
    <AnimatePresence>
      {showAnimation && config && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className={`bg-gradient-to-r ${config.color} text-white px-12 py-8 rounded-3xl shadow-2xl`}
            initial={{ scale: 0, rotate: -180 }}
            animate={{ 
              scale: [0, 1.2, 1],
              rotate: [- 180, 10, 0],
            }}
            exit={{ 
              scale: 0,
              rotate: 180,
              opacity: 0,
            }}
            transition={{
              duration: 0.6,
              ease: "easeOut",
            }}
          >
            <motion.div
              className="text-6xl font-black text-center"
              animate={{
                scale: [1, 1.1, 1],
              }}
              transition={{
                duration: 0.5,
                repeat: 3,
                repeatType: "reverse",
              }}
            >
              {config.text}
            </motion.div>
          </motion.div>

          {/* Confetti effect for SIX */}
          {event === 'SIX' && (
            <>
              {[...Array(20)].map((_, i) => (
                <motion.div
                  key={i}
                  className="absolute text-4xl"
                  initial={{
                    x: '50vw',
                    y: '50vh',
                    opacity: 1,
                  }}
                  animate={{
                    x: `${Math.random() * 100}vw`,
                    y: `${Math.random() * 100}vh`,
                    opacity: 0,
                    rotate: Math.random() * 360,
                  }}
                  transition={{
                    duration: 2,
                    ease: "easeOut",
                  }}
                >
                  {config.emoji}
                </motion.div>
              ))}
            </>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
