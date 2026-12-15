import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';

type Team = { name: string; members?: string[] };

export default function Teams() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');

  useEffect(() => {
    getJson<{ teams: Team[] }>('/api/teams')
      .then((data) => { setTeams(data.teams ?? []); setStatus('ready'); })
      .catch(() => setStatus('error'));
  }, []);

  return (
    <section className="card h-100">
      <div className="card-body">
        <h2 className="h4">Teams</h2>
        {status === 'loading' && <p role="status">Loading teams...</p>}
        {status === 'error' && <p role="alert">Unable to load teams. Please try again.</p>}
        {status === 'ready' && teams.length === 0 && <p>No teams found.</p>}
        {status === 'ready' && teams.map((team, index) => (
          <p key={index}>{team.name}{team.members?.length ? `: ${team.members.length} member${team.members.length === 1 ? '' : 's'}` : ''}</p>
        ))}
      </div>
    </section>
  );
}
