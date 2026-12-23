import React from 'react';
import { Sparkles } from 'lucide-react';

export default function LoadingScreen({ visible }) {
  return (
    <div
      className={`loading-screen ${visible ? '' : 'hidden'}`}
      role="status"
      aria-live="polite"
    >
      <div className="loading-orb">
        <Sparkles size={24} />
      </div>
      <div className="loading-title">Awakening Christmas Wonderland</div>
      <p className="loading-subtitle">
        Lighting the golden lanterns and dusting the pines with starlight snow...
      </p>
    </div>
  );
}
