import { useEffect, useState } from 'react';
import { getMatches } from './api.js';
import Photo from './Photo.jsx';

export default function Matches({ active }) {
  const [matches, setMatches] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    if (active) getMatches().then(setMatches).catch((e) => setError(e.message));
  }, [active]);

  if (error) return <div className="empty"><p>⚠️ {error}</p></div>;
  if (!matches) return <div className="empty"><div className="spinner" /></div>;
  if (!matches.length) return (
    <div className="empty" data-testid="no-matches">
      <div className="big">💌</div>
      <h2>No matches yet</h2>
      <p>Matches appear only when you both like each other. Keep swiping!</p>
    </div>
  );
  return (
    <ul className="grid" data-testid="matches">
      {matches.map((m) => (
        <li key={m.id}>
          <Photo profile={m} className="grid-photo" />
          <div className="grid-info"><b>{m.name}, {m.age}</b><span>{m.city}</span></div>
        </li>
      ))}
    </ul>
  );
}
