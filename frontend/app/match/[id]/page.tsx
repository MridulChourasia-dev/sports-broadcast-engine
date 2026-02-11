'use client';

import { useEffect } from 'react';
import { useParams } from 'next/navigation';
import { useMatchStore } from '@/store/matchStore';
import { useWebSocket } from '@/lib/websocket';
import { api } from '@/lib/api';
import { ScoreBoard } from '@/components/ScoreBoard';
import { EventAnimation } from '@/components/EventAnimation';
import { RecentEvents } from '@/components/RecentEvents';
import { motion } from 'framer-motion';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Wifi, WifiOff, ChevronLeft } from 'lucide-react';
import Link from 'next/link';

export default function MatchPage() {
  const params = useParams();
  const matchId = parseInt(params.id as string);
  
  const { currentMatch, currentScore, setCurrentMatch, setCurrentScore } = useMatchStore();
  const { isConnected } = useWebSocket(matchId);

  useEffect(() => {
    const fetchMatchData = async () => {
      try {
        const match = await api.getMatch(matchId);
        setCurrentMatch(match);
        
        if (match.score) {
          setCurrentScore(match.score);
        }
      } catch (error) {
        console.error('Error fetching match:', error);
      }
    };

    fetchMatchData();
  }, [matchId, setCurrentMatch, setCurrentScore]);

  if (!currentMatch) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-white text-2xl font-semibold"
        >
          Loading match...
        </motion.div>
      </div>
    );
  }

  const isLive = currentMatch.status === 'LIVE';

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 py-8 px-4">
      <EventAnimation event={currentScore?.last_event} />
      
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Navigation */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <Link href="/">
            <Button variant="ghost" className="text-slate-400 hover:text-white gap-2">
              <ChevronLeft className="w-4 h-4" />
              Back to Dashboard
            </Button>
          </Link>
        </motion.div>

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center space-y-4"
        >
          <h1 className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-600">
            Cricket Live Score
          </h1>
          
          <div className="flex items-center justify-center gap-4">
            <Badge 
              variant={isLive ? "default" : "secondary"}
              className={`text-sm font-semibold px-4 py-1 ${isLive ? 'bg-red-600 hover:bg-red-600 animate-pulse' : ''}`}
            >
              {currentMatch.status}
            </Badge>
            
            <div className="flex items-center gap-2">
              {isConnected ? (
                <>
                  <Wifi className="w-4 h-4 text-green-500" />
                  <span className="text-green-500 text-sm font-medium">Connected</span>
                </>
              ) : (
                <>
                  <WifiOff className="w-4 h-4 text-red-500" />
                  <span className="text-red-500 text-sm font-medium">Disconnected</span>
                </>
              )}
            </div>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            {/* Scoreboard */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <ScoreBoard
                teamAName={currentMatch.team_a?.name || 'Team A'}
                teamBName={currentMatch.team_b?.name || 'Team B'}
                teamALogo={currentMatch.team_a?.logo_url}
                teamBLogo={currentMatch.team_b?.logo_url}
                score={currentScore}
                isLive={isLive}
                detailedStatus={currentMatch.detailed_status}
              />
            </motion.div>

            {/* Info Cards */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="grid grid-cols-1 md:grid-cols-2 gap-4"
            >
              <div className="bg-slate-800/50 rounded-xl p-6 border border-slate-700">
                <h3 className="text-slate-400 text-sm font-medium mb-1">Match Start Time</h3>
                <p className="text-white text-lg font-semibold">
                  {new Date(currentMatch.start_time).toLocaleString()}
                </p>
              </div>

              <div className="bg-slate-800/50 rounded-xl p-6 border border-slate-700">
                <h3 className="text-slate-400 text-sm font-medium mb-1">Match ID</h3>
                <p className="text-white text-lg font-semibold">#{currentMatch.id}</p>
              </div>
            </motion.div>
          </div>

          <div className="space-y-6">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
            >
              <RecentEvents />
            </motion.div>
          </div>
        </div>

        {/* Real-time indicator */}
        {isLive && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="text-center pt-8"
          >
            <p className="text-slate-500 text-sm">
              ⚡ Live stream sync powered by WebSockets
            </p>
          </motion.div>
        )}
      </div>
    </div>
  );
}
