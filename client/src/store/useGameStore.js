import { create } from 'zustand';
import { progressService } from '../services/progressService';
import { soundEngine } from '../utils/soundEngine';
import {
  COLLECTIBLES,
  LOCATIONS,
  HIDDEN_DOOR,
  WORLD_BOUNDS,
} from '../data/worldData';

const initialProgress = progressService.loadProgress();
const initialSettings = progressService.loadSettings();

// Apply initial audio volume without auto-playing (browser autoplay policy friendly)
soundEngine.setVolume(initialSettings.volume);

export const useGameStore = create((set, get) => ({
  // Screen flow: 'welcome' | 'loading' | 'world'
  screen: 'welcome',
  isTransitioning: false,
  sceneReady: false,

  // Player live telemetry (updated smoothly for MiniMap & proximity checks)
  playerPosition: [...WORLD_BOUNDS.spawnPosition],
  playerYaw: WORLD_BOUNDS.spawnYaw,

  // Active nearby interactable: { type: 'location' | 'collectible' | 'door', data } | null
  nearbyInteractable: null,

  // Modals / Panels
  activeLocationModal: null, // location object or null
  showJournalModal: false,
  showSettingsModal: false,
  showSecretDoorModal: false,
  journalTab: 'journal', // 'journal' | 'inventory' | 'tasks'

  // Notifications queue
  notifications: [],

  // Persisted exploration progress
  discoveredLocations: initialProgress.discoveredLocations,
  collectedItems: initialProgress.collectedItems,
  secretDoorUnlocked: initialProgress.secretDoorUnlocked,
  hasEnteredWorld: initialProgress.hasEnteredWorld,

  // Persisted settings
  soundEnabled: initialSettings.soundEnabled,
  volume: initialSettings.volume,
  quality: initialSettings.quality,
  cameraSensitivity: initialSettings.cameraSensitivity,
  pointerLockEnabled: initialSettings.pointerLockEnabled,
  showMiniMap: initialSettings.showMiniMap,

  // Actions — Navigation
  enterWorld: () => {
    const state = get();
    if (state.isTransitioning) return;
    soundEngine.playUIClick();
    set({ isTransitioning: true });

    window.setTimeout(() => {
      const updated = {
        discoveredLocations: get().discoveredLocations,
        collectedItems: get().collectedItems,
        secretDoorUnlocked: get().secretDoorUnlocked,
        hasEnteredWorld: true,
      };
      progressService.saveProgress(updated);
      set({
        screen: 'world',
        hasEnteredWorld: true,
        sceneReady: false,
      });
      window.setTimeout(() => {
        set({ isTransitioning: false });
      }, 350);
    }, 520);
  },

  returnToWelcome: () => {
    soundEngine.playUIClick();
    set({
      isTransitioning: true,
      activeLocationModal: null,
      showJournalModal: false,
      showSettingsModal: false,
      showSecretDoorModal: false,
    });
    window.setTimeout(() => {
      set({ screen: 'welcome', isTransitioning: false });
    }, 450);
  },

  setSceneReady: (ready) => set({ sceneReady: ready }),

  // Actions — Player & Proximity
  setPlayerTransform: (position, yaw) =>
    set({ playerPosition: position, playerYaw: yaw }),

  setNearbyInteractable: (item) => {
    const current = get().nearbyInteractable;
    if (
      current?.type === item?.type &&
      current?.data?.id === item?.data?.id
    ) {
      return;
    }
    set({ nearbyInteractable: item });
  },

  // Actions — Interactions
  triggerInteraction: () => {
    const state = get();
    if (
      state.activeLocationModal ||
      state.showJournalModal ||
      state.showSettingsModal ||
      state.showSecretDoorModal
    ) {
      return;
    }

    const target = state.nearbyInteractable;
    if (!target) return;

    if (target.type === 'location') {
      state.openLocation(target.data.id);
    } else if (target.type === 'collectible') {
      state.collectItem(target.data.id);
    } else if (target.type === 'door') {
      state.interactWithSecretDoor();
    }
  },

  openLocation: (locationId) => {
    const loc = LOCATIONS.find((l) => l.id === locationId);
    if (!loc) return;
    const state = get();
    const isNew = !state.discoveredLocations.includes(locationId);
    const nextLocations = isNew
      ? [...state.discoveredLocations, locationId]
      : state.discoveredLocations;

    if (isNew) {
      soundEngine.playDiscoverLocation();
      progressService.saveProgress({
        discoveredLocations: nextLocations,
        collectedItems: state.collectedItems,
        secretDoorUnlocked: state.secretDoorUnlocked,
        hasEnteredWorld: state.hasEnteredWorld,
      });
      state.pushNotification({
        title: `Discovered: ${loc.name}`,
        message: 'Added to your Discovery Journal.',
        accent: 'gold',
      });
    } else {
      soundEngine.playUIClick();
    }

    set({
      discoveredLocations: nextLocations,
      activeLocationModal: loc,
    });
  },

  closeLocationModal: () => {
    soundEngine.playUIClick();
    set({ activeLocationModal: null });
  },

  collectItem: (itemId) => {
    const item = COLLECTIBLES.find((c) => c.id === itemId);
    if (!item) return;
    const state = get();
    if (state.collectedItems.includes(itemId)) return;

    const nextItems = [...state.collectedItems, itemId];
    soundEngine.playCollectItem();

    progressService.saveProgress({
      discoveredLocations: state.discoveredLocations,
      collectedItems: nextItems,
      secretDoorUnlocked: state.secretDoorUnlocked,
      hasEnteredWorld: state.hasEnteredWorld,
    });

    set({
      collectedItems: nextItems,
      nearbyInteractable: null,
    });

    state.pushNotification({
      title: `Relic Collected: ${item.name}`,
      message: item.subtitle,
      accent: 'magic',
    });
  },

  interactWithSecretDoor: () => {
    const state = get();
    if (state.secretDoorUnlocked) {
      soundEngine.playUIClick();
      set({ showSecretDoorModal: true });
      return;
    }

    const hasKey = state.collectedItems.includes(HIDDEN_DOOR.requiredItemId);
    if (!hasKey) {
      soundEngine.playLockedDoor();
      state.pushNotification({
        title: 'Ancient Starlight Door is Locked',
        message: "Requires the Golden Key. Try searching behind Santa's Workshop.",
        accent: 'crimson',
      });
      return;
    }

    soundEngine.playUnlockDoor();
    progressService.saveProgress({
      discoveredLocations: state.discoveredLocations,
      collectedItems: state.collectedItems,
      secretDoorUnlocked: true,
      hasEnteredWorld: state.hasEnteredWorld,
    });

    set({
      secretDoorUnlocked: true,
      showSecretDoorModal: true,
    });

    state.pushNotification({
      title: 'Secret Door Unlocked!',
      message: 'The Starlight Sanctum opens before you.',
      accent: 'gold',
    });
  },

  closeSecretDoorModal: () => {
    soundEngine.playUIClick();
    set({ showSecretDoorModal: false });
  },

  // Actions — UI Modals
  openJournal: (tab = 'journal') => {
    soundEngine.playUIClick();
    set({
      showJournalModal: true,
      journalTab: tab,
      showSettingsModal: false,
      activeLocationModal: null,
    });
  },

  closeJournal: () => {
    soundEngine.playUIClick();
    set({ showJournalModal: false });
  },

  setJournalTab: (tab) => {
    soundEngine.playUIClick();
    set({ journalTab: tab });
  },

  toggleSettings: () => {
    soundEngine.playUIClick();
    set((s) => ({
      showSettingsModal: !s.showSettingsModal,
      showJournalModal: false,
    }));
  },

  closeSettings: () => {
    soundEngine.playUIClick();
    set({ showSettingsModal: false });
  },

  // Actions — Notifications
  pushNotification: ({ title, message, accent = 'gold' }) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    set((s) => ({
      notifications: [...s.notifications.slice(-2), { id, title, message, accent }],
    }));
    window.setTimeout(() => {
      set((s) => ({
        notifications: s.notifications.filter((n) => n.id !== id),
      }));
    }, 4400);
  },

  // Actions — Settings & Audio
  toggleSound: () => {
    const next = !get().soundEnabled;
    soundEngine.setEnabled(next);
    set({ soundEnabled: next });
    get()._persistSettings();
  },

  setVolume: (volume) => {
    soundEngine.setVolume(volume);
    set({ volume });
    get()._persistSettings();
  },

  setQuality: (quality) => {
    soundEngine.playUIClick();
    set({ quality });
    get()._persistSettings();
  },

  setCameraSensitivity: (cameraSensitivity) => {
    set({ cameraSensitivity });
    get()._persistSettings();
  },

  setPointerLockEnabled: (pointerLockEnabled) => {
    soundEngine.playUIClick();
    set({ pointerLockEnabled });
    get()._persistSettings();
  },

  toggleMiniMap: () => {
    soundEngine.playUIClick();
    set((s) => ({ showMiniMap: !s.showMiniMap }));
    get()._persistSettings();
  },

  _persistSettings: () => {
    const s = get();
    progressService.saveSettings({
      soundEnabled: s.soundEnabled,
      volume: s.volume,
      quality: s.quality,
      cameraSensitivity: s.cameraSensitivity,
      pointerLockEnabled: s.pointerLockEnabled,
      showMiniMap: s.showMiniMap,
    });
  },

  resetAllProgress: () => {
    soundEngine.playUIClick();
    const fresh = progressService.resetProgress();
    set({
      discoveredLocations: fresh.discoveredLocations,
      collectedItems: fresh.collectedItems,
      secretDoorUnlocked: fresh.secretDoorUnlocked,
      hasEnteredWorld: fresh.hasEnteredWorld,
      activeLocationModal: null,
      showSecretDoorModal: false,
    });
    get().pushNotification({
      title: 'Progress Reset',
      message: 'Your winter journey starts anew.',
      accent: 'gold',
    });
  },

  // Computed helper
  getExplorationPercent: () => {
    const s = get();
    const total = LOCATIONS.length + COLLECTIBLES.length + 1; // 3 locations + 3 relics + 1 secret door = 7
    const done =
      s.discoveredLocations.length +
      s.collectedItems.length +
      (s.secretDoorUnlocked ? 1 : 0);
    return Math.round((done / total) * 100);
  },
}));
