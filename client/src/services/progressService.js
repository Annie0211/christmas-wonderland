/**
 * Progress Persistence Service
 * Currently backed by localStorage.
 * Designed with an async-ready repository interface so a future Node.js / Express
 * backend (e.g., GET/PUT /api/progress) can replace storage with minimal UI changes.
 */

const STORAGE_KEY = 'christmas_wonderland_progress_v1';
const SETTINGS_KEY = 'christmas_wonderland_settings_v1';

export const DEFAULT_PROGRESS = {
  selectedCharacter: 'male', // 'male' -> /models/me1.vrm | 'female' -> /models/Me.vrm
  discoveredLocations: [],
  collectedItems: [],
  secretDoorUnlocked: false,
  secretAreaDiscovered: false,
  wishTreeUnlocked: false,
  miniGameCompleted: false,
  wishes: [],
  savedDraftLetter: null,
  magicalSnowmanAppeared: false,
  magicalSnowmanDialogueSeen: false,
  magicalSnowmanPos: null,
  hasEnteredWorld: false,
  lastUpdated: null,
};

export const DEFAULT_SETTINGS = {
  soundEnabled: false,
  volume: 0.55,
  quality: 'high', // 'high' | 'balanced' | 'low'
  cameraSensitivity: 1.0,
  pointerLockEnabled: false,
  showMiniMap: true,
  language: 'en', // 'en' | 'vi'
};

export const progressService = {
  loadProgress() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return { ...DEFAULT_PROGRESS };
      const parsed = JSON.parse(raw);
      return {
        ...DEFAULT_PROGRESS,
        ...parsed,
        discoveredLocations: Array.isArray(parsed.discoveredLocations)
          ? parsed.discoveredLocations
          : [],
        collectedItems: Array.isArray(parsed.collectedItems)
          ? parsed.collectedItems
          : [],
        wishes: Array.isArray(parsed.wishes) ? parsed.wishes : [],
      };
    } catch (err) {
      console.warn('[ProgressService] Failed to read localStorage:', err);
      return { ...DEFAULT_PROGRESS };
    }
  },

  saveProgress(progress) {
    try {
      const payload = {
        ...progress,
        lastUpdated: new Date().toISOString(),
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      return payload;
    } catch (err) {
      console.warn('[ProgressService] Failed to save localStorage:', err);
      return progress;
    }
  },

  resetProgress() {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch (err) {
      console.warn('[ProgressService] Failed to clear progress:', err);
    }
    return { ...DEFAULT_PROGRESS };
  },

  loadSettings() {
    try {
      const raw = window.localStorage.getItem(SETTINGS_KEY);
      if (!raw) return { ...DEFAULT_SETTINGS };
      return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
    } catch {
      return { ...DEFAULT_SETTINGS };
    }
  },

  saveSettings(settings) {
    try {
      window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch (err) {
      console.warn('[ProgressService] Failed to save settings:', err);
    }
  },
};
