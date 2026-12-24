import { create } from 'zustand';
import { progressService } from '../services/progressService';
import { soundEngine } from '../utils/soundEngine';
import { translate } from '../i18n/translations';
import {
  COLLECTIBLES,
  LOCATIONS,
  HIDDEN_DOOR,
  TREE_HANG_SLOTS,
  WORLD_BOUNDS,
} from '../data/worldData';

const initialProgress = progressService.loadProgress();
const initialSettings = progressService.loadSettings();

soundEngine.setVolume(initialSettings.volume);

const WISH_COLORS = ['#E8B85B', '#C95A72', '#88F0D8', '#FFE29E', '#A8D8FF'];

function findNextFreeTreeSlot(existingWishes = []) {
  for (const slot of TREE_HANG_SLOTS) {
    const taken = existingWishes.some((w) => {
      if (w.slotId && w.slotId === slot.id) return true;
      if (!w.branchPos) return false;
      const d = Math.hypot(
        w.branchPos[0] - slot.position[0],
        w.branchPos[1] - slot.position[1],
        w.branchPos[2] - slot.position[2]
      );
      return d < 1.05;
    });
    if (!taken) return slot;
  }
  return null;
}

function persistCurrentProgress(state, overrides = {}) {
  progressService.saveProgress({
    selectedCharacter: state.selectedCharacter,
    discoveredLocations: state.discoveredLocations,
    collectedItems: state.collectedItems,
    secretDoorUnlocked: state.secretDoorUnlocked,
    secretAreaDiscovered: state.secretAreaDiscovered,
    wishTreeUnlocked: state.wishTreeUnlocked,
    miniGameCompleted: state.miniGameCompleted,
    wishes: state.wishes,
    savedDraftLetter: state.savedDraftLetter,
    magicalSnowmanAppeared: state.magicalSnowmanAppeared,
    magicalSnowmanDialogueSeen: state.magicalSnowmanDialogueSeen,
    magicalSnowmanPos: state.magicalSnowmanPos,
    hasEnteredWorld: state.hasEnteredWorld,
    ...overrides,
  });
}

