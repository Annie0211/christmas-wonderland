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
import {
  COLLECTIBLES,
  EXPLORATION_TASKS,
  HIDDEN_DOOR,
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
  const getExplorationPercent = useGameStore((s) => s.getExplorationPercent);

  if (!showJournalModal) return null;

  const progressPct = getExplorationPercent();
  const stateSnapshot = { discoveredLocations, collectedItems, secretDoorUnlocked };
  const completedTasksCount = EXPLORATION_TASKS.filter((t) =>
    t.check(stateSnapshot)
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
              <span>Explorer&apos;s Chronicle</span>
            </div>
            <h2 id="journal-modal-title" className="modal-title">
              Discovery Journal &amp; Inventory
            </h2>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={closeJournal}
            aria-label="Close Discovery Journal"
          >
            <X size={18} />
          </button>
        </header>

        {/* Exploration Progress Summary */}
        <div className="journal-progress-banner">
          <div className="journal-progress-top">
            <span>Wonderland Exploration Progress</span>
            <span>
              {progressPct}% • {discoveredLocations.length}/{LOCATIONS.length} Locations •{' '}
              {collectedItems.length}/{COLLECTIBLES.length} Relics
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
            <span>Discoveries</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={journalTab === 'inventory'}
            className={`journal-tab ${journalTab === 'inventory' ? 'active' : ''}`}
            onClick={() => setJournalTab('inventory')}
          >
            <Backpack size={14} />
            <span>Inventory ({collectedItems.length}/{COLLECTIBLES.length})</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={journalTab === 'tasks'}
            className={`journal-tab ${journalTab === 'tasks' ? 'active' : ''}`}
            onClick={() => setJournalTab('tasks')}
          >
            <CheckCircle2 size={14} />
            <span>Tasks ({completedTasksCount}/{EXPLORATION_TASKS.length})</span>
          </button>
        </div>

        {/* Tab 1: Locations & Secret Door Discoveries */}
        {journalTab === 'journal' && (
          <div className="journal-grid">
            {LOCATIONS.map((loc) => {
              const unlocked = discoveredLocations.includes(loc.id);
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
                      {unlocked ? 'Discovered' : 'Locked'}
                    </span>
                  </div>
                  <h4>{unlocked ? loc.name : 'Undiscovered Landmark'}</h4>
                  <p>
                    {unlocked
                      ? loc.shortDesc
                      : `Explore the snowy paths to uncover ${loc.name}.`}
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
                      Read Storybook Entry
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
                  {secretDoorUnlocked ? 'Unlocked' : 'Sealed Secret'}
                </span>
              </div>
              <h4>{HIDDEN_DOOR.name}</h4>
              <p>
                {secretDoorUnlocked
                  ? 'You unlocked the northern stone arch with the Golden Key and awakened the Starlight Sanctum.'
                  : 'An ancient rune-carved doorway stands hidden north of the plaza. It requires the Golden Key.'}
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
                      {collected ? 'Collected' : 'Hidden'}
                    </span>
                  </div>
                  <h4>{item.name}</h4>
                  <p>{collected ? item.description : `Hint: ${item.locationHint}.`}</p>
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
                    <div className="task-title">{task.title}</div>
                    <div className="task-desc">{task.description}</div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <footer className="modal-footer" style={{ marginTop: 18 }}>
          <button type="button" className="btn-gold" onClick={closeJournal}>
            Return to Village
          </button>
        </footer>
      </div>
    </div>
  );
}
