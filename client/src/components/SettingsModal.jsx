import React, { useState } from 'react';
import { X, Settings, Volume2, VolumeX, RotateCcw } from 'lucide-react';
import { useGameStore } from '../store/useGameStore';
import { useTranslation } from '../i18n/translations';

export default function SettingsModal() {
  const show = useGameStore((s) => s.showSettingsModal);
  const close = useGameStore((s) => s.closeSettings);

  const soundEnabled = useGameStore((s) => s.soundEnabled);
  const toggleSound = useGameStore((s) => s.toggleSound);
  const volume = useGameStore((s) => s.volume);
  const setVolume = useGameStore((s) => s.setVolume);
  const quality = useGameStore((s) => s.quality);
  const setQuality = useGameStore((s) => s.setQuality);
  const cameraSensitivity = useGameStore((s) => s.cameraSensitivity);
  const setCameraSensitivity = useGameStore((s) => s.setCameraSensitivity);
  const pointerLockEnabled = useGameStore((s) => s.pointerLockEnabled);
  const setPointerLockEnabled = useGameStore((s) => s.setPointerLockEnabled);
  const resetAllProgress = useGameStore((s) => s.resetAllProgress);
  const { t, language, setLanguage } = useTranslation();

  const [confirmReset, setConfirmReset] = useState(false);

  if (!show) return null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
      onClick={close}
    >
      <div
        className="magic-panel modal-card"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="modal-header">
          <div>
            <div className="modal-eyebrow">
              <Settings size={13} />
              <span>{t('settings.eyebrow')}</span>
            </div>
            <h2 id="settings-modal-title" className="modal-title">
              {t('settings.title')}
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

        <div className="settings-group">
          {/* Language Switcher */}
          <div className="setting-row">
            <div>
              <div className="setting-label">{t('settings.languageLabel')}</div>
              <div className="setting-sub">{t('settings.languageSub')}</div>
            </div>
            <div className="segmented-control" role="group" aria-label={t('settings.languageLabel')}>
              <button
                type="button"
                className={`segmented-btn ${language === 'en' ? 'active' : ''}`}
                onClick={() => setLanguage('en')}
              >
                English
              </button>
              <button
                type="button"
                className={`segmented-btn ${language === 'vi' ? 'active' : ''}`}
                onClick={() => setLanguage('vi')}
              >
                Tiếng Việt
              </button>
            </div>
          </div>

          {/* Audio Toggle */}
          <div className="setting-row">
            <div>
              <div className="setting-label">{t('settings.audioLabel')}</div>
              <div className="setting-sub">{t('settings.audioSub')}</div>
            </div>
            <button
              type="button"
              className="btn-ghost"
              onClick={toggleSound}
              style={{ padding: '7px 14px' }}
            >
              {soundEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
              <span>{soundEnabled ? t('settings.enabled') : t('settings.muted')}</span>
            </button>
          </div>

          {/* Volume Slider */}
          <div className="setting-row">
            <div>
              <div className="setting-label">{t('settings.volumeLabel')}</div>
              <div className="setting-sub">{Math.round(volume * 100)}%</div>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={volume}
              onChange={(e) => setVolume(parseFloat(e.target.value))}
              className="range-slider"
              aria-label={t('settings.volumeLabel')}
            />
          </div>

          {/* Graphics Quality Preset */}
          <div className="setting-row">
            <div>
              <div className="setting-label">{t('settings.qualityLabel')}</div>
              <div className="setting-sub">{t('settings.qualitySub')}</div>
            </div>
            <div className="segmented-control" role="group" aria-label={t('settings.qualityLabel')}>
              {[
                { id: 'low', label: t('settings.qualityLite') },
                { id: 'balanced', label: t('settings.qualityBalanced') },
                { id: 'high', label: t('settings.qualityHigh') },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className={`segmented-btn ${quality === opt.id ? 'active' : ''}`}
                  onClick={() => setQuality(opt.id)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Camera Sensitivity */}
          <div className="setting-row">
            <div>
              <div className="setting-label">{t('settings.sensitivityLabel')}</div>
              <div className="setting-sub">{cameraSensitivity.toFixed(1)}x</div>
            </div>
            <input
              type="range"
              min="0.4"
              max="2.0"
              step="0.1"
              value={cameraSensitivity}
              onChange={(e) => setCameraSensitivity(parseFloat(e.target.value))}
              className="range-slider"
              aria-label={t('settings.sensitivityLabel')}
            />
          </div>

          {/* Pointer Lock Mode */}
          <div className="setting-row">
            <div>
              <div className="setting-label">{t('settings.cameraModeLabel')}</div>
              <div className="setting-sub">{t('settings.cameraModeSub')}</div>
            </div>
            <div className="segmented-control">
              <button
                type="button"
                className={`segmented-btn ${!pointerLockEnabled ? 'active' : ''}`}
                onClick={() => setPointerLockEnabled(false)}
              >
                {t('settings.dragMode')}
              </button>
              <button
                type="button"
                className={`segmented-btn ${pointerLockEnabled ? 'active' : ''}`}
                onClick={() => setPointerLockEnabled(true)}
              >
                {t('settings.pointerLockMode')}
              </button>
            </div>
          </div>

          {/* Reset Saved Exploration Progress */}
          <div className="setting-row">
            <div>
              <div className="setting-label">{t('settings.resetLabel')}</div>
              <div className="setting-sub">{t('settings.resetSub')}</div>
            </div>
            {!confirmReset ? (
              <button
                type="button"
                className="btn-danger"
                onClick={() => setConfirmReset(true)}
              >
                <RotateCcw size={14} />
                <span>{t('settings.resetBtn')}</span>
              </button>
            ) : (
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  type="button"
                  className="btn-danger"
                  onClick={() => {
                    resetAllProgress();
                    setConfirmReset(false);
                  }}
                >
                  {t('common.confirm')}
                </button>
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={() => setConfirmReset(false)}
                >
                  {t('common.cancel')}
                </button>
              </div>
            )}
          </div>
        </div>

        <footer className="modal-footer">
          <button type="button" className="btn-gold" onClick={close}>
            {t('common.done')}
          </button>
        </footer>
      </div>
    </div>
  );
}
