'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { LiveIndicator } from './LiveIndicator';
import { Score } from '@/store/matchStore';
import { useEffect, useState } from 'react';

interface ScoreBoardProps {
  teamAName: string;
  teamBName: string;
  teamALogo?: string;
  teamBLogo?: string;
  score: Score | null;
  isLive: boolean;
  detailedStatus?: string;
}

export function ScoreBoard({ teamAName, teamBName, teamALogo, teamBLogo, score, isLive, detailedStatus }: ScoreBoardProps) {
  const [prevRuns, setPrevRuns] = useState(score?.runs || 0);
  const [prevWickets, setPrevWickets] = useState(score?.wickets || 0);

  useEffect(() => {
    if (score) {
      setPrevRuns(score.runs);
      setPrevWickets(score.wickets);
    }
  }, [score]);

  const runsChanged = score && score.runs !== prevRuns;
  const wicketsChanged = score && score.wickets !== prevWickets;

  return (
    <Card className="w-full max-w-4xl mx-auto bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 border-slate-700 shadow-2xl overflow-hidden">
      <CardHeader className="pb-4 border-b border-slate-700/50">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-8">
            <div className="flex items-center gap-3">
              {teamALogo && <img src={teamALogo} alt={teamAName} className="w-10 h-10 object-contain rounded-full bg-slate-800 p-1" />}
              <h2 className="text-2xl font-black text-white uppercase tracking-tight">{teamAName}</h2>
            </div>
            <div className="text-slate-600 font-bold italic">VS</div>
            <div className="flex items-center gap-3">
              <h2 className="text-2xl font-black text-white uppercase tracking-tight">{teamBName}</h2>
              {teamBLogo && <img src={teamBLogo} alt={teamBName} className="w-10 h-10 object-contain rounded-full bg-slate-800 p-1" />}
            </div>
          </div>
          <LiveIndicator isLive={isLive} />
        </div>
      </CardHeader>

      <CardContent className="p-0">
        {/* Main Score Display */}
        <div className="p-8 space-y-8">
          <div className="flex items-center justify-between bg-slate-950/40 rounded-3xl p-10 border border-slate-700/30 shadow-inner">
            <div className="flex items-center gap-6">
              <div className="flex items-baseline gap-2">
                <motion.div
                  key={score?.runs}
                  initial={runsChanged ? { scale: 1.4, color: '#60a5fa' } : false}
                  animate={{ scale: 1, color: '#ffffff' }}
                  transition={{ type: "spring", stiffness: 300 }}
                  className="text-8xl md:text-9xl font-black text-white drop-shadow-[0_0_15px_rgba(59,130,246,0.3)]"
                >
                  {score?.runs || 0}
                </motion.div>
                
                <div className="text-5xl md:text-6xl font-black text-slate-700">/</div>
                
                <motion.div
                  key={score?.wickets}
                  initial={wicketsChanged ? { scale: 1.4, color: '#f87171' } : false}
                  animate={{ scale: 1, color: '#ffffff' }}
                  transition={{ type: "spring", stiffness: 300 }}
                  className="text-8xl md:text-9xl font-black text-white drop-shadow-[0_0_15px_rgba(239,68,68,0.2)]"
                >
                  {score?.wickets || 0}
                </motion.div>
              </div>
            </div>

            <div className="flex flex-col items-end">
              <div className="text-slate-500 text-sm font-black tracking-widest mb-1">OVERS</div>
              <motion.div
                key={score?.overs}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="text-6xl font-black text-blue-500 font-mono"
              >
                {score?.overs || '0.0'}
              </motion.div>
              {detailedStatus && (
                <div className="text-slate-400 text-[10px] font-bold mt-2 max-w-[150px] text-right">
                  {detailedStatus}
                </div>
              )}
            </div>
          </div>

          {/* Stats Bar */}
          <div className="grid grid-cols-3 gap-6">
            {[
              { 
                label: 'RR', 
                value: (score && parseFloat(score.overs) > 0 ? (score.runs / parseFloat(score.overs)).toFixed(2) : '0.00'), 
                color: 'blue' 
              },
              { 
                label: 'TARGET', 
                value: score?.target_runs || '-', 
                color: 'slate' 
              },
              { 
                label: 'REQ', 
                value: (score?.target_runs && (20 - parseFloat(score.overs)) > 0)
                  ? Math.max(0, (score.target_runs - score.runs) / (20 - parseFloat(score.overs))).toFixed(2)
                  : '-',
                color: 'slate' 
              }
            ].map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 * i }}
                className="bg-slate-800/20 rounded-2xl p-5 border border-slate-700/50 flex flex-col justify-center"
              >
                <div className="text-slate-500 text-[10px] font-black tracking-widest uppercase mb-1">{stat.label}</div>
                <div className="text-3xl font-black text-white">{stat.value}</div>
              </motion.div>
            ))}
          </div>

          {/* Dynamic Event Ticker */}
          <AnimatePresence mode="wait">
            {score?.last_event && (
              <motion.div
                key={score.last_event + (score.runs + score.wickets)}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.2 }}
                className="flex items-center justify-center p-4 bg-blue-600/10 rounded-2xl border border-blue-500/20"
              >
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-blue-500 animate-ping" />
                  <span className="text-blue-400 text-xs font-bold uppercase tracking-tighter">Match Event</span>
                  <Badge 
                    className={`
                      px-6 py-1 text-sm font-black tracking-wider uppercase
                      ${score.last_event === 'WICKET' ? 'bg-red-500 hover:bg-red-500 animate-bounce' : ''}
                      ${score.last_event === 'SIX' ? 'bg-purple-600 hover:bg-purple-600' : ''}
                      ${score.last_event === 'FOUR' ? 'bg-blue-600 hover:bg-blue-600' : ''}
                    `}
                  >
                    {score.last_event}
                  </Badge>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </CardContent>
    </Card>
  );
}
