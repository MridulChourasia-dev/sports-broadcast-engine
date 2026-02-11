const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';

export const api = {
    // Teams
    async getTeams() {
        const response = await fetch(`${API_BASE_URL}/teams`);
        if (!response.ok) throw new Error('Failed to fetch teams');
        return response.json();
    },

    async createTeam(data: { name: string; logo_url?: string }) {
        const response = await fetch(`${API_BASE_URL}/teams`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
        if (!response.ok) throw new Error('Failed to create team');
        return response.json();
    },

    // Matches
    async getMatches(status?: string) {
        const url = status
            ? `${API_BASE_URL}/matches?status=${status}`
            : `${API_BASE_URL}/matches`;
        const response = await fetch(url);
        if (!response.ok) throw new Error('Failed to fetch matches');
        return response.json();
    },

    async getMatch(id: number) {
        const response = await fetch(`${API_BASE_URL}/matches/${id}`);
        if (!response.ok) throw new Error('Failed to fetch match');
        return response.json();
    },

    async createMatch(data: { team_a_id: number; team_b_id: number; start_time: string }) {
        const response = await fetch(`${API_BASE_URL}/matches`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
        if (!response.ok) throw new Error('Failed to create match');
        return response.json();
    },

    async updateMatch(id: number, data: { status?: string }) {
        const response = await fetch(`${API_BASE_URL}/matches/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
        if (!response.ok) throw new Error('Failed to update match');
        return response.json();
    },

    // Scores
    async getScore(matchId: number) {
        const response = await fetch(`${API_BASE_URL}/scores/${matchId}`);
        if (!response.ok) throw new Error('Failed to fetch score');
        return response.json();
    },

    async updateScore(matchId: number, data: {
        runs?: number;
        wickets?: number;
        overs?: string;
        last_event?: string;
    }) {
        const response = await fetch(`${API_BASE_URL}/scores/${matchId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
        if (!response.ok) throw new Error('Failed to update score');
        return response.json();
    },
};
