import React from 'react';
import { X, Sparkles, Compass, MapPin } from 'lucide-react';
import { useGameStore } from '../store/useGameStore';

export default function LocationModal() {
  const loc = useGameStore((s) => s.activeLocationModal);
  const closeLocationModal = useGameStore((s) => s.closeLocationModal);

  if (!loc) return null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="location-modal-title"
      onClick={closeLocationModal}
    >
      <div
        className="magic-panel modal-card"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="modal-header">
          <div>
            <div className="modal-eyebrow">
              <MapPin size={13} />
              <span>{loc.badge}</span>
            </div>
            <h2 id="location-modal-title" className="modal-title">
              {loc.name}
            </h2>
            <p className="modal-subtitle">{loc.subtitle}</p>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={closeLocationModal}
            aria-label="Close location panel"
          >
            <X size={18} />
          </button>
        </header>

        <p className="story-paragraph">{loc.story}</p>

        <ul className="story-highlights">
          {loc.highlights.map((item, idx) => (
            <li key={idx}>
              <Sparkles size={15} color="#D8BD83" style={{ flexShrink: 0, marginTop: 2 }} />
              <span>{item}</span>
            </li>
          ))}
        </ul>

        <div className="story-hint-box">
          <Compass size={18} color="#F4DCA4" style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <strong style={{ color: '#F4DCA4', fontFamily: 'var(--font-heading)' }}>
              Explorer&apos;s Whisper:{' '}
            </strong>
            {loc.hint}
          </div>
        </div>

        <footer className="modal-footer">
          <button type="button" className="btn-gold" onClick={closeLocationModal}>
            Continue Exploring
          </button>
        </footer>
      </div>
    </div>
  );
}
