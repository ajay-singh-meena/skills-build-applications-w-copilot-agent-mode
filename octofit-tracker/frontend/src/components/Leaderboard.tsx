import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';

type LeaderboardEntry = { teamName: string; totalPoints: number; rank: number };

export default function Leaderboard() {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');

  useEffect(() => {
    getJson<{ leaderboard: LeaderboardEntry[] }>('/api/leaderboard')
      .then((data) => { setEntries(data.leaderboard ?? []); setStatus('ready'); })
      .catch(() => setStatus('error'));
  }, []);

  return (
    <section className="card h-100">
      <div className="card-body">
        <h2 className="h4">Leaderboard</h2>
        {status === 'loading' && <p role="status">Loading leaderboard...</p>}
        {status === 'error' && <p role="alert">Unable to load leaderboard. Please try again.</p>}
        {status === 'ready' && entries.length === 0 && <p>No leaderboard rankings found.</p>}
        {status === 'ready' && entries.map((entry) => (
          <p key={entry.rank}>{entry.rank}. {entry.teamName}: {entry.totalPoints} points</p>
        ))}
      </div>
    </section>
  );
}
