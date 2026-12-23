import React, { useState } from 'react';
import { X, Settings, Volume2, VolumeX, RotateCcw } from 'lucide-react';
import { useGameStore } from '../store/useGameStore';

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
              <span>Preferences &amp; Performance</span>
            </div>
            <h2 id="settings-modal-title" className="modal-title">
              Wonderland Settings
            </h2>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={close}
            aria-label="Close Settings"
          >
            <X size={18} />
          </button>
        </header>

        <div className="settings-group">
          {/* Audio Toggle */}
          <div className="setting-row">
            <div>
              <div className="setting-label">Winter Music-Box Audio</div>
              <div className="setting-sub">Ambient fairytale melody &amp; discovery chimes</div>
            </div>
            <button
              type="button"
              className="btn-ghost"
              onClick={toggleSound}
              style={{ padding: '7px 14px' }}
            >
              {soundEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
              <span>{soundEnabled ? 'Enabled' : 'Muted'}</span>
            </button>
          </div>

          {/* Volume Slider */}
          <div className="setting-row">
            <div>
              <div className="setting-label">Master Volume</div>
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
              aria-label="Master Volume"
            />
          </div>

          {/* Graphics Quality Preset (supports weaker devices!) */}
          <div className="setting-row">
            <div>
              <div className="setting-label">3D Graphics Quality</div>
              <div className="setting-sub">
                Choose Lite for smoother performance on weaker devices
              </div>
            </div>
            <div className="segmented-control" role="group" aria-label="Graphics Quality">
              {[
                { id: 'low', label: 'Lite' },
                { id: 'balanced', label: 'Balanced' },
                { id: 'high', label: 'High' },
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
              <div className="setting-label">Mouse Camera Sensitivity</div>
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
              aria-label="Camera Sensitivity"
            />
          </div>

          {/* Pointer Lock Mode */}
          <div className="setting-row">
            <div>
              <div className="setting-label">Camera Control Mode</div>
              <div className="setting-sub">
                Drag to orbit (default) or click canvas for pointer-lock look
              </div>
            </div>
            <div className="segmented-control">
              <button
                type="button"
                className={`segmented-btn ${!pointerLockEnabled ? 'active' : ''}`}
                onClick={() => setPointerLockEnabled(false)}
              >
                Drag
              </button>
              <button
                type="button"
                className={`segmented-btn ${pointerLockEnabled ? 'active' : ''}`}
                onClick={() => setPointerLockEnabled(true)}
              >
                Pointer Lock
              </button>
            </div>
          </div>

          {/* Reset Saved Exploration Progress */}
          <div className="setting-row">
            <div>
              <div className="setting-label">Exploration Save Data</div>
              <div className="setting-sub">Clear localStorage discoveries &amp; collected relics</div>
            </div>
            {!confirmReset ? (
              <button
                type="button"
                className="btn-danger"
                onClick={() => setConfirmReset(true)}
              >
                <RotateCcw size={14} />
                <span>Reset Progress</span>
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
                  Confirm
                </button>
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={() => setConfirmReset(false)}
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>

        <footer className="modal-footer">
          <button type="button" className="btn-gold" onClick={close}>
            Done
          </button>
        </footer>
      </div>
    </div>
  );
}
