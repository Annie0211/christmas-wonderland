import React from 'react';
import { KeyRound, Sparkles, Bell } from 'lucide-react';
import { COLLECTIBLES } from '../data/worldData';
import { useGameStore } from '../store/useGameStore';
import { useTranslation } from '../i18n/translations';

const ICON_MAP = {
  golden_key: KeyRound,
  magic_star: Sparkles,
  crystal_bell: Bell,
};

export default function InventoryBar() {
  const collectedItems = useGameStore((s) => s.collectedItems);
  const openJournal = useGameStore((s) => s.openJournal);
  const { t } = useTranslation();

  return (
    <div
      className="inventory-quickbar interactive-hud"
      aria-label="Collected Relics Quick Inventory"
    >
      {COLLECTIBLES.map((item) => {
        const collected = collectedItems.includes(item.id);
        const Icon = ICON_MAP[item.id] || Sparkles;
        const name = t(`collectibles.${item.id}.name`);
        return (
          <button
            key={item.id}
            type="button"
            className={`inv-slot ${collected ? 'collected' : ''}`}
            onClick={() => openJournal('inventory')}
            title={
              collected
                ? t('hud.relicCollectedTooltip', { name })
                : t('hud.relicHiddenTooltip', { name })
            }
            aria-label={collected ? t('hud.relicCollectedTooltip', { name }) : name}
          >
            <Icon size={18} />
          </button>
        );
      })}
    </div>
  );
}
