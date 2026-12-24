import React, { useEffect, useState } from 'react';
import { Sparkles, X, Heart } from 'lucide-react';
import { useGameStore } from '../store/useGameStore';
import { useTranslation } from '../i18n/translations';
import { soundEngine } from '../utils/soundEngine';

/**
 * Fairytale Dialogue Box for the Magical Snowman Encounter
 * Triggered once when all three secret treasures are collected.
 */
export default function MagicalSnowmanModal() {
  const show = useGameStore((s) => s.showMagicalSnowmanModal);
  const close = useGameStore((s) => s.closeMagicalSnowmanModal);
  const { t, language } = useTranslation();

  const fullText = t('magicalSnowman.dialogue');
  const [typedLen, setTypedLen] = useState(0);

  useEffect(() => {
    if (!show) return undefined;
    setTypedLen(0);
    const interval = window.setInterval(() => {
      setTypedLen((prev) => {
        if (prev >= fullText.length) {
          window.clearInterval(interval);
          return prev;
        }
        return prev + 2;
      });
    }, 24);
    return () => window.clearInterval(interval);
  }, [show, fullText, language]);

  if (!show) return null;

  const isFinished = typedLen >= fullText.length;
  const visibleText = fullText.slice(0, typedLen);

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="magical-snowman-title"
      onClick={close}
    >
      <div
        className="magic-panel modal-card"
        style={{
          maxWidth: 560,
          background: 'linear-gradient(160deg, rgba(18, 32, 68, 0.96), rgba(12, 22, 48, 0.98))',
          border: '1.5px solid rgba(155, 245, 228, 0.65)',
          boxShadow: '0 20px 48px rgba(0,0,0,0.65), 0 0 32px rgba(124, 242, 223, 0.22)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <header className="modal-header">
          <div>
            <div className="modal-eyebrow" style={{ color: '#9BF5E4' }}>
              <Sparkles size={14} />
              <span>{t('magicalSnowman.eyebrow')}</span>
            </div>
            <h2 id="magical-snowman-title" className="modal-title">
              {t('magicalSnowman.title')}
            </h2>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={close}
            aria-label={t('common.close')}
          >
            <X size={18} />
          </button>
        </header>

        <div
          style={{
            padding: '18px 20px',
            borderRadius: 14,
            background: 'rgba(14, 24, 52, 0.68)',
            border: '1px solid rgba(244, 220, 164, 0.35)',
            minHeight: 120,
          }}
        >
          <p
            className="story-paragraph"
            style={{
              fontSize: '1.14rem',
              lineHeight: 1.68,
              marginBottom: 0,
              color: '#FFF9E8',
            }}
          >
            “{visibleText}
            {!isFinished && <span style={{ color: '#9BF5E4' }}>▍</span>}”
          </p>
        </div>

        <footer className="modal-footer" style={{ justifyContent: 'space-between', marginTop: 18 }}>
          {!isFinished ? (
            <button
              type="button"
              className="hud-pill"
              onClick={() => {
                soundEngine.playUIClick();
                setTypedLen(fullText.length);
              }}
            >
              <span>{t('magicalSnowman.skipTyping')}</span>
            </button>
          ) : (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.84rem', color: '#F4DCA4' }}>
              <Heart size={14} color="#E87A90" />
              <span>3 / 3</span>
            </span>
          )}
          <button type="button" className="btn-gold" onClick={close}>
            {t('magicalSnowman.closeBtn')}
          </button>
        </footer>
      </div>
    </div>
  );
}
