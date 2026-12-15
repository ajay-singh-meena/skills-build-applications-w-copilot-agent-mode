import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';

type Activity = { type: string; minutes: number; points?: number };

export default function Activities() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');

  useEffect(() => {
    getJson<{ activities: Activity[] }>('/api/activities')
      .then((data) => { setActivities(data.activities ?? []); setStatus('ready'); })
      .catch(() => setStatus('error'));
  }, []);

  return (
    <section className="card h-100">
      <div className="card-body">
        <h2 className="h4">Activities</h2>
        {status === 'loading' && <p role="status">Loading activities...</p>}
        {status === 'error' && <p role="alert">Unable to load activities. Please try again.</p>}
        {status === 'ready' && activities.length === 0 && <p>No activities found.</p>}
        {status === 'ready' && activities.map((activity, index) => (
          <p key={index}>{activity.type} - {activity.minutes} minutes{activity.points !== undefined ? `, ${activity.points} points` : ''}</p>
        ))}
      </div>
    </section>
  );
}
