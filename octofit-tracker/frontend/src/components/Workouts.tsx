import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';

type Suggestion = { title: string; reason?: string; focus?: string };

export default function Workouts() {
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');

  useEffect(() => {
    getJson<{ suggestions: Suggestion[] }>('/api/workouts/suggestions/mona%40example.com')
      .then((data) => { setSuggestions(data.suggestions ?? []); setStatus('ready'); })
      .catch(() => setStatus('error'));
  }, []);

  return (
    <section className="card h-100">
      <div className="card-body">
        <h2 className="h4">Workout suggestions</h2>
        {status === 'loading' && <p role="status">Loading workout suggestions...</p>}
        {status === 'error' && <p role="alert">Unable to load workout suggestions. Please try again.</p>}
        {status === 'ready' && suggestions.length === 0 && <p>No workout suggestions found.</p>}
        {status === 'ready' && suggestions.map((suggestion, index) => (
          <p key={index}>{suggestion.title}{suggestion.reason ? `: ${suggestion.reason}` : ''}</p>
        ))}
      </div>
    </section>
  );
}
