'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useMatchStore } from '@/store/matchStore';
import { Badge } from '@/components/ui/badge';

export const RecentEvents = () => {
  const { eventHistory } = useMatchStore();

  if (eventHistory.length === 0) {
    return (
      <div className="bg-slate-800/30 rounded-xl p-6 border border-slate-700/50 flex items-center justify-center min-h-[150px]">
        <p className="text-slate-500 text-sm italic">Waiting for key match events...</p>
      </div>
    );
  }

  return (
    <div className="bg-slate-800/50 rounded-xl p-6 border border-slate-700">
      <h3 className="text-slate-400 text-sm font-bold uppercase tracking-wider mb-4 px-2">Recent Key Events</h3>
      <div className="space-y-3">
        <AnimatePresence initial={false}>
          {eventHistory.map((event, index) => (
            <motion.div
              key={`${event.timestamp || index}-${event.event}`}
              initial={{ opacity: 0, x: -20, height: 0 }}
              animate={{ opacity: 1, x: 0, height: 'auto' }}
              exit={{ opacity: 0, x: 20 }}
              className="flex items-center justify-between p-3 rounded-lg bg-slate-900/50 border border-slate-800 group hover:border-blue-500/30 transition-colors"
            >
              <div className="flex items-center gap-3">
                <Badge
                  className={`
                    w-20 justify-center text-xs font-black
                    ${event.event === 'SIX' ? 'bg-purple-600 hover:bg-purple-600 shadow-lg shadow-purple-900/20' : ''}
                    ${event.event === 'FOUR' ? 'bg-blue-600 hover:bg-blue-600 shadow-lg shadow-blue-900/20' : ''}
                    ${event.event === 'WICKET' ? 'bg-red-600 hover:bg-red-600 animate-pulse' : ''}
                  `}
                >
                  {event.event}
                </Badge>
                <span className="text-slate-300 font-bold ml-1">{event.runs}/{event.wickets}</span>
              </div>
              <div className="flex flex-col items-end">
                <span className="text-xs text-slate-500 font-mono">Over {event.overs}</span>
                <span className="text-[10px] text-slate-600 italic">Just now</span>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
};
