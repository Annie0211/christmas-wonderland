import React from 'react';
import { Map, EyeOff } from 'lucide-react';
import { useGameStore } from '../store/useGameStore';
import { useTranslation } from '../i18n/translations';
import { COLLECTIBLES, HIDDEN_DOOR, LOCATIONS } from '../data/worldData';

const WORLD_SPAN = 42; // Maps [-42, +42] onto [0, 154]

function toMapCoord(val) {
  return ((val + WORLD_SPAN) / (WORLD_SPAN * 2)) * 154;
}

export default function MiniMap() {
  const showMiniMap = useGameStore((s) => s.showMiniMap);
  const toggleMiniMap = useGameStore((s) => s.toggleMiniMap);
  const playerPosition = useGameStore((s) => s.playerPosition);
  const playerYaw = useGameStore((s) => s.playerYaw);
  const discoveredLocations = useGameStore((s) => s.discoveredLocations);
  const collectedItems = useGameStore((s) => s.collectedItems);
  const secretDoorUnlocked = useGameStore((s) => s.secretDoorUnlocked);
  const { t } = useTranslation();

  if (!showMiniMap) return null;

  const px = toMapCoord(playerPosition[0]);
  const pz = toMapCoord(playerPosition[2]);
  // Convert playerYaw (facing -Z when PI, +Z when 0) into SVG arrow rotation degrees
  const arrowDeg = ((-playerYaw) * 180) / Math.PI + 180;

  return (
    <aside className="minimap-card" aria-label="Village Mini-Map">
      <div className="minimap-header">
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
          <Map size={12} />
          <span>{t('hud.mapTitle')}</span>
        </span>
        <button
          type="button"
          onClick={toggleMiniMap}
          aria-label={t('hud.hideMap')}
          title={t('hud.hideMap')}
          style={{ color: 'rgba(243,232,210,0.7)', display: 'grid', placeItems: 'center' }}
        >
          <EyeOff size={12} />
        </button>
      </div>

      <div className="minimap-svg-wrap">
        <svg viewBox="0 0 154 154" width="100%" height="100%">
          {/* Cardinal N indicator */}
          <text
            x="77"
            y="12"
            textAnchor="middle"
            fill="rgba(216,189,131,0.65)"
            fontSize="8"
            fontFamily="Cinzel, serif"
          >
            N
          </text>

          {/* Village Paths */}
          <g stroke="rgba(122,152,204,0.45)" strokeWidth="4.5" strokeLinecap="round">
            <line x1={toMapCoord(0)} y1={toMapCoord(28)} x2={toMapCoord(0)} y2={toMapCoord(-22)} />
            <line x1={toMapCoord(0)} y1={toMapCoord(0)} x2={toMapCoord(-18)} y2={toMapCoord(-9)} />
            <line x1={toMapCoord(0)} y1={toMapCoord(0)} x2={toMapCoord(23)} y2={toMapCoord(-14)} />
            <line x1={toMapCoord(0)} y1={toMapCoord(0)} x2={toMapCoord(-16)} y2={toMapCoord(11)} />
            <line x1={toMapCoord(0)} y1={toMapCoord(0)} x2={toMapCoord(16)} y2={toMapCoord(11)} />
            <line x1={toMapCoord(3)} y1={toMapCoord(-18)} x2={toMapCoord(9.5)} y2={toMapCoord(-28)} />
          </g>

          {/* Central Plaza Ring */}
          <circle
            cx={toMapCoord(0)}
            cy={toMapCoord(0)}
            r="19"
            fill="rgba(38,59,98,0.85)"
            stroke="rgba(216,189,131,0.65)"
            strokeWidth="1.4"
          />
          {/* Giant Tree Dot */}
          <circle cx={toMapCoord(0)} cy={toMapCoord(0)} r="5.5" fill="#3B6956" stroke="#D8BD83" strokeWidth="1" />

          {/* Frozen Wishing Pond */}
          <circle cx={toMapCoord(25.5)} cy={toMapCoord(-17.5)} r="8" fill="rgba(124,198,232,0.5)" />

          {/* Village Buildings */}
          <g fill="rgba(139,59,81,0.75)" stroke="rgba(243,232,210,0.45)" strokeWidth="0.9">
            <rect x={toMapCoord(-19) - 8} y={toMapCoord(-10) - 6} width="16" height="12" rx="2" />
            <rect x={toMapCoord(-18) - 6} y={toMapCoord(12) - 5} width="12" height="10" rx="2" />
            <rect x={toMapCoord(18) - 6} y={toMapCoord(12) - 5} width="12" height="10" rx="2" />
            <rect x={toMapCoord(0) - 7} y={toMapCoord(-24) - 5} width="14" height="10" rx="2" />
          </g>

          {/* Interactive Location Markers */}
          {LOCATIONS.map((loc) => {
            const discovered = discoveredLocations.includes(loc.id);
            return (
              <circle
                key={loc.id}
                cx={toMapCoord(loc.position[0])}
                cy={toMapCoord(loc.position[2])}
                r="3.8"
                fill={discovered ? '#85D6B8' : '#F4DCA4'}
                stroke="#101B38"
                strokeWidth="1"
              >
                <title>{loc.name}</title>
              </circle>
            );
          })}

          {/* Uncollected Relic Shimmer Markers */}
          {COLLECTIBLES.map((item) => {
            if (collectedItems.includes(item.id)) return null;
            return (
              <circle
                key={item.id}
                cx={toMapCoord(item.position[0])}
                cy={toMapCoord(item.position[2])}
                r="2.8"
                fill="#FFE99E"
                opacity="0.95"
              >
                <title>Hidden Relic</title>
              </circle>
            );
          })}

          {/* Ancient Starlight Door Marker */}
          <polygon
            points="0,-4.8 4.2,0 0,4.8 -4.2,0"
            transform={`translate(${toMapCoord(HIDDEN_DOOR.position[0])}, ${toMapCoord(
              HIDDEN_DOOR.position[2]
            )})`}
            fill={secretDoorUnlocked ? '#88F0D8' : '#C98CFF'}
            stroke="#FFF9EE"
            strokeWidth="0.8"
          >
            <title>{HIDDEN_DOOR.name}</title>
          </polygon>

          {/* Player Directional Marker */}
          <g transform={`translate(${px}, ${pz}) rotate(${arrowDeg})`}>
            <polygon
              points="0,-6.5 4.6,5.2 0,2.5 -4.6,5.2"
              fill="#FFF9EE"
              stroke="#D8BD83"
              strokeWidth="1.2"
            />
          </g>
        </svg>
      </div>

      <div className="minimap-legend">
        <span>{t('hud.legendLandmark')}</span>
        <span style={{ color: '#FFE99E' }}>{t('hud.legendRelic')}</span>
        <span style={{ color: '#C98CFF' }}>{t('hud.legendDoor')}</span>
      </div>
    </aside>
  );
}
