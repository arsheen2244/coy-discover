import { useCallback, useEffect, useRef, useState } from 'react';
import { getFeed, postSwipe, resetDemo } from './api.js';
import SwipeCard, { CardInfo } from './SwipeCard.jsx';
import Photo from './Photo.jsx';
import Matches from './Matches.jsx';

export default function Discover({ active }) {
  const [view, setView] = useState('swipe'); // swipe | matches
  const [queue, setQueue] = useState(null);
  const [error, setError] = useState('');
  const [match, setMatch] = useState(null);
  const [toast, setToast] = useState('');
  const cardRef = useRef(null);

  const load = useCallback(() => {
    setError('');
    getFeed().then(setQueue).catch((e) => setError(e.message));
  }, []);
  useEffect(load, [load]);

  const flash = (msg) => { setToast(msg); setTimeout(() => setToast(''), 2500); };

  const handleSwiped = async (dir) => {
    const profile = queue[0];
    setQueue((q) => q.slice(1)); // optimistic: card is gone immediately
    try {
      const r = await postSwipe(profile.id, dir);
      if (r.match) setMatch(r.profile);
    } catch (e) {
      setQueue((q) => [profile, ...q]); // roll back so the swipe isn't silently lost
      flash(`Couldn't save swipe: ${e.message}`);
    }
  };

  // keyboard: ← pass, → like
  useEffect(() => {
    if (!active || view !== 'swipe' || match) return;
    const onKey = (e) => {
      if (e.key === 'ArrowRight') cardRef.current?.fling('like');
      if (e.key === 'ArrowLeft') cardRef.current?.fling('pass');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [active, view, match]);

  const reset = async () => { await resetDemo(); setQueue(null); load(); };

  return (
    <section className="discover">
      <header className="top-bar">
        <h1>Discover</h1>
        <div className="seg">
          <button className={view === 'swipe' ? 'on' : ''} onClick={() => setView('swipe')}>Swipe</button>
          <button className={view === 'matches' ? 'on' : ''} onClick={() => setView('matches')}>Matches</button>
        </div>
      </header>

      {view === 'matches' ? <Matches active={active && view === 'matches'} /> : (
        <>
          <div className="stack">
            {error && <div className="empty"><p>⚠️ {error}</p><button className="btn" onClick={load}>Retry</button></div>}
            {!error && queue === null && <div className="empty"><div className="spinner" /></div>}
            {!error && queue && queue.length === 0 && (
              <div className="empty" data-testid="empty">
                <div className="big">🎉</div>
                <h2>You're all caught up</h2>
                <p>No more profiles right now. Check your Matches or come back later.</p>
                <button className="btn" onClick={() => setView('matches')}>View matches</button>
                <button className="link" onClick={reset}>Reset demo data</button>
              </div>
            )}
            {queue && queue[1] && (
              <article className="card behind" key={queue[1].id} aria-hidden>
                <Photo profile={queue[1]} className="card-photo" />
                <CardInfo profile={queue[1]} />
              </article>
            )}
            {queue && queue[0] && <SwipeCard ref={cardRef} key={queue[0].id} profile={queue[0]} onSwiped={handleSwiped} />}
          </div>
          <div className="actions">
            <button className="round pass" aria-label="Pass" disabled={!queue?.length} onClick={() => cardRef.current?.fling('pass')}>✕</button>
            <button className="round like" aria-label="Like" disabled={!queue?.length} onClick={() => cardRef.current?.fling('like')}>♥</button>
          </div>
        </>
      )}

      {toast && <div className="toast" role="alert">{toast}</div>}
      {match && (
        <div className="match-overlay" role="dialog" aria-label="It's a match">
          <h2>It's a match!</h2>
          <p>You and {match.name} liked each other.</p>
          <div className="pair">
            <div className="avatar me">You</div>
            <Photo profile={match} className="avatar" />
          </div>
          <button className="btn" onClick={() => { setMatch(null); }}>Keep swiping</button>
          <button className="link light" onClick={() => { setMatch(null); setView('matches'); }}>See matches</button>
        </div>
      )}
    </section>
  );
}
