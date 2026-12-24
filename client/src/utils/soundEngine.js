/**
 * Lively Festive Christmas Audio Engine + Optional Licensed Track Support
 * - Built-in upbeat, energetic Christmas Festival soundtrack with:
 *   bright celesta/glockenspiel lead, warm orchestral chord pad, bouncy bassline,
 *   and crisp jingling sleigh bells (NO slow/sleepy music and NO "We Wish You a Merry Christmas").
 * - Automatically detects a legally licensed audio file if placed in /public/sounds/
 *   (e.g., christmas-festival.mp3) without triggering 404 console errors when absent.
 * - Prevents overlapping tracks, separates musicGain and sfxGain so SFX never
 *   overpower background music, and respects browser autoplay policies.
 */

const CUSTOM_SOUNDS = import.meta.glob('/src/assets/sounds/*.{mp3,ogg,wav}', {
  eager: true,
  query: '?url',
  import: 'default',
});

function resolveCustomMusicUrl() {
  const entries = Object.entries(CUSTOM_SOUNDS);
  if (entries.length === 0) return null;
  const preferred = entries.find(([p]) => /christmas-festival|jingle|celebration/i.test(p));
  return (preferred || entries[0])[1] || null;
}

const CUSTOM_MUSIC_URL = resolveCustomMusicUrl();

// Upbeat 16th/8th-note festive Christmas melody in C Major ("Jingle Bells" joyful spirit)
// Each step = 215ms (~139 BPM eighth-note energy), freq 0 = rest/sustain
const FESTIVAL_MELODY = [
  // Phrase 1: E5 E5 E5 - E5 E5 E5 - E5 G5 C5 D5 E5 - - -
  659.25, 0, 659.25, 0, 659.25, 0, 0, 0,
  659.25, 0, 659.25, 0, 659.25, 0, 0, 0,
  659.25, 0, 783.99, 0, 523.25, 0, 587.33, 0,
  659.25, 0, 0, 0, 0, 0, 0, 0,
  // Phrase 2: F5 F5 F5 F5 F5 E5 E5 E5 E5 D5 D5 E5 D5 - G5 -
  698.46, 0, 698.46, 0, 698.46, 0, 698.46, 0,
  698.46, 0, 659.25, 0, 659.25, 0, 659.25, 659.25,
  659.25, 0, 587.33, 0, 587.33, 0, 659.25, 0,
  587.33, 0, 0, 0, 783.99, 0, 0, 0,
  // Phrase 3: E5 E5 E5 - E5 E5 E5 - E5 G5 C5 D5 E5 - - -
  659.25, 0, 659.25, 0, 659.25, 0, 0, 0,
  659.25, 0, 659.25, 0, 659.25, 0, 0, 0,
  659.25, 0, 783.99, 0, 523.25, 0, 587.33, 0,
  659.25, 0, 0, 0, 0, 0, 0, 0,
  // Phrase 4: F5 F5 F5 F5 F5 E5 E5 E5 G5 G5 F5 D5 C5 - - -
  698.46, 0, 698.46, 0, 698.46, 0, 698.46, 0,
  698.46, 0, 659.25, 0, 659.25, 0, 659.25, 659.25,
  783.99, 0, 783.99, 0, 698.46, 0, 587.33, 0,
  523.25, 0, 0, 0, 783.99, 0, 523.25, 0,
];

// Joyful Festive Verse / Fanfare Bridge in C Major
const FESTIVAL_BRIDGE = [
  392.0, 0, 659.25, 0, 587.33, 0, 523.25, 0,
  392.0, 0, 0, 0, 0, 0, 392.0, 392.0,
  392.0, 0, 659.25, 0, 587.33, 0, 523.25, 0,
  440.0, 0, 0, 0, 0, 0, 0, 0,
  440.0, 0, 698.46, 0, 659.25, 0, 587.33, 0,
  493.88, 0, 0, 0, 0, 0, 0, 0,
  783.99, 0, 783.99, 0, 698.46, 0, 587.33, 0,
  659.25, 0, 0, 0, 0, 0, 0, 0,
];

