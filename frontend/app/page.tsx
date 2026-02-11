'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { api } from '@/lib/api';
import { Match } from '@/store/matchStore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Trophy, Calendar, Users } from 'lucide-react';

export default function Home() {
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMatches = async () => {
      try {
        const data = await api.getMatches();
        setMatches(data);
      } catch (error) {
        console.error('Error fetching matches:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchMatches();
  }, []);

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600/20 to-purple-600/20" />
        <motion.div
          initial={{ opacity: 0, y: -50 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative max-w-7xl mx-auto px-4 py-20 text-center"
        >
          <motion.div
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.5 }}
            className="inline-block mb-6"
          >
            <Trophy className="w-20 h-20 text-yellow-500 mx-auto" />
          </motion.div>
          
          <h1 className="text-6xl md:text-7xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-purple-500 to-pink-500 mb-4">
            Cricket Live Score
          </h1>
          
          <p className="text-xl text-slate-300 max-w-2xl mx-auto mb-8">
            Experience real-time cricket scoring with WebSocket-powered instant updates
          </p>

          <div className="flex items-center justify-center gap-4 flex-wrap">
            <Badge variant="secondary" className="text-sm px-4 py-2">
              ⚡ Real-Time Updates
            </Badge>
            <Badge variant="secondary" className="text-sm px-4 py-2">
              🎨 Beautiful Animations
            </Badge>
            <Badge variant="secondary" className="text-sm px-4 py-2">
              📱 Mobile Responsive
            </Badge>
          </div>
        </motion.div>
      </div>

      {/* Matches Section */}
      <div className="max-w-7xl mx-auto px-4 py-12">
        <motion.h2
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="text-4xl font-bold text-white mb-8"
        >
          Live Matches
        </motion.h2>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
              className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full"
            />
          </div>
        ) : matches.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-20"
          >
            <Users className="w-16 h-16 text-slate-600 mx-auto mb-4" />
            <p className="text-slate-400 text-lg">No matches available</p>
            <p className="text-slate-500 text-sm mt-2">Create a match to get started</p>
          </motion.div>
        ) : (
          <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {matches.map((match) => (
              <motion.div key={match.id} variants={item}>
                <Card className="bg-slate-800/50 border-slate-700 hover:border-blue-500 transition-all duration-300 group">
                  <CardHeader>
                    <div className="flex items-center justify-between mb-2">
                      <Badge
                        variant={
                          match.status === 'LIVE' ? 'destructive' :
                          match.status === 'COMPLETED' ? 'secondary' : 'default'
                        }
                      >
                        {match.status}
                      </Badge>
                      <span className="text-slate-500 text-sm">#{match.id}</span>
                    </div>
                    
                    <CardTitle className="text-white group-hover:text-blue-400 transition-colors">
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex items-center gap-2 truncate">
                          {match.team_a?.logo_url && <img src={match.team_a.logo_url} alt="" className="w-6 h-6 object-contain rounded-full bg-slate-900" />}
                          <span className="truncate">{match.team_a?.name || 'Team A'}</span>
                        </div>
                        <span className="text-slate-600 text-xs italic">vs</span>
                        <div className="flex items-center gap-2 truncate justify-end">
                          <span className="truncate">{match.team_b?.name || 'Team B'}</span>
                          {match.team_b?.logo_url && <img src={match.team_b.logo_url} alt="" className="w-6 h-6 object-contain rounded-full bg-slate-900" />}
                        </div>
                      </div>
                    </CardTitle>
                  </CardHeader>

                  <CardContent className="space-y-4">
                    {match.detailed_status && (
                      <div className="text-[10px] text-slate-500 font-medium text-center bg-slate-900/40 py-1 rounded border border-slate-800/50">
                        {match.detailed_status}
                      </div>
                    )}

                    {match.score && (
                      <div className="bg-slate-900/50 rounded-lg p-4">
                        <div className="text-center">
                          <div className="text-3xl font-bold text-white mb-1">
                            {match.score.runs}/{match.score.wickets}
                          </div>
                          <div className="text-slate-400 text-sm">
                            Overs: {match.score.overs}
                          </div>
                        </div>
                      </div>
                    )}

                    <div className="flex items-center gap-2 text-slate-400 text-sm">
                      <Calendar className="w-4 h-4" />
                      <span>{new Date(match.start_time).toLocaleDateString()}</span>
                    </div>

                    <Link href={`/match/${match.id}`}>
                      <Button className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700">
                        View Live Score
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>

      {/* Footer */}
      <motion.footer
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="border-t border-slate-800 mt-20"
      >
        <div className="max-w-7xl mx-auto px-4 py-8 text-center text-slate-500">
          <p>Real-Time Sports Broadcast Engine • Built with FastAPI + Next.js + WebSockets</p>
        </div>
      </motion.footer>
    </div>
  );
}
