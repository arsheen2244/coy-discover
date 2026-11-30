import { useState } from 'react';
import Discover from './Discover.jsx';

const TABS = [
  { id: 'home', label: 'Home', icon: '🏠' },
  { id: 'discover', label: 'Discover', icon: '🔥' },
];

export default function App() {
  const [tab, setTab] = useState('discover');
  return (
    <div className="app">
      <main className="screen">
        {/* Home is intentionally blank (placeholder for Coy's existing experience). */}
        {tab === 'home' && <div className="blank" aria-label="Home (placeholder)" />}
        {/* Discover stays mounted so swipe state survives tab switches. */}
        <div hidden={tab !== 'discover'} className="fill">
          <Discover active={tab === 'discover'} />
        </div>
      </main>
      <nav className="tabbar" role="tablist">
        {TABS.map((t) => (
          <button key={t.id} role="tab" aria-selected={tab === t.id} className={tab === t.id ? 'on' : ''} onClick={() => setTab(t.id)}>
            <span aria-hidden>{t.icon}</span>
            {t.label}
          </button>
        ))}
      </nav>
    </div>
  );
}
