/**
 * Procedural Fairytale Web Audio Engine
 * Synthesizes gentle winter music-box chimes, ambient pad shimmer,
 * collectible pickup sparkles, UI chimes, and Secret Door unlock fanfare.
 * Zero external audio files required — works reliably offline and on localhost.
 */

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.isEnabled = false;
    this.volume = 0.55;
    this.melodyTimer = null;
    this.noteIndex = 0;

    // Dreamy fairytale celesta arpeggio in D Lydian / Major (Winter Storybook feel)
    this.melodyNotes = [
      587.33, // D5
      739.99, // F#5
      880.0,  // A5
      1174.66, // D6
      1108.73, // C#6
      880.0,  // A5
      739.99, // F#5
      659.25, // E5
      493.88, // B4
      739.99, // F#5
      987.77, // B5
      1174.66, // D6
      880.0,  // A5
      739.99, // F#5
      659.25, // E5
      587.33, // D5
    ];
  }

  _ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.isEnabled ? this.volume : 0;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return true;
  }

  setEnabled(enabled) {
    this.isEnabled = enabled;
    if (enabled) {
      if (!this._ensureContext()) return;
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.linearRampToValueAtTime(this.volume, now + 0.35);
      this._startAmbientLoop();
    } else {
      this._stopAmbientLoop();
      if (this.ctx && this.masterGain) {
        const now = this.ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.25);
      }
    }
  }

  setVolume(vol) {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.ctx && this.masterGain && this.isEnabled) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.08);
    }
  }

  _playBellTone(freq, duration = 2.4, gainPeak = 0.08, delay = 0) {
    if (!this.ctx || !this.masterGain || !this.isEnabled) return;
    const start = this.ctx.currentTime + delay;

    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc1.type = 'sine';
    osc2.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, start);
    osc2.frequency.setValueAtTime(freq * 2, start);

    const osc2Gain = this.ctx.createGain();
    osc2Gain.gain.value = 0.18;

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(gainPeak, start + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    osc1.connect(gain);
    osc2.connect(osc2Gain);
    osc2Gain.connect(gain);
    gain.connect(this.masterGain);

    osc1.start(start);
    osc2.start(start);
    osc1.stop(start + duration + 0.05);
    osc2.stop(start + duration + 0.05);
  }

  _startAmbientLoop() {
    if (this.melodyTimer) return;
    const tick = () => {
      if (!this.isEnabled) return;
      const freq = this.melodyNotes[this.noteIndex % this.melodyNotes.length];
      this._playBellTone(freq, 2.8, 0.065);
      if (this.noteIndex % 4 === 0) {
        // Gentle warm bass shimmer
        this._playBellTone(freq * 0.25, 4.2, 0.045);
      }
      this.noteIndex += 1;
    };
    tick();
    this.melodyTimer = window.setInterval(tick, 950);
  }

  _stopAmbientLoop() {
    if (this.melodyTimer) {
      window.clearInterval(this.melodyTimer);
      this.melodyTimer = null;
    }
  }

  playUIClick() {
    if (!this.isEnabled) return;
    if (!this._ensureContext()) return;
    this._playBellTone(880, 0.45, 0.09);
  }

  playDiscoverLocation() {
    if (!this.isEnabled) return;
    if (!this._ensureContext()) return;
    [587.33, 739.99, 880.0, 1174.66].forEach((n, idx) => {
      this._playBellTone(n, 1.5, 0.1, idx * 0.11);
    });
  }

  playCollectItem() {
    if (!this.isEnabled) return;
    if (!this._ensureContext()) return;
    [783.99, 987.77, 1174.66, 1567.98, 2093.0].forEach((n, idx) => {
      this._playBellTone(n, 1.8, 0.12, idx * 0.08);
    });
  }

  playLockedDoor() {
    if (!this.isEnabled) return;
    if (!this._ensureContext()) return;
    this._playBellTone(220, 0.5, 0.11, 0);
    this._playBellTone(196, 0.7, 0.1, 0.14);
  }

  playUnlockDoor() {
    if (!this.isEnabled) return;
    if (!this._ensureContext()) return;
    const fanfare = [587.33, 739.99, 880.0, 1174.66, 1479.98, 1760.0];
    fanfare.forEach((n, idx) => {
      this._playBellTone(n, 2.8, 0.14, idx * 0.12);
    });
  }
}

export const soundEngine = new SoundEngine();
