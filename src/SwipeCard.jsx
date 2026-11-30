import { useRef, useState, useImperativeHandle, forwardRef } from 'react';
import Photo from './Photo.jsx';

const THRESHOLD = 110; // px drag distance to commit a swipe
const FLY = 700;

/** Top card: pointer-drag (touch + mouse), rotates with drag, shows LIKE/NOPE stamps.
 *  Parent can also trigger a swipe via ref.fling('like'|'pass') for buttons/keyboard. */
const SwipeCard = forwardRef(function SwipeCard({ profile, onSwiped }, ref) {
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [phase, setPhase] = useState('idle'); // idle | drag | fly | back
  const start = useRef(null);
  const done = useRef(false);

  const commit = (dir) => {
    if (done.current) return;
    done.current = true;
    setPhase('fly');
    setPos({ x: dir === 'like' ? FLY : -FLY, y: pos.y });
    setTimeout(() => onSwiped(dir), 280);
  };
  useImperativeHandle(ref, () => ({ fling: commit }));

  const down = (e) => {
    if (done.current) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    start.current = { x: e.clientX, y: e.clientY };
    setPhase('drag');
  };
  const move = (e) => {
    if (phase !== 'drag' || !start.current) return;
    setPos({ x: e.clientX - start.current.x, y: (e.clientY - start.current.y) * 0.3 });
  };
  const up = () => {
    if (phase !== 'drag') return;
    start.current = null;
    if (pos.x > THRESHOLD) commit('like');
    else if (pos.x < -THRESHOLD) commit('pass');
    else { setPhase('back'); setPos({ x: 0, y: 0 }); }
  };

  const rot = pos.x / 18;
  const intensity = Math.min(Math.abs(pos.x) / THRESHOLD, 1);
  const style = {
    transform: `translate(${pos.x}px, ${pos.y}px) rotate(${rot}deg)`,
    transition: phase === 'drag' ? 'none' : 'transform .28s cubic-bezier(.2,.8,.3,1)',
    touchAction: 'pan-y',
  };

  return (
    <article className="card top" style={style} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} data-testid="card">
      <Photo profile={profile} className="card-photo" />
      <div className="stamp like" style={{ opacity: pos.x > 0 ? intensity : 0 }}>LIKE</div>
      <div className="stamp nope" style={{ opacity: pos.x < 0 ? intensity : 0 }}>NOPE</div>
      <CardInfo profile={profile} />
    </article>
  );
});
export default SwipeCard;

export function CardInfo({ profile }) {
  return (
    <div className="card-info">
      <h2>{profile.name}, <span>{profile.age}</span></h2>
      <p className="city">📍 {profile.city}</p>
      <p className="bio">{profile.bio}</p>
      <ul className="tags">{profile.interests.map((i) => <li key={i}>{i}</li>)}</ul>
    </div>
  );
}