const FULL_SCORE = [...FESTIVAL_MELODY, ...FESTIVAL_BRIDGE];

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.musicGain = null;
    this.sfxGain = null;
    this.sleighNoiseBuffer = null;
    this.isEnabled = false;
    this.volume = 0.55;
    this.melodyTimer = null;
    this.fadeTimeout = null;
    this.stepIndex = 0;
    this.trackMode = 'village'; // 'village' | 'secret'
    this.customAudio = null;
    this.customAudioFadeInterval = null;
  }

  _ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.isEnabled ? this.volume : 0;
      this.masterGain.connect(this.ctx.destination);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.85;
      this.musicGain.connect(this.masterGain);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.65;
      this.sfxGain.connect(this.masterGain);

      // Prebuild crisp noise buffer for jingling sleigh bells
      const len = Math.floor(this.ctx.sampleRate * 0.14);
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.28));
      }
      this.sleighNoiseBuffer = buf;
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return true;
  }

  setEnabled(enabled) {
    this.isEnabled = enabled;
    if (this.fadeTimeout) {
      window.clearTimeout(this.fadeTimeout);
      this.fadeTimeout = null;
    }

    if (enabled) {
      if (!this._ensureContext()) return;
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.linearRampToValueAtTime(this.volume, now + 0.35);
      this._startMusic();
    } else {
      this._stopAmbientLoop();
      this._stopCustomAudio();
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
    if (this.customAudio && this.isEnabled) {
      this.customAudio.volume = this.volume * 0.72;
    }
  }

  setTrackMode(mode) {
    if (this.trackMode === mode) return;
    this.trackMode = mode;
    if (!this.isEnabled) return;
    if (!this._ensureContext()) return;

    // Gentle musical swell transition between Village and Secret Celebration World
    // without stopping/restarting overlapping tracks
    const targetMusicGain = mode === 'secret' ? 0.96 : 0.82;
    const now = this.ctx.currentTime;
    this.musicGain.gain.cancelScheduledValues(now);
    this.musicGain.gain.linearRampToValueAtTime(0.35, now + 0.35);
    if (this.fadeTimeout) window.clearTimeout(this.fadeTimeout);
    this.fadeTimeout = window.setTimeout(() => {
      if (!this.ctx || !this.musicGain || !this.isEnabled) return;
      const t = this.ctx.currentTime;
      this.musicGain.gain.cancelScheduledValues(t);
      this.musicGain.gain.linearRampToValueAtTime(targetMusicGain, t + 0.65);
    }, 360);
  }

  _startMusic() {
    // Prevent multiple background tracks from playing simultaneously
    this._stopAmbientLoop();
    if (CUSTOM_MUSIC_URL) {
      this._playCustomAudio();
      return;
    }
    this._startFestivalLoop();
  }

  _playCustomAudio() {
    if (!CUSTOM_MUSIC_URL) return;
    if (!this.customAudio) {
      const audio = new Audio(CUSTOM_MUSIC_URL);
      audio.loop = true;
      audio.volume = 0;
      audio.addEventListener('error', () => {
        this._stopCustomAudio();
        if (this.isEnabled) this._startFestivalLoop();
      });
      this.customAudio = audio;
    }

    if (!this.customAudio.paused) return;
    this.customAudio.volume = 0;
    this.customAudio
      .play()
      .then(() => {
        if (this.customAudioFadeInterval) window.clearInterval(this.customAudioFadeInterval);
        let step = 0;
        this.customAudioFadeInterval = window.setInterval(() => {
          step += 1;
          if (!this.customAudio || !this.isEnabled) {
            window.clearInterval(this.customAudioFadeInterval);
            this.customAudioFadeInterval = null;
            return;
          }
          this.customAudio.volume = Math.min(this.volume * 0.72, (step / 12) * this.volume * 0.72);
          if (step >= 12) {
            window.clearInterval(this.customAudioFadeInterval);
            this.customAudioFadeInterval = null;
          }
        }, 60);
      })
      .catch(() => {
        if (this.isEnabled) this._startFestivalLoop();
      });
  }

  _stopCustomAudio() {
    if (this.customAudioFadeInterval) {
      window.clearInterval(this.customAudioFadeInterval);
      this.customAudioFadeInterval = null;
    }
    if (this.customAudio && !this.customAudio.paused) {
      this.customAudio.pause();
    }
  }

  _playSleighBell(peak = 0.045) {
    if (!this.ctx || !this.musicGain || !this.sleighNoiseBuffer || !this.isEnabled) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.sleighNoiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(6800, now);
    filter.Q.setValueAtTime(2.6, now);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(peak, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);

    src.connect(filter);
    filter.connect(g);
    g.connect(this.musicGain);
    src.start(now);
  }

  _playOrchestralChord(freqs, duration = 0.75, peak = 0.028) {
    if (!this.ctx || !this.musicGain || !this.isEnabled) return;
    const now = this.ctx.currentTime;
    freqs.forEach((f) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now);

      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(peak, now + 0.05);
      g.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(g);
      g.connect(this.musicGain);
      osc.start(now);
      osc.stop(now + duration + 0.05);
    });
  }

  _playBellTone(freq, duration = 1.2, gainPeak = 0.08, delay = 0, toMusicBus = false) {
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
    osc2Gain.gain.value = 0.22;

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(gainPeak, start + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    osc1.connect(gain);
    osc2.connect(osc2Gain);
    osc2Gain.connect(gain);
    gain.connect(toMusicBus && this.musicGain ? this.musicGain : this.sfxGain || this.masterGain);

    osc1.start(start);
    osc2.start(start);
    osc1.stop(start + duration + 0.05);
    osc2.stop(start + duration + 0.05);
  }

  _startFestivalLoop() {
    if (this.melodyTimer) return;
    const stepMs = 195; // ~154 BPM upbeat eighth-note pulse

    const tick = () => {
      if (!this.isEnabled) return;
      const step = this.stepIndex % FULL_SCORE.length;
      const freq = FULL_SCORE[step];
      const isSecret = this.trackMode === 'secret';

      // Bright celesta/glockenspiel lead note
      if (freq > 0) {
        this._playBellTone(freq, 0.58, isSecret ? 0.082 : 0.072, 0, true);
        if (isSecret && step % 4 === 0) {
          this._playBellTone(freq * 0.5, 0.65, 0.036, 0, true);
        }
      }

      // Jingling sleigh bells on upbeat rhythm
      if (step % 2 === 0) {
        this._playSleighBell(step % 4 === 0 ? 0.055 : 0.038);
      }

      // Warm orchestral chord & bouncy bass on bar beats
      if (step % 8 === 0) {
        const bar = Math.floor(step / 8) % 8;
        let chord = [261.63, 329.63, 392.0]; // C major
        let bass = 130.81;
        if (bar === 4 || bar === 5) {
          chord = [261.63, 349.23, 440.0]; // F major
          bass = 174.61;
        } else if (bar === 3 || bar === 6) {
          chord = [246.94, 293.66, 392.0]; // G major
          bass = 196.0;
        }
        this._playOrchestralChord(chord, 0.88, isSecret ? 0.032 : 0.025);
        this._playBellTone(bass, 0.65, 0.05, 0, true);
      } else if (step % 8 === 4) {
        this._playBellTone(196.0, 0.45, 0.038, 0, true);
      }

      this.stepIndex += 1;
    };

    tick();
    this.melodyTimer = window.setInterval(tick, stepMs);
  }

  _stopAmbientLoop() {
    if (this.melodyTimer) {
      window.clearInterval(this.melodyTimer);
      this.melodyTimer = null;
    }
  }

  hasCustomMusicFile() {
    return Boolean(CUSTOM_MUSIC_URL);
  }

  isAudioBlocked() {
    return Boolean(this.ctx && this.ctx.state === 'suspended');
  }

  tryResumeAudio() {
    if (!this._ensureContext()) return false;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    this.setEnabled(true);
    return this.ctx.state !== 'suspended';
  }

  playUIClick() {
    if (!this.isEnabled) return;
    if (!this._ensureContext()) return;
    this._playBellTone(880, 0.35, 0.065);
  }

  playDiscoverLocation() {
    if (!this.isEnabled) return;
    if (!this._ensureContext()) return;
    [523.25, 659.25, 783.99, 1046.5].forEach((n, idx) => {
      this._playBellTone(n, 1.1, 0.075, idx * 0.1);
    });
  }

  playCollectItem() {
    if (!this.isEnabled) return;
    if (!this._ensureContext()) return;
    [783.99, 987.77, 1174.66, 1567.98].forEach((n, idx) => {
      this._playBellTone(n, 1.2, 0.08, idx * 0.075);
    });
  }

  playMagicalSnowman() {
    if (!this.isEnabled) return;
    if (!this._ensureContext()) return;
    [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98].forEach((n, idx) => {
      this._playBellTone(n, 1.6, 0.085, idx * 0.085);
    });
  }

  playLockedDoor() {
    if (!this.isEnabled) return;
    if (!this._ensureContext()) return;
    this._playBellTone(220, 0.45, 0.075, 0);
    this._playBellTone(196, 0.55, 0.07, 0.12);
  }

  playUnlockDoor() {
    if (!this.isEnabled) return;
    if (!this._ensureContext()) return;
    [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98].forEach((n, idx) => {
      this._playBellTone(n, 2.0, 0.095, idx * 0.11);
    });
  }

  playFireworkBurst() {
    if (!this.isEnabled) return;
    if (!this._ensureContext()) return;
    [1046.5, 1318.5, 1567.98, 2093.0].forEach((n, idx) => {
      this._playBellTone(n, 0.75, 0.04, idx * 0.035);
    });
  }

  playGiftOpen() {
    if (!this.isEnabled) return;
    if (!this._ensureContext()) return;
    [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98].forEach((n, idx) => {
      this._playBellTone(n, 1.8, 0.08, idx * 0.075);
    });
  }

  playPieceSnap() {
    if (!this.isEnabled) return;
    if (!this._ensureContext()) return;
    this._playBellTone(880, 0.45, 0.075, 0);
    this._playBellTone(1318.5, 0.6, 0.07, 0.055);
  }

  playPieceReturn() {
    if (!this.isEnabled) return;
    if (!this._ensureContext()) return;
    this._playBellTone(330, 0.3, 0.055, 0);
    this._playBellTone(261.63, 0.36, 0.05, 0.065);
  }
}

export const soundEngine = new SoundEngine();
