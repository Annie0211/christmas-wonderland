import { useEffect, useRef } from 'react';
import { useGameStore } from '../store/useGameStore';

/**
 * Tracks real-time keyboard state (WASD / Arrows / Shift) in a ref for zero-re-render
 * 60 FPS useFrame movement, while dispatching discrete actions for E, J, I, M, Escape.
 */
export function useKeyboardControls() {
  const keysRef = useRef({
    forward: false,
    backward: false,
    left: false,
    right: false,
    sprint: false,
  });

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) {
        return;
      }

      const code = e.code;
      const store = useGameStore.getState();
      const anyModalOpen = store.hasAnyModalOpen();

      if (code === 'Escape') {
        if (store.isSelectingTreeSpot) store.cancelHangingLetter();
        else if (store.showMagicalSnowmanModal) store.closeMagicalSnowmanModal();
        else if (store.activeLocationModal) store.closeLocationModal();
        else if (store.activeNpcModal) store.closeNpcDialogue();
        else if (store.showWishModal) store.closeWishModal();
        else if (store.activeWishRead) store.closeWishRead();
        else if (store.showMiniGameModal) store.closeMiniGame();
        else if (store.showJournalModal) store.closeJournal();
        else if (store.showSettingsModal) store.closeSettings();
        else if (store.showSecretDoorModal) store.closeSecretDoorModal();
        return;
      }

      if (code === 'KeyE' && !e.repeat) {
        if (!anyModalOpen) {
          store.triggerInteraction();
        }
        return;
      }

      if (code === 'KeyJ' && !e.repeat) {
        if (store.showJournalModal) store.closeJournal();
        else store.openJournal('journal');
        return;
      }

      if (code === 'KeyI' && !e.repeat) {
        if (store.showJournalModal && store.journalTab === 'inventory') {
          store.closeJournal();
        } else {
          store.openJournal('inventory');
        }
        return;
      }

      if (code === 'KeyM' && !e.repeat) {
        store.toggleMiniMap();
        return;
      }

      if (code === 'KeyW' || code === 'ArrowUp') {
        if (!anyModalOpen && code === 'ArrowUp') e.preventDefault();
        keysRef.current.forward = true;
      }
      if (code === 'KeyS' || code === 'ArrowDown') {
        if (!anyModalOpen && code === 'ArrowDown') e.preventDefault();
        keysRef.current.backward = true;
      }
      if (code === 'KeyA' || code === 'ArrowLeft') {
        if (!anyModalOpen && code === 'ArrowLeft') e.preventDefault();
        keysRef.current.left = true;
      }
      if (code === 'KeyD' || code === 'ArrowRight') {
        if (!anyModalOpen && code === 'ArrowRight') e.preventDefault();
        keysRef.current.right = true;
      }
      if (code === 'ShiftLeft' || code === 'ShiftRight') keysRef.current.sprint = true;
    };

    const onKeyUp = (e) => {
      const code = e.code;
      if (code === 'KeyW' || code === 'ArrowUp') keysRef.current.forward = false;
      if (code === 'KeyS' || code === 'ArrowDown') keysRef.current.backward = false;
      if (code === 'KeyA' || code === 'ArrowLeft') keysRef.current.left = false;
      if (code === 'KeyD' || code === 'ArrowRight') keysRef.current.right = false;
      if (code === 'ShiftLeft' || code === 'ShiftRight') keysRef.current.sprint = false;
    };

    const onBlur = () => {
      keysRef.current.forward = false;
      keysRef.current.backward = false;
      keysRef.current.left = false;
      keysRef.current.right = false;
      keysRef.current.sprint = false;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, []);

  return keysRef;
}
