import React from 'react';
import {
  Sparkles,
  KeyRound,
  Lock,
  Compass,
  MessageCircle,
  Armchair,
  Heart,
  Gamepad2,
} from 'lucide-react';
import { useGameStore } from '../store/useGameStore';
import { useTranslation } from '../i18n/translations';
import { HIDDEN_DOOR } from '../data/worldData';

export default function InteractionPrompt() {
  const nearby = useGameStore((s) => s.nearbyInteractable);
  const triggerInteraction = useGameStore((s) => s.triggerInteraction);
  const collectedItems = useGameStore((s) => s.collectedItems);
  const secretDoorUnlocked = useGameStore((s) => s.secretDoorUnlocked);
  const secretDoorState = useGameStore((s) => s.secretDoorState);
  const wishTreeUnlocked = useGameStore((s) => s.wishTreeUnlocked);
  const miniGameCompleted = useGameStore((s) => s.miniGameCompleted);
  const isSelectingTreeSpot = useGameStore((s) => s.isSelectingTreeSpot);
  const cancelHangingLetter = useGameStore((s) => s.cancelHangingLetter);
  const openWishModal = useGameStore((s) => s.openWishModal);
  const sittingBench = useGameStore((s) => s.sittingBench);
  const hasAnyModalOpen = useGameStore((s) => s.hasAnyModalOpen);
  const { t } = useTranslation();

  if (hasAnyModalOpen()) {
    return null;
  }

  if (isSelectingTreeSpot) {
    return (
      <div className="interaction-prompt-wrap">
        <div
          className="interaction-prompt-btn interactive-hud"
          style={{ gap: 12, cursor: 'default' }}
        >
          <Sparkles size={18} color="#FFE494" />
          <span className="prompt-text-col">
            <span className="prompt-action-label">{t('prompts.hangTitle')}</span>
            <span className="prompt-target-name" style={{ fontSize: '0.84rem' }}>
              {t('prompts.hangHint')}
            </span>
          </span>
          <button
            type="button"
            className="hud-pill"
            onClick={openWishModal}
            style={{ padding: '6px 12px', fontSize: '0.7rem' }}
          >
            {t('prompts.editLetter')}
          </button>
          <button
            type="button"
            className="hud-pill"
            onClick={cancelHangingLetter}
            style={{ padding: '6px 12px', fontSize: '0.7rem' }}
          >
            {t('common.cancel')}
          </button>
        </div>
      </div>
    );
  }

  if (sittingBench) {
    return (
      <div className="interaction-prompt-wrap">
        <button
          type="button"
          className="interaction-prompt-btn interactive-hud"
          onClick={triggerInteraction}
        >
          <span className="prompt-key-badge">E</span>
          <span className="prompt-text-col">
            <span className="prompt-action-label">{t('prompts.standUp')}</span>
            <span className="prompt-target-name">{sittingBench.name}</span>
          </span>
          <Armchair size={18} color="#F4DCA4" />
        </button>
      </div>
    );
  }

  if (!nearby) return null;

  let actionLabel = t('prompts.exploreLocation');
  let targetName = nearby.data.name || '';
  let Icon = Compass;

  if (nearby.type === 'location') {
    targetName = t(`locations.${nearby.data.id}.name`);
  } else if (nearby.type === 'collectible') {
    actionLabel = t('prompts.collectRelic');
    targetName = t(`collectibles.${nearby.data.id}.name`);
    Icon = Sparkles;
  } else if (nearby.type === 'magical_snowman') {
    actionLabel = t('prompts.talkSnowman');
    targetName = t('prompts.snowmanName');
    Icon = Sparkles;
  } else if (nearby.type === 'npc') {
    const role = t(`npcs.${nearby.data.id}.role`);
    actionLabel = t('prompts.talkTo', { role });
    targetName = t(`npcs.${nearby.data.id}.name`);
    Icon = MessageCircle;
  } else if (nearby.type === 'bench') {
    actionLabel = t('prompts.sitBench');
    Icon = Armchair;
  } else if (nearby.type === 'wish_ornament') {
    actionLabel = t('prompts.readLetter');
    targetName = nearby.data.senderName
      ? t('prompts.letterFrom', { sender: nearby.data.senderName })
      : t('prompts.letterDefault');
    Icon = Heart;
  } else if (nearby.type === 'wish_tree') {
    if (miniGameCompleted && wishTreeUnlocked) {
      actionLabel = t('prompts.writeLetter');
      targetName = t('prompts.wishTreeName');
      Icon = Sparkles;
    } else {
      actionLabel = t('prompts.solvePuzzle');
      targetName = t('prompts.puzzleName');
      Icon = Gamepad2;
    }
  } else if (nearby.type === 'door') {
    const hasKey = collectedItems.includes(HIDDEN_DOOR.requiredItemId);
    targetName = t('door.name');
    if (secretDoorState === 'unlocking') {
      actionLabel = t('prompts.unlockingDoor');
      Icon = Sparkles;
    } else if (secretDoorState === 'opened' || secretDoorUnlocked) {
      actionLabel = t('prompts.enterSecretWorld');
      Icon = Sparkles;
    } else if (hasKey) {
      actionLabel = t('prompts.unlockDoor');
      Icon = KeyRound;
    } else {
      actionLabel = t('prompts.lockedDoor');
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
          <span className="prompt-target-name">{targetName}</span>
        </span>
        <Icon size={18} color="#F4DCA4" />
      </button>
    </div>
  );
}