export const useGameStore = create((set, get) => ({
  // Screen flow: 'welcome' | 'loading' | 'world'
  screen: 'welcome',
  isTransitioning: false,
  sceneReady: false,

  // Player live telemetry
  playerPosition: [...WORLD_BOUNDS.spawnPosition],
  playerYaw: WORLD_BOUNDS.spawnYaw,
  sittingBench: null, // { id, name, pos, rot } | null
  inSecretArea: false,
  secretCinematicActive: false,
  secretDoorState: initialProgress.secretDoorUnlocked ? 'opened' : 'locked', // 'locked' | 'unlocking' | 'opened' | 'surprisePage'

  // Active nearby interactable
  nearbyInteractable: null,

  // Modals / Panels
  activeLocationModal: null,
  activeNpcModal: null,
  showJournalModal: false,
  showSettingsModal: false,
  showSecretDoorModal: false,
  showWishModal: false,
  activeWishRead: null,
  showMiniGameModal: false,
  showMagicalSnowmanModal: false,
  isSelectingTreeSpot: false,
  journalTab: 'journal',

  // Notifications queue
  notifications: [],

  // Persisted exploration progress
  selectedCharacter: initialProgress.selectedCharacter || 'male',
  discoveredLocations: initialProgress.discoveredLocations,
  collectedItems: initialProgress.collectedItems,
  secretDoorUnlocked: initialProgress.secretDoorUnlocked,
  secretAreaDiscovered: initialProgress.secretAreaDiscovered,
  wishTreeUnlocked: Boolean(initialProgress.miniGameCompleted),
  miniGameCompleted: Boolean(initialProgress.miniGameCompleted),
  wishes: initialProgress.wishes,
  savedDraftLetter: initialProgress.savedDraftLetter || null,
  magicalSnowmanAppeared: Boolean(initialProgress.magicalSnowmanAppeared),
  magicalSnowmanDialogueSeen: Boolean(initialProgress.magicalSnowmanDialogueSeen),
  magicalSnowmanPos: initialProgress.magicalSnowmanPos || null,
  hasEnteredWorld: initialProgress.hasEnteredWorld,

  // Persisted settings
  soundEnabled: initialSettings.soundEnabled,
  volume: initialSettings.volume,
  quality: initialSettings.quality,
  cameraSensitivity: initialSettings.cameraSensitivity,
  pointerLockEnabled: initialSettings.pointerLockEnabled,
  showMiniMap: initialSettings.showMiniMap,
  language: initialSettings.language === 'vi' ? 'vi' : 'en',

  hasAnyModalOpen: () => {
    const s = get();
    return Boolean(
      s.activeLocationModal ||
        s.activeNpcModal ||
        s.showJournalModal ||
        s.showSettingsModal ||
        s.showSecretDoorModal ||
        s.showWishModal ||
        s.activeWishRead ||
        s.showMiniGameModal ||
        s.showMagicalSnowmanModal
    );
  },

  // Actions — Navigation
  enterWorld: () => {
    const state = get();
    if (state.isTransitioning) return;
    soundEngine.playUIClick();
    set({ isTransitioning: true });

    window.setTimeout(() => {
      persistCurrentProgress(get(), { hasEnteredWorld: true });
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
      activeNpcModal: null,
      showJournalModal: false,
      showSettingsModal: false,
      showSecretDoorModal: false,
      showWishModal: false,
      activeWishRead: null,
      showMiniGameModal: false,
      isSelectingTreeSpot: false,
      sittingBench: null,
      inSecretArea: false,
      secretCinematicActive: false,
    });
    window.setTimeout(() => {
      set({ screen: 'welcome', isTransitioning: false });
    }, 450);
  },

  setSceneReady: (ready) => set({ sceneReady: ready }),

  setSelectedCharacter: (character) => {
    soundEngine.playUIClick();
    persistCurrentProgress(get(), { selectedCharacter: character });
    set({ selectedCharacter: character });
  },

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

  // Actions — Sitting on Benches
  sitOnBench: (bench) => {
    soundEngine.playUIClick();
    set({ sittingBench: bench, nearbyInteractable: null });
  },

  standUpFromBench: () => {
    soundEngine.playUIClick();
    set({ sittingBench: null });
  },

  // Actions — Secret Area & Surprise Page Transition
  enterSecretWorld: () => {
    const state = get();
    if (
      state.isTransitioning ||
      state.screen === 'secret' ||
      state.secretDoorState === 'surprisePage' ||
      !state.secretDoorUnlocked
    ) {
      return;
    }
    set({
      isTransitioning: true,
      showSecretDoorModal: false,
      nearbyInteractable: null,
      secretDoorState: 'surprisePage',
    });

    window.setTimeout(() => {
      persistCurrentProgress(get(), { secretAreaDiscovered: true });
      set({
        screen: 'secret',
        inSecretArea: true,
        secretAreaDiscovered: true,
        sceneReady: false,
      });
      window.setTimeout(() => {
        set({ isTransitioning: false });
      }, 350);
    }, 480);
  },

  returnToVillage: () => {
    const state = get();
    if (state.isTransitioning) return;
    soundEngine.playUIClick();
    set({
      isTransitioning: true,
      activeNpcModal: null,
      showSettingsModal: false,
    });

    window.setTimeout(() => {
      set({
        screen: 'world',
        inSecretArea: false,
        secretDoorState: get().secretDoorUnlocked ? 'opened' : 'locked',
        sceneReady: false,
        playerPosition: [9.5, 0, -25.2],
      });
      window.setTimeout(() => {
        set({ isTransitioning: false });
      }, 350);
    }, 450);
  },

  setInSecretArea: (inArea) => {
    const state = get();
    if (state.inSecretArea === inArea) return;
    set({ inSecretArea: inArea });
    if (inArea && !state.secretAreaDiscovered) {
      persistCurrentProgress(state, { secretAreaDiscovered: true });
      set({ secretAreaDiscovered: true, secretCinematicActive: true });
      state.pushNotification({
        title: 'Starlight Sanctum Discovered!',
        message: 'Welcome to the secret Christmas celebration valley.',
        accent: 'magic',
      });
    } else if (inArea) {
      set({ secretCinematicActive: true });
    }
  },

  setSecretCinematicActive: (active) => set({ secretCinematicActive: active }),

  // Actions — Interactions
  triggerInteraction: () => {
    const state = get();
    if (state.hasAnyModalOpen()) return;

    if (state.sittingBench) {
      state.standUpFromBench();
      return;
    }

    const target = state.nearbyInteractable;
    if (!target) return;

    if (target.type === 'collectible') {
      state.collectItem(target.data.id);
    } else if (target.type === 'magical_snowman') {
      state.openMagicalSnowmanModal();
    } else if (target.type === 'npc') {
      state.openNpcDialogue(target.data);
    } else if (target.type === 'wish_ornament') {
      state.openWishRead(target.data);
    } else if (target.type === 'wish_tree') {
      state.interactWithWishTree();
    } else if (target.type === 'bench') {
      state.sitOnBench(target.data);
    } else if (target.type === 'door') {
      state.interactWithSecretDoor();
    } else if (target.type === 'location') {
      state.openLocation(target.data.id);
    }
  },

  openNpcDialogue: (npc) => {
    soundEngine.playUIClick();
    set({ activeNpcModal: npc });
  },

  closeNpcDialogue: () => {
    soundEngine.playUIClick();
    set({ activeNpcModal: null });
  },

  interactWithWishTree: () => {
    const state = get();
    if (state.miniGameCompleted && state.wishTreeUnlocked) {
      soundEngine.playUIClick();
      set({ showWishModal: true, isSelectingTreeSpot: false });
    } else {
      soundEngine.playUIClick();
      set({ showMiniGameModal: true });
      state.pushNotification({
        titleKey: 'notifications.puzzleLockedTitle',
        messageKey: 'notifications.puzzleLockedMsg',
        accent: 'gold',
      });
    }
  },

  openWishModal: () => {
    const state = get();
    if (!state.miniGameCompleted) {
      state.interactWithWishTree();
      return;
    }
    soundEngine.playUIClick();
    set({ showWishModal: true, isSelectingTreeSpot: false });
  },

  closeWishModal: () => {
    soundEngine.playUIClick();
    set({ showWishModal: false });
  },

  saveLetterDraft: ({ text, senderName, ornamentType = 'card' }) => {
    const cleanText = String(text || '').trim().slice(0, 240);
    const cleanSender = String(senderName || '').trim().slice(0, 48);
    if (!cleanText || !cleanSender) return false;

    const state = get();
    const index = state.wishes.length;
    const draft = {
      text: cleanText,
      senderName: cleanSender,
      ornamentType,
      color: WISH_COLORS[index % WISH_COLORS.length],
      savedAt: new Date().toISOString(),
    };
    soundEngine.playCollectItem();
    persistCurrentProgress(state, { savedDraftLetter: draft });
    set({ savedDraftLetter: draft });
    state.pushNotification({
      titleKey: 'notifications.letterSavedTitle',
      messageKey: 'notifications.letterSavedMsg',
      accent: 'gold',
    });
    return true;
  },

  startHangingLetter: () => {
    const state = get();
    if (!state.savedDraftLetter) return;
    soundEngine.playUIClick();
    set({
      showWishModal: false,
      isSelectingTreeSpot: true,
      nearbyInteractable: null,
    });
  },

  cancelHangingLetter: () => {
    soundEngine.playUIClick();
    set({ isSelectingTreeSpot: false });
  },

  attachLetterToSlot: (slotId) => {
    const state = get();
    const draft = state.savedDraftLetter;
    if (!draft) return false;

    const slot = TREE_HANG_SLOTS.find((s) => s.id === slotId);
    if (!slot) return false;

    // Prevent overlapping letters on an occupied slot
    const isOccupied = state.wishes.some((w) => {
      if (w.slotId && w.slotId === slot.id) return true;
      if (!w.branchPos) return false;
      return (
        Math.hypot(
          w.branchPos[0] - slot.position[0],
          w.branchPos[1] - slot.position[1],
          w.branchPos[2] - slot.position[2]
        ) < 1.05
      );
    });
    if (isOccupied) return false;

    const newWish = {
      id: `wish_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      text: draft.text,
      senderName: draft.senderName,
      color: draft.color || WISH_COLORS[state.wishes.length % WISH_COLORS.length],
      ornamentType: draft.ornamentType || (state.wishes.length % 2 === 0 ? 'card' : 'ornament'),
      slotId: slot.id,
      branchPos: [...slot.position],
      createdAt: new Date().toISOString(),
    };

    const nextWishes = [...state.wishes, newWish];
    soundEngine.playCollectItem();
    persistCurrentProgress(state, { wishes: nextWishes, savedDraftLetter: null });
    set({
      wishes: nextWishes,
      savedDraftLetter: null,
      isSelectingTreeSpot: false,
    });
    state.pushNotification({
      titleKey: 'notifications.letterHungTitle',
      messageKey: 'notifications.letterHungMsg',
      params: { sender: draft.senderName },
      accent: 'gold',
    });
    return true;
  },

  submitWish: (rawText, rawSender = 'Winter Traveler') => {
    const text = String(rawText || '').trim().slice(0, 240);
    const senderName = String(rawSender || '').trim().slice(0, 48) || 'Winter Traveler';
    if (!text) return;
    const state = get();
    const freeSlot = findNextFreeTreeSlot(state.wishes);
    if (!freeSlot) {
      state.pushNotification({
        titleKey: 'notifications.treeFullTitle',
        messageKey: 'notifications.treeFullMsg',
        accent: 'gold',
      });
      return;
    }
    const index = state.wishes.length;
    const newWish = {
      id: `wish_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      text,
      senderName,
      color: WISH_COLORS[index % WISH_COLORS.length],
      ornamentType: index % 2 === 0 ? 'card' : 'ornament',
      slotId: freeSlot.id,
      branchPos: [...freeSlot.position],
      createdAt: new Date().toISOString(),
    };
    const nextWishes = [...state.wishes, newWish];
    soundEngine.playCollectItem();
    persistCurrentProgress(state, { wishes: nextWishes, savedDraftLetter: null });
    set({ wishes: nextWishes, showWishModal: false, savedDraftLetter: null });
    state.pushNotification({
      title: 'Letter Hung on the Tree!',
      message: 'Your wish is now part of the Christmas magic!',
      accent: 'gold',
    });
  },

  openWishRead: (wish) => {
    soundEngine.playUIClick();
    set({ activeWishRead: wish });
  },

  closeWishRead: () => {
    soundEngine.playUIClick();
    set({ activeWishRead: null });
  },

  openMiniGame: () => {
    soundEngine.playUIClick();
    set({ showMiniGameModal: true });
  },

  closeMiniGame: () => {
    soundEngine.playUIClick();
    set({ showMiniGameModal: false });
  },

  markPuzzleCompleted: () => {
    const state = get();
    if (state.miniGameCompleted && state.wishTreeUnlocked) return;
    soundEngine.playUnlockDoor();
    persistCurrentProgress(state, {
      miniGameCompleted: true,
      wishTreeUnlocked: true,
    });
    set({
      miniGameCompleted: true,
      wishTreeUnlocked: true,
    });
    state.pushNotification({
      titleKey: 'notifications.puzzleUnlockedTitle',
      messageKey: 'notifications.puzzleUnlockedMsg',
      accent: 'gold',
    });
  },

  completeMiniGame: () => {
    const state = get();
    soundEngine.playUnlockDoor();
    persistCurrentProgress(state, {
      miniGameCompleted: true,
      wishTreeUnlocked: true,
    });
    set({
      miniGameCompleted: true,
      wishTreeUnlocked: true,
      showMiniGameModal: false,
      showWishModal: true,
    });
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
      persistCurrentProgress(state, { discoveredLocations: nextLocations });
      const locName = translate(state.language, `locations.${loc.id}.name`);
      state.pushNotification({
        titleKey: 'notifications.locationTitle',
        messageKey: 'notifications.locationMsg',
        params: { name: locName },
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
    const allThreeCollected = nextItems.length >= COLLECTIBLES.length;
    const triggerSnowman = allThreeCollected && !state.magicalSnowmanAppeared;

    let snowmanPos = state.magicalSnowmanPos;
    if (triggerSnowman) {
      const [px, , pz] = state.playerPosition;
      // Place Magical Snowman ~2.6m toward the plaza center from player so it's clearly visible and unobstructed
      const dx = -px;
      const dz = -pz;
      const len = Math.hypot(dx, dz) || 1;
      snowmanPos = [
        Number((px + (dx / len) * 2.6).toFixed(2)),
        0,
        Number((pz + (dz / len) * 2.6).toFixed(2)),
      ];
      soundEngine.playMagicalSnowman();
    } else {
      soundEngine.playCollectItem();
    }

    persistCurrentProgress(state, {
      collectedItems: nextItems,
      magicalSnowmanAppeared: state.magicalSnowmanAppeared || triggerSnowman,
      magicalSnowmanPos: snowmanPos,
    });

    set({
      collectedItems: nextItems,
      nearbyInteractable: null,
      magicalSnowmanAppeared: state.magicalSnowmanAppeared || triggerSnowman,
      magicalSnowmanPos: snowmanPos,
      showMagicalSnowmanModal: triggerSnowman ? true : state.showMagicalSnowmanModal,
    });

    const itemName = translate(state.language, `collectibles.${item.id}.name`);
    const itemSub = translate(state.language, `collectibles.${item.id}.subtitle`);
    state.pushNotification({
      titleKey: 'notifications.relicTitle',
      message: itemSub,
      params: { name: itemName },
      accent: 'magic',
    });

    if (triggerSnowman) {
      state.pushNotification({
        titleKey: 'notifications.snowmanTitle',
        messageKey: 'notifications.snowmanMsg',
        accent: 'gold',
      });
    }
  },

  openMagicalSnowmanModal: () => {
    soundEngine.playUIClick();
    set({ showMagicalSnowmanModal: true });
  },

  closeMagicalSnowmanModal: () => {
    soundEngine.playUIClick();
    const state = get();
    persistCurrentProgress(state, { magicalSnowmanDialogueSeen: true });
    set({ showMagicalSnowmanModal: false, magicalSnowmanDialogueSeen: true });
  },

  interactWithSecretDoor: () => {
    const state = get();
    if (
      state.secretDoorState === 'unlocking' ||
      state.secretDoorState === 'surprisePage' ||
      state.isTransitioning
    ) {
      return;
    }

    if (state.secretDoorState === 'opened' || state.secretDoorUnlocked) {
      soundEngine.playUIClick();
      state.enterSecretWorld();
      return;
    }

    const hasKey = state.collectedItems.includes(HIDDEN_DOOR.requiredItemId);
    if (!hasKey) {
      soundEngine.playLockedDoor();
      state.pushNotification({
        titleKey: 'notifications.doorLockedTitle',
        messageKey: 'notifications.doorLockedMsg',
        accent: 'crimson',
      });
      return;
    }

    soundEngine.playUnlockDoor();
    persistCurrentProgress(state, { secretDoorUnlocked: true });

    set({
      secretDoorUnlocked: true,
      secretDoorState: 'unlocking',
      nearbyInteractable: null,
    });

    state.pushNotification({
      titleKey: 'notifications.doorUnlockingTitle',
      messageKey: 'notifications.doorUnlockingMsg',
      accent: 'gold',
    });

    window.setTimeout(() => {
      const latest = get();
      if (latest.secretDoorState !== 'unlocking') return;
      set({ secretDoorState: 'opened' });
      latest.enterSecretWorld();
    }, 1550);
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
      activeNpcModal: null,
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
  pushNotification: ({ title, message, titleKey, messageKey, params = {}, accent = 'gold' }) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const lang = get().language;
    const resolvedTitle = titleKey ? translate(lang, titleKey, params) : title;
    const resolvedMessage = messageKey ? translate(lang, messageKey, params) : message;
    set((s) => ({
      notifications: [
        ...s.notifications.slice(-2),
        { id, title: resolvedTitle, message: resolvedMessage, titleKey, messageKey, params, accent },
      ],
    }));
    window.setTimeout(() => {
      set((s) => ({
        notifications: s.notifications.filter((n) => n.id !== id),
      }));
    }, 4400);
  },

  // Actions — Settings, Language & Audio
  setLanguage: (language) => {
    const nextLang = language === 'vi' ? 'vi' : 'en';
    soundEngine.playUIClick();
    set({ language: nextLang });
    get()._persistSettings();
  },

  toggleLanguage: () => {
    const nextLang = get().language === 'en' ? 'vi' : 'en';
    soundEngine.playUIClick();
    set({ language: nextLang });
    get()._persistSettings();
  },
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
      language: s.language,
    });
  },

  resetAllProgress: () => {
    soundEngine.playUIClick();
    const fresh = progressService.resetProgress();
    set({
      discoveredLocations: fresh.discoveredLocations,
      collectedItems: fresh.collectedItems,
      secretDoorUnlocked: fresh.secretDoorUnlocked,
      secretAreaDiscovered: fresh.secretAreaDiscovered,
      wishTreeUnlocked: fresh.wishTreeUnlocked,
      miniGameCompleted: fresh.miniGameCompleted,
      wishes: fresh.wishes,
      savedDraftLetter: fresh.savedDraftLetter,
      magicalSnowmanAppeared: fresh.magicalSnowmanAppeared,
      magicalSnowmanDialogueSeen: fresh.magicalSnowmanDialogueSeen,
      magicalSnowmanPos: fresh.magicalSnowmanPos,
      hasEnteredWorld: fresh.hasEnteredWorld,
      activeLocationModal: null,
      activeNpcModal: null,
      showSecretDoorModal: false,
      showWishModal: false,
      activeWishRead: null,
      showMiniGameModal: false,
      showMagicalSnowmanModal: false,
      isSelectingTreeSpot: false,
      sittingBench: null,
      secretDoorState: 'locked',
      inSecretArea: false,
    });
    get().pushNotification({
      titleKey: 'notifications.resetTitle',
      messageKey: 'notifications.resetMsg',
      accent: 'gold',
    });
  },

  getExplorationPercent: () => {
    const s = get();
    const total = LOCATIONS.length + COLLECTIBLES.length + 3; // 3 locations + 3 relics + door + wish tree + secret area
    const done =
      s.discoveredLocations.length +
      s.collectedItems.length +
      (s.secretDoorUnlocked ? 1 : 0) +
      (s.wishTreeUnlocked ? 1 : 0) +
      (s.secretAreaDiscovered ? 1 : 0);
    return Math.round((done / total) * 100);
  },
}));
