import React from 'react';
import { X, Sparkles, Compass, MapPin } from 'lucide-react';
import { useGameStore } from '../store/useGameStore';
import { useTranslation } from '../i18n/translations';

export default function LocationModal() {
  const loc = useGameStore((s) => s.activeLocationModal);
  const closeLocationModal = useGameStore((s) => s.closeLocationModal);
  const { t } = useTranslation();

  if (!loc) return null;

  const highlights = t(`locations.${loc.id}.highlights`);
  const highlightList = Array.isArray(highlights) ? highlights : loc.highlights;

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
              <span>{t(`locations.${loc.id}.badge`)}</span>
            </div>
            <h2 id="location-modal-title" className="modal-title">
              {t(`locations.${loc.id}.name`)}
            </h2>
            <p className="modal-subtitle">{t(`locations.${loc.id}.subtitle`)}</p>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={closeLocationModal}
            aria-label={t('common.close')}
          >
            <X size={18} />
          </button>
        </header>

        <p className="story-paragraph">{t(`locations.${loc.id}.story`)}</p>

        <ul className="story-highlights">
          {highlightList.map((item, idx) => (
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
              {t('locations.explorerWhisper')}{' '}
            </strong>
            {t(`locations.${loc.id}.hint`)}
          </div>
        </div>

        <footer className="modal-footer">
          <button type="button" className="btn-gold" onClick={closeLocationModal}>
            {t('locations.continueExploring')}
          </button>
        </footer>
      </div>
    </div>
  );
}
