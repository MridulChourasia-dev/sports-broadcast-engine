import { useEffect, useRef, useCallback } from 'react';
import { useMatchStore, ScoreUpdate } from '@/store/matchStore';

const WS_BASE_URL = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:8000/api/scores/ws';

export const useWebSocket = (matchId: number | null) => {
    const wsRef = useRef<WebSocket | null>(null);
    const reconnectTimeoutRef = useRef<NodeJS.Timeout | undefined>(undefined);
    const { updateScore, setIsConnected } = useMatchStore();

    const connect = useCallback(() => {
        if (!matchId) return;

        try {
            const ws = new WebSocket(`${WS_BASE_URL}/${matchId}`);

            ws.onopen = () => {
                console.log(`WebSocket connected to match ${matchId}`);
                setIsConnected(true);
            };

            ws.onmessage = (event) => {
                try {
                    const data = JSON.parse(event.data);
                    console.log('WebSocket message:', data);

                    if (data.type === 'score_update') {
                        updateScore(data as ScoreUpdate);
                    }
                } catch (error) {
                    console.error('Error parsing WebSocket message:', error);
                }
            };

            ws.onerror = (error) => {
                console.error('WebSocket error:', error);
                setIsConnected(false);
            };

            ws.onclose = () => {
                console.log('WebSocket disconnected');
                setIsConnected(false);

                // Attempt to reconnect after 3 seconds
                reconnectTimeoutRef.current = setTimeout(() => {
                    console.log('Attempting to reconnect...');
                    connect();
                }, 3000);
            };

            wsRef.current = ws;
        } catch (error) {
            console.error('Error creating WebSocket:', error);
            setIsConnected(false);
        }
    }, [matchId, updateScore, setIsConnected]);

    const disconnect = useCallback(() => {
        if (reconnectTimeoutRef.current) {
            clearTimeout(reconnectTimeoutRef.current);
        }

        if (wsRef.current) {
            wsRef.current.close();
            wsRef.current = null;
        }

        setIsConnected(false);
    }, [setIsConnected]);

    useEffect(() => {
        connect();
        return () => disconnect();
    }, [connect, disconnect]);

    return { isConnected: useMatchStore((state) => state.isConnected) };
};
