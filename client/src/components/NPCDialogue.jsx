import React, { useEffect, useState } from 'react';
import { MessageCircle, X, ChevronRight } from 'lucide-react';
import { useGameStore } from '../store/useGameStore';
import { useTranslation } from '../i18n/translations';

export default function NPCDialogue() {
  const npc = useGameStore((s) => s.activeNpcModal);
  const closeNpcDialogue = useGameStore((s) => s.closeNpcDialogue);
  const [lineIdx, setLineIdx] = useState(0);
  const { t } = useTranslation();

  useEffect(() => {
    setLineIdx(0);
  }, [npc?.id]);

  if (!npc) return null;

  const translatedLines = t(`npcs.${npc.id}.dialogue`);
  const lines = Array.isArray(translatedLines) ? translatedLines : npc.dialogue || [];
  const hasNext = lineIdx < lines.length - 1;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="npc-dialogue-title"
      onClick={closeNpcDialogue}
    >
      <div
        className="magic-panel modal-card"
        style={{ maxWidth: 520 }}
        onClick={(e) => e.stopPropagation()}
      >
        <header className="modal-header">
          <div>
            <div className="modal-eyebrow">
              <MessageCircle size={14} />
              <span>{t(`npcs.${npc.id}.role`)}</span>
            </div>
            <h2 id="npc-dialogue-title" className="modal-title">
              {t(`npcs.${npc.id}.name`)}
            </h2>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={closeNpcDialogue}
            aria-label={t('common.close')}
          >
            <X size={18} />
          </button>
        </header>

        <p
          className="story-paragraph"
          style={{
            fontSize: '1.12rem',
            lineHeight: 1.65,
            minHeight: 72,
            padding: '12px 16px',
            background: 'rgba(16, 26, 52, 0.55)',
            borderRadius: 12,
            border: '1px solid rgba(244, 220, 164, 0.22)',
          }}
        >
          “{lines[lineIdx]}”
        </p>

        <footer className="modal-footer" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '0.82rem', color: 'rgba(243, 232, 210, 0.65)' }}>
            {lineIdx + 1} / {lines.length}
          </span>
          <div style={{ display: 'flex', gap: 10 }}>
            {hasNext ? (
              <button
                type="button"
                className="btn-gold"
                onClick={() => setLineIdx((i) => i + 1)}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
              >
                <span>{t('npcs.continueBtn')}</span>
                <ChevronRight size={16} />
              </button>
            ) : (
              <button type="button" className="btn-gold" onClick={closeNpcDialogue}>
                {t('npcs.farewellBtn')}
              </button>
            )}
          </div>
        </footer>
      </div>
    </div>
  );
}
