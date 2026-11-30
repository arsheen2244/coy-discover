import { useState } from 'react';

// Falls back to a gradient + initial if the placeholder image can't load (offline etc.)
export default function Photo({ profile, className }) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    const hue = (profile.id * 47) % 360;
    return (
      <div className={`photo-fallback ${className || ''}`} style={{ background: `linear-gradient(160deg,hsl(${hue} 70% 65%),hsl(${(hue + 50) % 360} 70% 45%))` }}>
        {profile.name[0]}
      </div>
    );
  }
  return <img className={className} src={profile.photo} alt={`${profile.name}'s photo`} draggable={false} onError={() => setFailed(true)} />;
}
