'use client';

import { motion } from 'framer-motion';
import { Badge } from '@/components/ui/badge';

interface LiveIndicatorProps {
  isLive: boolean;
}

export function LiveIndicator({ isLive }: LiveIndicatorProps) {
  if (!isLive) return null;

  return (
    <div className="flex items-center gap-2">
      <motion.div
        className="relative flex items-center justify-center"
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
      >
        {/* Pulsing outer ring */}
        <motion.div
          className="absolute h-4 w-4 rounded-full bg-red-500"
          animate={{
            scale: [1, 1.5, 1],
            opacity: [0.7, 0, 0.7],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
        
        {/* Inner dot */}
        <div className="h-2 w-2 rounded-full bg-red-500" />
      </motion.div>
      
      <Badge variant="destructive" className="font-semibold">
        LIVE
      </Badge>
    </div>
  );
}
