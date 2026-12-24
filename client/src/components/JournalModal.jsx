import React from 'react';
import {
  X,
  BookOpen,
  Backpack,
  CheckCircle2,
  Circle,
  KeyRound,
  Sparkles,
  Bell,
  Lock,
  MapPin,
} from 'lucide-react';
import { useGameStore } from '../store/useGameStore';
import { useTranslation } from '../i18n/translations';
import {
  COLLECTIBLES,
  EXPLORATION_TASKS,
  LOCATIONS,
} from '../data/worldData';

function getRelicIcon(id) {
  if (id === 'golden_key') return KeyRound;
  if (id === 'magic_star') return Sparkles;
  return Bell;
}

export default function JournalModal() {
  const showJournalModal = useGameStore((s) => s.showJournalModal);
  const journalTab = useGameStore((s) => s.journalTab);
  const setJournalTab = useGameStore((s) => s.setJournalTab);
  const closeJournal = useGameStore((s) => s.closeJournal);
  const openLocation = useGameStore((s) => s.openLocation);

  const discoveredLocations = useGameStore((s) => s.discoveredLocations);
  const collectedItems = useGameStore((s) => s.collectedItems);
  const secretDoorUnlocked = useGameStore((s) => s.secretDoorUnlocked);
  const wishTreeUnlocked = useGameStore((s) => s.wishTreeUnlocked);
  const miniGameCompleted = useGameStore((s) => s.miniGameCompleted);
  const secretAreaDiscovered = useGameStore((s) => s.secretAreaDiscovered);
  const getExplorationPercent = useGameStore((s) => s.getExplorationPercent);
  const { t } = useTranslation();

  if (!showJournalModal) return null;

  const progressPct = getExplorationPercent();
  const stateSnapshot = {
    discoveredLocations,
    collectedItems,
    secretDoorUnlocked,
    wishTreeUnlocked,
    miniGameCompleted,
    secretAreaDiscovered,
  };
  const completedTasksCount = EXPLORATION_TASKS.filter((task) =>
    task.check(stateSnapshot)
  ).length;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="journal-modal-title"
      onClick={closeJournal}
    >
      <div
        className="magic-panel modal-card wide"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="modal-header">
          <div>
            <div className="modal-eyebrow">
              <BookOpen size={13} />
              <span>{t('journal.eyebrow')}</span>
            </div>
            <h2 id="journal-modal-title" className="modal-title">
              {t('journal.title')}
            </h2>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={closeJournal}
            aria-label={t('common.close')}
          >
            <X size={18} />
          </button>
        </header>

        {/* Exploration Progress Summary */}
        <div className="journal-progress-banner">
          <div className="journal-progress-top">
            <span>{t('journal.progressLabel')}</span>
            <span>
              {t('journal.summary', {
                pct: progressPct,
                locs: discoveredLocations.length,
                totalLocs: LOCATIONS.length,
                items: collectedItems.length,
                totalItems: COLLECTIBLES.length,
              })}
            </span>
          </div>
          <div className="journal-progress-track">
            <div
              className="journal-progress-fill"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="journal-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={journalTab === 'journal'}
            className={`journal-tab ${journalTab === 'journal' ? 'active' : ''}`}
            onClick={() => setJournalTab('journal')}
          >
            <BookOpen size={14} />
            <span>{t('journal.tabDiscoveries')}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={journalTab === 'inventory'}
            className={`journal-tab ${journalTab === 'inventory' ? 'active' : ''}`}
            onClick={() => setJournalTab('inventory')}
          >
            <Backpack size={14} />
            <span>
              {t('journal.tabInventory', {
                count: collectedItems.length,
                total: COLLECTIBLES.length,
              })}
            </span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={journalTab === 'tasks'}
            className={`journal-tab ${journalTab === 'tasks' ? 'active' : ''}`}
            onClick={() => setJournalTab('tasks')}
          >
            <CheckCircle2 size={14} />
            <span>
              {t('journal.tabTasks', {
                done: completedTasksCount,
                total: EXPLORATION_TASKS.length,
              })}
            </span>
          </button>
        </div>

        {/* Tab 1: Locations & Secret Door Discoveries */}
        {journalTab === 'journal' && (
          <div className="journal-grid">
            {LOCATIONS.map((loc) => {
              const unlocked = discoveredLocations.includes(loc.id);
              const locName = t(`locations.${loc.id}.name`);
              return (
                <div
                  key={loc.id}
                  className={`discovery-card ${unlocked ? '' : 'locked'}`}
                >
                  <div className="discovery-card-top">
                    <div className="discovery-icon-badge">
                      {unlocked ? <MapPin size={18} /> : <Lock size={16} />}
                    </div>
                    <span className={`discovery-status ${unlocked ? '' : 'locked'}`}>
                      {unlocked ? t('journal.statusDiscovered') : t('journal.statusLocked')}
                    </span>
                  </div>
                  <h4>{unlocked ? locName : t('journal.undiscoveredName')}</h4>
                  <p>
                    {unlocked
                      ? t(`locations.${loc.id}.shortDesc`)
                      : t('journal.undiscoveredDesc', { name: locName })}
                  </p>
                  {unlocked && (
                    <button
                      type="button"
                      className="btn-ghost"
                      style={{ marginTop: 'auto', padding: '7px 14px', fontSize: '0.72rem' }}
                      onClick={() => {
                        closeJournal();
                        openLocation(loc.id);
                      }}
                    >
                      {t('journal.readStory')}
                    </button>
                  )}
                </div>
              );
            })}

            {/* Hidden Starlight Door Entry */}
            <div className={`discovery-card ${secretDoorUnlocked ? '' : 'locked'}`}>
              <div className="discovery-card-top">
                <div className="discovery-icon-badge">
                  {secretDoorUnlocked ? <Sparkles size={18} /> : <Lock size={16} />}
                </div>
                <span className={`discovery-status ${secretDoorUnlocked ? '' : 'locked'}`}>
                  {secretDoorUnlocked ? t('journal.statusUnlocked') : t('journal.statusSealed')}
                </span>
              </div>
              <h4>{t('door.name')}</h4>
              <p>
                {secretDoorUnlocked ? t('journal.doorUnlockedDesc') : t('journal.doorLockedDesc')}
              </p>
            </div>
          </div>
        )}

        {/* Tab 2: Collectible Relics Inventory */}
        {journalTab === 'inventory' && (
          <div className="journal-grid">
            {COLLECTIBLES.map((item) => {
              const collected = collectedItems.includes(item.id);
              const Icon = getRelicIcon(item.id);
              return (
                <div
                  key={item.id}
                  className={`discovery-card ${collected ? '' : 'locked'}`}
                >
                  <div className="discovery-card-top">
                    <div className="discovery-icon-badge">
                      {collected ? <Icon size={19} /> : <Lock size={16} />}
                    </div>
                    <span className={`discovery-status ${collected ? '' : 'locked'}`}>
                      {collected ? t('journal.statusCollected') : t('journal.statusHidden')}
                    </span>
                  </div>
                  <h4>{t(`collectibles.${item.id}.name`)}</h4>
                  <p>
                    {collected
                      ? t(`collectibles.${item.id}.description`)
                      : t('journal.hintPrefix', {
                          hint: t(`collectibles.${item.id}.locationHint`),
                        })}
                  </p>
                </div>
              );
            })}
          </div>
        )}

        {/* Tab 3: Exploration Tasks */}
        {journalTab === 'tasks' && (
          <div className="task-list">
            {EXPLORATION_TASKS.map((task) => {
              const done = task.check(stateSnapshot);
              return (
                <div key={task.id} className={`task-row ${done ? 'done' : ''}`}>
                  {done ? (
                    <CheckCircle2 size={20} color="#85D6B8" style={{ flexShrink: 0 }} />
                  ) : (
                    <Circle size={20} color="rgba(216,189,131,0.45)" style={{ flexShrink: 0 }} />
                  )}
                  <div>
                    <div className="task-title">{t(`tasks.${task.id}.title`)}</div>
                    <div className="task-desc">{t(`tasks.${task.id}.description`)}</div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <footer className="modal-footer" style={{ marginTop: 18 }}>
          <button type="button" className="btn-gold" onClick={closeJournal}>
            {t('journal.returnVillage')}
          </button>
        </footer>
      </div>
    </div>
  );
}
