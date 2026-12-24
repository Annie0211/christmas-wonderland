import React, { useEffect, useState } from 'react';
import { Sparkles, Heart, X, Mail, User, CheckCircle2, MapPin } from 'lucide-react';
import { useGameStore } from '../store/useGameStore';
import { useTranslation } from '../i18n/translations';
import { TREE_HANG_SLOTS } from '../data/worldData';

export default function WishModal() {
  const showWishModal = useGameStore((s) => s.showWishModal);
  const closeWishModal = useGameStore((s) => s.closeWishModal);
  const savedDraftLetter = useGameStore((s) => s.savedDraftLetter);
  const saveLetterDraft = useGameStore((s) => s.saveLetterDraft);
  const startHangingLetter = useGameStore((s) => s.startHangingLetter);
  const wishes = useGameStore((s) => s.wishes);
  const activeWishRead = useGameStore((s) => s.activeWishRead);
  const closeWishRead = useGameStore((s) => s.closeWishRead);
  const { t } = useTranslation();

  const [text, setText] = useState('');
  const [senderName, setSenderName] = useState('');
  const [ornamentType, setOrnamentType] = useState('card');
  const [justSaved, setJustSaved] = useState(false);

  useEffect(() => {
    if (showWishModal) {
      if (savedDraftLetter) {
        setText(savedDraftLetter.text || '');
        setSenderName(savedDraftLetter.senderName || '');
        setOrnamentType(savedDraftLetter.ornamentType || 'card');
        setJustSaved(true);
      } else {
        setText('');
        setSenderName('');
        setOrnamentType('card');
        setJustSaved(false);
      }
    }
  }, [showWishModal, savedDraftLetter]);

  if (activeWishRead) {
    const sender = activeWishRead.senderName || 'Winter Traveler';
    return (
      <div
        className="modal-backdrop"
        role="dialog"
        aria-modal="true"
        aria-labelledby="wish-read-title"
        onClick={closeWishRead}
      >
        <div
          className="magic-panel modal-card"
          style={{
            maxWidth: 500,
            background:
              'linear-gradient(160deg, rgba(22, 34, 68, 0.96), rgba(14, 22, 48, 0.98))',
            border: '1.5px solid rgba(244, 220, 164, 0.65)',
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <header className="modal-header">
            <div>
              <div className="modal-eyebrow">
                <Mail size={14} />
                <span>{t('wish.readEyebrow')}</span>
              </div>
              <h2 id="wish-read-title" className="modal-title">
                {t('wish.readTitle')}
              </h2>
            </div>
            <button
              type="button"
              className="modal-close-btn"
              onClick={closeWishRead}
              aria-label={t('common.close')}
            >
              <X size={18} />
            </button>
          </header>

          <div
            style={{
              padding: '20px 22px',
              borderRadius: 14,
              background:
                'linear-gradient(180deg, rgba(255, 246, 224, 0.1), rgba(216, 189, 131, 0.05))',
              border: '1px solid rgba(244, 220, 164, 0.38)',
              boxShadow: 'inset 0 0 24px rgba(244, 220, 164, 0.08)',
            }}
          >
            <p
              className="story-paragraph"
              style={{
                fontSize: '1.16rem',
                lineHeight: 1.7,
                marginBottom: 16,
                fontStyle: 'italic',
                color: '#FFF8E6',
              }}
            >
              “{activeWishRead.text}”
            </p>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                borderTop: '1px dashed rgba(244, 220, 164, 0.32)',
                paddingTop: 12,
                color: '#F4DCA4',
                fontSize: '0.94rem',
              }}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Heart size={14} color="#E87A90" />
                <span>{t('wish.sentBy')}</span>
              </span>
              <strong style={{ fontFamily: 'var(--font-heading)', fontSize: '1rem', color: '#FFF4D4' }}>
                — {sender}
              </strong>
            </div>
          </div>

          <footer className="modal-footer" style={{ marginTop: 18 }}>
            <button type="button" className="btn-gold" onClick={closeWishRead}>
              {t('wish.closeLetter')}
            </button>
          </footer>
        </div>
      </div>
    );
  }

  if (!showWishModal) return null;

  const remainingSpots = Math.max(0, TREE_HANG_SLOTS.length - wishes.length);
  const canSave = text.trim().length > 0 && senderName.trim().length > 0;
  const hasSavedCurrent =
    Boolean(savedDraftLetter) &&
    savedDraftLetter.text === text.trim() &&
    savedDraftLetter.senderName === senderName.trim() &&
    savedDraftLetter.ornamentType === ornamentType;

  const handleSave = (e) => {
    e.preventDefault();
    if (!canSave) return;
    const ok = saveLetterDraft({ text, senderName, ornamentType });
    if (ok) setJustSaved(true);
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="wish-modal-title"
      onClick={closeWishModal}
    >
      <div
        className="magic-panel modal-card"
        style={{ maxWidth: 560 }}
        onClick={(e) => e.stopPropagation()}
      >
        <header className="modal-header">
          <div>
            <div className="modal-eyebrow">
              <Sparkles size={14} />
              <span>{t('wish.writeEyebrow')}</span>
            </div>
            <h2 id="wish-modal-title" className="modal-title">
              {t('wish.writeTitle')}
            </h2>
            <p className="modal-subtitle">{t('wish.writeSubtitle')}</p>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={closeWishModal}
            aria-label={t('common.close')}
          >
            <X size={18} />
          </button>
        </header>

        <form onSubmit={handleSave}>
          <label
            htmlFor="letter-content-input"
            style={{
              display: 'block',
              fontFamily: 'var(--font-heading)',
              fontSize: '0.78rem',
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              color: '#F4DCA4',
              marginBottom: 6,
            }}
          >
            {t('wish.contentLabel')}
          </label>
          <textarea
            id="letter-content-input"
            value={text}
            onChange={(e) => {
              setText(e.target.value.slice(0, 240));
              setJustSaved(false);
            }}
            placeholder={t('wish.contentPlaceholder')}
            rows={4}
            maxLength={240}
            autoFocus
            style={{
              width: '100%',
              padding: '12px 14px',
              borderRadius: 12,
              border: '1px solid rgba(244, 220, 164, 0.35)',
              background: 'rgba(12, 20, 42, 0.72)',
              color: '#FFF6DE',
              fontSize: '1rem',
              lineHeight: 1.5,
              resize: 'vertical',
              outline: 'none',
              fontFamily: 'inherit',
            }}
          />
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              marginTop: 5,
              marginBottom: 14,
              fontSize: '0.78rem',
              color: 'rgba(243, 232, 210, 0.68)',
            }}
          >
            <span>{t('wish.contentNote')}</span>
            <span>{text.length} / 240</span>
          </div>

          <label
            htmlFor="letter-sender-input"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              fontFamily: 'var(--font-heading)',
              fontSize: '0.78rem',
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              color: '#F4DCA4',
              marginBottom: 6,
            }}
          >
            <User size={13} />
            <span>{t('wish.senderLabel')}</span>
          </label>
          <input
            id="letter-sender-input"
            type="text"
            value={senderName}
            onChange={(e) => {
              setSenderName(e.target.value.slice(0, 48));
              setJustSaved(false);
            }}
            placeholder={t('wish.senderPlaceholder')}
            maxLength={48}
            style={{
              width: '100%',
              padding: '10px 14px',
              borderRadius: 10,
              border: '1px solid rgba(244, 220, 164, 0.35)',
              background: 'rgba(12, 20, 42, 0.72)',
              color: '#FFF6DE',
              fontSize: '0.96rem',
              outline: 'none',
              fontFamily: 'inherit',
              marginBottom: 14,
            }}
          />

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
              marginBottom: 14,
              flexWrap: 'wrap',
            }}
          >
            <span style={{ fontSize: '0.82rem', color: 'rgba(243, 232, 210, 0.85)' }}>
              {t('wish.styleLabel', { spots: remainingSpots })}
            </span>
            <div className="segmented-control">
              <button
                type="button"
                className={`segmented-btn ${ornamentType === 'card' ? 'active' : ''}`}
                onClick={() => {
                  setOrnamentType('card');
                  setJustSaved(false);
                }}
              >
                {t('wish.styleCard')}
              </button>
              <button
                type="button"
                className={`segmented-btn ${ornamentType === 'ornament' ? 'active' : ''}`}
                onClick={() => {
                  setOrnamentType('ornament');
                  setJustSaved(false);
                }}
              >
                {t('wish.styleOrnament')}
              </button>
            </div>
          </div>

          {(justSaved || hasSavedCurrent) && savedDraftLetter && (
            <div
              className="story-hint-box"
              style={{
                marginBottom: 14,
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <CheckCircle2 size={18} color="#8CF0B8" />
                <div>
                  <div style={{ fontWeight: 600, color: '#FFF4D4' }}>
                    {t('wish.savedFrom', { name: savedDraftLetter.senderName })}
                  </div>
                  <div style={{ fontSize: '0.78rem', opacity: 0.85 }}>
                    {t('wish.savedHint')}
                  </div>
                </div>
              </div>
              <button
                type="button"
                className="btn-gold"
                disabled={remainingSpots === 0}
                onClick={startHangingLetter}
                style={{ padding: '8px 16px', fontSize: '0.84rem' }}
              >
                <MapPin size={15} />
                <span>{t('wish.hangBtn')}</span>
              </button>
            </div>
          )}

          <footer className="modal-footer" style={{ gap: 10, marginTop: 10 }}>
            <button type="button" className="hud-pill" onClick={closeWishModal}>
              {t('common.close')}
            </button>
            <button
              type="submit"
              className={hasSavedCurrent ? 'hud-pill' : 'btn-gold'}
              disabled={!canSave}
              style={{ opacity: canSave ? 1 : 0.52 }}
            >
              <Mail size={15} />
              <span>{hasSavedCurrent ? t('wish.savedBtn') : t('wish.submitBtn')}</span>
            </button>
            {hasSavedCurrent && savedDraftLetter && remainingSpots > 0 && (
              <button
                type="button"
                className="btn-gold"
                onClick={startHangingLetter}
              >
                <MapPin size={15} />
                <span>{t('wish.hangBtn')}</span>
              </button>
            )}
          </footer>
        </form>
      </div>
    </div>
  );
}
