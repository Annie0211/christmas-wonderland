import React from 'react';
import { Sparkles, KeyRound, Lock, Compass } from 'lucide-react';
import { useGameStore } from '../store/useGameStore';
import { HIDDEN_DOOR } from '../data/worldData';

export default function InteractionPrompt() {
  const nearby = useGameStore((s) => s.nearbyInteractable);
  const triggerInteraction = useGameStore((s) => s.triggerInteraction);
  const collectedItems = useGameStore((s) => s.collectedItems);
  const secretDoorUnlocked = useGameStore((s) => s.secretDoorUnlocked);
  const activeLocationModal = useGameStore((s) => s.activeLocationModal);
  const showJournalModal = useGameStore((s) => s.showJournalModal);
  const showSettingsModal = useGameStore((s) => s.showSettingsModal);
  const showSecretDoorModal = useGameStore((s) => s.showSecretDoorModal);

  if (
    !nearby ||
    activeLocationModal ||
    showJournalModal ||
    showSettingsModal ||
    showSecretDoorModal
  ) {
    return null;
  }

  let actionLabel = 'Explore Location';
  let Icon = Compass;

  if (nearby.type === 'collectible') {
    actionLabel = 'Collect Relic';
    Icon = Sparkles;
  } else if (nearby.type === 'door') {
    const hasKey = collectedItems.includes(HIDDEN_DOOR.requiredItemId);
    if (secretDoorUnlocked) {
      actionLabel = 'Inspect Starlight Sanctum';
      Icon = Sparkles;
    } else if (hasKey) {
      actionLabel = 'Unlock with Golden Key';
      Icon = KeyRound;
    } else {
      actionLabel = 'Locked — Requires Golden Key';
      Icon = Lock;
    }
  }

  return (
    <div className="interaction-prompt-wrap">
      <button
        type="button"
        className="interaction-prompt-btn interactive-hud"
        onClick={triggerInteraction}
      >
        <span className="prompt-key-badge">E</span>
        <span className="prompt-text-col">
          <span className="prompt-action-label">{actionLabel}</span>
          <span className="prompt-target-name">{nearby.data.name}</span>
        </span>
        <Icon size={18} color="#F4DCA4" />
      </button>
    </div>
  );
}
